import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import YahooFinancePkg from 'yahoo-finance2';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Account from './models/Account.js';
import Order from './models/Order.js';

const app = express();
const PORT = 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'tradepulse_super_secret_key_2026';

// Support both yahoo-finance2 v2 (singleton) and v3 (class constructor)
const yahooFinance =
  typeof YahooFinancePkg === 'function'
    ? new YahooFinancePkg({ suppressNotices: ['yahooSurvey'] })
    : YahooFinancePkg;

app.use(cors());
app.use(express.json());

let useMemoryFallback = false;
const memoryUsers = [];
const memoryAccounts = {};
const memoryOrders = {};

mongoose
  .connect('mongodb://127.0.0.1:27017/tradepulse')
  .then(() => console.log('Connected to MongoDB (tradepulse)'))
  .catch(() => {
    useMemoryFallback = true;
    console.log('MongoDB not running locally -> Running in Fast In-Memory Store Mode');
  });

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Please login first' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please login again.' });
  }
}

async function getOrCreateAccount(userId, name = 'Trader') {
  if (useMemoryFallback) {
    if (!memoryAccounts[userId]) {
      memoryAccounts[userId] = { userId, name, balance: 200000, holdings: [] };
    }
    return memoryAccounts[userId];
  }
  let acc = await Account.findOne({ userId });
  if (!acc) {
    acc = await Account.create({ userId, name, balance: 200000, holdings: [] });
  }
  return acc;
}

function formatHoldingsMap(holdingsArray) {
  const map = {};
  (holdingsArray || []).forEach((h) => {
    map[h.symbol] = { qty: h.qty, avgPrice: h.avgPrice, category: h.category };
  });
  return map;
}

function applyTradeToAccount(acc, side, symbol, category, qty, execPrice) {
  const total = Number((execPrice * qty).toFixed(2));

  if (side === 'BUY') {
    if (acc.balance < total) {
      return { ok: false, error: 'Insufficient Virtual Margin!' };
    }
    acc.balance = Number((acc.balance - total).toFixed(2));
    const existing = acc.holdings.find((h) => h.symbol === symbol);
    if (existing) {
      const newQty = existing.qty + qty;
      const newAvg = (existing.qty * existing.avgPrice + total) / newQty;
      existing.qty = newQty;
      existing.avgPrice = Number(newAvg.toFixed(2));
    } else {
      acc.holdings.push({ symbol, category, qty, avgPrice: execPrice });
    }
    return { ok: true, total };
  }

  if (side === 'SELL') {
    const existingIdx = acc.holdings.findIndex((h) => h.symbol === symbol);
    if (existingIdx === -1 || acc.holdings[existingIdx].qty < qty) {
      return { ok: false, error: 'Not enough shares/units in holdings to sell!' };
    }
    acc.balance = Number((acc.balance + total).toFixed(2));
    acc.holdings[existingIdx].qty -= qty;
    if (acc.holdings[existingIdx].qty <= 0) {
      acc.holdings.splice(existingIdx, 1);
    }
    return { ok: true, total };
  }

  return { ok: false, error: 'Invalid trade side' };
}

// 1. Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'Running',
    mode: useMemoryFallback ? 'In-Memory' : 'MongoDB',
    features: ['JWT Auth', 'Yahoo Finance NSE', 'Market/Limit/SL Orders'],
  });
});

// 2. Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 4) {
      return res.status(400).json({ error: 'Name, valid email, and min 4-char password required' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (useMemoryFallback) {
      if (memoryUsers.some((u) => u.email === cleanEmail)) {
        return res.status(400).json({ error: 'Email already registered. Please login.' });
      }
      const userId = `user_${Date.now()}`;
      memoryUsers.push({ userId, name, email: cleanEmail, password: hashedPassword });
      await getOrCreateAccount(userId, name);
      const token = jwt.sign({ userId, name, email: cleanEmail }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ token, user: { userId, name, email: cleanEmail } });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered. Please login.' });
    }
    const newUser = await User.create({ name, email: cleanEmail, password: hashedPassword });
    const userId = newUser._id.toString();
    await getOrCreateAccount(userId, name);
    const token = jwt.sign({ userId, name, email: cleanEmail }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { userId, name, email: cleanEmail } });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    if (useMemoryFallback) {
      const user = memoryUsers.find((u) => u.email === cleanEmail);
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      const token = jwt.sign(
        { userId: user.userId, name: user.name, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ token, user: { userId: user.userId, name: user.name, email: user.email } });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const userId = user._id.toString();
    const token = jwt.sign({ userId, name: user.name, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });
    res.json({ token, user: { userId, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Real NSE Live Quote (Graceful Fallback instead of 500 Crash)
app.get('/api/market/quote/:symbol', async (req, res) => {
  const { symbol } = req.params;
  try {
    const quote = await yahooFinance.quote(symbol);
    if (!quote || !quote.regularMarketPrice) {
      return res.json({ symbol, fallback: true });
    }
    const price = Number(quote.regularMarketPrice.toFixed(2));
    const prevClose = Number((quote.regularMarketPreviousClose || price).toFixed(2));
    res.json({
      symbol: quote.symbol,
      name: quote.shortName || quote.longName || symbol,
      price,
      prevClose,
      dayOpen: Number((quote.regularMarketOpen || price).toFixed(2)),
      dayHigh: Number((quote.regularMarketDayHigh || price).toFixed(2)),
      dayLow: Number((quote.regularMarketDayLow || price).toFixed(2)),
      change: Number((quote.regularMarketChange || price - prevClose).toFixed(2)),
      percent: Number((quote.regularMarketChangePercent || 0).toFixed(2)),
      source: 'LIVE_NSE',
    });
  } catch (err) {
    console.error(`Quote Fetch Warning (${symbol}):`, err.message);
    // Return fallback flag instead of 500 so frontend smoothly uses simulated feed
    res.json({ symbol, fallback: true, reason: err.message });
  }
});

// 4. Real NSE Historical Chart Data (Graceful Fallback instead of 500 Crash)
app.get('/api/market/history/:symbol', async (req, res) => {
  const { symbol } = req.params;
  try {
    const period2 = new Date();
    const period1 = new Date();
    period1.setDate(period2.getDate() - 75);

    const chartResult = await yahooFinance.chart(symbol, {
      period1: period1.toISOString().split('T')[0],
      period2: period2.toISOString().split('T')[0],
      interval: '1d',
    });

    const candles = (chartResult?.quotes || [])
      .filter((q) => q.open != null && q.high != null && q.low != null && q.close != null)
      .map((q) => ({
        time: new Date(q.date).toISOString().split('T')[0],
        open: Number(q.open.toFixed(2)),
        high: Number(q.high.toFixed(2)),
        low: Number(q.low.toFixed(2)),
        close: Number(q.close.toFixed(2)),
        sma20: Number((((q.open + q.close) / 2) * 0.99).toFixed(2)),
      }));

    res.json({ symbol, candles, source: 'LIVE_NSE_HISTORY' });
  } catch (err) {
    console.error(`History Fetch Warning (${symbol}):`, err.message);
    res.json({ symbol, candles: [], fallback: true, reason: err.message });
  }
});

// 5. Get Account, Holdings & Orders
app.get('/api/account', authMiddleware, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const acc = await getOrCreateAccount(userId, name);
    const orders = useMemoryFallback
      ? memoryOrders[userId] || []
      : await Order.find({ userId }).sort({ createdAt: -1 });

    res.json({
      balance: acc.balance,
      holdings: formatHoldingsMap(acc.holdings),
      orders,
    });
  } catch (err) {
    console.error('Account Fetch Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 6. Place Order (MARKET | LIMIT | SL)
app.post('/api/trade', authMiddleware, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const { side, symbol, category, qty, price, orderType = 'MARKET', triggerPrice } = req.body;
    const timestamp = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const acc = await getOrCreateAccount(userId, name);

    if (orderType === 'MARKET') {
      const result = applyTradeToAccount(acc, side, symbol, category, qty, price);
      if (!result.ok) {
        return res.status(400).json({ error: result.error });
      }

      const newOrder = {
        orderId: `ORD-${Date.now().toString().slice(-5)}`,
        userId,
        symbol,
        category,
        side,
        orderType: 'MARKET',
        qty,
        price,
        triggerPrice: null,
        total: result.total,
        status: 'EXECUTED',
        time: timestamp,
      };

      if (!useMemoryFallback) {
        await acc.save();
        await Order.create(newOrder);
      } else {
        if (!memoryOrders[userId]) memoryOrders[userId] = [];
        memoryOrders[userId].unshift(newOrder);
      }

      const allOrders = useMemoryFallback
        ? memoryOrders[userId]
        : await Order.find({ userId }).sort({ createdAt: -1 });

      return res.json({
        message: `${side} Market order executed`,
        balance: acc.balance,
        holdings: formatHoldingsMap(acc.holdings),
        orders: allOrders,
      });
    }

    const target = Number(triggerPrice);
    if (!target || target <= 0) {
      return res.status(400).json({ error: 'Valid Target / Stop-Loss trigger price required' });
    }

    const estimatedTotal = Number((target * qty).toFixed(2));
    if (side === 'BUY' && acc.balance < estimatedTotal) {
      return res.status(400).json({ error: 'Insufficient Virtual Margin for this Limit/SL order!' });
    }
    if (side === 'SELL') {
      const existing = acc.holdings.find((h) => h.symbol === symbol);
      if (!existing || existing.qty < qty) {
        return res.status(400).json({ error: 'Not enough shares in holdings for Sell Limit/SL!' });
      }
    }

    const pendingOrder = {
      orderId: `ORD-${Date.now().toString().slice(-5)}`,
      userId,
      symbol,
      category,
      side,
      orderType,
      qty,
      price: target,
      triggerPrice: target,
      total: estimatedTotal,
      status: 'PENDING',
      time: timestamp,
    };

    if (!useMemoryFallback) {
      await Order.create(pendingOrder);
    } else {
      if (!memoryOrders[userId]) memoryOrders[userId] = [];
      memoryOrders[userId].unshift(pendingOrder);
    }

    const allOrders = useMemoryFallback
      ? memoryOrders[userId]
      : await Order.find({ userId }).sort({ createdAt: -1 });

    res.json({
      message: `${side} ${orderType} order placed at ₹${target}`,
      balance: acc.balance,
      holdings: formatHoldingsMap(acc.holdings),
      orders: allOrders,
    });
  } catch (err) {
    console.error('Trade Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 7. Auto-Execution Engine for Pending Limit & SL Orders
app.post('/api/orders/check', authMiddleware, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const { prices } = req.body;
    if (!prices || typeof prices !== 'object') {
      return res.json({ triggeredCount: 0 });
    }

    const acc = await getOrCreateAccount(userId, name);
    const pendingList = useMemoryFallback
      ? (memoryOrders[userId] || []).filter((o) => o.status === 'PENDING')
      : await Order.find({ userId, status: 'PENDING' });

    if (pendingList.length === 0) {
      return res.json({ triggeredCount: 0 });
    }

    let triggeredCount = 0;
    const timestamp = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    for (const ord of pendingList) {
      const livePrice = prices[ord.symbol];
      if (!livePrice) continue;

      let shouldTrigger = false;
      if (ord.orderType === 'LIMIT') {
        if (ord.side === 'BUY' && livePrice <= ord.triggerPrice) shouldTrigger = true;
        if (ord.side === 'SELL' && livePrice >= ord.triggerPrice) shouldTrigger = true;
      } else if (ord.orderType === 'SL') {
        if (ord.side === 'SELL' && livePrice <= ord.triggerPrice) shouldTrigger = true;
        if (ord.side === 'BUY' && livePrice >= ord.triggerPrice) shouldTrigger = true;
      }

      if (shouldTrigger) {
        const execPrice = Number(livePrice.toFixed(2));
        const result = applyTradeToAccount(acc, ord.side, ord.symbol, ord.category, ord.qty, execPrice);

        if (result.ok) {
          ord.status = 'EXECUTED';
          ord.price = execPrice;
          ord.total = result.total;
          ord.time = timestamp;
          triggeredCount++;
        } else {
          ord.status = 'CANCELLED';
        }

        if (!useMemoryFallback) {
          await ord.save();
        }
      }
    }

    if (triggeredCount > 0 && !useMemoryFallback) {
      await acc.save();
    }

    const allOrders = useMemoryFallback
      ? memoryOrders[userId] || []
      : await Order.find({ userId }).sort({ createdAt: -1 });

    res.json({
      triggeredCount,
      balance: acc.balance,
      holdings: formatHoldingsMap(acc.holdings),
      orders: allOrders,
    });
  } catch (err) {
    console.error('Order Check Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 8. Cancel a Pending Limit / SL Order
app.post('/api/orders/cancel/:orderId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;
    const { orderId } = req.params;

    if (useMemoryFallback) {
      const ord = (memoryOrders[userId] || []).find((o) => o.orderId === orderId && o.status === 'PENDING');
      if (ord) ord.status = 'CANCELLED';
    } else {
      await Order.findOneAndUpdate(
        { userId, orderId, status: 'PENDING' },
        { status: 'CANCELLED' }
      );
    }

    const allOrders = useMemoryFallback
      ? memoryOrders[userId] || []
      : await Order.find({ userId }).sort({ createdAt: -1 });

    res.json({ orders: allOrders });
  } catch (err) {
    console.error('Cancel Order Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 9. Reset Account
app.post('/api/account/reset', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;
    if (useMemoryFallback) {
      if (memoryAccounts[userId]) {
        memoryAccounts[userId].balance = 200000;
        memoryAccounts[userId].holdings = [];
      }
      memoryOrders[userId] = [];
    } else {
      await Account.findOneAndUpdate(
        { userId },
        { balance: 200000, holdings: [] },
        { upsert: true }
      );
      await Order.deleteMany({ userId });
    }

    res.json({ balance: 200000, holdings: {}, orders: [] });
  } catch (err) {
    console.error('Reset Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend Server running at http://localhost:${PORT}`);
});
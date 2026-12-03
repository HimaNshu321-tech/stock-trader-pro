import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import mongoose from 'mongoose';
import YahooFinancePkg from 'yahoo-finance2';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Account from './models/Account.js';
import Order from './models/Order.js';
import { INDIAN_MASTER_WATCHLIST } from './data/indianStocks.js';
import { fetchLiveIndianQuote } from './services/liveExchangeFeed.js';
import { load3000IndianStocks, getAllRegisteredStocks } from './services/exchangeRegistry.js';
import {
  securityHeaders,
  apiLimiter,
  authLimiter,
  sanitizeInputs,
  validateTradeSecurity,
} from './middleware/security.js';
import {
  normalizeMobile,
  generateAndStoreOTP,
  verifyStoredOTP,
  sendDualOTPEmailAndMobile,
  sendAdminLoginAlert,
} from './services/emailSecurityService.js';
import {
  getIndianMarketStatus,
  runAIStockAnalyst,
  runAIRiskAnalyst,
  runNewsSentimentEngine,
  runMLStrategyEvaluator,
} from './services/aiEngines.js';
import {
  fetchIndianIndicesBoard,
  fetchGlobalMarketsAndBriefing,
  fetchAutoWorldNewsFeed,
} from './services/globalAndAssetsEngine.js';
import {
  fetchDeepCommodities,
  fetchDeepMutualFundsAndSIP,
  runOmniscientFinancialAI,
} from './services/deepIntelligenceCore.js';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'investiq_pro_super_secret_key_2026';
const MONGO_URI = (process.env.MONGO_URI || '').trim();

const yahooFinance =
  typeof YahooFinancePkg === 'function'
    ? new YahooFinancePkg({ suppressNotices: ['yahooSurvey'] })
    : YahooFinancePkg;

app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json({});
});

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(securityHeaders);
app.use(sanitizeInputs);
app.use('/api', apiLimiter);

// =========================================================================
// DATABASE & IN-MEMORY FALLBACK STORE
// =========================================================================
let useMemoryFallback = !MONGO_URI;
const memoryUsers = [];
const memoryAccounts = {};
const memoryOrders = {};

if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI)
    .then(() => {
      useMemoryFallback = false;
      console.log('Connected to MongoDB (investiq_pro)');
    })
    .catch(() => {
      useMemoryFallback = true;
      console.log('MongoDB connection unavailable -> Running in Fast In-Memory Store Mode');
    });
} else {
  console.log('MONGO_URI not set -> Running in Fast In-Memory Store Mode');
}

let REAL_NSE_BSE_CACHE = {};

async function hydrateStockPrices(stockItems, clock) {
  const results = await Promise.all(
    stockItems.map(async (item) => {
      const cached = REAL_NSE_BSE_CACHE[item.symbol];
      if (cached && (!clock.isOpen || Date.now() - cached.fetchedAt < 10000)) {
        return cached;
      }

      const live = await fetchLiveIndianQuote(item.symbol, item).catch(() => null);
      if (live) {
        const enriched = {
          ...item,
          ...live,
          marketState: clock.status,
          fetchedAt: Date.now(),
        };
        REAL_NSE_BSE_CACHE[item.symbol] = enriched;
        return enriched;
      }

      return (
        cached || {
          ...item,
          price: 0,
          prevClose: 0,
          dayOpen: 0,
          dayHigh: 0,
          dayLow: 0,
          change: 0,
          percent: 0,
          marketState: clock.status,
        }
      );
    })
  );

  return results;
}

async function initializeExchangeData() {
  try {
    await load3000IndianStocks();
    const clock = getIndianMarketStatus();
    await hydrateStockPrices(INDIAN_MASTER_WATCHLIST, clock);
  } catch (err) {
    console.error('Initial exchange load warning:', err.message);
  }
}

initializeExchangeData();

// =========================================================================
// AUTH & ACCOUNT HELPERS
// =========================================================================
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Bearer token required' });
  }
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please login again.' });
  }
}

function findMemoryUserByIdentifier(rawId) {
  const trimmed = String(rawId || '').trim();
  const isEmail = trimmed.includes('@');
  const cleanEmail = isEmail ? trimmed.toLowerCase() : '';
  const cleanMobile = !isEmail ? normalizeMobile(trimmed) : '';

  return memoryUsers.find((u) => {
    if (isEmail) return u.email === cleanEmail;
    return cleanMobile.length === 10 && normalizeMobile(u.mobile) === cleanMobile;
  });
}

async function getOrCreateAccount(userId, name = 'Investor') {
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
    map[h.symbol] = { qty: h.qty, avgPrice: h.avgPrice, category: h.category || 'Stocks' };
  });
  return map;
}

function getLivePriceMap() {
  const map = {};
  Object.values(REAL_NSE_BSE_CACHE).forEach((s) => {
    map[s.symbol] = s.price;
  });
  return map;
}

function applyTradeToAccount(acc, side, symbol, category, qty, execPrice) {
  if (!execPrice || execPrice <= 0) {
    return { ok: false, error: 'Live price unavailable for this symbol right now.' };
  }
  const total = Number((execPrice * qty).toFixed(2));
  if (side === 'BUY') {
    if (acc.balance < total) return { ok: false, error: 'Insufficient Virtual Margin!' };
    acc.balance = Number((acc.balance - total).toFixed(2));
    const existing = acc.holdings.find((h) => h.symbol === symbol);
    if (existing) {
      const newQty = existing.qty + qty;
      const newAvg = (existing.qty * existing.avgPrice + total) / newQty;
      existing.qty = newQty;
      existing.avgPrice = Number(newAvg.toFixed(2));
    } else {
      acc.holdings.push({ symbol, category: category || 'Stocks', qty, avgPrice: execPrice });
    }
    return { ok: true, total };
  }
  if (side === 'SELL') {
    const idx = acc.holdings.findIndex((h) => h.symbol === symbol);
    if (idx === -1 || acc.holdings[idx].qty < qty) {
      return { ok: false, error: 'Not enough shares in holdings!' };
    }
    acc.balance = Number((acc.balance + total).toFixed(2));
    acc.holdings[idx].qty -= qty;
    if (acc.holdings[idx].qty <= 0) acc.holdings.splice(idx, 1);
    return { ok: true, total };
  }
  return { ok: false, error: 'Invalid trade side' };
}

// =========================================================================
// 0. HEALTH CHECK
// =========================================================================
app.get('/', (req, res) => {
  res.json({
    platform: 'InvestIQ Pro',
    status: 'Running',
    totalRegisteredStocks: getAllRegisteredStocks().length,
    marketClock: getIndianMarketStatus(),
    mode: useMemoryFallback ? 'In-Memory' : 'MongoDB',
  });
});

// =========================================================================
// 1. DUAL EMAIL + MOBILE OTP AUTHENTICATION & ADMIN ALERT ENDPOINTS
// =========================================================================
app.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const cleanMobile = normalizeMobile(mobile || '');
    const rawPassword = String(password || '');

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (rawPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 12);

    if (useMemoryFallback) {
      const duplicate = memoryUsers.some(
        (u) => u.email === cleanEmail || normalizeMobile(u.mobile) === cleanMobile
      );
      if (duplicate) {
        return res.status(400).json({ error: 'Email or Mobile Number already registered.' });
      }
      const userId = `user_${Date.now()}`;
      memoryUsers.push({
        userId,
        name: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        password: hashedPassword,
      });
      await getOrCreateAccount(userId, cleanName);

      const userPayload = { userId, name: cleanName, email: cleanEmail, mobile: cleanMobile };
      const otp = generateAndStoreOTP(cleanEmail, userPayload, 'REGISTER');
      const delivery = await sendDualOTPEmailAndMobile({
        toEmail: cleanEmail,
        mobile: cleanMobile,
        userName: cleanName,
        otp,
        mode: 'REGISTER',
      });

      return res.json({
        otpRequired: true,
        identifier: cleanEmail,
        message: `6-Digit OTP sent to Email (${cleanEmail}) & Mobile (+91-${cleanMobile})`,
        devOtpHint: delivery.fallbackMode ? otp : undefined,
      });
    }

    const existing = await User.findOne({ $or: [{ email: cleanEmail }, { mobile: cleanMobile }] });
    if (existing) {
      return res.status(400).json({ error: 'Email or Mobile Number already registered.' });
    }

    const newUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password: hashedPassword,
    });
    const userId = newUser._id.toString();
    await getOrCreateAccount(userId, cleanName);

    const userPayload = { userId, name: cleanName, email: cleanEmail, mobile: cleanMobile };
    const otp = generateAndStoreOTP(cleanEmail, userPayload, 'REGISTER');
    const delivery = await sendDualOTPEmailAndMobile({
      toEmail: cleanEmail,
      mobile: cleanMobile,
      userName: cleanName,
      otp,
      mode: 'REGISTER',
    });

    res.json({
      otpRequired: true,
      identifier: cleanEmail,
      message: `6-Digit OTP sent to Email (${cleanEmail}) & Mobile (+91-${cleanMobile})`,
      devOtpHint: delivery.fallbackMode ? otp : undefined,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login accepts EITHER Email OR 10-Digit Mobile Number
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { identifier, email, mobile, password } = req.body || {};
    const rawId = String(identifier || email || mobile || '').trim();
    const rawPassword = String(password || '');

    if (!rawId || !rawPassword) {
      return res.status(400).json({ error: 'Enter your Email or Mobile Number and Password.' });
    }

    const isEmail = rawId.includes('@');
    const cleanEmail = isEmail ? rawId.toLowerCase() : '';
    const cleanMobile = !isEmail ? normalizeMobile(rawId) : '';

    if (!isEmail && cleanMobile.length !== 10) {
      return res.status(400).json({ error: 'Enter a valid Email or 10-digit Mobile Number.' });
    }

    let matchedUser = null;
    if (useMemoryFallback) {
      const user = findMemoryUserByIdentifier(rawId);
      if (!user) {
        return res.status(401).json({ error: 'Account not found. Please click Register Free first.' });
      }
      const passwordOk = await bcrypt.compare(rawPassword, user.password);
      if (!passwordOk) {
        return res.status(401).json({ error: 'Incorrect password. Please try again.' });
      }
      matchedUser = {
        userId: user.userId,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      };
    } else {
      const user = await User.findOne(isEmail ? { email: cleanEmail } : { mobile: cleanMobile });
      if (!user) {
        return res.status(401).json({ error: 'Account not found. Please click Register Free first.' });
      }
      const passwordOk = await bcrypt.compare(rawPassword, user.password);
      if (!passwordOk) {
        return res.status(401).json({ error: 'Incorrect password. Please try again.' });
      }
      matchedUser = {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      };
    }

    const otpKey = matchedUser.email;
    const otp = generateAndStoreOTP(otpKey, matchedUser, 'LOGIN');
    const delivery = await sendDualOTPEmailAndMobile({
      toEmail: matchedUser.email,
      mobile: matchedUser.mobile,
      userName: matchedUser.name,
      otp,
      mode: 'LOGIN',
    });

    res.json({
      otpRequired: true,
      identifier: otpKey,
      message: `6-Digit OTP sent to ${matchedUser.email} & +91-${matchedUser.mobile}`,
      devOtpHint: delivery.fallbackMode ? otp : undefined,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/verify-otp', authLimiter, async (req, res) => {
  try {
    const { identifier, email, otp } = req.body || {};
    const key = String(identifier || email || '').trim();
    const check = verifyStoredOTP(key, otp || '');
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }

    const { userPayload, mode } = check;
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress;

    await sendAdminLoginAlert({
      userName: userPayload.name,
      userEmail: userPayload.email,
      userMobile: userPayload.mobile,
      ipAddress,
      eventType: mode,
    });

    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: userPayload });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =========================================================================
// 2. 5,250+ NSE & BSE PAGINATED DIRECTORY + LIVE HYDRATION ENDPOINTS
// =========================================================================
app.get('/api/market/status', (req, res) => {
  res.json(getIndianMarketStatus());
});

app.get('/api/market/stocks', async (req, res) => {
  try {
    const clock = getIndianMarketStatus();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(10, parseInt(req.query.limit || '50', 10)));
    const exchange = (req.query.exchange || 'ALL').toUpperCase();
    const q = (req.query.q || '').toLowerCase().trim();

    let allStocks = getAllRegisteredStocks();
    if (allStocks.length === 0) {
      allStocks = await load3000IndianStocks();
    }

    let filtered = allStocks;
    if (exchange === 'NSE' || exchange === 'BSE') {
      filtered = filtered.filter((s) => s.exchange === exchange);
    }
    if (q) {
      filtered = filtered.filter(
        (s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
      );
    }

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const start = (page - 1) * limit;
    const pageSlice = filtered.slice(start, start + limit);

    const hydratedStocks = await hydrateStockPrices(pageSlice, clock);

    res.json({
      marketClock: clock,
      page,
      limit,
      totalCount,
      totalPages,
      stocks: hydratedStocks,
    });
  } catch {
    res.json({
      marketClock: getIndianMarketStatus(),
      page: 1,
      limit: 50,
      totalCount: 0,
      totalPages: 1,
      stocks: [],
    });
  }
});

app.get('/api/market/search', async (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json({ results: [] });

  const clock = getIndianMarketStatus();
  const registryMatches = getAllRegisteredStocks()
    .filter((s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
    .slice(0, 20);

  if (registryMatches.length > 0) {
    const hydrated = await hydrateStockPrices(registryMatches, clock);
    return res.json({ results: hydrated });
  }

  try {
    const searchRes = await yahooFinance.search(q, { quotesCount: 20, newsCount: 0 });
    const indianQuotes = (searchRes?.quotes || [])
      .filter(
        (item) =>
          item.symbol &&
          (item.symbol.endsWith('.NS') || item.symbol.endsWith('.BO')) &&
          item.quoteType === 'EQUITY'
      )
      .slice(0, 12)
      .map((item) => ({
        symbol: item.symbol,
        name: item.shortname || item.longname || item.symbol,
        exchange: item.symbol.endsWith('.BO') ? 'BSE' : 'NSE',
        sector: 'Indian Equity',
        category: item.symbol.endsWith('.BO') ? 'BSE Shares' : 'NSE Stocks',
      }));

    const hydrated = await hydrateStockPrices(indianQuotes, clock);
    res.json({ results: hydrated });
  } catch {
    res.json({ results: [] });
  }
});

app.get('/api/market/:symbol/candles', async (req, res) => {
  const { symbol } = req.params;
  try {
    const period2 = new Date();
    const period1 = new Date();
    period1.setDate(period2.getDate() - 90);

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
        sma20: Number((((q.open + q.close) / 2) * 0.992).toFixed(2)),
      }));

    res.json({
      symbol,
      candles,
      marketClock: getIndianMarketStatus(),
      source: 'OFFICIAL_NSE_BSE_HISTORY',
    });
  } catch {
    res.json({
      symbol,
      candles: [],
      marketClock: getIndianMarketStatus(),
      source: 'FALLBACK_HISTORY',
    });
  }
});

app.get('/api/market/:symbol', async (req, res) => {
  const { symbol } = req.params;
  const clock = getIndianMarketStatus();

  if (REAL_NSE_BSE_CACHE[symbol] && !clock.isOpen) {
    return res.json({
      ...REAL_NSE_BSE_CACHE[symbol],
      marketClock: clock,
      source: 'NSE_BSE_OFFICIAL_CLOSE',
    });
  }

  const quoteObj = await fetchLiveIndianQuote(symbol).catch(() => null);
  if (quoteObj) {
    REAL_NSE_BSE_CACHE[symbol] = { ...quoteObj, fetchedAt: Date.now() };
    return res.json({
      ...quoteObj,
      marketClock: clock,
      source: clock.isOpen ? quoteObj.feedProvider : 'NSE_BSE_OFFICIAL_CLOSE',
    });
  }

  if (REAL_NSE_BSE_CACHE[symbol]) return res.json(REAL_NSE_BSE_CACHE[symbol]);
  res.json({ symbol, price: 0, marketClock: clock, source: 'UNAVAILABLE' });
});

// =========================================================================
// 3. 4 INDEPENDENT AI ENGINES + DEEP EQUITY & GEMINI AI COPILOT
// =========================================================================
app.post('/api/ai/analyst', async (req, res) => {
  try {
    const { symbol = 'RELIANCE.NS' } = req.body || {};
    const report = await runAIStockAnalyst(symbol);
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/ai/risk', authMiddleware, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const acc = await getOrCreateAccount(userId, name);
    const report = runAIRiskAnalyst(acc, getLivePriceMap());
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/ai/sentiment', async (req, res) => {
  try {
    const { symbol = 'RELIANCE.NS' } = req.body || {};
    const registeredSymbols = getAllRegisteredStocks().map((s) => s.symbol);
    const report = await runNewsSentimentEngine(symbol, registeredSymbols);
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/ai/ml-evaluate', async (req, res) => {
  try {
    const report = await runMLStrategyEvaluator(req.body || {});
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/ai/copilot', async (req, res) => {
  try {
    const { prompt, apiKey } = req.body || {};
    const [indianIndices, globalData, commodityData] = await Promise.all([
      fetchIndianIndicesBoard().catch(() => []),
      fetchGlobalMarketsAndBriefing().catch(() => ({ indices: [] })),
      fetchDeepCommodities().catch(() => ({ commodities: [] })),
    ]);

    let userAccount = { balance: 200000, holdings: [] };
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        userAccount = await getOrCreateAccount(decoded.userId, decoded.name);
      } catch {
        // Guest query still works
      }
    }

    const result = await runOmniscientFinancialAI({
      prompt,
      apiKey,
      marketClock: getIndianMarketStatus(),
      indianIndices,
      globalIndices: globalData.indices || [],
      commodities: commodityData.commodities || [],
      userAccount,
    });

    res.json(result);
  } catch (err) {
    res.json({
      engine: 'InvestIQ Intelligence Engine',
      reply: `Unable to fetch live response (${err.message}). Please try again.`,
    });
  }
});

// =========================================================================
// 4. INDIAN INDICES, GLOBAL MARKETS, WORLD NEWS, DEEP COMMODITIES & DEEP MF/SIP
// =========================================================================
app.get('/api/intelligence/indian-indices', async (req, res) => {
  try {
    const indices = await fetchIndianIndicesBoard();
    res.json({ marketClock: getIndianMarketStatus(), indices });
  } catch {
    res.json({ marketClock: getIndianMarketStatus(), indices: [] });
  }
});

app.get('/api/intelligence/global', async (req, res) => {
  try {
    const data = await fetchGlobalMarketsAndBriefing();
    res.json(data);
  } catch {
    res.json({
      timestamp: new Date().toISOString(),
      source: 'Fallback Cache',
      marketMoodMeter: { score: 50, label: 'NEUTRAL / BALANCED' },
      indices: [],
      scenarios: {
        bullish: 'Watching key global index breakouts.',
        neutral: 'Consolidating near support levels.',
        bearish: 'Monitoring global bond yields and crude oil.',
      },
      disclaimer: 'Educational scenario analysis only.',
    });
  }
});

app.get('/api/intelligence/world-news', async (req, res) => {
  try {
    const region = (req.query.region || 'ALL').toUpperCase();
    const feed = await fetchAutoWorldNewsFeed(region);
    res.json(feed);
  } catch {
    res.json({
      updatedAt: new Date().toLocaleTimeString('en-IN'),
      totalCaptured: 0,
      articles: [],
    });
  }
});

app.get('/api/intelligence/commodities', async (req, res) => {
  try {
    const data = await fetchDeepCommodities();
    res.json(data);
  } catch {
    res.json({
      timestamp: new Date().toISOString(),
      source: 'Commodity Fallback',
      commodities: [],
    });
  }
});

app.get('/api/intelligence/mutual-funds', async (req, res) => {
  try {
    const { monthlySip, years, expectedReturnPct, stepUpPct } = req.query;
    const data = await fetchDeepMutualFundsAndSIP({
      monthlySip,
      years,
      expectedReturnPct,
      stepUpPct,
    });
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =========================================================================
// 5. ACCOUNT & ORDERS ENDPOINTS
// =========================================================================
app.get('/api/account', authMiddleware, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const acc = await getOrCreateAccount(userId, name);
    const orders = useMemoryFallback
      ? memoryOrders[userId] || []
      : await Order.find({ userId }).sort({ createdAt: -1 });
    res.json({ balance: acc.balance, holdings: formatHoldingsMap(acc.holdings), orders });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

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
      await Account.findOneAndUpdate({ userId }, { balance: 200000, holdings: [] }, { upsert: true });
      await Order.deleteMany({ userId });
    }
    res.json({ balance: 200000, holdings: {}, orders: [] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/orders', authMiddleware, validateTradeSecurity, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const { side, symbol, category = 'Stocks', qty, price, orderType = 'MARKET', triggerPrice } =
      req.body;

    const acc = await getOrCreateAccount(userId, name);
    const liveQuote = await fetchLiveIndianQuote(symbol).catch(() => null);
    const officialPrice = liveQuote?.price || REAL_NSE_BSE_CACHE[symbol]?.price || Number(price);

    const timestamp = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    if (orderType === 'MARKET') {
      const result = applyTradeToAccount(acc, side, symbol, category, Number(qty), officialPrice);
      if (!result.ok) return res.status(400).json({ error: result.error });

      const newOrder = {
        orderId: `ORD-${Date.now().toString().slice(-5)}`,
        userId,
        symbol,
        category,
        side,
        orderType: 'MARKET',
        qty: Number(qty),
        price: officialPrice,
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
        message: `${side} executed @ official price ₹${officialPrice}`,
        balance: acc.balance,
        holdings: formatHoldingsMap(acc.holdings),
        orders: allOrders,
      });
    }

    const target = Number(triggerPrice);
    const pendingOrder = {
      orderId: `ORD-${Date.now().toString().slice(-5)}`,
      userId,
      symbol,
      category,
      side,
      orderType,
      qty: Number(qty),
      price: target,
      triggerPrice: target,
      total: Number((target * Number(qty)).toFixed(2)),
      status: 'PENDING',
      time: timestamp,
    };

    if (!useMemoryFallback) await Order.create(pendingOrder);
    else {
      if (!memoryOrders[userId]) memoryOrders[userId] = [];
      memoryOrders[userId].unshift(pendingOrder);
    }

    const allOrders = useMemoryFallback
      ? memoryOrders[userId]
      : await Order.find({ userId }).sort({ createdAt: -1 });

    res.json({
      message: `${side} ${orderType} order queued @ ₹${target}`,
      balance: acc.balance,
      holdings: formatHoldingsMap(acc.holdings),
      orders: allOrders,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/orders/:id', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    if (useMemoryFallback) {
      const ord = (memoryOrders[userId] || []).find((o) => o.orderId === id && o.status === 'PENDING');
      if (ord) ord.status = 'CANCELLED';
    } else {
      await Order.findOneAndUpdate({ userId, orderId: id, status: 'PENDING' }, { status: 'CANCELLED' });
    }
    const orders = useMemoryFallback
      ? memoryOrders[userId] || []
      : await Order.find({ userId }).sort({ createdAt: -1 });
    res.json({ message: `Order ${id} cancelled`, orders });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =========================================================================
// 6. REAL-TIME WEBSOCKET BROADCASTER
// =========================================================================
wss.on('connection', async (ws) => {
  try {
    const clock = getIndianMarketStatus();
    const topTicks = await hydrateStockPrices(INDIAN_MASTER_WATCHLIST.slice(0, 25), clock);
    ws.send(
      JSON.stringify({
        type: 'MARKET_TICK',
        marketClock: clock,
        ticks: topTicks,
      })
    );
  } catch {
    // Ignore transient WS send errors
  }
});

setInterval(async () => {
  try {
    const clock = getIndianMarketStatus();
    if (!clock.isOpen) return;

    const topTicks = await hydrateStockPrices(INDIAN_MASTER_WATCHLIST.slice(0, 25), clock);
    const payload = JSON.stringify({
      type: 'MARKET_TICK',
      marketClock: clock,
      ticks: topTicks,
    });

    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(payload);
      }
    });
  } catch {
    // Keep interval alive
  }
}, 4000);

server.listen(PORT, () => {
  console.log(`InvestIQ Pro Server running on http://localhost:${PORT}`);
});
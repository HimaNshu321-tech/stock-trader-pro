import { useState, useEffect, useMemo } from 'react';
import StockChart from './components/StockChart';
import OrderPanel from './components/OrderPanel';
import AuthModal from './components/AuthModal';
import LandingPage from './components/LandingPage';
import Trade3DBackground from './components/Trade3DBackground';
import AISuiteHub from './components/AISuiteHub';
import {
  GlobalIntelligenceView,
  CommodityIntelligenceView,
  MutualFundsSIPView,
} from './components/InvestIQModules';
import { LiveWorldNewsView, InvestorProfileView } from './components/NewsAndProfileViews';
import { useMarketSocket } from './hooks/useMarketSocket';
import { ALL_ASSETS, generateChartData } from './data/marketData';
import {
  LayoutDashboard,
  Radio,
  ArrowLeftRight,
  Radar,
  CopyCheck,
  BookOpen,
  Newspaper,
  Trophy,
  Globe,
  Coins,
  Landmark,
  UserCircle,
  Bell,
  Search,
  TrendingUp,
  RefreshCw,
  LogOut,
  CheckCircle2,
  Clock,
  XCircle,
  PieChart,
  Send,
  X,
  Lock,
  Activity,
  Sparkles,
  KeyRound,
  Languages,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const UI_TEXT = {
  EN: {
    cmdCenter: 'Command Center',
    stocks: 'Stocks (3,250+)',
    globalIntel: 'Global Intelligence',
    mutualFunds: 'Mutual Funds & SIP',
    commodities: 'Commodity Intel',
    paperTrading: 'Paper Trading',
    riskRadar: 'Risk Intelligence',
    portfolioTwin: 'Portfolio Twin',
    journal: 'Trading Journal',
    worldNews: 'Live World News',
    arena: 'Trading Arena',
    profile: 'Profile & Wallet',
    virtualMargin: 'Paper Virtual Margin',
    realWallet: 'Real Cash Wallet',
    searchPlaceholder: 'Search 3,250+ NSE & BSE shares (e.g. TCS, RELIANCE, ZOMATO, SUZLON)...',
    benchmarkTitle: 'Indian Benchmark Indices (NSE & BSE)',
    paperHubTitle: 'Dedicated Paper Trading Terminal (Virtual Margin Only)',
    paperHubSub: 'Practice Buy & Sell orders safely—only your ₹2,00,000 Virtual Margin is used here.',
  },
  HI: {
    cmdCenter: 'कमांड सेंटर (होम)',
    stocks: 'शेयर बाज़ार (3,250+)',
    globalIntel: 'ग्लोबल मार्केट्स',
    mutualFunds: 'म्यूचुअल फंड और SIP',
    commodities: 'कमोडिटी (सोना/क्रूड)',
    paperTrading: 'पेपर ट्रेडिंग (वर्चुअल)',
    riskRadar: 'रिस्क इंटेलिजेंस',
    portfolioTwin: 'पोर्टफोलियो ट्विन',
    journal: 'ट्रेडिंग जर्नल',
    worldNews: 'लाइव वर्ल्ड न्यूज़',
    arena: 'ट्रेडिंग एरिना',
    profile: 'प्रोफ़ाइल और फंड्स',
    virtualMargin: 'पेपर वर्चुअल मार्जिन',
    realWallet: 'रियल कैश वॉलेट',
    searchPlaceholder: '3,250+ NSE और BSE शेयर खोजें (जैसे TCS, RELIANCE, ZOMATO)...',
    benchmarkTitle: 'भारतीय बेंचमार्क इंडेक्स (NSE और BSE)',
    paperHubTitle: 'पेपर ट्रेडिंग टर्मिनल (केवल वर्चुअल मनी)',
    paperHubSub: 'बिना असली जोखिम के Buy और Sell करें—यहाँ केवल आपका वर्चुअल बैलेंस उपयोग होता है।',
  },
};

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('investiq_lang') || 'EN');
  const t = UI_TEXT[lang] || UI_TEXT.EN;

  const toggleLanguage = () => {
    const next = lang === 'EN' ? 'HI' : 'EN';
    setLang(next);
    localStorage.setItem('investiq_lang', next);
  };

  const [token, setToken] = useState(() => localStorage.getItem('tp_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tp_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authView, setAuthView] = useState(null);
  const [marketData, setMarketData] = useState({
    ...ALL_ASSETS,
    'BSE Shares': [],
  });
  const [marketClock, setMarketClock] = useState({
    isOpen: false,
    status: 'CHECKING',
    istTime: '',
    reason: 'Syncing NSE/BSE Market Clock...',
  });

  const [indianIndices, setIndianIndices] = useState([]);
  const [globalIndices, setGlobalIndices] = useState([]);
  const [homeQuickTab, setHomeQuickTab] = useState('INDIA_OVERVIEW');

  const [activeNav, setActiveNav] = useState('Dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE.NS');
  const [timeframe, setTimeframe] = useState('1D');

  const [realChartHistory, setRealChartHistory] = useState([]);
  const [feedSource, setFeedSource] = useState('NSE_BSE_OFFICIAL_CLOSE');

  const [searchQuery, setSearchQuery] = useState('');
  const [marketPage, setMarketPage] = useState(1);
  const [marketTotalPages, setMarketTotalPages] = useState(1);
  const [marketTotalCount, setMarketTotalCount] = useState(3250);
  const [exchangeFilter, setExchangeFilter] = useState('ALL');
  const [paginatedStocks, setPaginatedStocks] = useState([]);
  const [loadingPage, setLoadingPage] = useState(false);

  // Separate Virtual Paper Trading Balance vs Real-Style Profile Wallet
  const [balance, setBalance] = useState(200000);
  const [holdings, setHoldings] = useState({});
  const [orders, setOrders] = useState([]);

  const [realWalletBalance, setRealWalletBalance] = useState(() => {
    const saved = localStorage.getItem('investiq_real_wallet');
    return saved ? Number(saved) : 50000;
  });
  const [walletTransactions, setWalletTransactions] = useState(() => {
    const saved = localStorage.getItem('investiq_wallet_txs');
    return saved ? JSON.parse(saved) : [];
  });

  const handleAddRealFunds = (amount, method) => {
    const updated = Number((realWalletBalance + amount).toFixed(2));
    setRealWalletBalance(updated);
    localStorage.setItem('investiq_real_wallet', String(updated));
    const tx = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      type: 'DEPOSIT',
      amount,
      method,
      time: new Date().toLocaleString('en-IN'),
    };
    const nextTxs = [tx, ...walletTransactions];
    setWalletTransactions(nextTxs);
    localStorage.setItem('investiq_wallet_txs', JSON.stringify(nextTxs));
  };

  const handleWithdrawRealFunds = (amount, bankName) => {
    if (amount > realWalletBalance) return false;
    const updated = Number((realWalletBalance - amount).toFixed(2));
    setRealWalletBalance(updated);
    localStorage.setItem('investiq_real_wallet', String(updated));
    const tx = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      type: 'WITHDRAW',
      amount,
      method: bankName,
      time: new Date().toLocaleString('en-IN'),
    };
    const nextTxs = [tx, ...walletTransactions];
    setWalletTransactions(nextTxs);
    localStorage.setItem('investiq_wallet_txs', JSON.stringify(nextTxs));
    return true;
  };

  const [toastMsg, setToastMsg] = useState('');

  // Notification Bell State
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'InvestIQ Pro Connected',
      desc: '3,250+ NSE/BSE stocks, Paper Trading Ledger & Real Wallet active.',
      time: 'Just now',
      unread: true,
    },
  ]);

  // Direct Google Gemini AI Access Widget State
  const [geminiOpen, setGeminiOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('investiq_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [geminiInput, setGeminiInput] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiMessages, setGeminiMessages] = useState([
    {
      role: 'bot',
      engine: 'Google Gemini AI + Live Market Engine',
      text: 'Ask about any NSE/BSE company (e.g. "Analyze TCS" or "RELIANCE details") for Breakout levels, Buying Zone, Stop-Loss, Pros/Cons & 7-Day News!',
    },
  ]);

  const saveGeminiApiKey = (val) => {
    setGeminiKey(val);
    localStorage.setItem('investiq_gemini_key', val.trim());
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setNotifications((prev) => [
      {
        id: Date.now(),
        title: 'Execution Alert',
        desc: msg,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        unread: true,
      },
      ...prev.slice(0, 14),
    ]);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem('tp_token');
    localStorage.removeItem('tp_user');
    setToken(null);
    setUser(null);
    setAuthView(null);
    setBalance(200000);
    setHoldings({});
    setOrders([]);
  };

  const syncAccountData = () => {
    if (!token) return;
    fetch(`${API_BASE}/account`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          handleLogout();
          throw new Error('Unauthorized');
        }
        return res.json();
      })
      .then((data) => {
        if (data.balance !== undefined) setBalance(data.balance);
        if (data.holdings) setHoldings(data.holdings);
        if (data.orders) setOrders(data.orders);
      })
      .catch(() => {});
  };

  const applyRealIndianStocks = (realStocks, clock) => {
    if (clock) {
      setMarketClock(clock);
      setFeedSource(clock.isOpen ? 'NSE_BSE_LIVE_FEED' : 'NSE_BSE_OFFICIAL_CLOSE');
    }
    if (!Array.isArray(realStocks) || realStocks.length === 0) return;

    const nseList = realStocks.filter((s) => s.exchange !== 'BSE');
    const bseList = realStocks.filter((s) => s.exchange === 'BSE');

    setMarketData((prev) => {
      const nseMap = {};
      nseList.forEach((s) => {
        nseMap[s.symbol] = s;
      });

      const mergedNSE = prev.Stocks.map((item) =>
        nseMap[item.symbol] ? { ...item, ...nseMap[item.symbol], exchange: 'NSE' } : item
      );
      nseList.forEach((rs) => {
        if (!mergedNSE.some((s) => s.symbol === rs.symbol)) {
          mergedNSE.push(rs);
        }
      });

      const bseMap = {};
      (prev['BSE Shares'] || []).forEach((item) => {
        bseMap[item.symbol] = item;
      });
      bseList.forEach((bs) => {
        bseMap[bs.symbol] = bs;
      });

      return {
        ...prev,
        Stocks: mergedNSE,
        'BSE Shares': Object.values(bseMap),
      };
    });
  };

  useEffect(() => {
    if (!token) return;
    syncAccountData();

    const loadBoards = () => {
      fetch(`${API_BASE}/intelligence/indian-indices`)
        .then((res) => res.json())
        .then((d) => {
          if (d.marketClock) setMarketClock(d.marketClock);
          if (Array.isArray(d.indices)) setIndianIndices(d.indices);
        })
        .catch(() => {});

      fetch(`${API_BASE}/intelligence/global`)
        .then((res) => res.json())
        .then((d) => {
          if (Array.isArray(d.indices)) {
            setGlobalIndices(d.indices.filter((i) => i.region !== 'India'));
          }
        })
        .catch(() => {});
    };

    loadBoards();
    const boardTimer = setInterval(loadBoards, 15000);
    return () => clearInterval(boardTimer);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    setLoadingPage(true);

    const params = new URLSearchParams({
      page: String(marketPage),
      limit: '50',
      exchange: exchangeFilter,
      q: searchQuery.trim(),
    });

    fetch(`${API_BASE}/market/stocks?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.marketClock) setMarketClock(data.marketClock);
        if (Array.isArray(data.stocks)) {
          setPaginatedStocks(data.stocks);
          setMarketTotalPages(data.totalPages || 1);
          setMarketTotalCount(data.totalCount || data.stocks.length);
          applyRealIndianStocks(data.stocks, data.marketClock);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingPage(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token, marketPage, exchangeFilter, searchQuery]);

  const { wsConnected } = useMarketSocket({
    enabled: Boolean(token),
    onMarketTick: (ticks, clock) => {
      applyRealIndianStocks(ticks, clock);
    },
    onOrderExecuted: (order) => {
      showToast(`Paper Order Executed: ${order.side} ${order.qty} ${order.symbol} @ ₹${order.price}`);
      syncAccountData();
    },
  });

  useEffect(() => {
    if (!selectedSymbol || !token) return;
    let isMounted = true;

    Promise.all([
      fetch(`${API_BASE}/market/${encodeURIComponent(selectedSymbol)}`),
      fetch(`${API_BASE}/market/${encodeURIComponent(selectedSymbol)}/candles`),
    ])
      .then(async ([dRes, cRes]) => {
        if (dRes.ok) {
          const d = await dRes.json();
          if (isMounted && d.marketClock) {
            setMarketClock(d.marketClock);
            setFeedSource(
              d.source || (d.marketClock.isOpen ? 'NSE_BSE_LIVE_FEED' : 'NSE_BSE_OFFICIAL_CLOSE')
            );
          }
        }
        if (cRes.ok) {
          const cData = await cRes.json();
          if (isMounted && cData.candles?.length > 0) {
            setRealChartHistory(cData.candles);
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [selectedSymbol, token]);

  const selectedStock = useMemo(() => {
    for (const cat of Object.keys(marketData)) {
      const found = marketData[cat].find((item) => item.symbol === selectedSymbol);
      if (found) return found;
    }
    const fromPage = paginatedStocks.find((item) => item.symbol === selectedSymbol);
    if (fromPage) return fromPage;
    return marketData.Stocks[0];
  }, [marketData, selectedSymbol, paginatedStocks]);

  const fallbackChartData = useMemo(
    () => generateChartData(selectedStock.price || 1500),
    [selectedSymbol]
  );

  const liveChartData = useMemo(() => {
    const base = realChartHistory.length > 0 ? realChartHistory : fallbackChartData;
    if (base.length === 0) return [];
    const copy = [...base];
    const last = { ...copy[copy.length - 1] };
    if (selectedStock.price > 0) {
      last.close = selectedStock.price;
      last.high = Math.max(last.high, selectedStock.price);
      last.low = Math.min(last.low, selectedStock.price);
    }
    copy[copy.length - 1] = last;
    return copy;
  }, [realChartHistory, fallbackChartData, selectedStock]);

  const activeTopTickerItems = useMemo(() => {
    const indiaTicks = marketData.Stocks.filter((s) => s.price > 0)
      .slice(0, 6)
      .map((s) => ({
        id: s.symbol,
        label: s.symbol.replace('.NS', '').replace('.BO', ''),
        priceText: `₹${s.price}`,
        percent: s.percent || 0,
        isIndianStock: true,
        symbol: s.symbol,
      }));

    const globalTicks = globalIndices
      .filter((g) => g.price > 0)
      .map((g) => ({
        id: g.symbol,
        label: g.name,
        priceText: g.symbol === 'INR=X' ? `₹${g.price}` : `${g.price.toLocaleString('en-US')}`,
        percent: g.percent || 0,
        isIndianStock: false,
      }));

    if (marketClock.isOpen) {
      return [...indiaTicks, ...globalTicks];
    }
    return globalTicks;
  }, [marketClock.isOpen, marketData.Stocks, globalIndices]);

  const handleSendGeminiChat = async (customPrompt) => {
    const query = (customPrompt || geminiInput).trim();
    if (!query) return;
    setGeminiMessages((prev) => [...prev, { role: 'user', text: query }]);
    setGeminiInput('');
    setGeminiLoading(true);

    try {
      const res = await fetch(`${API_BASE}/ai/copilot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: query, apiKey: geminiKey }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.requiresKey) {
          setShowKeyInput(true);
        }
        setGeminiMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            engine: data.engine || 'Google Gemini AI',
            text: data.reply,
          },
        ]);
      } else {
        setGeminiMessages((prev) => [
          ...prev,
          { role: 'bot', text: data.error || 'Unable to reach Gemini service.' },
        ]);
      }
    } catch {
      setGeminiMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Ensure backend server is running to connect to Google Gemini.' },
      ]);
    } finally {
      setGeminiLoading(false);
    }
  };

  const openInSimulator = (symbol) => {
    setSelectedSymbol(symbol);
    setActiveNav('Trade Simulator');
  };

  // Reliable Paper Trading Buy & Sell Execution (Uses ONLY Virtual Paper Margin)
  const handleExecuteTrade = async (
    side,
    stock,
    qty,
    orderType = 'MARKET',
    triggerPrice = null
  ) => {
    const safePrice = stock.price > 0 ? stock.price : Number(triggerPrice) || 1500;
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          side,
          symbol: stock.symbol,
          category: stock.category || 'Stocks',
          qty: Number(qty),
          price: safePrice,
          orderType,
          triggerPrice: triggerPrice ? Number(triggerPrice) : safePrice,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBalance(data.balance);
        setHoldings(data.holdings);
        setOrders(data.orders);
        showToast(data.message || `Paper ${side} executed successfully!`);
      } else {
        showToast(data.error || 'Order rejected');
      }
    } catch {
      showToast('Backend connection failed.');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.orders) {
        setOrders(data.orders);
        showToast(`Order ${orderId} cancelled`);
      }
    } catch {
      showToast('Unable to cancel order');
    }
  };

  const handleResetAccount = async () => {
    try {
      const res = await fetch(`${API_BASE}/account/reset`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setBalance(data.balance);
        setHoldings(data.holdings);
        setOrders(data.orders);
        showToast('Paper Virtual Margin reset to ₹2,00,000');
      }
    } catch {
      showToast('Reset failed');
    }
  };

  if (!token) {
    if (authView) {
      return (
        <AuthModal
          initialMode={authView}
          onBack={() => setAuthView(null)}
          onAuthSuccess={(newToken, newUser) => {
            setToken(newToken);
            setUser(newUser);
            setAuthView(null);
          }}
        />
      );
    }
    return <LandingPage onOpenAuth={(mode) => setAuthView(mode)} />;
  }

  const getLivePrice = (sym, fallback) => {
    for (const cat of Object.keys(marketData)) {
      const found = marketData[cat].find((item) => item.symbol === sym);
      if (found && found.price > 0) return found.price;
    }
    const inPage = paginatedStocks.find((item) => item.symbol === sym);
    if (inPage && inPage.price > 0) return inPage.price;
    return fallback;
  };

  const currentHoldingQty = holdings[selectedStock.symbol]?.qty || 0;

  const totalInvested = Object.values(holdings).reduce(
    (acc, item) => acc + item.avgPrice * item.qty,
    0
  );
  const totalCurrentVal = Object.entries(holdings).reduce(
    (acc, [sym, item]) => acc + getLivePrice(sym, item.avgPrice) * item.qty,
    0
  );
  const totalPnL = Number((totalCurrentVal - totalInvested).toFixed(2));
  const totalPnLPct =
    totalInvested > 0 ? Number(((totalPnL / totalInvested) * 100).toFixed(2)) : 0;

  const navItems = [
    { id: 'Dashboard', label: t.cmdCenter, icon: LayoutDashboard },
    { id: 'Live Markets', label: t.stocks, icon: Radio },
    { id: 'Trade Simulator', label: t.paperTrading, icon: ArrowLeftRight },
    { id: 'Global Markets', label: t.globalIntel, icon: Globe },
    { id: 'Mutual Funds & SIP', label: t.mutualFunds, icon: Landmark },
    { id: 'Commodities', label: t.commodities, icon: Coins },
    { id: 'Risk Radar', label: t.riskRadar, icon: Radar },
    { id: 'Portfolio Twin', label: t.portfolioTwin, icon: CopyCheck },
    { id: 'Trading Journal', label: t.journal, icon: BookOpen },
    { id: 'Market Intelligence', label: t.worldNews, icon: Newspaper },
    { id: 'Trading Arena', label: t.arena, icon: Trophy },
    { id: 'Profile', label: t.profile, icon: UserCircle },
  ];

  const allocationColors = ['#10b981', '#38bdf8', '#f43f5e', '#a78bfa', '#94a3b8'];
  const allocationList = Object.entries(holdings).map(([sym, item], idx) => {
    const val = getLivePrice(sym, item.avgPrice) * item.qty;
    const pct = totalCurrentVal > 0 ? Number(((val / totalCurrentVal) * 100).toFixed(1)) : 0;
    return {
      symbol: sym.replace('.NS', '').replace('.BO', ''),
      value: val,
      pct,
      color: allocationColors[idx % allocationColors.length],
    };
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex relative">
      <Trade3DBackground />

      {/* ==================== LEFT SIDEBAR (CLEAN ZERODHA / GROWW PALETTE) ==================== */}
      <aside className="w-20 lg:w-64 shrink-0 glass-card border-r border-white/10 flex flex-col justify-between sticky top-0 h-screen z-30 overflow-y-auto">
        <div>
          <div
            onClick={() => setActiveNav('Dashboard')}
            className="h-16 px-4 flex items-center gap-3 border-b border-white/10 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="hidden lg:block">
              <span className="text-base font-bold text-white tracking-tight block leading-none">
                InvestIQ <span className="text-emerald-400">Pro</span>
              </span>
              <span className="text-[10px] font-medium text-slate-400 tracking-wide">
                NSE • BSE • GLOBAL
              </span>
            </div>
          </div>

          <nav className="p-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-400'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="hidden lg:block rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2">
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase">{t.virtualMargin}</p>
              <p className="text-sm font-bold text-sky-400">
                ₹{balance.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="pt-1.5 border-t border-white/10">
              <p className="text-[10px] font-medium text-slate-400 uppercase">{t.realWallet}</p>
              <p className="text-sm font-bold text-emerald-400">
                ₹{realWalletBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>
      </aside>

      {/* ==================== MAIN WORKSPACE AREA ==================== */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top Ticker Ribbon */}
        <div className="h-10 bg-slate-950/95 border-b border-white/10 px-4 flex items-center justify-between gap-3 text-[11px] font-semibold whitespace-nowrap overflow-hidden">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 shrink-0">
            {marketClock.isOpen ? 'INDIA + GLOBAL LIVE' : 'GLOBAL LIVE FEED'}
          </span>

          <div className="flex-1 overflow-hidden">
            <marquee behavior="scroll" direction="left" scrollamount="5" className="w-full">
              <span className="inline-flex items-center gap-8">
                {activeTopTickerItems.map((item) => {
                  const isPos = item.percent >= 0;
                  return (
                    <button
                      key={item.id}
                      onClick={() =>
                        item.isIndianStock
                          ? openInSimulator(item.symbol)
                          : setActiveNav('Global Markets')
                      }
                      className="inline-flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
                    >
                      <span className="text-slate-100 font-bold">{item.label}</span>
                      <span className="text-slate-300">{item.priceText}</span>
                      <span className={isPos ? 'text-emerald-400' : 'text-rose-400'}>
                        {isPos ? `▲ +${item.percent}%` : `▼ ${item.percent}%`}
                      </span>
                    </button>
                  );
                })}
              </span>
            </marquee>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              title={marketClock.reason}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-bold ${
                marketClock.isOpen
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 border border-white/10'
              }`}
            >
              {marketClock.isOpen ? (
                <>
                  <Activity className="w-3 h-3 animate-pulse" />
                  INDIA OPEN ({marketClock.istTime})
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" />
                  INDIA CLOSED • GLOBAL ONLY
                </>
              )}
            </span>

            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                wsConnected ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {wsConnected ? 'WS ON' : 'WS OFF'}
            </span>
          </div>
        </div>

        {/* Main Header with Language Switcher (English / हिंदी), Search & Profile */}
        <header className="h-14 glass-card border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="relative w-full max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setMarketPage(1);
                if (activeNav === 'Dashboard' && e.target.value.trim()) {
                  setActiveNav('Live Markets');
                }
              }}
              placeholder={t.searchPlaceholder}
              className="w-full bg-slate-900 border border-white/10 focus:border-emerald-400 rounded-xl pl-10 pr-24 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
            {loadingPage && (
              <span className="absolute right-3 top-2 text-[10px] font-semibold text-emerald-400 animate-pulse">
                Syncing...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 relative">
            {/* English / हिंदी Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-sky-400/50 text-sky-400 text-xs font-bold transition-all cursor-pointer"
              title="Switch Language (English / हिंदी)"
            >
              <Languages className="w-3.5 h-3.5" />
              {lang === 'EN' ? 'हिंदी' : 'English'}
            </button>

            <button
              onClick={handleResetAccount}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-400/50 text-slate-300 hover:text-emerald-400 text-xs font-semibold transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Paper ₹2L
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
                }}
                className="p-2 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-400/40 text-slate-300 relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-1.5 right-1.5" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-card border border-white/15 rounded-2xl shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-bold text-white">Notifications</span>
                    <button
                      onClick={() => setNotifications([])}
                      className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2 text-xs">
                    {notifications.length === 0 ? (
                      <p className="text-slate-400 text-center py-4">No new notifications.</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="bg-slate-900/90 rounded-xl p-2.5 space-y-0.5">
                          <div className="flex justify-between">
                            <span className="font-bold text-emerald-400">{n.title}</span>
                            <span className="text-[10px] text-slate-400">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-slate-300">{n.desc}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Wallet Pill */}
            <button
              onClick={() => setActiveNav('Profile')}
              className="flex items-center gap-2 bg-slate-900 border border-white/10 hover:border-emerald-400/40 px-3 py-1.5 rounded-xl cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                {(user?.name || 'H').charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-semibold text-slate-100">
                {user?.name || 'Himanshu'}
              </span>
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className="fixed top-28 right-6 z-50 bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-3 rounded-xl shadow-2xl">
            {toastMsg}
          </div>
        )}

        {/* ==================== DYNAMIC MODULE VIEWS ==================== */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. COMMAND CENTER */}
          {activeNav === 'Dashboard' && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-xl font-bold text-white">{t.benchmarkTitle}</h1>
                  <span className="text-[11px] text-slate-400">{marketClock.reason}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {(indianIndices.length > 0
                    ? indianIndices
                    : [
                        { symbol: '^NSEI', name: 'NIFTY 50', tag: 'NSE', price: 0, percent: 0 },
                        { symbol: '^BSESN', name: 'BSE SENSEX', tag: 'BSE', price: 0, percent: 0 },
                        { symbol: '^NSEBANK', name: 'BANK NIFTY', tag: 'Banking', price: 0, percent: 0 },
                        { symbol: '^CNXFIN', name: 'FINNIFTY', tag: 'Finance', price: 0, percent: 0 },
                        { symbol: '^CNXIT', name: 'NIFTY IT', tag: 'Tech', price: 0, percent: 0 },
                        { symbol: '^INDIAVIX', name: 'INDIA VIX', tag: 'Volatility', price: 0, percent: 0 },
                      ]
                  ).map((idx) => {
                    const isPos = (idx.percent || 0) >= 0;
                    return (
                      <div
                        key={idx.symbol}
                        onClick={() => setActiveNav('Live Markets')}
                        className="glass-card glass-card-hover rounded-2xl p-4 space-y-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-300 uppercase">
                            {idx.name}
                          </span>
                          <span
                            className={`text-[11px] font-bold ${
                              isPos ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {isPos ? `+${idx.percent}%` : `${idx.percent}%`}
                          </span>
                        </div>
                        <p className="text-lg font-bold text-white">
                          {idx.price > 0 ? idx.price.toLocaleString('en-IN') : 'Syncing...'}
                        </p>
                        <p className="text-[10px] text-slate-400">{idx.tag}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 glass-card p-2 rounded-2xl">
                {[
                  { id: 'INDIA_OVERVIEW', label: 'Indian Stocks & Watchlist' },
                  { id: 'GLOBAL', label: 'Global Markets' },
                  { id: 'MUTUAL_FUNDS', label: 'Mutual Funds & SIP' },
                  { id: 'COMMODITIES', label: 'Commodities' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setHomeQuickTab(opt.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      homeQuickTab === opt.id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {homeQuickTab === 'INDIA_OVERVIEW' && (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-5">
                    <div className="glass-card rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400">
                          ● Account & Market Telemetry
                        </span>
                        <span className="text-[10px] text-slate-400">{marketClock.status}</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-900 rounded-xl p-2.5">
                          <p className="text-base font-bold text-white">
                            {marketTotalCount.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[10px] text-slate-400">NSE/BSE Stocks</p>
                        </div>
                        <div className="bg-slate-900 rounded-xl p-2.5">
                          <p className="text-base font-bold text-sky-400">
                            ₹{(balance / 1000).toFixed(0)}K
                          </p>
                          <p className="text-[10px] text-slate-400">Paper Cash</p>
                        </div>
                        <div className="bg-slate-900 rounded-xl p-2.5">
                          <p className="text-base font-bold text-emerald-400">
                            ₹{(realWalletBalance / 1000).toFixed(0)}K
                          </p>
                          <p className="text-[10px] text-slate-400">Real Wallet</p>
                        </div>
                      </div>

                      <div className="flex justify-between text-xs pt-2 border-t border-white/10">
                        <span className="text-slate-400">Paper Unrealized P&L:</span>
                        <span
                          className={`font-bold ${
                            totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {totalPnL >= 0 ? `+₹${totalPnL}` : `-₹${Math.abs(totalPnL)}`}
                        </span>
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-white">Top NSE Movers</h2>
                        <button
                          onClick={() => setActiveNav('Live Markets')}
                          className="text-[11px] font-semibold text-emerald-400 hover:underline cursor-pointer"
                        >
                          View All 3,250+ →
                        </button>
                      </div>

                      <div className="divide-y divide-white/10">
                        {marketData.Stocks.filter((s) => s.price > 0)
                          .slice(0, 5)
                          .map((item) => (
                            <div
                              key={item.symbol}
                              onClick={() => openInSimulator(item.symbol)}
                              className="py-2.5 flex items-center justify-between hover:bg-white/5 px-2 rounded-xl cursor-pointer"
                            >
                              <div>
                                <p className="text-xs font-bold text-white">
                                  {item.symbol.replace('.NS', '').replace('.BO', '')}
                                </p>
                                <p className="text-[10px] text-slate-400">₹{item.price}</p>
                              </div>
                              <span
                                className={`text-xs font-bold ${
                                  item.percent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {item.percent >= 0 ? `+${item.percent}%` : `${item.percent}%`}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
                    {marketData.Stocks.filter((s) => s.price > 0)
                      .slice(0, 4)
                      .map((stock) => {
                        const isPos = stock.change >= 0;
                        return (
                          <div
                            key={stock.symbol}
                            onClick={() => openInSimulator(stock.symbol)}
                            className="glass-card glass-card-hover rounded-2xl p-5 space-y-4 cursor-pointer"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-bold text-white">
                                    {stock.symbol.replace('.NS', '').replace('.BO', '')}
                                  </h3>
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                                    {stock.exchange || 'NSE'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 line-clamp-1">{stock.name}</p>
                              </div>

                              <span
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                                  isPos
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-rose-500/15 text-rose-400'
                                }`}
                              >
                                {isPos ? '▲ Bullish' : '▼ Dip'}
                              </span>
                            </div>

                            <div>
                              <p className="text-2xl font-bold text-white">
                                ₹{stock.price.toLocaleString('en-IN')}
                              </p>
                              <p
                                className={`text-xs font-semibold ${
                                  isPos ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {isPos ? '+' : ''}
                                {stock.change} ({stock.percent}%)
                              </p>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center pt-1 text-[11px]">
                              <div className="bg-slate-900 rounded-lg py-1.5">
                                <span className="text-slate-400 block text-[9px]">OPEN</span>
                                <span className="font-semibold text-slate-200">₹{stock.dayOpen}</span>
                              </div>
                              <div className="bg-slate-900 rounded-lg py-1.5">
                                <span className="text-slate-400 block text-[9px]">LOW</span>
                                <span className="font-semibold text-rose-400">₹{stock.dayLow}</span>
                              </div>
                              <div className="bg-slate-900 rounded-lg py-1.5">
                                <span className="text-slate-400 block text-[9px]">HIGH</span>
                                <span className="font-semibold text-emerald-400">₹{stock.dayHigh}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {homeQuickTab === 'GLOBAL' && <GlobalIntelligenceView />}
              {homeQuickTab === 'MUTUAL_FUNDS' && <MutualFundsSIPView />}
              {homeQuickTab === 'COMMODITIES' && <CommodityIntelligenceView />}
            </div>
          )}

          {/* 2. LIVE MARKETS (3,250+ NSE & BSE STOCKS) */}
          {activeNav === 'Live Markets' && (
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">
                    All-India NSE & BSE Market ({marketTotalCount.toLocaleString('en-IN')} Listed Stocks)
                  </h1>
                  <p className="text-[11px] text-slate-400">
                    Page {marketPage} of {marketTotalPages} • {marketClock.reason}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'ALL', label: 'All NSE + BSE' },
                    { id: 'NSE', label: 'NSE (.NS)' },
                    { id: 'BSE', label: 'BSE (.BO)' },
                  ].map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => {
                        setExchangeFilter(ex.id);
                        setMarketPage(1);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        exchangeFilter === ex.id
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-white/10'
                      }`}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[62vh]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-slate-400 uppercase sticky top-0 bg-slate-900">
                    <tr>
                      <th className="py-3">Instrument</th>
                      <th>Exchange</th>
                      <th>Official Price</th>
                      <th>Day High</th>
                      <th>Day Low</th>
                      <th>Change</th>
                      <th className="text-right">Paper Trade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {paginatedStocks.map((item) => {
                      const isPos = (item.change || 0) >= 0;
                      const isBSE = item.exchange === 'BSE' || item.symbol.endsWith('.BO');
                      return (
                        <tr
                          key={item.symbol}
                          onClick={() => openInSimulator(item.symbol)}
                          className="hover:bg-white/5 cursor-pointer"
                        >
                          <td className="py-3.5">
                            <p className="font-bold text-white">
                              {item.symbol.replace('.NS', '').replace('.BO', '')}
                            </p>
                            <p className="text-[11px] text-slate-400">{item.name}</p>
                          </td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                isBSE
                                  ? 'bg-sky-500/15 text-sky-400'
                                  : 'bg-emerald-500/15 text-emerald-400'
                              }`}
                            >
                              {isBSE ? 'BSE' : 'NSE'}
                            </span>
                          </td>
                          <td className="font-bold text-white">
                            {item.price > 0 ? `₹${item.price.toLocaleString('en-IN')}` : 'Fetching...'}
                          </td>
                          <td className="text-emerald-400 font-semibold">
                            {item.dayHigh > 0 ? `₹${item.dayHigh.toLocaleString('en-IN')}` : '—'}
                          </td>
                          <td className="text-rose-400 font-semibold">
                            {item.dayLow > 0 ? `₹${item.dayLow.toLocaleString('en-IN')}` : '—'}
                          </td>
                          <td
                            className={`font-bold ${
                              isPos ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {isPos ? '▲ +' : '▼ '}
                            {item.percent || 0}%
                          </td>
                          <td className="text-right">
                            <button className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold transition-all cursor-pointer">
                              Buy / Sell →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                <button
                  disabled={marketPage <= 1}
                  onClick={() => setMarketPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 font-semibold text-white cursor-pointer"
                >
                  ← Previous 50
                </button>

                <span className="text-slate-300 font-semibold">
                  Page <span className="text-emerald-400">{marketPage}</span> of{' '}
                  <span className="text-sky-400">{marketTotalPages}</span> (
                  {marketTotalCount.toLocaleString('en-IN')} stocks)
                </span>

                <button
                  disabled={marketPage >= marketTotalPages}
                  onClick={() => setMarketPage((p) => Math.min(marketTotalPages, p + 1))}
                  className="px-4 py-2 rounded-xl bg-emerald-500 disabled:opacity-40 font-bold text-slate-950 cursor-pointer"
                >
                  Next 50 →
                </button>
              </div>
            </div>
          )}

          {/* 3. DEDICATED PAPER TRADING SECTION (ISOLATED VIRTUAL BALANCE + LIVE POSITIONS) */}
          {activeNav === 'Trade Simulator' && (
            <div className="space-y-5">
              {/* Dedicated Paper Trading Banner & Quick Stock Switcher */}
              <div className="glass-card border-sky-500/30 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-sky-500/15 text-sky-400 uppercase">
                    Isolated Virtual Paper Ledger
                  </span>
                  <h1 className="text-xl font-bold text-white mt-1">{t.paperHubTitle}</h1>
                  <p className="text-xs text-slate-400">{t.paperHubSub}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={selectedSymbol}
                    onChange={(e) => setSelectedSymbol(e.target.value)}
                    className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white"
                  >
                    {[...marketData.Stocks, ...(marketData['BSE Shares'] || [])].map((s) => (
                      <option key={s.symbol} value={s.symbol}>
                        {s.symbol} — {s.name}
                      </option>
                    ))}
                  </select>

                  <div className="bg-slate-900 border border-sky-500/30 px-4 py-2 rounded-xl text-right">
                    <span className="text-[10px] text-slate-400 block">{t.virtualMargin}</span>
                    <span className="text-sm font-bold text-sky-400">
                      ₹{balance.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Selected Instrument Header */}
              <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-2xl font-bold text-white">
                      {selectedStock.symbol.replace('.NS', '').replace('.BO', '')}
                    </h2>
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded">
                      {selectedStock.symbol.endsWith('.BO') ? 'BSE' : 'NSE'} • {feedSource}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="text-3xl font-bold text-white">
                      ₹{(selectedStock.price || 0).toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        (selectedStock.change || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {(selectedStock.change || 0) >= 0 ? '+' : ''}
                      {selectedStock.change || 0} ({selectedStock.percent || 0}%)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-white/10">
                  {['1m', '5m', '15m', '1H', '1D', '1W', '1M'].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        timeframe === tf
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 space-y-4">
                  <StockChart data={liveChartData} />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 glass-card rounded-2xl p-4">
                    <div>
                      <p className="text-[11px] text-slate-400">Open</p>
                      <p className="text-sm font-bold text-slate-100">₹{selectedStock.dayOpen || 0}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Day High</p>
                      <p className="text-sm font-bold text-emerald-400">₹{selectedStock.dayHigh || 0}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Day Low</p>
                      <p className="text-sm font-bold text-rose-400">₹{selectedStock.dayLow || 0}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Prev. Close</p>
                      <p className="text-sm font-bold text-white">₹{selectedStock.prevClose || 0}</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <OrderPanel
                    stock={selectedStock}
                    balance={balance}
                    holdingQty={currentHoldingQty}
                    onExecuteTrade={handleExecuteTrade}
                  />
                </div>
              </div>

              {/* Paper Trading Active Holdings & Recent Paper Orders Right Inside Paper Trading */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-white">
                    Active Paper Holdings ({Object.keys(holdings).length})
                  </h3>
                  {Object.keys(holdings).length === 0 ? (
                    <p className="text-xs text-slate-400 py-4">
                      No paper positions yet. Use the Buy/Sell panel above to practice!
                    </p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-slate-400 uppercase">
                        <tr>
                          <th className="py-2">Symbol</th>
                          <th>Qty</th>
                          <th>Avg</th>
                          <th>LTP</th>
                          <th>P&L</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {Object.entries(holdings).map(([sym, d]) => {
                          const ltp = getLivePrice(sym, d.avgPrice);
                          const pnl = Number(((ltp - d.avgPrice) * d.qty).toFixed(2));
                          return (
                            <tr
                              key={sym}
                              onClick={() => setSelectedSymbol(sym)}
                              className="hover:bg-white/5 cursor-pointer"
                            >
                              <td className="py-2.5 font-bold text-white">{sym}</td>
                              <td>{d.qty}</td>
                              <td>₹{d.avgPrice}</td>
                              <td>₹{ltp}</td>
                              <td className={`font-bold ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {pnl >= 0 ? `+₹${pnl}` : `-₹${Math.abs(pnl)}`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-white">
                    Recent Paper Orders ({orders.length})
                  </h3>
                  {orders.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4">No paper orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-white/5 max-h-52 overflow-y-auto text-xs">
                      {orders.slice(0, 6).map((ord, idx) => (
                        <div key={ord.orderId || idx} className="py-2.5 flex items-center justify-between">
                          <div>
                            <span
                              className={`font-bold mr-2 ${
                                ord.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {ord.side}
                            </span>
                            <span className="font-bold text-white">{ord.symbol}</span>
                            <span className="text-slate-400 ml-2">
                              {ord.qty} qty @ ₹{ord.price}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-400">
                            {ord.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. OTHER VIEWS */}
          {activeNav === 'Global Markets' && <GlobalIntelligenceView />}
          {activeNav === 'Mutual Funds & SIP' && <MutualFundsSIPView />}
          {activeNav === 'Commodities' && <CommodityIntelligenceView />}
          {activeNav === 'Market Intelligence' && <LiveWorldNewsView />}
          {activeNav === 'Profile' && (
            <InvestorProfileView
              user={user}
              virtualBalance={balance}
              realWalletBalance={realWalletBalance}
              onAddRealFunds={handleAddRealFunds}
              onWithdrawRealFunds={handleWithdrawRealFunds}
              walletTransactions={walletTransactions}
              holdingsCount={Object.keys(holdings).length}
              ordersCount={orders.length}
              lang={lang}
            />
          )}

          {activeNav === 'Risk Radar' && (
            <AISuiteHub
              token={token}
              stocksList={[...marketData.Stocks, ...(marketData['BSE Shares'] || [])]}
              defaultSymbol={selectedSymbol}
              onTradeStock={openInSimulator}
            />
          )}

          {/* 5. PORTFOLIO TWIN */}
          {activeNav === 'Portfolio Twin' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-white">
                Paper Portfolio Digital Twin & Asset Allocation
              </h1>
              <div className="grid sm:grid-cols-4 gap-4">
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Paper Invested</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    ₹{Number(totalInvested.toFixed(2)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Current Value</p>
                  <p className="text-2xl font-bold text-sky-400 mt-1">
                    ₹{Number(totalCurrentVal.toFixed(2)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Unrealized P&L</p>
                  <p
                    className={`text-2xl font-bold mt-1 ${
                      totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {totalPnL >= 0 ? '+₹' : '-₹'}
                    {Math.abs(totalPnL).toLocaleString('en-IN')} ({totalPnLPct}%)
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">{t.virtualMargin}</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">
                    ₹{balance.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 glass-card rounded-2xl p-5">
                  <h2 className="text-base font-bold text-white mb-3">
                    Active Holdings ({Object.keys(holdings).length})
                  </h2>
                  {Object.keys(holdings).length === 0 ? (
                    <p className="text-xs text-slate-400 py-8 text-center">
                      No open positions yet. Buy any stock in the Paper Trading section!
                    </p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-slate-400 uppercase">
                        <tr>
                          <th className="py-3">Stock</th>
                          <th>Qty</th>
                          <th>Avg</th>
                          <th>LTP</th>
                          <th>P&L</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {Object.entries(holdings).map(([sym, d]) => {
                          const ltp = getLivePrice(sym, d.avgPrice);
                          const pnl = Number(((ltp - d.avgPrice) * d.qty).toFixed(2));
                          return (
                            <tr
                              key={sym}
                              onClick={() => openInSimulator(sym)}
                              className="hover:bg-white/5 cursor-pointer"
                            >
                              <td className="py-3 font-bold text-white">{sym}</td>
                              <td>{d.qty}</td>
                              <td>₹{d.avgPrice}</td>
                              <td className="font-bold text-white">₹{ltp}</td>
                              <td
                                className={`font-bold ${
                                  pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {pnl >= 0 ? `+₹${pnl}` : `-₹${Math.abs(pnl)}`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="lg:col-span-4 glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold text-white">Asset Allocation</h2>
                    <PieChart className="w-4 h-4 text-emerald-400" />
                  </div>
                  {allocationList.length === 0 ? (
                    <p className="text-xs text-slate-400 py-10 text-center">
                      No holdings to chart yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5 pt-2">
                      {allocationList.map((item) => (
                        <div key={item.symbol} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-white">{item.symbol}</span>
                            <span className="text-slate-300">{item.pct}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 6. TRADING JOURNAL */}
          {activeNav === 'Trading Journal' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-white">
                Paper Trading Journal & Execution Ledger
              </h1>
              <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                {orders.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No executed or pending orders yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-slate-400 uppercase">
                      <tr>
                        <th className="py-3">Order ID</th>
                        <th>Time</th>
                        <th>Symbol</th>
                        <th>Side</th>
                        <th>Mode</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.map((ord, idx) => {
                        const oid = ord.orderId || ord.id;
                        return (
                          <tr key={oid || idx}>
                            <td className="py-3 font-mono text-slate-400">{oid}</td>
                            <td className="text-slate-400">{ord.time}</td>
                            <td className="font-bold text-white">{ord.symbol}</td>
                            <td
                              className={`font-bold ${
                                ord.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {ord.side}
                            </td>
                            <td>{ord.orderType || 'MARKET'}</td>
                            <td>{ord.qty}</td>
                            <td className="font-bold text-white">₹{ord.price}</td>
                            <td>
                              {ord.status === 'PENDING' ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-sky-400 font-bold inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    PENDING
                                  </span>
                                  <button
                                    onClick={() => handleCancelOrder(oid)}
                                    className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : ord.status === 'CANCELLED' ? (
                                <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                                  <XCircle className="w-3.5 h-3.5" />
                                  CANCELLED
                                </span>
                              ) : (
                                <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  EXECUTED
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 7. TRADING ARENA */}
          {activeNav === 'Trading Arena' && (
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-emerald-400" />
                    InvestIQ Pro Leaderboard
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Compete with disciplined risk management using official NSE/BSE quotes
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                  Season 1 Live
                </span>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-slate-400 uppercase">
                    <tr>
                      <th className="py-3">Rank</th>
                      <th>Investor</th>
                      <th>Win Rate</th>
                      <th>Net Return</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      { rank: '#1', name: 'Aarav Sharma', win: '84%', ret: '+18.4%' },
                      {
                        rank: '#2',
                        name: `${user?.name || 'Himanshu Kumar'} (You)`,
                        win: '78%',
                        ret: `${totalPnLPct >= 0 ? `+${totalPnLPct}%` : `${totalPnLPct}%`}`,
                      },
                      { rank: '#3', name: 'Neha Verma', win: '74%', ret: '+11.2%' },
                      { rank: '#4', name: 'Rohan Mehta', win: '69%', ret: '+8.7%' },
                    ].map((row) => (
                      <tr key={row.rank}>
                        <td className="py-3.5 font-bold text-sky-400">{row.rank}</td>
                        <td className="font-bold text-white py-3.5">{row.name}</td>
                        <td className="text-slate-300">{row.win}</td>
                        <td className="font-bold text-emerald-400">{row.ret}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== FLOATING GOOGLE GEMINI AI ACCESS WIDGET ==================== */}
      <div className="fixed bottom-5 right-5 z-50">
        {!geminiOpen ? (
          <button
            onClick={() => setGeminiOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-2xl transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Ask Google Gemini AI
          </button>
        ) : (
          <div className="w-80 sm:w-[420px] glass-card border border-emerald-500/40 rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="text-xs font-bold text-white">Google Gemini AI</p>
                  <p className="text-[10px] text-slate-400">
                    Breakout • Buying Zone • Stop-Loss • Pros/Cons • News
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowKeyInput(!showKeyInput)}
                  title="Configure Gemini API Key"
                  className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-emerald-400 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setGeminiOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showKeyInput && (
              <div className="px-4 py-2.5 bg-slate-950 border-b border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-300 font-semibold">Google Gemini API Key</span>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 underline"
                  >
                    Get Key →
                  </a>
                </div>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => saveGeminiApiKey(e.target.value)}
                  placeholder="AIzaSy... or AQ...."
                  className="w-full bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            )}

            <div className="p-4 h-64 overflow-y-auto space-y-2.5 text-xs">
              {geminiMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-emerald-500/15 text-emerald-100 ml-8 border border-emerald-500/30'
                      : 'bg-slate-900/90 text-slate-200 mr-4 border border-white/10'
                  }`}
                >
                  {m.engine && (
                    <span className="text-[9px] font-bold text-emerald-400 uppercase block mb-1">
                      {m.engine}
                    </span>
                  )}
                  {m.text}
                </div>
              ))}
              {geminiLoading && (
                <div className="text-[11px] font-semibold text-emerald-400 animate-pulse">
                  Analyzing breakout, buying zone, stop-loss & news...
                </div>
              )}
            </div>

            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {[
                'Analyze TCS',
                'RELIANCE breakout & stop loss',
                'HDFCBANK kyu kharide',
                'Indian & Global market outlook',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => handleSendGeminiChat(q)}
                  className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-500/20 text-emerald-400 border border-white/10 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendGeminiChat();
              }}
              className="p-3 border-t border-white/10 flex gap-2"
            >
              <input
                type="text"
                value={geminiInput}
                onChange={(e) => setGeminiInput(e.target.value)}
                placeholder="Ask about any stock (e.g. Analyze TCS)..."
                className="flex-1 bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={geminiLoading}
                className="p-2 rounded-xl bg-emerald-500 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
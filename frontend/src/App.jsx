import { useState, useEffect, useMemo } from 'react';
import StockChart from './components/StockChart';
import OrderPanel from './components/OrderPanel';
import AuthModal from './components/AuthModal';
import LandingPage from './components/LandingPage';
import About from './pages/About';
import Contact from './pages/Contact';
import Help from './pages/Help';
import Disclaimer from './pages/Disclaimer';
import { ALL_ASSETS, generateChartData } from './data/marketData';
import {
  LayoutDashboard,
  BarChart2,
  ArrowLeftRight,
  Briefcase,
  Star,
  Bell,
  Newspaper,
  BookOpen,
  Settings,
  Search,
  TrendingUp,
  RefreshCw,
  LogOut,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Wifi,
  Wallet,
  PieChart,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('tp_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tp_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Landing vs Auth Screen when logged out
  const [authView, setAuthView] = useState(null); // null = LandingPage | 'login' | 'register'

  const [marketData, setMarketData] = useState(ALL_ASSETS);
  const [category, setCategory] = useState('Stocks');
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE.NS');
  const [timeframe, setTimeframe] = useState('1D');
  const [portfolioRange, setPortfolioRange] = useState('1M');
  const [portfolioSubTab, setPortfolioSubTab] = useState('Holdings');

  const [realChartHistory, setRealChartHistory] = useState([]);
  const [feedSource, setFeedSource] = useState('SIMULATED');
  const [isLoadingStock, setIsLoadingStock] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [balance, setBalance] = useState(200000);
  const [holdings, setHoldings] = useState({});
  const [orders, setOrders] = useState([]);
  const [watchlist, setWatchlist] = useState([
    'RELIANCE.NS',
    'TCS.NS',
    'HDFCBANK.NS',
    'INFY.NS',
    'ICICIBANK.NS',
  ]);
  const [backendStatus, setBackendStatus] = useState('Connecting...');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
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

  // 1. Fetch Account, Holdings & Orders
  useEffect(() => {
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
        setBackendStatus('Synced');
      })
      .catch(() => setBackendStatus('Offline'));
  }, [token]);

  // 2. Fetch Real NSE Quote & Historical Data
  useEffect(() => {
    if (!selectedSymbol || !token) return;

    let isMounted = true;
    const fetchRealNSEData = async () => {
      if (!selectedSymbol.endsWith('.NS')) {
        setRealChartHistory([]);
        setFeedSource('SIMULATED');
        return;
      }

      setIsLoadingStock(true);
      try {
        const [quoteRes, historyRes] = await Promise.all([
          fetch(`${API_BASE}/market/quote/${encodeURIComponent(selectedSymbol)}`),
          fetch(`${API_BASE}/market/history/${encodeURIComponent(selectedSymbol)}`),
        ]);

        if (quoteRes.ok) {
          const qData = await quoteRes.json();
          if (isMounted && qData.price && !qData.fallback) {
            setFeedSource('LIVE_NSE');
            setMarketData((prev) => ({
              ...prev,
              Stocks: prev.Stocks.map((item) =>
                item.symbol === selectedSymbol
                  ? {
                      ...item,
                      price: qData.price,
                      prevClose: qData.prevClose,
                      dayOpen: qData.dayOpen,
                      dayHigh: qData.dayHigh,
                      dayLow: qData.dayLow,
                      change: qData.change,
                      percent: qData.percent,
                    }
                  : item
              ),
            }));
          } else if (isMounted) {
            setFeedSource('SIMULATED');
          }
        }

        if (historyRes.ok) {
          const hData = await historyRes.json();
          if (isMounted && hData.candles?.length > 0) {
            setRealChartHistory(hData.candles);
          } else if (isMounted) {
            setRealChartHistory([]);
          }
        }
      } catch {
        if (isMounted) {
          setFeedSource('SIMULATED');
          setRealChartHistory([]);
        }
      } finally {
        if (isMounted) setIsLoadingStock(false);
      }
    };

    fetchRealNSEData();
    return () => {
      isMounted = false;
    };
  }, [selectedSymbol, token]);

  // 3. Live Market Tick Engine
  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => {
      setMarketData((prevData) => {
        const updated = {};
        for (const cat of Object.keys(prevData)) {
          updated[cat] = prevData[cat].map((asset) => {
            if (asset.symbol === selectedSymbol && feedSource === 'LIVE_NSE') {
              return asset;
            }
            const maxMove =
              cat === 'Mutual Funds' ? 0.0015 : cat === 'F&O' ? 0.015 : 0.0045;
            const deltaPct = (Math.random() - 0.49) * maxMove;
            const newPrice = Math.max(1, Number((asset.price * (1 + deltaPct)).toFixed(2)));
            const newHigh = Number(Math.max(asset.dayHigh, newPrice).toFixed(2));
            const newLow = Number(Math.min(asset.dayLow, newPrice).toFixed(2));
            const newChange = Number((newPrice - asset.prevClose).toFixed(2));
            const newPercent = Number(((newChange / asset.prevClose) * 100).toFixed(2));

            return {
              ...asset,
              price: newPrice,
              dayHigh: newHigh,
              dayLow: newLow,
              change: newChange,
              percent: newPercent,
            };
          });
        }
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedSymbol, feedSource, token]);

  // 4. Auto-Execution Watcher for Pending Limit / SL Orders
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'PENDING').length,
    [orders]
  );

  useEffect(() => {
    if (!token || pendingOrdersCount === 0) return;

    const checkInterval = setInterval(async () => {
      const priceMap = {};
      for (const cat of Object.keys(marketData)) {
        marketData[cat].forEach((item) => {
          priceMap[item.symbol] = item.price;
        });
      }

      try {
        const res = await fetch(`${API_BASE}/orders/check`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ prices: priceMap }),
        });
        const data = await res.json();
        if (res.ok && data.triggeredCount > 0) {
          setBalance(data.balance);
          setHoldings(data.holdings);
          setOrders(data.orders);
          showToast(`${data.triggeredCount} Pending Limit/SL order(s) executed!`);
        }
      } catch {
        // Ignore transient network errors
      }
    }, 3000);

    return () => clearInterval(checkInterval);
  }, [token, pendingOrdersCount, marketData]);

  const currentList = marketData[category] || marketData.Stocks;

  const selectedStock = useMemo(() => {
    for (const cat of Object.keys(marketData)) {
      const found = marketData[cat].find((item) => item.symbol === selectedSymbol);
      if (found) return found;
    }
    return marketData.Stocks[0];
  }, [marketData, selectedSymbol]);

  const filteredItems = currentList.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openStockInTerminal = (symbol) => {
    setSelectedSymbol(symbol);
    setActiveNav('Trade');
  };

  const toggleWatchlist = (symbol) => {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  const fallbackChartData = useMemo(() => {
    return generateChartData(selectedStock.price);
  }, [selectedSymbol]);

  const liveChartData = useMemo(() => {
    const baseSeries =
      realChartHistory.length > 0 ? realChartHistory : fallbackChartData;
    if (baseSeries.length === 0) return [];
    const copy = [...baseSeries];
    const last = { ...copy[copy.length - 1] };
    last.close = selectedStock.price;
    last.high = Math.max(last.high, selectedStock.price);
    last.low = Math.min(last.low, selectedStock.price);
    copy[copy.length - 1] = last;
    return copy;
  }, [realChartHistory, fallbackChartData, selectedStock]);

  // Execute Trade
  const handleExecuteTrade = async (
    side,
    stock,
    qty,
    orderType = 'MARKET',
    triggerPrice = null
  ) => {
    try {
      const res = await fetch(`${API_BASE}/trade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          side,
          symbol: stock.symbol,
          category: stock.category,
          qty,
          price: stock.price,
          orderType,
          triggerPrice,
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        handleLogout();
        return;
      }

      if (res.ok) {
        setBalance(data.balance);
        setHoldings(data.holdings);
        setOrders(data.orders);
        showToast(data.message || 'Order placed');
      } else {
        alert(data.error || 'Order rejected');
      }
    } catch {
      alert('Server connection lost. Make sure backend (port 5000) is running.');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/cancel/${orderId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.orders) {
        setOrders(data.orders);
        showToast(`Order ${orderId} cancelled`);
      }
    } catch {
      alert('Unable to cancel order');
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
        showToast('Virtual Wallet reset to ₹2,00,000');
      }
    } catch {
      alert('Unable to reset wallet.');
    }
  };

  // Show Welcome / Landing Page or Auth Screen when logged out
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
      if (found) return found.price;
    }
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
  const totalAccountValue = Number((balance + totalCurrentVal).toFixed(2));
  const totalPnL = Number((totalCurrentVal - totalInvested).toFixed(2));
  const totalPnLPct =
    totalInvested > 0 ? Number(((totalPnL / totalInvested) * 100).toFixed(2)) : 0;

  const topGainers = [...marketData.Stocks]
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5);

  // Asset Allocation Donut Slices
  const allocationColors = ['#00e676', '#38bdf8', '#fbbf24', '#a855f7', '#f43f5e'];
  const allocationList = Object.entries(holdings).map(([sym, item], idx) => {
    const val = getLivePrice(sym, item.avgPrice) * item.qty;
    const pct = totalCurrentVal > 0 ? Number(((val / totalCurrentVal) * 100).toFixed(1)) : 0;
    return {
      symbol: sym.replace('.NS', ''),
      value: val,
      pct,
      color: allocationColors[idx % allocationColors.length],
    };
  });

  const navItems = [
    { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'Markets', label: 'Markets', icon: BarChart2 },
    { id: 'Trade', label: 'Trade', icon: ArrowLeftRight },
    { id: 'Portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'Watchlist', label: 'Watchlist', icon: Star },
    { id: 'Alerts', label: 'Alerts', icon: Bell },
    { id: 'News', label: 'News', icon: Newspaper },
    { id: 'Learn', label: 'Learn', icon: BookOpen },
    { id: 'Settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#060b10] text-slate-200 flex">
      {/* ==================== LEFT SIDEBAR ==================== */}
      <aside className="w-20 lg:w-60 shrink-0 bg-[#080e15] border-r border-slate-800/80 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          {/* Brand Logo */}
          <div
            onClick={() => setActiveNav('Dashboard')}
            className="h-16 px-4 flex items-center gap-2.5 border-b border-slate-800/80 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-[#00e676] shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="hidden lg:block text-base font-black text-white tracking-tight">
              StockTrader <span className="text-[#00e676]">Pro</span>
            </span>
          </div>

          {/* Navigation Menu */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                  {item.id === 'Alerts' && pendingOrdersCount > 0 && (
                    <span className="hidden lg:inline ml-auto bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded-full">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout Button */}
        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/15 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>
      </aside>

      {/* ==================== RIGHT MAIN AREA ==================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-[#080e15]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Global Search Input */}
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeNav === 'Dashboard' && e.target.value.trim()) {
                  setActiveNav('Markets');
                }
              }}
              placeholder="Search stocks, indexes (e.g. RELIANCE, TCS, NIFTY)..."
              className="w-full bg-[#060b10] border border-slate-800 focus:border-[#00e676] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          {/* Right User Profile & Virtual Balance */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveNav('Alerts')}
              className="relative p-2 rounded-xl bg-[#0c141d] border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {pendingOrdersCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#00e676] absolute top-1.5 right-1.5" />
              )}
            </button>

            <div className="flex items-center gap-2.5 bg-[#0c141d] border border-slate-800 px-3 py-1.5 rounded-xl">
              <div className="w-7 h-7 rounded-full bg-[#00e676] text-slate-950 font-black text-xs flex items-center justify-center">
                {(user?.name || 'H').charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-white leading-none">
                  {user?.name || 'Himanshu Kumar'}
                </p>
                <p className="text-[11px] font-bold text-[#00e676] mt-0.5">
                  Virtual Balance: ₹{balance.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 bg-[#00e676] text-slate-950 font-black text-xs px-4 py-3 rounded-xl shadow-xl">
            {toastMsg}
          </div>
        )}

        {/* ==================== MAIN CONTENT WORKSPACE ==================== */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD OVERVIEW (Matches Bottom-Left Screenshot) */}
          {activeNav === 'Dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">
                    Dashboard{' '}
                    <span className="text-sm font-medium text-slate-400 ml-2">
                      Welcome back, {user?.name || 'Himanshu'}!
                    </span>
                  </h1>
                </div>
                <span className="text-xs font-semibold text-slate-400 bg-[#0c141d] border border-slate-800 px-3 py-1.5 rounded-xl">
                  Server: <strong className="text-[#00e676]">{backendStatus}</strong>
                </span>
              </div>

              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Virtual Balance</span>
                    <Wallet className="w-4 h-4 text-[#00e676]" />
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    ₹{balance.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Portfolio Value</span>
                    <span className="bg-[#00e676]/15 text-[#00e676] text-[11px] font-bold px-2 py-0.5 rounded">
                      {totalPnLPct >= 0 ? `+${totalPnLPct}%` : `${totalPnLPct}%`}
                    </span>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    ₹{totalAccountValue.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Total P&L</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        totalPnL >= 0
                          ? 'bg-[#00e676]/15 text-[#00e676]'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {totalPnLPct >= 0 ? `+${totalPnLPct}%` : `${totalPnLPct}%`}
                    </span>
                  </div>
                  <p
                    className={`text-2xl font-black mt-2 ${
                      totalPnL >= 0 ? 'text-[#00e676]' : 'text-rose-400'
                    }`}
                  >
                    {totalPnL >= 0 ? '+₹' : '-₹'}
                    {Math.abs(totalPnL).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Open Positions</span>
                    <span className="bg-sky-500/15 text-sky-400 text-[11px] font-bold px-2 py-0.5 rounded">
                      {Object.keys(holdings).length} Active
                    </span>
                  </div>
                  <p className="text-2xl font-black text-[#00e676] mt-2">
                    ₹{Number(totalCurrentVal.toFixed(2)).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Portfolio Overview Chart + Top Gainers */}
              <div className="grid lg:grid-cols-12 gap-6">
                {/* Portfolio Overview Growth Card */}
                <div className="lg:col-span-8 bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="text-base font-extrabold text-white">Portfolio Overview</h2>
                      <p className="text-xs text-slate-400">
                        Net Account Equity Curve (Virtual Cash + Holdings)
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-[#060b10] p-1 rounded-xl border border-slate-800">
                      {['1D', '1W', '1M', '3M', '1Y', 'All'].map((r) => (
                        <button
                          key={r}
                          onClick={() => setPortfolioRange(r)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            portfolioRange === r
                              ? 'bg-[#00e676] text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Smooth Green Equity Area SVG */}
                  <div className="relative pt-4">
                    <div className="inline-block bg-[#00e676] text-slate-950 font-black text-xs px-3 py-1 rounded-lg mb-2">
                      ₹{totalAccountValue.toLocaleString('en-IN')}
                    </div>
                    <svg viewBox="0 0 600 180" className="w-full h-44">
                      <defs>
                        <linearGradient id="equityArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00e676" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#00e676" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 10 150 L 85 135 L 160 120 L 235 128 L 310 92 L 385 84 L 460 55 L 535 46 L 590 28 L 590 175 L 10 175 Z"
                        fill="url(#equityArea)"
                      />
                      <path
                        d="M 10 150 L 85 135 L 160 120 L 235 128 L 310 92 L 385 84 L 460 55 L 535 46 L 590 28"
                        fill="none"
                        stroke="#00e676"
                        strokeWidth="3"
                      />
                    </svg>
                    <div className="flex justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
                      <span>Day 1</span>
                      <span>Day 7</span>
                      <span>Day 14</span>
                      <span>Day 21</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>

                {/* Top Gainers List */}
                <div className="lg:col-span-4 bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-extrabold text-white">Top Gainers</h2>
                    <button
                      onClick={() => setActiveNav('Markets')}
                      className="text-xs font-bold text-[#00e676] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {topGainers.map((item) => (
                      <div
                        key={item.symbol}
                        onClick={() => openStockInTerminal(item.symbol)}
                        className="py-3 flex items-center justify-between hover:bg-slate-800/40 px-2 rounded-xl cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[#00e676] font-black text-xs flex items-center justify-center">
                            {item.symbol.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-white">
                              {item.symbol.replace('.NS', '')}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              ₹{item.price.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold text-[#00e676]">
                          +{item.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. TRADE TERMINAL (Matches Top-Right Screenshot) */}
          {activeNav === 'Trade' && (
            <div className="space-y-5">
              {/* Stock Header + Timeframe Selector */}
              <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-2xl font-black text-white">
                      {selectedStock.symbol.replace('.NS', '')}
                    </h1>
                    <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                      NSE
                    </span>
                    <button
                      onClick={() => toggleWatchlist(selectedStock.symbol)}
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 cursor-pointer"
                      title="Toggle Watchlist"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          watchlist.includes(selectedStock.symbol)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-400'
                        }`}
                      />
                    </button>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        feedSource === 'LIVE_NSE'
                          ? 'bg-emerald-500/15 text-[#00e676]'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      <Wifi className="w-3 h-3" />
                      {feedSource === 'LIVE_NSE' ? 'LIVE NSE' : 'SIMULATED'}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="text-3xl font-black text-white">
                      ₹{selectedStock.price.toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        selectedStock.change >= 0 ? 'text-[#00e676]' : 'text-rose-400'
                      }`}
                    >
                      {selectedStock.change >= 0 ? '+' : ''}
                      {selectedStock.change} ({selectedStock.percent}%)
                    </span>
                  </div>
                </div>

                {/* Timeframe Pills (1m, 5m, 15m, 1H, 1D, 1W, 1M) */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#060b10] p-1.5 rounded-xl border border-slate-800">
                  {['1m', '5m', '15m', '1H', '1D', '1W', '1M'].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                        timeframe === tf
                          ? 'bg-[#00e676] text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart + Buy/Sell Order Panel */}
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 space-y-4">
                  {isLoadingStock && (
                    <p className="text-xs text-amber-400 font-bold animate-pulse">
                      Syncing real NSE candlesticks...
                    </p>
                  )}
                  <StockChart data={liveChartData} />

                  {/* Bottom Stock Stats Strip (Open, High, Low, Prev. Close, RSI) */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-[#0c141d] border border-slate-800/90 rounded-2xl p-4">
                    <div>
                      <p className="text-[11px] text-slate-400">Open</p>
                      <p className="text-sm font-extrabold text-white mt-0.5">
                        ₹{selectedStock.dayOpen.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">High</p>
                      <p className="text-sm font-extrabold text-[#00e676] mt-0.5">
                        ₹{selectedStock.dayHigh.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Low</p>
                      <p className="text-sm font-extrabold text-rose-400 mt-0.5">
                        ₹{selectedStock.dayLow.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Prev. Close</p>
                      <p className="text-sm font-extrabold text-white mt-0.5">
                        ₹{selectedStock.prevClose.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">RSI (14)</p>
                      <p className="text-sm font-extrabold text-sky-400 mt-0.5">
                        {selectedStock.rsi}
                      </p>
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
            </div>
          )}

          {/* 3. MY PORTFOLIO (Matches Bottom-Right Screenshot with Asset Allocation Donut) */}
          {activeNav === 'Portfolio' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-black text-white">My Portfolio</h1>

              {/* 4 Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Invested Value</p>
                  <p className="text-2xl font-black text-white mt-1.5">
                    ₹{Number(totalInvested.toFixed(2)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Current Value</p>
                  <p className="text-2xl font-black text-white mt-1.5">
                    ₹{Number(totalCurrentVal.toFixed(2)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Total P&L</p>
                  <p
                    className={`text-2xl font-black mt-1.5 ${
                      totalPnL >= 0 ? 'text-[#00e676]' : 'text-rose-400'
                    }`}
                  >
                    {totalPnL >= 0 ? '+₹' : '-₹'}
                    {Math.abs(totalPnL).toLocaleString('en-IN')} ({totalPnLPct}%)
                  </p>
                </div>
                <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Available Cash</p>
                  <p className="text-2xl font-black text-[#00e676] mt-1.5">
                    ₹{balance.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Holdings Table + Asset Allocation Donut */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 space-y-4">
                  <div className="flex gap-2 border-b border-slate-800 pb-3">
                    {['Holdings', 'Orders'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setPortfolioSubTab(tab)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          portfolioSubTab === tab
                            ? 'bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/30'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {portfolioSubTab === 'Holdings' ? (
                    Object.keys(holdings).length === 0 ? (
                      <div className="text-center py-10 space-y-3">
                        <p className="text-sm text-slate-400">
                          Abhi aapke portfolio me koi shares nahi hain.
                        </p>
                        <button
                          onClick={() => setActiveNav('Trade')}
                          className="px-5 py-2.5 rounded-xl bg-[#00e676] text-slate-950 font-black text-xs cursor-pointer"
                        >
                          Buy Your First Stock
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-slate-400 border-b border-slate-800 uppercase">
                            <tr>
                              <th className="py-3">Stock</th>
                              <th>Qty</th>
                              <th>Avg. Price</th>
                              <th>LTP</th>
                              <th>Current Value</th>
                              <th>P&L</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {Object.entries(holdings).map(([sym, data]) => {
                              const liveLtp = getLivePrice(sym, data.avgPrice);
                              const curVal = Number((liveLtp * data.qty).toFixed(2));
                              const pnl = Number(((liveLtp - data.avgPrice) * data.qty).toFixed(2));
                              return (
                                <tr
                                  key={sym}
                                  onClick={() => openStockInTerminal(sym)}
                                  className="hover:bg-slate-800/40 cursor-pointer"
                                >
                                  <td className="py-3.5 font-extrabold text-white">
                                    {sym.replace('.NS', '')}
                                  </td>
                                  <td>{data.qty}</td>
                                  <td>₹{data.avgPrice.toLocaleString('en-IN')}</td>
                                  <td className="font-bold text-white">
                                    ₹{liveLtp.toLocaleString('en-IN')}
                                  </td>
                                  <td className="font-bold text-white">
                                    ₹{curVal.toLocaleString('en-IN')}
                                  </td>
                                  <td
                                    className={`font-extrabold ${
                                      pnl >= 0 ? 'text-[#00e676]' : 'text-rose-400'
                                    }`}
                                  >
                                    {pnl >= 0 ? '+₹' : '-₹'}
                                    {Math.abs(pnl).toLocaleString('en-IN')}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-slate-400 border-b border-slate-800 uppercase">
                          <tr>
                            <th className="py-3">Order ID</th>
                            <th>Stock</th>
                            <th>Side</th>
                            <th>Type</th>
                            <th>Qty</th>
                            <th>Price</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {orders.map((ord, idx) => (
                            <tr key={ord.orderId || idx}>
                              <td className="py-3 font-mono text-slate-400">{ord.orderId}</td>
                              <td className="font-bold text-white">{ord.symbol}</td>
                              <td
                                className={`font-extrabold ${
                                  ord.side === 'BUY' ? 'text-[#00e676]' : 'text-rose-400'
                                }`}
                              >
                                {ord.side}
                              </td>
                              <td>{ord.orderType || 'MARKET'}</td>
                              <td>{ord.qty}</td>
                              <td>₹{ord.price.toLocaleString('en-IN')}</td>
                              <td className="font-bold text-[#00e676]">{ord.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Asset Allocation Donut Card */}
                <div className="lg:col-span-4 bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-extrabold text-white">Asset Allocation</h2>
                    <PieChart className="w-4 h-4 text-[#00e676]" />
                  </div>

                  {allocationList.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      Buy stocks to see live portfolio allocation breakdown.
                    </div>
                  ) : (
                    <>
                      <div className="relative w-40 h-40 mx-auto my-3 flex items-center justify-center">
                        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                          {allocationList.reduce(
                            (acc, slice) => {
                              const dash = `${slice.pct} ${100 - slice.pct}`;
                              const el = (
                                <circle
                                  key={slice.symbol}
                                  cx="18"
                                  cy="18"
                                  r="14"
                                  fill="transparent"
                                  stroke={slice.color}
                                  strokeWidth="4.5"
                                  strokeDasharray={dash}
                                  strokeDashoffset={-acc.offset}
                                />
                              );
                              return {
                                offset: acc.offset + slice.pct,
                                elements: [...acc.elements, el],
                              };
                            },
                            { offset: 0, elements: [] }
                          ).elements}
                        </svg>
                        <div className="absolute text-center">
                          <p className="text-xs font-black text-white">
                            ₹{Math.round(totalCurrentVal).toLocaleString('en-IN')}
                          </p>
                          <p className="text-[10px] text-slate-400">Invested</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-slate-800">
                        {allocationList.map((item) => (
                          <div
                            key={item.symbol}
                            className="flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="font-bold text-slate-200">{item.symbol}</span>
                            </div>
                            <span className="font-bold text-slate-400">{item.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. MARKETS VIEW */}
          {activeNav === 'Markets' && (
            <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-black text-white">Explore {category} Market</h1>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(marketData).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        category === cat
                          ? 'bg-[#00e676] text-slate-950'
                          : 'bg-[#060b10] text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[68vh]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 uppercase sticky top-0 bg-[#0c141d]">
                    <tr>
                      <th className="py-3">Symbol</th>
                      <th>Current Price</th>
                      <th>Day High</th>
                      <th>Day Low</th>
                      <th>Change</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredItems.map((item) => {
                      const isPos = item.change >= 0;
                      return (
                        <tr
                          key={item.symbol}
                          onClick={() => openStockInTerminal(item.symbol)}
                          className="hover:bg-slate-800/40 cursor-pointer"
                        >
                          <td className="py-3.5">
                            <p className="font-extrabold text-white">
                              {item.symbol.replace('.NS', '')}
                            </p>
                            <p className="text-[11px] text-slate-400">{item.name}</p>
                          </td>
                          <td className="font-extrabold text-white">
                            ₹{item.price.toLocaleString('en-IN')}
                          </td>
                          <td className="text-[#00e676] font-bold">
                            ₹{item.dayHigh.toLocaleString('en-IN')}
                          </td>
                          <td className="text-rose-400 font-bold">
                            ₹{item.dayLow.toLocaleString('en-IN')}
                          </td>
                          <td
                            className={`font-extrabold ${
                              isPos ? 'text-[#00e676]' : 'text-rose-400'
                            }`}
                          >
                            {isPos ? '▲ +' : '▼ '}
                            {item.percent}%
                          </td>
                          <td className="text-right">
                            <button className="px-3 py-1.5 rounded-lg bg-[#00e676]/15 hover:bg-[#00e676] text-[#00e676] hover:text-slate-950 font-bold transition-all cursor-pointer">
                              Trade →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. WATCHLIST VIEW */}
          {activeNav === 'Watchlist' && (
            <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 space-y-4">
              <h1 className="text-xl font-black text-white">My Watchlist ({watchlist.length})</h1>
              <div className="divide-y divide-slate-800/70">
                {marketData.Stocks.filter((s) => watchlist.includes(s.symbol)).map((item) => (
                  <div
                    key={item.symbol}
                    onClick={() => openStockInTerminal(item.symbol)}
                    className="py-3.5 flex items-center justify-between hover:bg-slate-800/40 px-3 rounded-xl cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-white">
                        {item.symbol.replace('.NS', '')}
                      </p>
                      <p className="text-xs text-slate-400">{item.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-white">
                        ₹{item.price.toLocaleString('en-IN')}
                      </p>
                      <span
                        className={`text-xs font-bold ${
                          item.change >= 0 ? 'text-[#00e676]' : 'text-rose-400'
                        }`}
                      >
                        {item.change >= 0 ? '+' : ''}
                        {item.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. ALERTS & PENDING LIMIT/SL ORDERS VIEW */}
          {activeNav === 'Alerts' && (
            <div className="bg-[#0c141d] border border-slate-800/90 rounded-2xl p-5 space-y-4">
              <h1 className="text-xl font-black text-white">
                Order Book & Active Price Alerts ({orders.length})
              </h1>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No orders or Limit/Stop-Loss price alerts yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400 uppercase">
                      <tr>
                        <th className="py-3">Order ID</th>
                        <th>Time</th>
                        <th>Symbol</th>
                        <th>Side</th>
                        <th>Mode</th>
                        <th>Qty</th>
                        <th>Price / Trigger</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {orders.map((ord, i) => {
                        const oid = ord.orderId || ord.id;
                        return (
                          <tr key={oid || i}>
                            <td className="py-3 font-mono text-slate-400">{oid}</td>
                            <td className="text-slate-400">{ord.time}</td>
                            <td className="font-bold text-white">{ord.symbol}</td>
                            <td>
                              <span
                                className={`inline-flex items-center gap-1 font-extrabold ${
                                  ord.side === 'BUY' ? 'text-[#00e676]' : 'text-rose-400'
                                }`}
                              >
                                {ord.side === 'BUY' ? (
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                ) : (
                                  <ArrowDownRight className="w-3.5 h-3.5" />
                                )}
                                {ord.side}
                              </span>
                            </td>
                            <td>{ord.orderType || 'MARKET'}</td>
                            <td>{ord.qty}</td>
                            <td className="font-bold text-white">
                              ₹{ord.price.toLocaleString('en-IN')}
                            </td>
                            <td>
                              {ord.status === 'PENDING' ? (
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                                    PENDING
                                  </span>
                                  <button
                                    onClick={() => handleCancelOrder(oid)}
                                    className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : ord.status === 'CANCELLED' ? (
                                <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                                  <XCircle className="w-3.5 h-3.5" />
                                  CANCELLED
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[#00e676] font-bold">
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
                </div>
              )}
            </div>
          )}

          {/* 7. NEWS & LEARN & SETTINGS VIEWS */}
          {activeNav === 'News' && <About />}
          {activeNav === 'Learn' && <Help />}
          {activeNav === 'Settings' && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-[#0c141d] border border-emerald-500/30 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-white">
                    {user?.name || 'Himanshu Kumar'}
                  </h2>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
                <button
                  onClick={handleResetAccount}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 font-bold text-xs cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset ₹2,00,000 Wallet
                </button>
              </div>
              <Disclaimer />
              <Contact />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
import {
  TrendingUp,
  FlaskConical,
  BarChart3,
  Sparkles,
  GraduationCap,
  Radio,
  CandlestickChart,
  ArrowLeftRight,
  Wallet,
  PieChart,
  Bell,
  BrainCircuit,
  Newspaper,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Activity,
} from 'lucide-react';

export default function LandingPage({ onOpenAuth }) {
  const topFeatures = [
    {
      icon: FlaskConical,
      title: 'Paper Trading',
      desc: 'Trade with ₹2,00,000 virtual money',
      color: 'text-[#00e676]',
    },
    {
      icon: BarChart3,
      title: 'Live Market Data',
      desc: 'Real-time NSE stock prices',
      color: 'text-[#00e676]',
    },
    {
      icon: Sparkles,
      title: 'AI Stock Analysis',
      desc: 'Get smart RSI & trend insights',
      color: 'text-[#00e676]',
    },
    {
      icon: GraduationCap,
      title: 'Learn & Grow',
      desc: 'From basics to pro strategies',
      color: 'text-[#00e676]',
    },
  ];

  const keyFeaturesStrip = [
    { icon: Radio, label: 'Live Market Data', color: 'text-[#00e676]' },
    { icon: CandlestickChart, label: 'Interactive Charts', color: 'text-rose-400' },
    { icon: ArrowLeftRight, label: 'Buy/Sell Simulation', color: 'text-[#00e676]' },
    { icon: Wallet, label: 'Virtual Wallet', color: 'text-amber-400' },
    { icon: PieChart, label: 'Portfolio & P&L', color: 'text-sky-400' },
    { icon: Bell, label: 'Stock Alerts', color: 'text-amber-400' },
    { icon: BrainCircuit, label: 'AI-based Analysis', color: 'text-purple-400' },
    { icon: Newspaper, label: 'Market News', color: 'text-blue-400' },
    { icon: BookOpen, label: 'Learn Trading', color: 'text-indigo-400' },
    { icon: ShieldCheck, label: 'Risk Management', color: 'text-[#00e676]' },
  ];

  const candles = [
    { x: 24, y: 120, h: 26, up: true },
    { x: 54, y: 102, h: 32, up: true },
    { x: 84, y: 112, h: 20, up: false },
    { x: 114, y: 88, h: 36, up: true },
    { x: 144, y: 95, h: 18, up: false },
    { x: 174, y: 74, h: 38, up: true },
    { x: 204, y: 82, h: 22, up: false },
    { x: 234, y: 58, h: 42, up: true },
    { x: 264, y: 48, h: 36, up: true },
    { x: 294, y: 56, h: 24, up: false },
    { x: 324, y: 34, h: 46, up: true },
    { x: 354, y: 20, h: 44, up: true },
    { x: 384, y: 12, h: 40, up: true },
  ];

  return (
    <div className="min-h-screen bg-[#060b10] text-slate-100 flex flex-col justify-between selection:bg-[#00e676] selection:text-slate-950">
      {/* ==================== TOP NAVBAR ==================== */}
      <header className="border-b border-slate-800/80 bg-[#080e15]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00e676]/15 border border-[#00e676]/40 flex items-center justify-center text-[#00e676]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              StockTrader <span className="text-[#00e676]">Pro</span>
            </span>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-300">
            <a href="#hero" className="text-white border-b-2 border-[#00e676] pb-1">
              Home
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#00e676] transition-colors cursor-pointer"
            >
              Markets
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#00e676] transition-colors cursor-pointer"
            >
              Trade
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#00e676] transition-colors cursor-pointer"
            >
              Analysis
            </button>
            <a href="#features" className="hover:text-[#00e676] transition-colors">
              Learn
            </a>
            <a href="#features" className="hover:text-[#00e676] transition-colors">
              About
            </a>
          </nav>

          {/* Right Auth Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 rounded-lg border border-slate-700 hover:border-[#00e676]/50 text-xs font-bold text-slate-200 transition-all cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 rounded-lg bg-[#00e676] hover:bg-emerald-400 text-slate-950 text-xs font-black transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* ==================== HERO SECTION ==================== */}
      <section
        id="hero"
        className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-12 pb-10 grid lg:grid-cols-12 gap-10 items-center"
      >
        {/* Left Hero Text & CTA */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00e676]/10 border border-[#00e676]/30 text-[11px] font-bold text-[#00e676]">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            REAL NSE LIVE PAPER TRADING TERMINAL
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black leading-[1.1] tracking-tight text-white">
            Trade. Learn. Analyze.
            <span className="block text-[#00e676] mt-1">Without Real Risk.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-lg leading-relaxed">
            A powerful paper trading platform to practice, analyze and master stock trading
            with real market data and ₹2,00,000 virtual capital.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#00e676] hover:bg-emerald-400 text-slate-950 font-black text-sm transition-all shadow-xl shadow-emerald-500/25 cursor-pointer"
            >
              Start Paper Trading
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#features"
              className="px-6 py-3.5 rounded-xl bg-[#0c141d] hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm transition-all"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Right Side Bullish Neon Market Card */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl bg-gradient-to-br from-[#0c2119] via-[#09131c] to-[#060b10] border border-[#00e676]/30 p-6 shadow-2xl shadow-emerald-500/10 overflow-hidden">
            {/* Ambient Green Glow */}
            <div className="absolute -right-14 -top-14 w-60 h-60 bg-[#00e676]/20 blur-3xl rounded-full pointer-events-none" />

            {/* Top Live Ticker Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-5">
              <div>
                <span className="text-xs font-bold text-slate-400">
                  RELIANCE • NSE LIVE SIMULATION
                </span>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="text-2xl font-black text-white">₹2,954.30</span>
                  <span className="text-xs font-bold text-[#00e676] bg-[#00e676]/15 px-2 py-0.5 rounded">
                    +32.45 (+1.11%) ▲
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Virtual Margin</span>
                <span className="text-sm font-black text-[#00e676]">₹2,00,000.00</span>
              </div>
            </div>

            {/* Bullish Candlestick + Breakout Curve */}
            <svg viewBox="0 0 420 180" className="w-full h-44 overflow-visible">
              <line x1="0" y1="40" x2="420" y2="40" stroke="#1e293b" strokeDasharray="4 4" />
              <line x1="0" y1="90" x2="420" y2="90" stroke="#1e293b" strokeDasharray="4 4" />
              <line x1="0" y1="140" x2="420" y2="140" stroke="#1e293b" strokeDasharray="4 4" />

              {candles.map((c, idx) => (
                <g key={idx}>
                  <line
                    x1={c.x + 6}
                    y1={c.y - 10}
                    x2={c.x + 6}
                    y2={c.y + c.h + 10}
                    stroke={c.up ? '#00e676' : '#f43f5e'}
                    strokeWidth="2"
                  />
                  <rect
                    x={c.x}
                    y={c.y}
                    width="12"
                    height={c.h}
                    rx="2"
                    fill={c.up ? '#00e676' : '#f43f5e'}
                  />
                </g>
              ))}

              <path
                d="M 20 138 Q 140 105, 230 70 T 400 16"
                fill="none"
                stroke="#00e676"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>

            {/* 4 Mini Feature Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-slate-800/80">
              {topFeatures.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="bg-[#080e15]/90 border border-slate-800 rounded-xl p-3 text-center"
                  >
                    <Icon className={`w-5 h-5 mx-auto mb-1.5 ${feat.color}`} />
                    <p className="text-[11px] font-bold text-white">{feat.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== BOTTOM 10 KEY FEATURES STRIP ==================== */}
      <footer id="features" className="border-t border-slate-800/90 bg-[#080e15] py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="shrink-0 text-center lg:text-left">
            <p className="text-lg font-black text-white leading-tight">
              Key Features of
              <span className="block text-[#00e676]">Stock Trading Project</span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5 w-full">
            {keyFeaturesStrip.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-[#0c141d] border border-slate-800/90 hover:border-[#00e676]/40 rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all"
                >
                  <Icon className={`w-5 h-5 mb-1.5 ${item.color}`} />
                  <span className="text-[10px] font-semibold text-slate-300 leading-tight">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
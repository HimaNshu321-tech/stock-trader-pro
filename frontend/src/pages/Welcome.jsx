import {
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Activity,
  BarChart2,
  Zap,
  Layers,
  Award,
  Heart,
  Play,
} from 'lucide-react';

export default function Welcome({ onLaunchTerminal, onOpenScanner }) {
  const tickerItems = [
    { name: 'NIFTY 50', price: '24,685.40', change: '+0.84%', up: true },
    { name: 'BANK NIFTY', price: '52,310.15', change: '-0.32%', up: false },
    { name: 'RELIANCE', price: '1,315.40', change: '+1.41%', up: true },
    { name: 'TCS', price: '4,120.80', change: '-0.59%', up: false },
    { name: 'HDFCBANK', price: '1,745.00', change: '+1.81%', up: true },
    { name: 'TATAMOTORS', price: '795.60', change: '-1.90%', up: false },
    { name: 'INFY', price: '1,882.30', change: '+0.68%', up: true },
    { name: 'SBIN', price: '842.10', change: '+1.12%', up: true },
  ];

  const features = [
    {
      icon: <BarChart2 className="w-6 h-6 text-emerald-400" />,
      title: 'Pro Candlestick Charts',
      desc: 'TradingView powered interactive charts with real-time 20-SMA & 50-SMA overlays.',
      accent: 'hover:border-emerald-500/50',
    },
    {
      icon: <Activity className="w-6 h-6 text-rose-400" />,
      title: 'Instant RSI & Breakout Scanner',
      desc: 'Filter overbought (RSI > 70) and oversold (RSI < 30) NSE stocks in milliseconds.',
      accent: 'hover:border-rose-500/50',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
      title: '₹10 Lakh Paper Trading Wallet',
      desc: 'Practice Bull Buy and Bear Sell orders with zero financial risk and live P&L tracking.',
      accent: 'hover:border-emerald-500/50',
    },
    {
      icon: <Zap className="w-6 h-6 text-rose-400" />,
      title: 'Zero-Latency Order Execution',
      desc: 'Instant order matching, average buy price calculation, and portfolio analytics.',
      accent: 'hover:border-rose-500/50',
    },
  ];

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-200 flex flex-col">
      {/* 1. LIVE INFINITE TICKER TAPE (Zerodha / Angel One Style) */}
      <div className="bg-[#0b0f17] border-b border-slate-800/80 py-2 overflow-hidden">
        <div className="animate-ticker flex items-center gap-8 px-4">
          {[...tickerItems, ...tickerItems].map((item, index) => (
            <div key={index} className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
              <span className="text-slate-300">{item.name}</span>
              <span className="text-white font-bold">₹{item.price}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  item.up
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {item.up ? '▲' : '▼'} {item.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. TOP GLASS NAVBAR */}
      <header className="px-6 lg:px-14 py-4 flex items-center justify-between border-b border-slate-800/60 bg-[#05070a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-emerald-500/20 to-rose-500/20 p-2.5 rounded-xl border border-emerald-500/30">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight text-trade-gradient flex items-center gap-1.5">
              TradePulse.IN
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">
              Next-Gen NSE Simulator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenScanner}
            className="hidden sm:inline-flex px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 transition-all cursor-pointer"
          >
            Explore Scanner
          </button>
          <button
            onClick={onLaunchTerminal}
            className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-1.5"
          >
            Launch Terminal
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 3. HERO SECTION (With Glowing Green/Red Orbs & Floating Terminal Preview) */}
      <section className="relative flex-1 flex items-center px-6 lg:px-14 py-14 lg:py-20 overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/30 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-emerald-400">Built for Indian Markets (NSE / BSE)</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white">
              Master the{' '}
              <span className="text-trade-gradient">Bull & Bear</span>{' '}
              Markets Without Risking a Rupee.
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
              Experience institutional-grade candlestick charts, automated RSI & Moving Average scanners, and a{' '}
              <span className="text-emerald-400 font-bold">₹10,00,000 virtual wallet</span>—inspired by Zerodha Kite & Angel One.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onLaunchTerminal}
                className="px-7 py-4 rounded-2xl font-extrabold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-400 text-slate-950 shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                Start Paper Trading Free
              </button>

              <button
                onClick={onOpenScanner}
                className="px-7 py-4 rounded-2xl font-extrabold text-sm bg-[#0d1117] border border-rose-500/40 hover:border-rose-400 text-white hover:bg-rose-500/10 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              >
                Scan RSI Breakouts →
              </button>
            </div>

            {/* Trust / Highlight Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 max-w-lg">
              <div>
                <p className="text-2xl font-black text-emerald-400">₹10L</p>
                <p className="text-xs text-slate-400">Virtual Margin</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">0.00%</p>
                <p className="text-xs text-slate-400">Brokerage & Risk</p>
              </div>
              <div>
                <p className="text-2xl font-black text-rose-400">Live</p>
                <p className="text-xs text-slate-400">RSI & SMA Signals</p>
              </div>
            </div>
          </div>

          {/* Right Floating Interactive Preview Card (Angel One / Kite Widget Style) */}
          <div className="lg:col-span-5 animate-float">
            <div className="bg-[#0d1117] border border-slate-800 rounded-3xl p-6 shadow-2xl glow-green space-y-5 relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Top Bullish Signal
                  </span>
                  <h3 className="text-xl font-extrabold text-white mt-0.5">RELIANCE.NS</h3>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-white">₹1,315.40</p>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                    ▲ +1.41%
                  </span>
                </div>
              </div>

              {/* Simulated Mini Candle Bars */}
              <div className="bg-[#07090d] border border-slate-800/80 rounded-2xl p-4">
                <div className="flex items-end justify-between h-28 gap-2 px-2">
                  {[
                    { h: 'h-12', up: true },
                    { h: 'h-16', up: false },
                    { h: 'h-14', up: true },
                    { h: 'h-20', up: true },
                    { h: 'h-14', up: false },
                    { h: 'h-24', up: true },
                    { h: 'h-20', up: false },
                    { h: 'h-28', up: true },
                    { h: 'h-24', up: true },
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-0.5 h-3 ${bar.up ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      <div
                        className={`w-full rounded-sm transition-all duration-500 ${bar.h} ${
                          bar.up
                            ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                            : 'bg-gradient-to-t from-rose-600 to-rose-400'
                        }`}
                      />
                      <div className={`w-0.5 h-2 ${bar.up ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 mt-3 pt-2 border-t border-slate-800/60">
                  <span>RSI (14): <strong className="text-emerald-400">58.4</strong></span>
                  <span>20-SMA: <strong className="text-white">₹1,298.10</strong></span>
                  <span>Trend: <strong className="text-emerald-400">BULLISH</strong></span>
                </div>
              </div>

              {/* Mini Quick-Trade Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={onLaunchTerminal}
                  className="py-3 rounded-xl font-extrabold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  INSTANT BUY
                </button>
                <button
                  onClick={onLaunchTerminal}
                  className="py-3 rounded-xl font-extrabold text-xs bg-rose-600 hover:bg-rose-500 text-white transition-all cursor-pointer shadow-lg shadow-rose-500/20"
                >
                  SHORT SELL
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURES SECTION (Angel One / Zerodha Style Cards) */}
      <section className="px-6 lg:px-14 py-16 bg-[#080b10] border-t border-slate-800/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-black text-trade-gradient">
              Everything a Modern Trader Needs
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Engineered for speed, clarity, and technical precision—whether you are testing swing setups or intraday breakouts.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className={`bg-[#0d1117] border border-slate-800 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2 ${feat.accent}`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CALL-TO-ACTION BANNER */}
      <section className="px-6 lg:px-14 py-14">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-emerald-950/60 via-[#0d1117] to-rose-950/60 border border-slate-800 rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-black text-white">
              Ready to Place Your First Virtual Trade?
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Jump directly into the live terminal with ₹10,00,000 pre-loaded balance.
            </p>
          </div>
          <button
            onClick={onLaunchTerminal}
            className="px-7 py-3.5 rounded-2xl font-extrabold text-sm bg-white text-slate-950 hover:bg-emerald-400 transition-all duration-300 cursor-pointer whitespace-nowrap shadow-xl"
          >
            Enter Trading Terminal →
          </button>
        </div>
      </section>
    </div>
  );
}
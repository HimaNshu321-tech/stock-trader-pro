import {
  TrendingUp,
  ShieldCheck,
  Radio,
  Cpu,
  Landmark,
  ArrowRight,
  Lock,
  Newspaper,
} from 'lucide-react';

export default function LandingPage({ onOpenAuth }) {
  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="border-b border-white/10 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight">
                InvestIQ <span className="text-emerald-400">Pro</span>
              </span>
              <span className="hidden sm:inline-block ml-2.5 text-[11px] text-slate-400 border-l border-white/15 pl-2.5">
                NSE • BSE • Global Markets
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-400 cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition-all"
            >
              Open Free Account
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="max-w-7xl mx-auto px-5 py-14 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            2FA Email OTP Secured • 5,250+ NSE & BSE Equities
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight tracking-tight">
            Research Smarter.{' '}
            <span className="text-tri-gradient">Understand Risk.</span>{' '}
            Invest Better.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Institutional-grade Indian & Global market intelligence terminal. Track live NSE/BSE prices, evaluate walk-forward ML strategies, read 30-day real-time sentiment wires, and practice risk-free with ₹2,00,000 virtual margin.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onOpenAuth('register')}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              Start Paper Trading (₹2L Virtual)
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onOpenAuth('login')}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-sky-400 font-bold text-sm cursor-pointer"
            >
              Sign In with Email OTP
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
            <div>
              <p className="text-xl font-bold text-white">5,250+</p>
              <p className="text-xs text-slate-400">NSE & BSE Stocks</p>
            </div>
            <div>
              <p className="text-xl font-bold text-emerald-400">10 Sec</p>
              <p className="text-xs text-slate-400">Live 30-Day News Sync</p>
            </div>
            <div>
              <p className="text-xl font-bold text-sky-400">2FA OTP</p>
              <p className="text-xs text-slate-400">Email & Admin Guard</p>
            </div>
          </div>
        </div>

        {/* Right Side Unique Interactive Terminal Preview Card */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-2xl p-6 space-y-5 border border-emerald-500/25 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[11px] font-bold text-emerald-400 uppercase">
                  Live Terminal Preview
                </span>
                <h2 className="text-base font-bold text-white">Multi-Asset Intelligence</h2>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-400 text-[11px] font-bold">
                IST Market Clock
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-900/90 p-3.5 rounded-xl flex items-center justify-between border border-white/5">
                <div className="flex items-center gap-2.5">
                  <Radio className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="font-bold text-white">NSE & BSE Direct Hydration</p>
                    <p className="text-[11px] text-slate-400">NIFTY 50, SENSEX, BANK NIFTY & 5,250+ Stocks</p>
                  </div>
                </div>
                <span className="text-emerald-400 font-bold">LIVE</span>
              </div>

              <div className="bg-slate-900/90 p-3.5 rounded-xl flex items-center justify-between border border-white/5">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-sky-400" />
                  <div>
                    <p className="font-bold text-white">Breakout, Buying Zone & Stop-Loss AI</p>
                    <p className="text-[11px] text-slate-400">2% Capital-at-Risk Sizing & Pros/Cons</p>
                  </div>
                </div>
                <span className="text-sky-400 font-bold">QUANT</span>
              </div>

              <div className="bg-slate-900/90 p-3.5 rounded-xl flex items-center justify-between border border-white/5">
                <div className="flex items-center gap-2.5">
                  <Newspaper className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="font-bold text-white">30-Day Real-Time Sentiment Wire</p>
                    <p className="text-[11px] text-slate-400">Auto-refreshes every 10 seconds</p>
                  </div>
                </div>
                <span className="text-emerald-400 font-bold">10s SYNC</span>
              </div>

              <div className="bg-slate-900/90 p-3.5 rounded-xl flex items-center justify-between border border-white/5">
                <div className="flex items-center gap-2.5">
                  <Landmark className="w-4 h-4 text-sky-400" />
                  <div>
                    <p className="font-bold text-white">AMFI Mutual Funds & Step-Up SIP</p>
                    <p className="text-[11px] text-slate-400">Live NAVs, Sharpe/Sortino & Corpus Projection</p>
                  </div>
                </div>
                <span className="text-sky-400 font-bold">AMFI</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/10">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <Lock className="w-3.5 h-3.5" />
                Protected by Email 2FA & Admin Alerts
              </span>
              <span>Zero Real-Money Risk</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 py-4 text-center text-[11px] text-slate-500">
        InvestIQ Pro • Educational Quantitative Research & Paper Trading Terminal
      </footer>
    </div>
  );
}
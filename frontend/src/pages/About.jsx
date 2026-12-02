import { TrendingUp, ShieldCheck, Cpu, BarChart3 } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-[#131722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/30">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">About TradePulse.IN</h1>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">
          TradePulse.IN is an educational FinTech platform built to bridge the gap between theoretical technical analysis and practical stock market execution. Designed specifically for retail learners and students, it combines live NSE/BSE market scanners with a risk-free ₹10,00,000 virtual paper trading simulator.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-[#131722] border border-slate-800 rounded-xl p-5">
          <BarChart3 className="w-6 h-6 text-emerald-400 mb-2" />
          <h3 className="font-semibold text-white mb-1">Technical Scanner</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Automatically computes 14-day RSI, 20-SMA, and 50-SMA indicators to identify overbought and oversold NSE stocks.
          </p>
        </div>

        <div className="bg-[#131722] border border-slate-800 rounded-xl p-5">
          <ShieldCheck className="w-6 h-6 text-sky-400 mb-2" />
          <h3 className="font-semibold text-white mb-1">Zero-Risk Paper Trading</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Test trading strategies using virtual INR capital, track average buy prices, and monitor real-time unrealized P&L.
          </p>
        </div>

        <div className="bg-[#131722] border border-slate-800 rounded-xl p-5">
          <Cpu className="w-6 h-6 text-amber-400 mb-2" />
          <h3 className="font-semibold text-white mb-1">Modern Full-Stack Architecture</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Engineered using React.js, Tailwind CSS, TradingView Lightweight Charts, Node.js, Express, and MongoDB.
          </p>
        </div>
      </div>
    </div>
  );
}
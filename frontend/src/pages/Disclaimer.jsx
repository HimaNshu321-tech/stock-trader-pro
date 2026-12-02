import { AlertTriangle } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="max-w-4xl mx-auto bg-[#131722] border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <AlertTriangle className="w-6 h-6 text-amber-400" />
        <h1 className="text-xl font-bold text-white">Educational Disclaimer & Terms of Use</h1>
      </div>

      <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <p>
          <strong>1. Educational Purpose Only:</strong> TradePulse.IN is an academic software project developed strictly for educational and simulation purposes. None of the indicators, signals (Overbought/Oversold), or charts constitute financial or investment advice.
        </p>
        <p>
          <strong>2. Not a SEBI Registered Advisor:</strong> The creators of this platform are not SEBI-registered investment advisors or research analysts. Users should consult a certified financial planner before investing real capital in Indian equity markets (NSE/BSE).
        </p>
        <p>
          <strong>3. Simulated Virtual Currency:</strong> All balances (₹10,00,000 initial capital) and trades executed on this platform use virtual paper currency with zero real-world monetary value.
        </p>
        <p>
          <strong>4. Market Data Delay:</strong> Historical and intraday market quotes fetched via public APIs may be delayed by 15 minutes and should not be used for live high-frequency trading.
        </p>
      </div>
    </div>
  );
}
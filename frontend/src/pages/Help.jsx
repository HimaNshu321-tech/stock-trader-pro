import { HelpCircle, BookOpen } from 'lucide-react';

export default function Help() {
  const faqs = [
    {
      q: 'How does Paper Trading work on TradePulse.IN?',
      a: 'Every user starts with ₹10,00,000 in virtual cash. You can buy or sell NSE stocks at market prices without risking real money. Your average buy price and unrealized P&L update automatically in the Portfolio tab.',
    },
    {
      q: 'What is RSI (Relative Strength Index)?',
      a: 'RSI is a momentum oscillator ranging from 0 to 100. An RSI above 70 generally indicates an Overbought condition (potential pullback), while an RSI below 30 indicates an Oversold condition (potential bounce).',
    },
    {
      q: 'How do I read the 20-SMA line on the candlestick chart?',
      a: 'The blue line represents the 20-day Simple Moving Average. When the stock price trades above the 20-SMA, short-term momentum is considered bullish; below it is considered bearish.',
    },
    {
      q: 'Can I reset my virtual wallet balance?',
      a: 'Once connected to the MongoDB backend in Phase 2, you will get a one-click Reset Portfolio button in your profile settings to restore ₹10,00,000.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-[#131722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2.5 mb-2">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Help Center & Trading Guide</h1>
        </div>
        <p className="text-sm text-slate-400">
          Quick guide to using the trading terminal, understanding technical indicators, and managing virtual orders.
        </p>
      </div>

      {/* Step-by-Step Quick Start */}
      <div className="bg-[#131722] border border-slate-800 rounded-xl p-6">
        <h2 className="text-base font-bold text-white mb-4">Quick Start Guide</h2>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#0b0e14] border border-slate-800 p-4 rounded-lg">
            <span className="text-emerald-400 font-bold">Step 1: Select a Stock</span>
            <p className="text-slate-400 mt-1">Pick any NSE stock from the left Watchlist or use the top search bar.</p>
          </div>
          <div className="bg-[#0b0e14] border border-slate-800 p-4 rounded-lg">
            <span className="text-sky-400 font-bold">Step 2: Analyze Chart & RSI</span>
            <p className="text-slate-400 mt-1">Check the candlestick trend, 20-SMA line, and RSI signal before entering a trade.</p>
          </div>
          <div className="bg-[#0b0e14] border border-slate-800 p-4 rounded-lg">
            <span className="text-amber-400 font-bold">Step 3: Execute & Track P&L</span>
            <p className="text-slate-400 mt-1">Enter quantity in the right Order Panel, click Buy/Sell, and track returns in Portfolio.</p>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-[#131722] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-slate-800">
          {faqs.map((item, idx) => (
            <div key={idx} className="py-4 first:pt-2 last:pb-0">
              <h3 className="text-sm font-semibold text-white mb-1">{item.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
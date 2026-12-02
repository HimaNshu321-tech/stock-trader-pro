import { useState } from 'react';

export default function OrderPanel({ stock, balance, holdingQty, onExecuteTrade }) {
  const [side, setSide] = useState('BUY');
  const [lots, setLots] = useState(1);

  const lotSize = stock.lotSize || 1;
  const totalShares = lots * lotSize;
  const totalValue = Number((stock.price * totalShares).toFixed(2));

  const canBuy = side === 'BUY' && totalValue <= balance && totalShares > 0;
  const canSell = side === 'SELL' && totalShares <= holdingQty && totalShares > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((side === 'BUY' && canBuy) || (side === 'SELL' && canSell)) {
      onExecuteTrade(side, stock, totalShares);
      setLots(1);
    }
  };

  return (
    <aside
      className={`w-80 bg-[#0d1117] border-l border-slate-800/80 p-5 flex flex-col justify-between transition-all duration-500 ${
        side === 'BUY' ? 'glow-green' : 'glow-red'
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-trade-gradient">
            {stock.category} Order
          </h2>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 font-bold">
            Lot: {lotSize}
          </span>
        </div>

        {/* Buy / Sell Toggle */}
        <div className="grid grid-cols-2 gap-2 bg-[#07090d] p-1.5 rounded-xl border border-slate-800 mb-5">
          <button
            type="button"
            onClick={() => setSide('BUY')}
            className={`py-2 rounded-lg text-sm font-extrabold transition-all duration-300 cursor-pointer ${
              side === 'BUY'
                ? 'bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 shadow-lg shadow-emerald-500/30 scale-[1.03]'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            {stock.category === 'Mutual Funds' ? 'INVEST' : 'BULL BUY'}
          </button>
          <button
            type="button"
            onClick={() => setSide('SELL')}
            className={`py-2 rounded-lg text-sm font-extrabold transition-all duration-300 cursor-pointer ${
              side === 'SELL'
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-lg shadow-rose-500/30 scale-[1.03]'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            {stock.category === 'Mutual Funds' ? 'REDEEM' : 'BEAR SELL'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Instrument</label>
            <div className="bg-[#07090d] border border-slate-800 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white flex justify-between items-center">
              <span className="truncate">{stock.symbol}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {stock.category}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              {lotSize > 1 ? `Lots (1 Lot = ${lotSize} Qty)` : stock.category === 'Mutual Funds' ? 'Units' : 'Quantity'}
            </label>
            <input
              type="number"
              min="1"
              value={lots}
              onChange={(e) => setLots(Math.max(1, parseInt(e.target.value) || 1))}
              className={`w-full bg-[#07090d] border px-3.5 py-2.5 rounded-xl text-sm font-bold text-white focus:outline-none transition-colors duration-300 ${
                side === 'BUY' ? 'border-slate-700 focus:border-emerald-500' : 'border-slate-700 focus:border-rose-500'
              }`}
            />
          </div>

          <div className="bg-[#07090d] border border-slate-800 p-4 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>{stock.category === 'Mutual Funds' ? 'Current NAV' : 'Market Price'}</span>
              <span className="text-white font-semibold">₹{stock.price.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Total Qty</span>
              <span className="text-white font-semibold">{totalShares}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>In Portfolio</span>
              <span className="text-white font-semibold">{holdingQty}</span>
            </div>
            <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-extrabold">
              <span className="text-slate-300">Required Margin</span>
              <span className={side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}>
                ₹{totalValue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={side === 'BUY' ? !canBuy : !canSell}
            className={`w-full py-3 rounded-xl font-extrabold text-sm tracking-wide transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none ${
              side === 'BUY'
                ? 'bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-950 shadow-lg shadow-emerald-500/25'
                : 'bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white shadow-lg shadow-rose-500/25'
            }`}
          >
            {side === 'BUY'
              ? `BUY ${stock.symbol.replace('.NS', '')}`
              : `SELL ${stock.symbol.replace('.NS', '')}`}
          </button>
        </form>
      </div>

      <div className="text-[11px] text-slate-500 border-t border-slate-800/80 pt-3 text-center">
        Multi-Asset Simulator • Stocks, F&O, MF & MCX
      </div>
    </aside>
  );
}
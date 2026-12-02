import { TrendingUp, Search, Wallet, Heart } from 'lucide-react';

export default function Navbar({
  balance,
  searchQuery,
  setSearchQuery,
  category,
  onCategoryChange,
  onLogoClick,
}) {
  const segments = ['Stocks', 'F&O', 'Mutual Funds', 'Commodity'];

  return (
    <header className="bg-[#0d1117]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo */}
        <div onClick={onLogoClick} className="flex items-center gap-2.5 cursor-pointer group">
          <div className="bg-gradient-to-br from-emerald-500/20 to-rose-500/20 p-2 rounded-xl border border-emerald-500/30">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-black text-lg tracking-tight text-trade-gradient flex items-center gap-1">
              TradePulse.IN
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
            </h1>
            <p className="text-[10px] text-slate-400 -mt-1">Multi-Asset Paper Trading</p>
          </div>
        </div>

        {/* TOP SEGMENT OPTIONS: Stocks | F&O | Mutual Funds | Commodity */}
        <div className="flex items-center gap-1.5 bg-[#07090d] p-1 rounded-xl border border-slate-800 overflow-x-auto">
          {segments.map((seg) => (
            <button
              key={seg}
              onClick={() => onCategoryChange(seg)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                category === seg
                  ? 'bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 shadow-md shadow-emerald-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>

        {/* Search & Virtual Wallet */}
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${category}...`}
              className="bg-[#07090d] border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 w-44 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-950/60 to-rose-950/30 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <div>
              <p className="text-[9px] text-slate-400 uppercase">Margin</p>
              <p className="text-xs font-extrabold text-emerald-400">
                ₹{balance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
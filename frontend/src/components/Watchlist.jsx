import { Search } from 'lucide-react';

export default function Watchlist({
  category,
  setCategory,
  items,
  selectedAsset,
  onSelect,
  searchQuery,
  setSearchQuery,
}) {
  const categories = ['Stocks', 'F&O', 'Mutual Funds', 'Commodity'];

  return (
    <aside className="w-80 bg-[#0d1117] border-r border-slate-800/80 flex flex-col">
      {/* 4 Asset Segment Tabs */}
      <div className="p-3 border-b border-slate-800/80 bg-[#07090d]">
        <div className="grid grid-cols-2 gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`py-1.5 px-2 rounded-lg text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-[#0d1117] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Instant Search Filter inside Watchlist */}
        <div className="relative mt-2.5">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${category} (${items.length})...`}
            className="w-full bg-[#0d1117] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Header Count */}
      <div className="px-4 py-2 border-b border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
        <span className="font-bold uppercase tracking-wider text-trade-gradient">
          {category} ({items.length})
        </span>
        <span className="flex items-center gap-1.5 text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          LIVE
        </span>
      </div>

      {/* Scrollable Asset List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50 max-h-[calc(100vh-215px)]">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No matching {category} found.
          </div>
        ) : (
          items.map((item) => {
            const isPositive = item.change >= 0;
            const isSelected = selectedAsset.symbol === item.symbol;

            return (
              <button
                key={item.symbol}
                onClick={() => onSelect(item)}
                className={`w-full text-left px-4 py-3 transition-all duration-200 flex items-center justify-between hover:pl-5 cursor-pointer ${
                  isSelected
                    ? isPositive
                      ? 'bg-emerald-500/10 border-l-4 border-emerald-500'
                      : 'bg-rose-500/10 border-l-4 border-rose-500'
                    : 'hover:bg-slate-800/40'
                }`}
              >
                <div>
                  <p className="font-bold text-xs text-white">
                    {item.symbol.replace('.NS', '')}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate w-36">{item.name}</p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-xs text-white">₹{item.price.toLocaleString('en-IN')}</p>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5 ${
                      isPositive
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {isPositive ? '▲ +' : '▼ '}
                    {item.percent}%
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
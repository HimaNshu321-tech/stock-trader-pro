import { useState, useEffect } from 'react';
import {
  Globe,
  Coins,
  Landmark,
  Calculator,
  AlertCircle,
  Gauge,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function GlobalIntelligenceView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/intelligence/global`)
      .then((res) => res.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-xs font-bold text-amber-300 animate-pulse">
        Loading Global Indices & AI Briefing...
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-tri-gradient flex items-center gap-2">
            <Globe className="w-6 h-6 text-emerald-300" />
            Global Market Intelligence & Macro Scenarios
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live tracking of US, Asian & Indian Indices, USD/INR, Dollar Index & Treasury Yields
          </p>
        </div>

        <div className="bg-[#060a12] border border-amber-300/30 rounded-xl px-4 py-2.5 flex items-center gap-3">
          <Gauge className="w-5 h-5 text-amber-300" />
          <div>
            <span className="text-[10px] text-slate-400 block">MARKET MOOD METER</span>
            <span className="text-xs font-black text-emerald-300">
              {data.marketMoodMeter.score}/100 • {data.marketMoodMeter.label}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {data.indices.map((idx) => {
          const isPos = idx.percent >= 0;
          return (
            <div key={idx.symbol} className="glass-card glass-card-hover rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-amber-300 uppercase">{idx.region}</span>
                <span
                  className={`text-[11px] font-extrabold ${
                    isPos ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {isPos ? `+${idx.percent}%` : `${idx.percent}%`}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-300">{idx.name}</p>
              <p className="text-lg font-black text-white">{idx.price.toLocaleString('en-IN')}</p>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-card border-emerald-400/30 rounded-2xl p-5 space-y-2">
          <span className="text-[11px] font-black text-emerald-300">BULLISH SCENARIO</span>
          <p className="text-xs text-slate-300 leading-relaxed">{data.scenarios.bullish}</p>
        </div>
        <div className="glass-card border-amber-300/30 rounded-2xl p-5 space-y-2">
          <span className="text-[11px] font-black text-amber-300">NEUTRAL / BASE SCENARIO</span>
          <p className="text-xs text-slate-300 leading-relaxed">{data.scenarios.neutral}</p>
        </div>
        <div className="glass-card border-rose-400/30 rounded-2xl p-5 space-y-2">
          <span className="text-[11px] font-black text-rose-300">BEARISH RISK SCENARIO</span>
          <p className="text-xs text-slate-300 leading-relaxed">{data.scenarios.bearish}</p>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
        Source: {data.source} • {data.disclaimer}
      </p>
    </div>
  );
}

// =========================================================================
// DEEP COMMODITY INTELLIGENCE VIEW (Full Specs, MCX INR, Levels & Stock Impact)
// =========================================================================
export function CommodityIntelligenceView() {
  const [data, setData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/intelligence/commodities`)
      .then((res) => res.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-xs font-bold text-amber-300 animate-pulse">
        Fetching COMEX / NYMEX & MCX Commodity Intelligence...
      </div>
    );
  }
  if (!data) return null;

  const filtered =
    selectedCategory === 'ALL'
      ? data.commodities
      : data.commodities.filter((c) =>
          c.category.toLowerCase().includes(selectedCategory.toLowerCase())
        );

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-tri-gradient flex items-center gap-2">
            <Coins className="w-6 h-6 text-amber-300" />
            Deep Commodity Intelligence (COMEX + MCX Parity)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live Global & INR MCX prices, 52W range, technical support/resistance, supply-demand & Indian sector beneficiaries
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'Precious', 'Energy', 'Base Metals'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-emerald-300 to-amber-300 text-slate-950 font-black'
                  : 'bg-[#070b14] text-slate-300 border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((c) => {
          const isPos = c.percent >= 0;
          return (
            <div key={c.symbol} className="glass-card glass-card-hover rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-black text-amber-300 uppercase">
                    {c.category} • {c.mcxSymbol}
                  </span>
                  <h2 className="text-xl font-black text-white mt-0.5">{c.name}</h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-black ${
                    isPos
                      ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-rose-400/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {isPos ? `▲ +${c.percent}%` : `▼ ${c.percent}%`}
                </span>
              </div>

              {/* Dual Pricing: Global USD + MCX INR Parity */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 p-3.5 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">Global Futures ({c.unit})</span>
                  <span className="text-xl font-black text-white">
                    ${c.price.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="bg-amber-400/10 border border-amber-300/25 p-3.5 rounded-xl">
                  <span className="text-[10px] text-amber-300 block">MCX India Parity (Est.)</span>
                  <span className="text-xl font-black text-amber-200">
                    ₹{c.mcxApproxINR.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Technical Levels & 52W Range */}
              <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                <div className="bg-white/5 rounded-lg p-2">
                  <span className="text-slate-400 block text-[9px]">SUPPORT</span>
                  <span className="font-bold text-rose-400">${c.support}</span>
                </div>
                <div className="bg-white/5 rounded-lg p-2">
                  <span className="text-slate-400 block text-[9px]">RESISTANCE</span>
                  <span className="font-bold text-emerald-300">${c.resistance}</span>
                </div>
                <div className="bg-white/5 rounded-lg p-2">
                  <span className="text-slate-400 block text-[9px]">52W LOW</span>
                  <span className="font-bold text-slate-300">${c.low52}</span>
                </div>
                <div className="bg-white/5 rounded-lg p-2">
                  <span className="text-slate-400 block text-[9px]">52W HIGH</span>
                  <span className="font-bold text-slate-300">${c.high52}</span>
                </div>
              </div>

              {/* Supply Demand & Indian Stock Impact */}
              <div className="space-y-2 text-xs bg-[#060a12]/80 border border-white/10 rounded-xl p-4">
                <p className="text-slate-300 leading-relaxed">
                  <strong className="text-amber-300">Supply & Demand Drivers:</strong>{' '}
                  {c.supplyDemand}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-emerald-300 font-bold inline-flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Beneficiaries:
                  </span>
                  {c.beneficiaries.map((b) => (
                    <span
                      key={b}
                      className="px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-200 text-[10px] font-bold"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Margin Pressure:
                  </span>
                  {c.marginPressure.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded bg-rose-400/15 text-rose-200 text-[10px] font-bold"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// DEEP MUTUAL FUNDS & STEP-UP SIP VIEW (Live AMFI NAV + Full Fund Breakdown)
// =========================================================================
export function MutualFundsSIPView() {
  const [sipAmount, setSipAmount] = useState(5000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(14);
  const [stepUp, setStepUp] = useState(10);
  const [expandedFund, setExpandedFund] = useState('118989');
  const [data, setData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams({
      monthlySip: String(sipAmount),
      years: String(years),
      expectedReturnPct: String(rate),
      stepUpPct: String(stepUp),
    });
    fetch(`${API_BASE}/intelligence/mutual-funds?${params.toString()}`)
      .then((res) => res.json())
      .then((d) => setData(d));
  }, [sipAmount, years, rate, stepUp]);

  if (!data) {
    return (
      <div className="text-xs font-bold text-amber-300 animate-pulse">
        Fetching Live AMFI NAVs & Quantitative Fund Metrics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-black text-tri-gradient flex items-center gap-2">
          <Landmark className="w-6 h-6 text-emerald-300" />
          Deep Mutual Funds Intelligence & Step-Up SIP Engine
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Live AMFI India NAVs, Alpha, Beta, Sharpe/Sortino Ratios, Sector Allocation, Top Holdings & Step-Up SIP Simulator
        </p>
      </div>

      {/* Interactive Standard vs Step-Up SIP Calculator */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-black text-green-orange flex items-center gap-2">
          <Calculator className="w-4 h-4 text-amber-300" />
          Standard SIP vs Annual Step-Up SIP Wealth Simulator
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-[11px] text-amber-300 font-bold block mb-1">Monthly SIP (₹)</label>
            <input
              type="number"
              value={sipAmount}
              onChange={(e) => setSipAmount(e.target.value)}
              className="w-full bg-[#060a12] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-amber-300 font-bold block mb-1">Tenure (Years)</label>
            <input
              type="number"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full bg-[#060a12] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-amber-300 font-bold block mb-1">Expected CAGR %</label>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full bg-[#060a12] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-emerald-300 font-bold block mb-1">
              Annual Step-Up %
            </label>
            <input
              type="number"
              value={stepUp}
              onChange={(e) => setStepUp(e.target.value)}
              className="w-full bg-[#060a12] border border-emerald-400/30 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-3 text-center">
          <div className="bg-white/5 rounded-xl p-4">
            <span className="text-[11px] text-slate-400 block">Flat SIP Invested</span>
            <span className="text-base font-black text-white">
              ₹{data.sipProjection.standardInvested.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <span className="text-[11px] text-slate-400 block">Flat SIP Corpus</span>
            <span className="text-base font-black text-amber-300">
              ₹{data.sipProjection.standardCorpus.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <span className="text-[11px] text-slate-400 block">Step-Up Invested</span>
            <span className="text-base font-black text-white">
              ₹{data.sipProjection.stepUpInvested.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-emerald-400/15 border border-emerald-400/30 rounded-xl p-4">
            <span className="text-[11px] text-emerald-300 block">
              Step-Up SIP Corpus (+{stepUp}%/yr)
            </span>
            <span className="text-base font-black text-emerald-300">
              ₹{data.sipProjection.stepUpCorpus.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Deep Mutual Fund Cards */}
      <div className="space-y-4">
        {data.funds.map((f) => {
          const isOpen = expandedFund === f.amfiCode;
          return (
            <div key={f.amfiCode} className="glass-card rounded-2xl p-5 space-y-4">
              <div
                onClick={() => setExpandedFund(isOpen ? null : f.amfiCode)}
                className="flex flex-wrap items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-400/15 text-emerald-300 text-[10px] font-black">
                      {f.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Benchmark: {f.benchmark} • AMFI #{f.amfiCode}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">{f.name}</h3>
                  <p className="text-[11px] text-slate-400">
                    Live NAV: <strong className="text-amber-300">₹{f.liveNav}</strong> ({f.navDate}) •
                    AUM: ₹{f.aumCr.toLocaleString('en-IN')} Cr • Manager: {f.fundManager}
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">3Y / 5Y CAGR</span>
                    <span className="text-sm font-black text-emerald-300">
                      {f.cagr3Y}% / {f.cagr5Y}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Sharpe / Alpha</span>
                    <span className="text-sm font-black text-amber-300">
                      {f.sharpeRatio} / +{f.alpha}%
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-amber-300" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </div>

              {isOpen && (
                <div className="pt-4 border-t border-white/10 grid lg:grid-cols-12 gap-6 text-xs">
                  {/* Risk & Fee Metrics */}
                  <div className="lg:col-span-4 space-y-2.5 bg-white/5 rounded-xl p-4">
                    <h4 className="font-black text-amber-300 uppercase text-[11px]">
                      Risk & Fee Breakdown
                    </h4>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Expense Ratio:</span>
                      <span className="font-bold text-white">{f.expenseRatio}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sortino Ratio:</span>
                      <span className="font-bold text-emerald-300">{f.sortinoRatio}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Portfolio Beta:</span>
                      <span className="font-bold text-white">{f.beta}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Max Drawdown:</span>
                      <span className="font-bold text-rose-400">{f.maxDrawdownPct}%</span>
                    </div>
                    <div className="pt-1 text-[11px] text-slate-400">
                      <strong className="text-slate-200">Exit Load:</strong> {f.exitLoad}
                    </div>
                  </div>

                  {/* Sector Allocation */}
                  <div className="lg:col-span-4 space-y-2.5 bg-white/5 rounded-xl p-4">
                    <h4 className="font-black text-emerald-300 uppercase text-[11px]">
                      Sector Allocation
                    </h4>
                    {f.sectorAllocation.map((sec) => (
                      <div key={sec.sector} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-200">{sec.sector}</span>
                          <span className="font-bold text-amber-200">{sec.pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-300 to-amber-300 rounded-full"
                            style={{ width: `${sec.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Top Equity Holdings */}
                  <div className="lg:col-span-4 space-y-2 bg-white/5 rounded-xl p-4">
                    <h4 className="font-black text-rose-300 uppercase text-[11px]">
                      Top Portfolio Holdings
                    </h4>
                    <div className="divide-y divide-white/10">
                      {f.topHoldings.map((h) => (
                        <div key={h.stock} className="py-1.5 flex justify-between text-[11px]">
                          <span className="font-bold text-white">{h.stock}</span>
                          <span className="text-emerald-300 font-black">{h.weight}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
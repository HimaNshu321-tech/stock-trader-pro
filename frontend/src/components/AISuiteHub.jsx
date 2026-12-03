import { useState, useEffect } from 'react';
import {
  BrainCircuit,
  ShieldAlert,
  Newspaper,
  Cpu,
  Play,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Info,
  RefreshCw,
  Layers,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AISuiteHub({ token, stocksList, defaultSymbol, onTradeStock }) {
  const [activeEngine, setActiveEngine] = useState('analyst');
  const [selectedSymbol, setSelectedSymbol] = useState(defaultSymbol || 'RELIANCE.NS');
  const [sentimentScope, setSentimentScope] = useState('ALL_STOCKS'); // 'ALL_STOCKS' | 'SINGLE'
  const [loading, setLoading] = useState(false);

  const [analystData, setAnalystData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [sentimentData, setSentimentData] = useState(null);
  const [sentimentAutoSync, setSentimentAutoSync] = useState(true);
  const [lastSentimentSync, setLastSentimentSync] = useState('');
  const [mlData, setMlData] = useState(null);

  const [mlCapital, setMlCapital] = useState(100000);
  const [mlFast, setMlFast] = useState(5);
  const [mlSlow, setMlSlow] = useState(15);

  const fetchStockAnalyst = async (sym = selectedSymbol) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/analyst`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: sym }),
      });
      const data = await res.json();
      if (res.ok) setAnalystData(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchRiskAnalyst = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/risk`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setRiskData(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchNewsSentiment = async (targetSymbol, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/sentiment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: targetSymbol }),
      });
      const data = await res.json();
      if (res.ok) {
        setSentimentData(data);
        setLastSentimentSync(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }) + ' IST'
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchMLEvaluator = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/ml-evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          initialCapital: Number(mlCapital),
          fastWindow: Number(mlFast),
          slowWindow: Number(mlSlow),
        }),
      });
      const data = await res.json();
      if (res.ok) setMlData(data);
    } finally {
      setLoading(false);
    }
  };

  const activeSentimentTarget =
    sentimentScope === 'ALL_STOCKS' ? 'ALL_STOCKS' : selectedSymbol;

  useEffect(() => {
    if (activeEngine === 'analyst') fetchStockAnalyst(selectedSymbol);
    if (activeEngine === 'risk') fetchRiskAnalyst();
    if (activeEngine === 'sentiment') fetchNewsSentiment(activeSentimentTarget, false);
    if (activeEngine === 'ml') fetchMLEvaluator();
  }, [activeEngine, selectedSymbol, sentimentScope]);

  // 10-Second Auto-Refresh for 30-Day News Sentiment (Both Single Stock & All Added Stocks)
  useEffect(() => {
    if (activeEngine !== 'sentiment' || !sentimentAutoSync) return;
    const timer = setInterval(() => {
      fetchNewsSentiment(activeSentimentTarget, true);
    }, 10000);
    return () => clearInterval(timer);
  }, [activeEngine, sentimentAutoSync, activeSentimentTarget]);

  const engines = [
    { id: 'analyst', label: '1. AI Stock Analyst', icon: BrainCircuit },
    { id: 'risk', label: '2. AI Risk Analyst', icon: ShieldAlert },
    { id: 'sentiment', label: '3. 30-Day News Sentiment', icon: Newspaper },
    { id: 'ml', label: '4. ML Strategy Evaluator', icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Company Dropdown */}
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">
            InvestIQ Quantitative & Risk Intelligence Suite
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Inspect 30-day live news sentiment across all added stocks (10s auto-sync), portfolio risk, and walk-forward ML backtests
          </p>
        </div>

        <select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white max-w-xs"
        >
          {stocksList.map((s) => (
            <option key={s.symbol} value={s.symbol}>
              {s.symbol} — {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* 4 Engine Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {engines.map((eng) => {
          const Icon = eng.icon;
          const active = activeEngine === eng.id;
          return (
            <button
              key={eng.id}
              onClick={() => setActiveEngine(eng.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                active
                  ? 'bg-emerald-500/15 border-emerald-500/45 text-white shadow-md'
                  : 'glass-card text-slate-400 hover:text-white border-white/10'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-emerald-400' : 'text-sky-400'}`} />
              <span className="text-xs font-bold">{eng.label}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="text-xs font-semibold text-emerald-400 animate-pulse">
          Syncing live exchange & 30-day news telemetry...
        </div>
      )}

      {/* ==================== ENGINE 1: AI STOCK ANALYST ==================== */}
      {activeEngine === 'analyst' && analystData && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-sky-400">{analystData.engine}</span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                AI Score: {analystData.aiCompositeScore}/100
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{analystData.companyName}</h2>
              <p className="text-3xl font-bold text-emerald-400 mt-1">
                ₹{analystData.currentPrice.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="inline-block px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs">
              SCENARIO VERDICT: {analystData.verdict}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{analystData.analystNote}</p>
            <button
              onClick={() => onTradeStock(analystData.symbol)}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Simulate {analystData.symbol} in Paper Trading →
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-xs font-bold text-sky-400 uppercase mb-3">
                Fundamental & Financial Ratios
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">Market Cap</span>
                  <span className="font-bold text-white">{analystData.financials.marketCap}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">Trailing P/E</span>
                  <span className="font-bold text-sky-400">{analystData.financials.peRatio}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">TTM EPS</span>
                  <span className="font-bold text-emerald-400">₹{analystData.financials.eps}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">52W High</span>
                  <span className="font-bold text-emerald-400">
                    ₹{analystData.financials.fiftyTwoWeekHigh}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">52W Low</span>
                  <span className="font-bold text-rose-400">
                    ₹{analystData.financials.fiftyTwoWeekLow}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">30-Day News Coverage</span>
                  <span className="font-bold text-white">{analystData.newsSummary.sentiment}</span>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-xs font-bold text-emerald-400 uppercase mb-3">
                Technical Indicators & Scenario Levels
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">RSI (14)</span>
                  <span className="font-bold text-sky-400">{analystData.technicals.rsi14}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">20-Day SMA</span>
                  <span className="font-bold text-white">₹{analystData.technicals.sma20}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">50-Day SMA</span>
                  <span className="font-bold text-white">₹{analystData.technicals.sma50}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">Support Zone</span>
                  <span className="font-bold text-rose-400">₹{analystData.technicals.support}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">Resistance Zone</span>
                  <span className="font-bold text-emerald-400">
                    ₹{analystData.technicals.resistance}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl">
                  <span className="text-slate-400 block">Trend Signal</span>
                  <span className="font-bold text-emerald-400">{analystData.technicals.trend}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ENGINE 2: AI RISK ANALYST ==================== */}
      {activeEngine === 'risk' && riskData && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Portfolio Risk Grade</p>
              <p className="text-base font-bold text-sky-400 mt-1">{riskData.riskGrade}</p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Annualized Volatility (σ)</p>
              <p className="text-2xl font-bold text-rose-400 mt-1">
                {riskData.metrics.annualizedVolatilityPct}%
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Capital Deployed</p>
              <p className="text-2xl font-bold text-white mt-1">
                {riskData.metrics.deploymentPct}%
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Top Concentration</p>
              <p className="text-base font-bold text-emerald-400 mt-1">
                {riskData.metrics.largestConcentration.symbol.replace('.NS', '').replace('.BO', '')} (
                {riskData.metrics.largestConcentration.weightPct}%)
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 grid sm:grid-cols-3 gap-4 items-center">
            <div>
              <span className="text-[11px] font-bold text-sky-400 uppercase">
                Position Sizing Engine
              </span>
              <p className="text-sm font-bold text-white mt-0.5">
                {riskData.positionSizingGuide.rule}
              </p>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl">
              <span className="text-[11px] text-slate-400 block">Max Stop-Loss Risk / Trade</span>
              <span className="text-base font-bold text-rose-400">
                {riskData.positionSizingGuide.maxLossLimitPerTrade}
              </span>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl">
              <span className="text-[11px] text-slate-400 block">Max Position Cap (25%)</span>
              <span className="text-base font-bold text-emerald-400">
                {riskData.positionSizingGuide.maxSingleStockAllocation}
              </span>
            </div>
          </div>

          <div className="glass-card border-sky-500/30 rounded-2xl p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-sky-400 shrink-0" />
            <p className="text-xs text-slate-200">{riskData.advisory}</p>
          </div>
        </div>
      )}

      {/* ==================== ENGINE 3: 30-DAY NEWS SENTIMENT (ALL ADDED STOCKS + SINGLE STOCK + 10s SYNC) ==================== */}
      {activeEngine === 'sentiment' && (
        <div className="space-y-5">
          {/* Scope Switcher + 10s Live Auto-Sync Controls */}
          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSentimentScope('ALL_STOCKS')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  sentimentScope === 'ALL_STOCKS'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                All Added Stocks News (30 Days)
              </button>

              <button
                onClick={() => setSentimentScope('SINGLE')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  sentimentScope === 'SINGLE'
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                Single Stock ({selectedSymbol.replace('.NS', '').replace('.BO', '')})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] text-slate-400">
                Last synced: <strong className="text-sky-400">{lastSentimentSync || 'Just now'}</strong>
              </span>

              <button
                onClick={() => setSentimentAutoSync(!sentimentAutoSync)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  sentimentAutoSync
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-900 text-slate-400 border-white/10'
                }`}
              >
                {sentimentAutoSync ? '● Auto-Sync ON (10s)' : 'Auto-Sync OFF'}
              </button>

              <button
                onClick={() => fetchNewsSentiment(activeSentimentTarget, false)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>

          {sentimentData && (
            <>
              <div className="grid sm:grid-cols-4 gap-4">
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">30-Day NLP Sentiment</p>
                  <p className="text-lg font-bold text-tri-gradient mt-1">
                    {sentimentData.overallSentiment}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Positive (30 Days)</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">
                    {sentimentData.breakdown.positive}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Negative (30 Days)</p>
                  <p className="text-2xl font-bold text-rose-400 mt-1">
                    {sentimentData.breakdown.negative}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Neutral (30 Days)</p>
                  <p className="text-2xl font-bold text-sky-400 mt-1">
                    {sentimentData.breakdown.neutral}
                  </p>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 divide-y divide-white/10">
                {sentimentData.articles.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    No recent 30-day headlines found. Click Refresh or switch scope above.
                  </p>
                ) : (
                  sentimentData.articles.map((art, i) => (
                    <div key={i} className="py-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          {art.stockTag && (
                            <span
                              onClick={() => onTradeStock(art.stockTag)}
                              className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 font-bold text-[10px] cursor-pointer hover:bg-sky-500/25"
                            >
                              {art.stockTag.replace('.NS', '').replace('.BO', '')}
                            </span>
                          )}
                          <span className="text-[11px] font-semibold text-slate-300">
                            {art.publisher}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                            <Clock className="w-3 h-3" />
                            {art.publishedAt}
                          </span>
                        </div>

                        <a
                          href={art.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs sm:text-sm font-semibold text-white hover:text-emerald-400 inline-flex items-center gap-1.5"
                        >
                          {art.title}
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                          art.sentiment === 'POSITIVE'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : art.sentiment === 'NEGATIVE'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {art.sentiment} ({art.confidence}%)
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== ENGINE 4: ML STRATEGY EVALUATOR ==================== */}
      {activeEngine === 'ml' && (
        <div className="space-y-6">
          <form
            onSubmit={fetchMLEvaluator}
            className="glass-card rounded-2xl p-5 grid sm:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Initial Capital (₹)
              </label>
              <input
                type="number"
                value={mlCapital}
                onChange={(e) => setMlCapital(e.target.value)}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Fast Window (Days)
              </label>
              <input
                type="number"
                value={mlFast}
                onChange={(e) => setMlFast(e.target.value)}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Slow Window (Days)
              </label>
              <input
                type="number"
                value={mlSlow}
                onChange={(e) => setMlSlow(e.target.value)}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Run Walk-Forward Test
            </button>
          </form>

          {mlData && !mlData.error && (
            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-sky-400">{mlData.model}</p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {mlData.datasetSplit.totalSessions} Real NSE/BSE Sessions (
                    {mlData.datasetSplit.inSampleSessions} In-Sample /{' '}
                    {mlData.datasetSplit.outOfSampleSessions} Out-of-Sample)
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  {mlData.overfittingCheck}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-sky-400">
                    70% In-Sample (Training Window)
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">Return %</span>
                      <span className="text-lg font-bold text-white">
                        {mlData.inSamplePerformance.returnPct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">Win Rate</span>
                      <span className="text-lg font-bold text-emerald-400">
                        {mlData.inSamplePerformance.winRatePct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">Max Drawdown</span>
                      <span className="text-base font-bold text-rose-400">
                        {mlData.inSamplePerformance.maxDrawdownPct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">Ending Equity</span>
                      <span className="text-base font-bold text-white">
                        ₹{mlData.inSamplePerformance.finalCapital.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="glass-card border-emerald-500/30 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-emerald-400">
                    30% Out-of-Sample (Unseen Forward Validation)
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">OOS Return %</span>
                      <span className="text-lg font-bold text-emerald-400">
                        {mlData.outOfSamplePerformance.returnPct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">OOS Win Rate</span>
                      <span className="text-lg font-bold text-sky-400">
                        {mlData.outOfSamplePerformance.winRatePct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">OOS Max Drawdown</span>
                      <span className="text-base font-bold text-rose-400">
                        {mlData.outOfSamplePerformance.maxDrawdownPct}%
                      </span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-xl">
                      <span className="text-slate-400 block">Generalization Score</span>
                      <span className="text-base font-bold text-emerald-400">
                        {mlData.generalizationScore}/100
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {mlData.detailedExplanation && (
                <div className="glass-card rounded-2xl p-5 space-y-3 text-xs">
                  <h4 className="font-bold text-white flex items-center gap-1.5 text-sm">
                    <Info className="w-4 h-4 text-sky-400" />
                    What This ML Evaluation Tells You
                  </h4>
                  <p className="text-slate-300 leading-relaxed">
                    <strong className="text-emerald-400">1. Signal Logic:</strong>{' '}
                    {mlData.detailedExplanation.strategyLogic}
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    <strong className="text-sky-400">2. Out-of-Sample Validation:</strong>{' '}
                    {mlData.detailedExplanation.whyWalkForwardMatters}
                  </p>
                  <ul className="space-y-1 text-slate-400 list-disc pl-5">
                    {mlData.detailedExplanation.metricsGuide.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
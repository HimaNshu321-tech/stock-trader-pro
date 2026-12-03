import { useState, useEffect } from 'react';
import {
  Newspaper,
  RefreshCw,
  ExternalLink,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  Globe,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// =========================================================================
// 1. AUTO-CAPTURING WORLD + INDIA LIVE NEWS VIEW (PRESENT TO 1 MONTH • 10s SYNC)
// =========================================================================
export function LiveWorldNewsView() {
  const [region, setRegion] = useState('ALL');
  const [articles, setArticles] = useState([]);
  const [updatedAt, setUpdatedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadNews = async (selectedRegion = region) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/intelligence/world-news?region=${selectedRegion}`);
      const data = await res.json();
      if (res.ok) {
        setArticles(data.articles || []);
        setUpdatedAt(data.updatedAt || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews(region);
  }, [region]);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => loadNews(region), 10000);
    return () => clearInterval(timer);
  }, [autoRefresh, region]);

  const regions = [
    { id: 'ALL', label: 'All World + India (30 Days)' },
    { id: 'INDIA', label: 'India Markets' },
    { id: 'GLOBAL', label: 'US & Global' },
    { id: 'COMMODITIES', label: 'Commodities & Macro' },
  ];

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-emerald-400" />
            Live Global & Indian News Wire (Present to 30 Days)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Auto-syncing every 10 seconds • Last synced:{' '}
            <span className="text-sky-400 font-semibold">{updatedAt || 'Syncing...'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              autoRefresh
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            {autoRefresh ? '● Auto-Sync ON (10s)' : 'Auto-Sync OFF'}
          </button>

          <button
            onClick={() => loadNews(region)}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r.id}
            onClick={() => setRegion(r.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              region === r.id
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'glass-card text-slate-300 hover:text-white'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {articles.length === 0 && !loading ? (
          <div className="col-span-2 glass-card rounded-2xl p-8 text-center text-xs text-slate-400">
            No headlines returned right now. Click Refresh.
          </div>
        ) : (
          articles.map((item) => (
            <div
              key={item.id}
              className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 uppercase">
                    <Globe className="w-3 h-3" />
                    {item.region} • {item.publisher}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.sentiment === 'POSITIVE'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : item.sentiment === 'NEGATIVE'
                        ? 'bg-rose-500/15 text-rose-400'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {item.sentiment}
                  </span>
                </div>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-slate-100 hover:text-emerald-400 leading-snug block"
                >
                  {item.title}
                </a>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-slate-400">
                <span>{item.publishedAt}</span>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  Read Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 2. BROKER-GRADE INVESTOR PROFILE & REAL WALLET (ADD / WITHDRAW FUNDS)
// =========================================================================
export function InvestorProfileView({
  user,
  virtualBalance,
  realWalletBalance,
  onAddRealFunds,
  onWithdrawRealFunds,
  walletTransactions = [],
  holdingsCount,
  ordersCount,
  lang = 'EN',
}) {
  const storageKey = `investiq_profile_${user?.email || 'default'}`;
  const [savedToast, setSavedToast] = useState('');
  const [fundAmount, setFundAmount] = useState('10000');
  const [paymentMode, setPaymentMode] = useState('UPI (Google Pay / PhonePe)');
  const [fundTab, setFundTab] = useState('ADD');

  const [profile, setProfile] = useState(() => {
    const existing = localStorage.getItem(storageKey);
    if (existing) return JSON.parse(existing);
    return {
      fullName: user?.name || 'Himanshu Kumar',
      email: user?.email || 'himanshu@investiqpro.in',
      phone: user?.mobile ? `+91 ${user.mobile}` : '+91 98765 43210',
      city: 'Rohtak, Haryana, India',
      bankName: 'HDFC Bank •••• 4821',
      upiId: 'himanshu@okhdfcbank',
      investorType: 'Swing & Positional Investor',
      riskProfile: 'Moderate-Aggressive',
      investmentHorizon: '3 – 5 Years',
      maxRiskPerTradePct: '2%',
      panMasked: 'ABCDE1234F (Verified KYC)',
      dematId: '12081600-88492011',
      bio: 'B.Tech CSE Quant & Full-Stack Trader building disciplined multi-asset strategies on InvestIQ Pro.',
    };
  });

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(storageKey, JSON.stringify(profile));
    setSavedToast(
      lang === 'HI'
        ? 'प्रोफ़ाइल सफलतापूर्वक सेव हो गई!'
        : 'Profile & Bank Details saved successfully!'
    );
    setTimeout(() => setSavedToast(''), 3000);
  };

  const handleFundSubmit = (e) => {
    e.preventDefault();
    const amt = Number(fundAmount);
    if (!amt || amt <= 0) return;

    if (fundTab === 'ADD') {
      onAddRealFunds(amt, paymentMode);
      setSavedToast(`₹${amt.toLocaleString('en-IN')} added via ${paymentMode}`);
    } else {
      const ok = onWithdrawRealFunds(amt, profile.bankName);
      if (ok) {
        setSavedToast(`₹${amt.toLocaleString('en-IN')} withdrawal initiated to ${profile.bankName}`);
      } else {
        setSavedToast('Insufficient Real Wallet balance for withdrawal!');
      }
    }
    setTimeout(() => setSavedToast(''), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-2xl flex items-center justify-center">
            {(profile.fullName || 'H').charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{profile.fullName}</h1>
            <p className="text-xs text-slate-400">
              {profile.email} • {profile.phone} • Demat:{' '}
              <span className="text-slate-200">{profile.dematId}</span>
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Email + Mobile 2FA Verified • Separate Real & Paper Ledgers
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-900/90 border border-emerald-500/25 px-4 py-2.5 rounded-xl">
            <span className="text-[10px] text-slate-400 block">
              {lang === 'HI' ? 'रियल वॉलेट बैलेंस' : 'Real Cash Wallet'}
            </span>
            <span className="text-sm font-bold text-emerald-400">
              ₹{realWalletBalance.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-slate-900/90 border border-sky-500/25 px-4 py-2.5 rounded-xl">
            <span className="text-[10px] text-slate-400 block">
              {lang === 'HI' ? 'पेपर ट्रेडिंग मार्जिन' : 'Paper Virtual Margin'}
            </span>
            <span className="text-sm font-bold text-sky-400">
              ₹{virtualBalance.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-slate-900/90 border border-white/10 px-4 py-2.5 rounded-xl">
            <span className="text-[10px] text-slate-400 block">Paper Holdings</span>
            <span className="text-sm font-bold text-white">{holdingsCount}</span>
          </div>
          <div className="bg-slate-900/90 border border-white/10 px-4 py-2.5 rounded-xl">
            <span className="text-[10px] text-slate-400 block">Total Orders</span>
            <span className="text-sm font-bold text-white">{ordersCount}</span>
          </div>
        </div>
      </div>

      {savedToast && (
        <div className="glass-card border-emerald-500/40 rounded-xl px-4 py-3 text-xs font-semibold text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedToast}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" />
              {lang === 'HI' ? 'फंड जोड़ें / निकालें (Real Wallet)' : 'Add Funds & Withdraw (Real Wallet)'}
            </h2>
            <span className="text-[11px] text-slate-400">Instant UPI & IMPS</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Note: Your{' '}
            <strong className="text-sky-400">
              Paper Trading Virtual Margin (₹{virtualBalance.toLocaleString('en-IN')})
            </strong>{' '}
            is completely separate and only reduces when you place Paper Trades.
          </p>

          <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setFundTab('ADD')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                fundTab === 'ADD' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              {lang === 'HI' ? 'पैसे जोड़ें (Add Funds)' : 'Add Funds'}
            </button>
            <button
              type="button"
              onClick={() => setFundTab('WITHDRAW')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                fundTab === 'WITHDRAW' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              {lang === 'HI' ? 'पैसे निकालें (Withdraw)' : 'Withdraw'}
            </button>
          </div>

          <form onSubmit={handleFundSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">
                {lang === 'HI' ? 'राशि दर्ज करें (₹ INR)' : 'Enter Amount (₹ INR)'}
              </label>
              <input
                type="number"
                min="100"
                step="100"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-base font-bold text-white focus:outline-none"
              />
              <div className="flex gap-2 mt-2">
                {['1000', '5000', '10000', '25000', '50000'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFundAmount(preset)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 font-semibold text-[11px] cursor-pointer"
                  >
                    +₹{Number(preset).toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {fundTab === 'ADD' ? (
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Payment Method</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
                >
                  <option>UPI (Google Pay / PhonePe / Paytm)</option>
                  <option>NetBanking (HDFC / SBI / ICICI)</option>
                  <option>IMPS / NEFT Bank Transfer</option>
                </select>
              </div>
            ) : (
              <div className="bg-slate-900/90 border border-white/10 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-sky-400" />
                  <div>
                    <p className="font-bold text-white">{profile.bankName}</p>
                    <p className="text-[11px] text-slate-400">Primary Verified Bank Account</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-emerald-400">
                  Withdrawable: ₹{realWalletBalance.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-bold text-xs cursor-pointer transition-all ${
                fundTab === 'ADD'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
              }`}
            >
              {fundTab === 'ADD'
                ? `Deposit ₹${Number(fundAmount || 0).toLocaleString('en-IN')} Now`
                : `Withdraw ₹${Number(fundAmount || 0).toLocaleString('en-IN')} to Bank`}
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Wallet Transaction History</h2>
          {walletTransactions.length === 0 ? (
            <p className="text-xs text-slate-400 py-10 text-center">
              No deposits or withdrawals yet. Use the panel on the left to add or withdraw funds.
            </p>
          ) : (
            <div className="divide-y divide-white/10 max-h-72 overflow-y-auto text-xs">
              {walletTransactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">
                      {tx.type === 'DEPOSIT' ? 'Funds Added' : 'Bank Withdrawal'} • {tx.method}
                    </p>
                    <p className="text-[11px] text-slate-400">{tx.time}</p>
                  </div>
                  <span
                    className={`font-bold ${
                      tx.type === 'DEPOSIT' ? 'text-emerald-400' : 'text-sky-400'
                    }`}
                  >
                    {tx.type === 'DEPOSIT' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          Personal, Bank & Risk Preferences
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Full Name</label>
            <input
              type="text"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Linked Bank Account</label>
            <input
              type="text"
              value={profile.bankName}
              onChange={(e) => setProfile({ ...profile, bankName: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">UPI ID</label>
            <input
              type="text"
              value={profile.upiId}
              onChange={(e) => setProfile({ ...profile, upiId: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Trading Style</label>
            <select
              value={profile.investorType}
              onChange={(e) => setProfile({ ...profile, investorType: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            >
              <option>Intraday & Scalping Trader</option>
              <option>Swing & Positional Investor</option>
              <option>Long-Term Fundamental & SIP Investor</option>
            </select>
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">PAN / KYC Status</label>
            <input
              type="text"
              value={profile.panMasked}
              onChange={(e) => setProfile({ ...profile, panMasked: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
        >
          Save Profile Details
        </button>
      </form>
    </div>
  );
}
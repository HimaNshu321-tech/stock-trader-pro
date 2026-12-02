import { useState, useEffect } from 'react';
import { Lock, Mail, User, TrendingUp, ArrowLeft } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function AuthModal({ initialMode = 'login', onBack, onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsRegister(initialMode === 'register');
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed');
      } else {
        localStorage.setItem('tp_token', data.token);
        localStorage.setItem('tp_user', JSON.stringify(data.user));
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setError('Cannot connect to server. Make sure backend (port 5000) is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b10] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0c141d] border border-emerald-500/30 rounded-2xl p-7 space-y-6 shadow-2xl shadow-emerald-500/10">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-emerald-400 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Welcome Page
          </button>
        )}

        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mb-1">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white">
            StockTrader <span className="text-[#00e676]">Pro</span>
          </h1>
          <p className="text-xs text-slate-400">
            {isRegister
              ? 'Create your Paper Trading Account & get ₹2,00,000 Virtual Cash'
              : 'Login to access your Live NSE Paper Trading Dashboard'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/15 border border-rose-500/40 text-rose-400 text-xs font-semibold px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Himanshu Kumar"
                  className="w-full bg-[#060b10] border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="himanshu@stocktrader.in"
                className="w-full bg-[#060b10] border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#060b10] border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#00e676] hover:bg-emerald-400 text-slate-950 font-black text-sm transition-all cursor-pointer disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : isRegister
              ? 'Create Account & Claim ₹2,00,000'
              : 'Login to Dashboard'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
          >
            {isRegister
              ? 'Already have an account? Login here'
              : "Don't have an account? Sign Up for Free"}
          </button>
        </div>
      </div>
    </div>
  );
}
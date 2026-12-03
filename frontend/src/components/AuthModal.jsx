import { useState } from 'react';
import { TrendingUp, ArrowLeft, ShieldCheck, MailCheck, Smartphone } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AuthModal({ initialMode = 'login', onBack, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState('CREDENTIALS'); // 'CREDENTIALS' | 'OTP'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [identifier, setIdentifier] = useState(''); // Email or Mobile for Login
  const [otpKey, setOtpKey] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { identifier, password }
          : { name, email, mobile, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed');
      } else if (data.otpRequired) {
        setOtpKey(data.identifier || email);
        setStep('OTP');
        setInfoMsg(
          data.devOtpHint
            ? `${data.message} — Test OTP: ${data.devOtpHint}`
            : data.message
        );
      } else if (data.token) {
        localStorage.setItem('tp_token', data.token);
        localStorage.setItem('tp_user', JSON.stringify(data.user));
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setError('Cannot connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: otpKey, otp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid OTP');
      } else {
        localStorage.setItem('tp_token', data.token);
        localStorage.setItem('tp_user', JSON.stringify(data.user));
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setError('OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-card rounded-2xl p-7 space-y-6 shadow-2xl">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              InvestIQ <span className="text-emerald-400">Pro</span>
            </h1>
            <p className="text-xs text-slate-400">Email + Mobile 2FA OTP Protected Terminal</p>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-2">
            <MailCheck className="w-4 h-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {step === 'CREDENTIALS' ? (
          <form onSubmit={handleCredentialsSubmit} className="space-y-4 text-xs">
            {mode === 'register' ? (
              <>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Himanshu Kumar"
                    className="w-full bg-slate-900 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-slate-900 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Mobile Number (10-Digit India)
                  </label>
                  <div className="flex items-center bg-slate-900 border border-white/15 focus-within:border-emerald-400 rounded-xl overflow-hidden">
                    <span className="px-3 py-2.5 bg-white/5 text-slate-300 font-bold border-r border-white/10 inline-flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full bg-transparent px-3 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Email Address or 10-Digit Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  className="w-full bg-slate-900 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-slate-900 border border-white/15 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              {loading
                ? 'Sending Email & Mobile OTP...'
                : mode === 'login'
                ? 'Send Login OTP (Email + Mobile) →'
                : 'Register & Send OTP →'}
            </button>

            <p className="text-center text-slate-400 pt-1">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                }}
                className="text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                {mode === 'login' ? 'Register Free' : 'Sign In'}
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Enter 6-Digit OTP sent to your Email & Mobile
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full bg-slate-900 border border-emerald-400/50 rounded-xl px-4 py-3 text-center text-xl font-bold tracking-[0.4em] text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              {loading ? 'Verifying OTP...' : 'Verify OTP & Enter InvestIQ Pro'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('CREDENTIALS');
                setOtp('');
                setError('');
              }}
              className="w-full text-center text-slate-400 hover:text-white text-[11px] cursor-pointer"
            >
              ← Change Details or Resend OTP
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
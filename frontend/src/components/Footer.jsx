import { Heart } from 'lucide-react';

export default function Footer({ setActiveTab }) {
  return (
    <footer className="bg-[#0d1117] border-t border-slate-800 px-6 py-3.5 flex flex-wrap items-center justify-between text-xs text-slate-400">
      <p className="flex items-center gap-1.5">
        <span>© 2026</span>
        <span className="font-bold text-trade-gradient">TradePulse.IN</span>
        <span>• Crafted with</span>
        <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-ping" />
        <span>for B.Tech CSE</span>
      </p>

      <div className="flex items-center gap-5">
        <button
          onClick={() => setActiveTab('About')}
          className="hover:text-emerald-400 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          About Us
        </button>
        <button
          onClick={() => setActiveTab('Help')}
          className="hover:text-emerald-400 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          Help & FAQs
        </button>
        <button
          onClick={() => setActiveTab('Contact')}
          className="hover:text-emerald-400 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          Contact Us
        </button>
        <button
          onClick={() => setActiveTab('Disclaimer')}
          className="text-rose-400 hover:text-rose-300 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer font-medium"
        >
          Disclaimer
        </button>
      </div>
    </footer>
  );
}
import { Home, Bookmark, Briefcase, ClipboardList, User } from 'lucide-react';

export default function BottomNav({ bottomTab, setBottomTab, ordersCount, holdingsCount }) {
  const navItems = [
    { id: 'Home', label: 'Home', icon: Home },
    { id: 'Watchlist', label: 'Watchlist', icon: Bookmark },
    { id: 'Portfolio', label: 'Portfolio', icon: Briefcase, badge: holdingsCount },
    { id: 'Orders', label: 'Orders', icon: ClipboardList, badge: ordersCount },
    { id: 'Account', label: 'Account', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#0d1117]/95 backdrop-blur-lg border-t border-slate-800 px-2 sm:px-8 flex items-center justify-around z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = bottomTab === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setBottomTab(item.id)}
            className={`relative flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
              isActive
                ? 'text-emerald-400 scale-105'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {/* Active Top Pill Indicator */}
            {isActive && (
              <span className="absolute -top-1.5 w-8 h-1 rounded-full bg-gradient-to-r from-emerald-400 to-rose-500" />
            )}

            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : ''}`} />
              {item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full">
                  {item.badge}
                </span>
              )}
            </div>

            <span className={`text-[11px] font-bold tracking-wide ${isActive ? 'text-trade-gradient' : ''}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
import { NavLink } from 'react-router-dom';
import { BookOpen, Search, Bookmark, History, Settings, Moon, ChevronDown, LogIn } from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from '@clerk/clerk-react';
import { cn } from '@/lib/utils';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';

interface SidebarProps {
  className?: string;
}

const navItems = [
  { icon: BookOpen, label: 'Чтение', path: '/reader/1' },
  { icon: Search, label: 'Поиск', path: '/search' },
  { icon: Bookmark, label: 'Закладки', path: '/bookmarks' },
  { icon: History, label: 'Недавние', path: '/history' },
  { icon: Settings, label: 'Настройки', path: '/settings' },
];

const AccountSummary = () => {
  const { user } = useUser();
  return (
    <div className="flex items-center gap-3 p-2 rounded-2xl">
      <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'w-9 h-9' } }} />
      <div className="min-w-0">
        <p className="text-sm font-bold truncate">{user?.firstName || user?.username || 'Аккаунт'}</p>
        <p className="text-[11px] text-slate-500 font-semibold truncate">
          {user?.primaryEmailAddress?.emailAddress}
        </p>
      </div>
    </div>
  );
};

const Sidebar = ({ className }: SidebarProps) => {
  const { next, city, loading, error } = usePrayerTimes();

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full w-72 flex-col border-r z-40 transition-colors duration-300",
      "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800",
      "sepia:bg-sepia-100 sepia:border-sepia-200",
      className
    )}>
      <div className="p-8">
        <NavLink to="/" className="flex items-center gap-3 text-primary">
          <div className="p-2 bg-primary/10 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">QuranWay</span>
        </NavLink>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group relative",
              isActive
                ? "bg-primary text-white shadow-lg shadow-primary/20"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 sepia:text-sepia-800 sepia:hover:bg-sepia-200"
            )}
          >
            <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="font-semibold text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-6 pb-4">
        <SignedIn>
          <AccountSummary />
        </SignedIn>
        <SignedOut>
          <SignInButton mode="modal">
            <button className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-primary text-white font-bold text-sm hover:opacity-90 transition-all">
              <LogIn size={18} />
              Войти / Создать аккаунт
            </button>
          </SignInButton>
        </SignedOut>
      </div>

      <div className="p-6 pt-0">
        <div className="p-4 rounded-3xl bg-primary/5 border border-primary/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Moon size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-primary uppercase tracking-widest">Время намаза</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold opacity-70">
                {loading ? 'Загрузка...' : error ? 'Нет данных' : next?.name}
              </span>
              <span className="text-base font-bold tabular-nums">
                {loading || error ? '--:--' : next?.time}
              </span>
            </div>
            <button className="flex items-center gap-1 text-[11px] font-semibold opacity-60 mt-0.5">
              {city} <ChevronDown size={12} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

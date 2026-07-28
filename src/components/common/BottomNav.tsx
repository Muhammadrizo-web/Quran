import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Bookmark, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  className?: string;
}

const navItems = [
  { icon: Home, label: 'Главная', path: '/' },
  { icon: BookOpen, label: 'Чтение', path: '/reader/1' },
  { icon: Bookmark, label: 'Закладки', path: '/bookmarks' },
  { icon: Search, label: 'Поиск', path: '/search' },
  { icon: Settings, label: 'Настройки', path: '/settings' },
];

const BottomNav = ({ className }: BottomNavProps) => {
  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 h-16 border-t z-40 px-2 flex items-center justify-around",
      "bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-slate-200 dark:border-slate-800",
      "sepia:bg-sepia-50/95 sepia:border-sepia-200",
      className
    )}>
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 transition-colors",
            isActive ? "text-primary" : "text-slate-400 dark:text-slate-500 sepia:text-sepia-700"
          )}
        >
          {({ isActive }: { isActive: boolean }) => (
            <>
              <item.icon size={22} className={cn(isActive && "stroke-[2.5px]")} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;

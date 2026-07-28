import { Link } from 'react-router-dom';
import { BookOpen, Search, Bookmark, Calendar, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReadingProgress } from '@/hooks/useReadingProgress';

const Home = () => {
  const { progress } = useReadingProgress();

  const readingPath = progress ? `/reader/${progress.surahNumber}#ayah-${progress.ayahNumberInSurah}` : '/reader/1';
  const readingSub = progress
    ? `Продолжить чтение · Сура ${progress.surahName}, аят ${progress.ayahNumberInSurah}`
    : 'Начать чтение · Сура Аль-Фатиха';

  const menuItems = [
    {
      icon: BookOpen,
      label: 'Читать Коран',
      sub: readingSub,
      path: readingPath,
      primary: true,
    },
    { icon: Search, label: 'Поиск', sub: 'Найти суру или аят', path: '/search' },
    { icon: Bookmark, label: 'Закладки', sub: 'Ваши закладки и заметки', path: '/bookmarks' },
    { icon: Calendar, label: 'План чтения', sub: 'Читать Коран постепенно', path: '/reading-plan' },
    { icon: SettingsIcon, label: 'Настройки', sub: 'Тема, шрифт, язык и другое', path: '/settings' },
  ];

  return (
    <div className="max-w-2xl mx-auto py-6 lg:py-16 space-y-8">
      <header className="space-y-1 px-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
          Ассаламу алейкум <span className="inline-block animate-[wave_1.5s_ease-in-out]">👋</span>
        </h1>
        <p className="text-slate-500 font-semibold">Что вы хотите сделать?</p>
      </header>

      <div className="space-y-3">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-4 p-4 sm:p-5 rounded-3xl border transition-all group",
              item.primary
                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
                : "card-premium border-slate-100 dark:border-slate-800 sepia:border-sepia-200 hover:border-primary/40 hover:-translate-y-0.5"
            )}
          >
            <div className={cn(
              "w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl flex items-center justify-center",
              item.primary ? "bg-white/15" : "bg-primary/10 text-primary"
            )}>
              <item.icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-sm sm:text-base truncate">{item.label}</h3>
              <p className={cn(
                "text-xs sm:text-sm truncate",
                item.primary ? "text-white/70" : "text-slate-500"
              )}>
                {item.sub}
              </p>
            </div>
            <ChevronRight className={cn(
              "w-5 h-5 shrink-0 transition-transform group-hover:translate-x-0.5",
              item.primary ? "text-white/60" : "text-slate-300"
            )} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;

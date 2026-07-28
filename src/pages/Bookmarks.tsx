import { Bookmark, LogIn, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SignInButton } from '@clerk/clerk-react';
import Button from '@/components/ui/Button';
import { useBookmarks } from '@/hooks/useBookmarks';

const Bookmarks = () => {
  const { bookmarks, isLoading, isSignedIn, removeBookmark } = useBookmarks();

  return (
    <div className="max-w-4xl mx-auto py-8 sm:py-12 lg:py-20 space-y-8 lg:space-y-12">
      <div className="space-y-3 lg:space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">Закладки</h1>
        <p className="text-slate-500 font-semibold text-sm sm:text-base">Сохранённые суры и аяты для быстрого доступа</p>
      </div>

      {!isSignedIn ? (
        <div className="card-premium py-16 sm:py-24 flex flex-col items-center justify-center gap-6 text-center px-6">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary">
            <LogIn size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black">Войдите, чтобы видеть закладки</h3>
            <p className="text-slate-500 font-semibold max-w-sm">
              Закладки сохраняются в вашем аккаунте и доступны на любом устройстве
            </p>
          </div>
          <SignInButton mode="modal">
            <Button>Войти или создать аккаунт</Button>
          </SignInButton>
        </div>
      ) : isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="card-premium py-16 sm:py-24 flex flex-col items-center justify-center gap-6 text-center px-6">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary">
            <Bookmark size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black">Пока нет закладок</h3>
            <p className="text-slate-500 font-semibold max-w-sm">
              Нажмите на иконку закладки рядом с сурой или аятом во время чтения, чтобы сохранить его здесь
            </p>
          </div>
          <Link to="/reader/1">
            <Button>Начать чтение</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookmarks.map((b) => (
            <div key={b.id} className="card-premium p-5 sm:p-6 flex items-center justify-between gap-4">
              <Link
                to={b.ayahNumberInSurah ? `/reader/${b.surahNumber}#ayah-${b.ayahNumberInSurah}` : `/reader/${b.surahNumber}`}
                className="min-w-0 flex-1"
              >
                <p className="font-bold text-sm sm:text-base truncate">{b.surahName}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">
                  {b.ayahNumberInSurah ? `Аят ${b.ayahNumberInSurah}` : 'Вся сура'}
                </p>
              </Link>
              <button
                onClick={() => removeBookmark(b.surahNumber, b.ayahNumberInSurah)}
                className="p-2.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shrink-0"
                title="Удалить закладку"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;

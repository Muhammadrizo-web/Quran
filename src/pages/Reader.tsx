import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Bookmark, Play, Pause } from 'lucide-react';
import { getSurahDetail } from '@/services/api';
import { useSettingsStore } from '@/store/useSettingsStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import VerseCard from '@/components/reader/VerseCard';
import ReaderControls from '@/components/reader/ReaderControls';
import { cn } from '@/lib/utils';

const FIRST_SURAH = 1;
const LAST_SURAH = 114;

const Reader = () => {
  const { surahId = '1' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { translationId } = useSettingsStore();
  const { currentAyah, isPlaying, setPlaylist, togglePlayPause } = usePlayerStore();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { saveProgress } = useReadingProgress();

  const surahNum = Number(surahId);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasScrolledToHash = useRef(false);
  const progressDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: surah, isLoading, isError } = useQuery({
    queryKey: ['surah', surahId, translationId],
    queryFn: () => getSurahDetail(surahId, translationId),
  });

  // Предзагружаем соседние суры в фоне — переход "дальше/назад" происходит мгновенно
  useEffect(() => {
    if (surahNum < LAST_SURAH) {
      queryClient.prefetchQuery({
        queryKey: ['surah', String(surahNum + 1), translationId],
        queryFn: () => getSurahDetail(String(surahNum + 1), translationId),
      });
    }
    if (surahNum > FIRST_SURAH) {
      queryClient.prefetchQuery({
        queryKey: ['surah', String(surahNum - 1), translationId],
        queryFn: () => getSurahDetail(String(surahNum - 1), translationId),
      });
    }
  }, [surahNum, translationId, queryClient]);

  // Переход по ссылке вида /reader/2#ayah-5 (из поиска/закладок) — прокручиваем к аяту
  useEffect(() => {
    hasScrolledToHash.current = false;
  }, [surahId]);

  useEffect(() => {
    if (!surah || hasScrolledToHash.current) return;
    hasScrolledToHash.current = true;
    if (location.hash) {
      const el = document.getElementById(location.hash.replace('#', ''));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [surah, location.hash]);

  // Отмечаем место чтения по самому верхнему видимому аяту (с задержкой, чтобы не писать на каждый пиксель скролла)
  useEffect(() => {
    if (!surah) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const topMost = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b));
        const ayahNum = Number((topMost.target as HTMLElement).dataset.ayahNumber);
        if (!ayahNum) return;

        if (progressDebounce.current) clearTimeout(progressDebounce.current);
        progressDebounce.current = setTimeout(() => {
          saveProgress(surahNum, surah.englishName, ayahNum);
        }, 1500);
      },
      { threshold: 0.5 }
    );

    const nodes = document.querySelectorAll('[data-ayah-number]');
    nodes.forEach((n) => observer.observe(n));

    return () => {
      observer.disconnect();
      if (progressDebounce.current) clearTimeout(progressDebounce.current);
    };
  }, [surah, surahNum, saveProgress]);

  if (isError) return (
    <div className="max-w-3xl mx-auto py-20 text-center space-y-3">
      <p className="font-bold text-lg">Не удалось загрузить суру</p>
      <p className="text-slate-500 text-sm">Проверьте подключение к интернету и попробуйте снова</p>
    </div>
  );

  if (isLoading) return (
    <div className="max-w-3xl mx-auto py-8 lg:py-12 space-y-6">
      <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
      ))}
    </div>
  );

  if (!surah) return null;

  const isCurrentSurahPlaying = isPlaying && currentAyah?.surah === surahNum;
  const surahBookmarked = isBookmarked(surahNum, null);

  // Нажатие на кнопку «Слушать суру»: ставит в очередь ВСЕ аяты от первого до последнего
  const handlePlayFullSurah = () => {
    if (isCurrentSurahPlaying) {
      togglePlayPause();
    } else {
      const fullPlaylist = surah.ayahs.map((a: any) => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: a.text,
        translation: a.translation || '',
        surah: surahNum,
        surahName: surah.englishName,
        audioUrl: a.audio || `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`,
      }));

      // Запуск с самого первого аята (индекс 0)
      setPlaylist(fullPlaylist, 0);
    }
  };

  return (
    <div ref={scrollContainerRef} className="max-w-3xl mx-auto pb-24">
      <header className="sticky top-0 z-30 -mx-4 sm:mx-0 px-4 sm:px-0 pt-2 pb-4 mb-4 bg-white/90 dark:bg-slate-950/90 sepia:bg-sepia-50/90 backdrop-blur-lg">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <ChevronLeft size={22} />
          </button>
          
          <div className="min-w-0 flex-1 text-center">
            <h1 className="text-lg sm:text-xl font-black truncate">{surah.englishName}</h1>
            <p className="text-[11px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">
              {surah.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'} · {surah.numberOfAyahs} аятов
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handlePlayFullSurah}
              className="p-2 rounded-xl bg-primary text-white hover:opacity-90 transition-all flex items-center gap-1.5 text-xs font-bold px-3"
            >
              {isCurrentSurahPlaying ? <Pause size={16} /> : <Play size={16} />}
              <span className="hidden sm:inline">{isCurrentSurahPlaying ? 'Пауза' : 'Слушать суру'}</span>
            </button>
            <button
              onClick={() => toggleBookmark(surahNum, surah.englishName, null)}
              title="Добавить суру в закладки"
              className={cn(
                "p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
                surahBookmarked ? "text-primary" : "text-slate-400 hover:text-primary"
              )}
            >
              <Bookmark size={19} fill={surahBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div className="flex justify-center mt-3">
          <ReaderControls />
        </div>
      </header>

      {surahId !== '9' && (
        <div className="font-uthmanic text-3xl sm:text-4xl text-primary mb-8 leading-loose text-center px-4">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </div>
      )}

      <div className="divide-y divide-slate-100 dark:divide-slate-800/60 sepia:divide-sepia-200">
        {surah.ayahs.map((ayah: any) => (
          <VerseCard
            key={ayah.number}
            verse={{
              number: ayah.number,
              numberInSurah: ayah.numberInSurah,
              text: ayah.text,
              translation: ayah.translation || '',
              surah: surahNum,
              surahName: surah.englishName,
              audioUrl: ayah.audio || `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`,
            }}
            isActive={currentAyah?.number === ayah.number}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 mt-10 px-1">
        {surahNum > FIRST_SURAH ? (
          <Link
            to={`/reader/${surahNum - 1}`}
            className="flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl card-premium border border-slate-100 dark:border-slate-800 sepia:border-sepia-200 hover:border-primary/40 transition-colors font-bold text-sm"
          >
            <ChevronLeft size={18} />
            <span className="hidden sm:inline">Предыдущая сура</span>
            <span className="sm:hidden">Назад</span>
          </Link>
        ) : <div />}

        {surahNum < LAST_SURAH && (
          <Link
            to={`/reader/${surahNum + 1}`}
            className="flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-primary text-white hover:opacity-90 transition-all font-bold text-sm ml-auto"
          >
            <span className="hidden sm:inline">Следующая сура</span>
            <span className="sm:hidden">Далее</span>
            <ChevronRight size={18} />
          </Link>
        )}
      </div>
    </div>
  );
};

export default Reader;

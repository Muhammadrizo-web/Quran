import { useSettingsStore } from '@/store/useSettingsStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useBookmarks } from '@/hooks/useBookmarks';
import { Play, Pause, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerseProps {
  verse: {
    number: number;
    numberInSurah: number;
    text: string;
    translation: string;
    surah: number;
    surahName: string;
    audioUrl?: string;
  };
  isActive?: boolean;
}

const VerseCard = ({ verse, isActive }: VerseProps) => {
  // 1. Достаем fontSize и fontFamily из настроек
  const { fontSize, fontFamily, showAyahNumbers } = useSettingsStore();
  const { currentAyah, isPlaying, setPlaylist, togglePlayPause } = usePlayerStore();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const isThisPlaying = isPlaying && currentAyah?.number === verse.number;
  const bookmarked = isBookmarked(verse.surah, verse.numberInSurah);

  const handlePlay = () => {
    if (isThisPlaying) {
      togglePlayPause();
    } else {
      setPlaylist([verse], 0);
    }
  };

  return (
    <div
      id={`ayah-${verse.numberInSurah}`}
      data-ayah-number={verse.numberInSurah}
      className={cn(
        "py-6 px-4 rounded-2xl transition-all my-2 scroll-mt-32",
        isActive ? "bg-primary/5 dark:bg-primary/10 border border-primary/20" : ""
      )}
    >
      <div className="flex items-center justify-between mb-4">
        {/* Номер аята */}
        {showAyahNumbers ? (
          <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
            {verse.numberInSurah}
          </span>
        ) : <span />}

        <div className="flex items-center gap-1">
          <button
            onClick={() => toggleBookmark(verse.surah, verse.surahName, verse.numberInSurah)}
            title="Добавить аят в закладки"
            className={cn(
              "p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
              bookmarked ? "text-primary" : "text-slate-400 hover:text-primary"
            )}
          >
            <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handlePlay}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary transition-colors"
          >
            {isThisPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
        </div>
      </div>

      {/* 2. Арабский текст с ЖЁСТКИМ контролем размера шрифта для телефонов */}
      <p
        dir="rtl"
        lang="ar"
        className={cn(
          fontFamily === 'uthmanic' ? 'font-uthmanic' : 'font-arabic',
          'text-right leading-relaxed select-text'
        )}
        style={{
          fontSize: `${fontSize}px`,
          lineHeight: `${Math.max(1.8, fontSize * 0.08)}`, // Адаптивный межстрочный интервал
          WebkitTextSizeAdjust: 'none', // Запрещает мобильному Chrome/Safari менять размер
        }}
      >
        {verse.text}
      </p>

      {/* 3. Перевод аята (пропорционально арабскому тексту) */}
      {verse.translation && (
        <p
          className="mt-4 text-slate-600 dark:text-slate-400 font-medium leading-relaxed"
          style={{
            fontSize: `${Math.max(14, Math.round(fontSize * 0.55))}px`,
            WebkitTextSizeAdjust: 'none',
          }}
        >
          {verse.translation}
        </p>
      )}
    </div>
  );
};

export default VerseCard;

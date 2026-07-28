import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, ChevronRight } from 'lucide-react';
import { getSurahs, searchAyahs } from '@/services/api';
import { useSettingsStore } from '@/store/useSettingsStore';
import { cn } from '@/lib/utils';

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

const Search = () => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'surahs' | 'ayahs'>('surahs');
  const { translationId } = useSettingsStore();
  const debouncedQuery = useDebouncedValue(query, 400);

  const { data: surahs, isLoading } = useQuery({
    queryKey: ['surahs'],
    queryFn: getSurahs,
  });

  const {
    data: ayahResults,
    isLoading: isSearchingAyahs,
    isFetching: isFetchingAyahs,
  } = useQuery({
    queryKey: ['ayah-search', debouncedQuery, translationId],
    queryFn: () => searchAyahs(debouncedQuery, translationId),
    enabled: tab === 'ayahs' && debouncedQuery.trim().length >= 2,
  });

  const filtered = useMemo(() => {
    if (!surahs) return [];
    const q = query.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) => s.englishName.toLowerCase().includes(q) || s.name.includes(q) || String(s.number) === q
    );
  }, [surahs, query]);

  return (
    <div className="max-w-2xl mx-auto py-6 lg:py-16 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black tracking-tight px-1">Поиск</h1>

      <div className="relative">
        <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tab === 'surahs' ? 'Поиск по сурам' : 'Поиск по тексту аятов'}
          className="w-full bg-slate-100 dark:bg-slate-800 sepia:bg-sepia-100 border-2 border-transparent focus:border-primary rounded-2xl py-3.5 pl-11 pr-4 text-sm sm:text-base font-semibold transition-all outline-none"
        />
      </div>

      <div className="inline-flex bg-slate-100 dark:bg-slate-800 sepia:bg-sepia-100 rounded-2xl p-1">
        <button
          onClick={() => setTab('surahs')}
          className={cn(
            "px-5 py-2 rounded-xl text-sm font-bold transition-colors",
            tab === 'surahs' ? "bg-primary text-white shadow" : "text-slate-500"
          )}
        >
          Суры
        </button>
        <button
          onClick={() => setTab('ayahs')}
          className={cn(
            "px-5 py-2 rounded-xl text-sm font-bold transition-colors",
            tab === 'ayahs' ? "bg-primary text-white shadow" : "text-slate-500"
          )}
        >
          Аяты
        </button>
      </div>

      {tab === 'surahs' ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 sepia:divide-sepia-200">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse my-1" />
            ))
          ) : (
            filtered.map((surah) => (
              <Link
                key={surah.number}
                to={`/reader/${surah.number}`}
                className="flex items-center justify-between gap-3 py-4 group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-7 text-sm font-bold text-slate-400 shrink-0">{surah.number}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-sm sm:text-base truncate">{surah.englishName}</p>
                    <p className="text-xs text-slate-500 font-semibold truncate">
                      {surah.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'} · {surah.numberOfAyahs} аятов
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors shrink-0" />
              </Link>
            ))
          )}
        </div>
      ) : query.trim().length < 2 ? (
        <div className="py-16 flex flex-col items-center justify-center gap-4 text-center opacity-40">
          <SearchIcon size={64} strokeWidth={1} />
          <p className="font-bold uppercase tracking-widest text-sm">Введите минимум 2 символа для поиска по аятам</p>
        </div>
      ) : isSearchingAyahs || isFetchingAyahs ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !ayahResults || ayahResults.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center gap-4 text-center opacity-40">
          <SearchIcon size={64} strokeWidth={1} />
          <p className="font-bold uppercase tracking-widest text-sm">Ничего не найдено</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 sepia:divide-sepia-200">
          {ayahResults.map((r) => (
            <Link
              key={r.number}
              to={`/reader/${r.surahNumber}#ayah-${r.numberInSurah}`}
              className="flex items-start justify-between gap-3 py-4 group"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-primary uppercase tracking-widest mb-1">
                  {r.surahName} · Аят {r.numberInSurah}
                </p>
                <p className="text-sm sm:text-base font-semibold line-clamp-2">{r.text}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors shrink-0 mt-1" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;

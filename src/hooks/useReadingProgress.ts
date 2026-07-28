import { useCallback, useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useSupabaseClient } from './useSupabaseClient';

export interface ReadingProgress {
  surahNumber: number;
  surahName: string;
  ayahNumberInSurah: number;
}

export function useReadingProgress() {
  const { isSignedIn, user } = useUser();
  const supabase = useSupabaseClient();
  const [progress, setProgress] = useState<ReadingProgress | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setProgress(null);
      return;
    }
    supabase
      .from('reading_progress')
      .select('surah_number, surah_name, ayah_number_in_surah')
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setProgress({
            surahNumber: data.surah_number,
            surahName: data.surah_name,
            ayahNumberInSurah: data.ayah_number_in_surah,
          });
        }
      });
  }, [isSignedIn, supabase]);

  const saveProgress = useCallback(
    async (surahNumber: number, surahName: string, ayahNumberInSurah: number) => {
      if (!user) return;
      // Обновляем локально сразу, не дожидаясь ответа сети — Home должен
      // почувствовать это мгновенно при следующем заходе
      setProgress({ surahNumber, surahName, ayahNumberInSurah });
      await supabase.from('reading_progress').upsert(
        {
          user_id: user.id,
          surah_number: surahNumber,
          surah_name: surahName,
          ayah_number_in_surah: ayahNumberInSurah,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    },
    [supabase, user]
  );

  return { progress, saveProgress };
}

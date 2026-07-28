import { useCallback, useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useSupabaseClient } from './useSupabaseClient';

export interface BookmarkItem {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumberInSurah: number | null;
}

export function useBookmarks() {
  const { isSignedIn, user } = useUser();
  const supabase = useSupabaseClient();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!isSignedIn) {
      setBookmarks([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const { data, error } = await supabase
      .from('bookmarks')
      .select('id, surah_number, surah_name, ayah_number_in_surah')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookmarks(
        data.map((b) => ({
          id: b.id,
          surahNumber: b.surah_number,
          surahName: b.surah_name,
          ayahNumberInSurah: b.ayah_number_in_surah,
        }))
      );
    }
    setIsLoading(false);
  }, [isSignedIn, supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const isBookmarked = useCallback(
    (surahNumber: number, ayahNumberInSurah: number | null) =>
      bookmarks.some(
        (b) => b.surahNumber === surahNumber && b.ayahNumberInSurah === ayahNumberInSurah
      ),
    [bookmarks]
  );

  const removeBookmark = useCallback(
    async (surahNumber: number, ayahNumberInSurah: number | null) => {
      if (!user) return;
      let query = supabase.from('bookmarks').delete().eq('surah_number', surahNumber);
      query =
        ayahNumberInSurah === null
          ? query.is('ayah_number_in_surah', null)
          : query.eq('ayah_number_in_surah', ayahNumberInSurah);
      await query;
      setBookmarks((prev) =>
        prev.filter(
          (b) => !(b.surahNumber === surahNumber && b.ayahNumberInSurah === ayahNumberInSurah)
        )
      );
    },
    [supabase, user]
  );

  const toggleBookmark = useCallback(
    async (surahNumber: number, surahName: string, ayahNumberInSurah: number | null) => {
      if (!user) return;

      if (isBookmarked(surahNumber, ayahNumberInSurah)) {
        await removeBookmark(surahNumber, ayahNumberInSurah);
        return;
      }

      const { data, error } = await supabase
        .from('bookmarks')
        .insert({
          user_id: user.id,
          surah_number: surahNumber,
          surah_name: surahName,
          ayah_number_in_surah: ayahNumberInSurah,
        })
        .select('id, surah_number, surah_name, ayah_number_in_surah')
        .single();

      if (!error && data) {
        setBookmarks((prev) => [
          {
            id: data.id,
            surahNumber: data.surah_number,
            surahName: data.surah_name,
            ayahNumberInSurah: data.ayah_number_in_surah,
          },
          ...prev,
        ]);
      }
    },
    [supabase, user, isBookmarked, removeBookmark]
  );

  return {
    bookmarks,
    isLoading,
    isSignedIn: !!isSignedIn,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
  };
}

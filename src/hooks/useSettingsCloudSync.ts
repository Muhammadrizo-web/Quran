import { useEffect, useRef } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useSupabaseClient } from './useSupabaseClient';
import { useSettingsStore } from '@/store/useSettingsStore';

/**
 * Синхронизирует zustand-стор настроек с таблицей user_settings в Supabase:
 * при входе один раз подтягивает сохранённые настройки, а при каждом
 * изменении настроек (с задержкой) сохраняет их в облако.
 */
export function useSettingsCloudSync() {
  const { isSignedIn, user } = useUser();
  const supabase = useSupabaseClient();
  const hydrate = useSettingsStore((s) => s.hydrate);
  const hasHydrated = useRef(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      hasHydrated.current = false;
      return;
    }
    if (hasHydrated.current) return;
    hasHydrated.current = true;

    supabase
      .from('user_settings')
      .select('*')
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        hydrate({
          theme: data.theme,
          fontSize: data.font_size,
          fontFamily: data.font_family,
          translationId: data.translation_id,
          translationLabel: data.translation_label,
          language: data.language,
          reciterId: data.reciter_id,
          showTransliteration: data.show_transliteration,
          notificationsEnabled: data.notifications_enabled,
          showAyahNumbers: data.show_ayah_numbers,
        });
      });
  }, [isSignedIn, supabase, hydrate]);

  useEffect(() => {
    if (!isSignedIn || !user) return;

    const unsubscribe = useSettingsStore.subscribe((state) => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveTimeout.current = setTimeout(() => {
        supabase
          .from('user_settings')
          .upsert(
            {
              user_id: user.id,
              theme: state.theme,
              font_size: state.fontSize,
              font_family: state.fontFamily,
              translation_id: state.translationId,
              translation_label: state.translationLabel,
              language: state.language,
              reciter_id: state.reciterId,
              show_transliteration: state.showTransliteration,
              notifications_enabled: state.notificationsEnabled,
              show_ayah_numbers: state.showAyahNumbers,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          )
          .then();
      }, 1200);
    });

    return () => {
      unsubscribe();
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [isSignedIn, user, supabase]);
}

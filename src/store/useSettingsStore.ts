import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'sepia';
type FontFamily = 'uthmanic' | 'arabic';

interface SettingsState {
  theme: Theme;
  fontSize: number;
  fontFamily: FontFamily;
  translationId: string;
  translationLabel: string;
  language: string;
  reciterId: string;
  showTransliteration: boolean;
  notificationsEnabled: boolean;
  showAyahNumbers: boolean;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: number) => void;
  setFontFamily: (f: FontFamily) => void;
  setTranslation: (id: string, label: string) => void;
  setLanguage: (lang: string) => void;
  setReciterId: (id: string) => void;
  toggleTransliteration: () => void;
  toggleNotifications: () => void;
  toggleAyahNumbers: () => void;
  hydrate: (partial: Partial<SettingsState>) => void;
}

// Valid edition identifiers per https://api.alquran.cloud/v1/edition
export const TRANSLATIONS = [
  { id: 'ru.kuliev', label: 'Русский (Кулиев)' },
  { id: 'uz.sodik', label: 'Oʻzbekcha (Muhammad Sodiq)' },
  { id: 'en.sahih', label: 'English (Sahih)' },
];

export const LANGUAGES = ['Русский', 'English'];

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      fontSize: 28,
      fontFamily: 'uthmanic',
      translationId: 'ru.kuliev',
      translationLabel: 'Русский (Кулиев)',
      language: 'Русский',
      reciterId: 'ar.alafasy',
      showTransliteration: true,
      notificationsEnabled: true,
      showAyahNumbers: true,
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setFontFamily: (fontFamily) => set({ fontFamily }),
      setTranslation: (translationId, translationLabel) => set({ translationId, translationLabel }),
      setLanguage: (language) => set({ language }),
      setReciterId: (reciterId) => set({ reciterId }),
      toggleTransliteration: () => set((s) => ({ showTransliteration: !s.showTransliteration })),
      toggleNotifications: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      toggleAyahNumbers: () => set((s) => ({ showAyahNumbers: !s.showAyahNumbers })),
      // применяет настройки, пришедшие из облака (Supabase), одним вызовом,
      // не задевая методы стора
      hydrate: (partial) => set((s) => ({ ...s, ...partial })),
    }),
    {
      name: 'quranway-settings',
      // migrate old persisted state that had the invalid '77' translation id
      migrate: (persisted: any) => {
        if (persisted && (persisted.translationId === '77' || persisted.translationId === 'kaz')) {
          persisted.translationId = 'ru.kuliev';
          persisted.translationLabel = 'Русский (Кулиев)';
        }
        return persisted;
      },
      version: 1,
    }
  )
);

import { create } from 'zustand';

export interface PlayerAyah {
  number: number;
  numberInSurah: number;
  text: string;
  translation: string;
  surah: number;
  surahName: string;
  audioUrl?: string; //  Сделали необязательным, чтобы исправить ошибку в VerseCard.tsx
}

interface PlayerState {
  playlist: PlayerAyah[];
  currentIndex: number;
  currentAyah: PlayerAyah | null;
  isPlaying: boolean;

  setPlaylist: (playlist: PlayerAyah[], initialIndex?: number) => void;
  togglePlayPause: () => void;
  playAyah: (index: number) => void;
  nextAyah: () => void;
  previousAyah: () => void;
  playNext: () => void;     //  Добавили в интерфейс
  playPrevious: () => void; //  Добавили в интерфейс
  setIsPlaying: (isPlaying: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => {
  const nextAyah = () => {
    const { playlist, currentIndex } = get();
    if (currentIndex + 1 < playlist.length) {
      set({
        currentIndex: currentIndex + 1,
        currentAyah: playlist[currentIndex + 1],
        isPlaying: true,
      });
    } else {
      set({ isPlaying: false });
    }
  };

  const previousAyah = () => {
    const { playlist, currentIndex } = get();
    if (currentIndex > 0) {
      set({
        currentIndex: currentIndex - 1,
        currentAyah: playlist[currentIndex - 1],
        isPlaying: true,
      });
    }
  };

  return {
    playlist: [],
    currentIndex: 0,
    currentAyah: null,
    isPlaying: false,

    setPlaylist: (playlist, initialIndex = 0) => {
      if (!playlist || playlist.length === 0) return;
      set({
        playlist,
        currentIndex: initialIndex,
        currentAyah: playlist[initialIndex] || null,
        isPlaying: true,
      });
    },

    togglePlayPause: () => {
      set((state) => ({ isPlaying: !state.isPlaying }));
    },

    playAyah: (index) => {
      const { playlist } = get();
      if (index >= 0 && index < playlist.length) {
        set({
          currentIndex: index,
          currentAyah: playlist[index],
          isPlaying: true,
        });
      }
    },

    nextAyah,
    previousAyah,
    playNext: nextAyah,         //  Связали с playNext для AudioPlayer
    playPrevious: previousAyah, //  Связали с playPrevious для AudioPlayer

    setIsPlaying: (isPlaying) => set({ isPlaying }),
  };
});
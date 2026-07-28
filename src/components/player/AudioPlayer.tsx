import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, MoreVertical } from 'lucide-react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { cn, formatTime } from '@/lib/utils';

const RECITER_NAMES: Record<string, string> = {
  'ar.alafasy': 'Мишари Рашид Аль-Афаси',
};

const AudioPlayer = () => {
  const { currentAyah, isPlaying, setIsPlaying, playNext, playPrevious } = usePlayerStore();
  const { reciterId } = useSettingsStore();

  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (currentAyah && audioRef.current) {
      audioRef.current.src = `https://cdn.islamic.network/quran/audio/128/${reciterId}/${currentAyah.number}.mp3`;
      if (isPlaying) audioRef.current.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAyah, reciterId]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.play().catch(() => {});
    else audioRef.current.pause();
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setProgress((audioRef.current.currentTime / (audioRef.current.duration || 1)) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = (parseFloat(e.target.value) / 100) * duration;
    if (audioRef.current) audioRef.current.currentTime = time;
    setProgress(parseFloat(e.target.value));
  };

  if (!currentAyah) return null;

  return (
    <div className={cn(
      "fixed bottom-16 lg:bottom-0 left-0 right-0 lg:left-72 z-50",
      "bg-white/95 dark:bg-slate-900/95 sepia:bg-sepia-50/95 backdrop-blur-xl",
      "border-t border-slate-200 dark:border-slate-800 sepia:border-sepia-200"
    )}>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={playNext}
      />

      <div className="px-3 sm:px-6 pt-2">
        <input
          type="range"
          min="0" max="100"
          value={progress}
          onChange={handleSeek}
          className="w-full h-1.5 accent-primary cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between gap-3 px-3 sm:px-6 py-2.5">
        <div className="hidden sm:block min-w-0 flex-1">
          <p className="text-xs font-bold truncate">{currentAyah.surahName} · Аят {currentAyah.numberInSurah}</p>
          <p className="text-[11px] text-slate-500 font-semibold truncate">
            {RECITER_NAMES[reciterId] || reciterId} · {formatTime(currentTime)} / {formatTime(duration)}
          </p>
        </div>

        <div className="flex items-center gap-4 sm:gap-5 mx-auto sm:mx-0">
          <button onClick={playPrevious} className="text-slate-500 hover:text-primary transition-colors">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
          <button onClick={playNext} className="text-slate-500 hover:text-primary transition-colors">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-3 flex-1 justify-end">
          <button onClick={() => setIsMuted(!isMuted)} className="text-slate-400 hover:text-primary transition-colors">
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button className="text-slate-400 hover:text-primary transition-colors">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;

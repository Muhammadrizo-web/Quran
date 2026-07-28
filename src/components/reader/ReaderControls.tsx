import { ZoomIn, ZoomOut } from 'lucide-react';
import { useSettingsStore } from '@/store/useSettingsStore';
import { cn } from '@/lib/utils';

const ReaderControls = () => {
  const { fontSize, setFontSize, theme, setTheme } = useSettingsStore();

  return (
    <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 sepia:bg-sepia-100/80 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 sepia:border-sepia-200 shadow-sm max-w-full overflow-x-auto">
      {/* Кнопки размера шрифта */}
      <div className="flex items-center bg-slate-100 dark:bg-slate-800 sepia:bg-sepia-200/50 rounded-xl px-2 py-1">
        <button
          onClick={() => setFontSize(Math.max(18, fontSize - 2))}
          className="p-1 hover:text-primary transition-colors active:scale-95"
          title="Уменьшить шрифт"
        >
          <ZoomOut size={16} />
        </button>
        <span className="text-xs font-black w-7 text-center">{fontSize}</span>
        <button
          onClick={() => setFontSize(Math.min(60, fontSize + 2))}
          className="p-1 hover:text-primary transition-colors active:scale-95"
          title="Увеличить шрифт"
        >
          <ZoomIn size={16} />
        </button>
      </div>

      <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 sepia:bg-sepia-300 mx-1 shrink-0" />

      {/* Переключение тем */}
      <div className="flex gap-1 shrink-0">
        {(['light', 'dark', 'sepia'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            className={cn(
              "w-7 h-7 rounded-lg transition-all border-2",
              t === 'light' ? "bg-white border-slate-200" :
              t === 'dark' ? "bg-slate-900 border-slate-800" :
              "bg-sepia-100 border-sepia-200",
              theme === t ? "border-primary scale-105 shadow-md" : "opacity-40"
            )}
          />
        ))}
      </div>
    </div>
  );
};

export default ReaderControls;
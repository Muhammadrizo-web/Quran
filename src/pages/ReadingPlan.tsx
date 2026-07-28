import { Calendar, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const juzList = Array.from({ length: 30 }, (_, i) => ({
  number: i + 1,
  completed: i < 4,
}));

const ReadingPlan = () => {
  const completedCount = juzList.filter((j) => j.completed).length;
  const progress = Math.round((completedCount / juzList.length) * 100);

  return (
    <div className="max-w-4xl mx-auto py-8 sm:py-12 lg:py-20 space-y-8 lg:space-y-12">
      <div className="space-y-3 lg:space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">План чтения</h1>
        <p className="text-slate-500 font-semibold text-sm sm:text-base">Следите за прогрессом прочтения всего Корана (30 джузов)</p>
      </div>

      <div className="card-premium p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Calendar />
            </div>
            <div>
              <h4 className="font-bold">Общий прогресс</h4>
              <p className="text-xs text-slate-500 font-semibold">{completedCount} из {juzList.length} джузов завершено</p>
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-black tabular-nums text-primary">{progress}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
        {juzList.map((juz) => (
          <div
            key={juz.number}
            className={cn(
              "aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 border-2 font-black transition-all",
              juz.completed
                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                : "border-slate-200 dark:border-slate-800 text-slate-400"
            )}
          >
            {juz.completed ? <Check size={18} /> : <span className="text-lg">{juz.number}</span>}
            <span className="text-[9px] uppercase tracking-widest opacity-80">Джуз</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReadingPlan;

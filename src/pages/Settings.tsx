import { useState } from 'react';
import { useSettingsStore, TRANSLATIONS, LANGUAGES } from '@/store/useSettingsStore';
import { Minus, Plus, ChevronDown, LogIn, Cloud } from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from '@clerk/clerk-react';
import { cn } from '@/lib/utils';

const THEME_PREVIEWS = [
  { key: 'light' as const, label: 'Светлая', bg: 'bg-white', border: 'border-slate-200', text: 'text-slate-800' },
  { key: 'dark' as const, label: 'Темная', bg: 'bg-slate-900', border: 'border-slate-700', text: 'text-slate-100' },
  { key: 'sepia' as const, label: 'Сепия', bg: 'bg-sepia-100', border: 'border-sepia-300', text: 'text-sepia-900' },
];

const Dropdown = ({
  label, value, options, onSelect,
}: {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full py-4 group"
      >
        <span className="font-bold text-sm sm:text-base">{label}</span>
        <span className="flex items-center gap-1 text-slate-500 font-semibold text-sm">
          {value} <ChevronDown size={16} className={cn("transition-transform", open && "rotate-180")} />
        </span>
      </button>
      {open && (
        <div className="pb-3 space-y-1">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onSelect(opt); setOpen(false); }}
              className={cn(
                "w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                opt === value ? "bg-primary/10 text-primary" : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={cn(
      "w-11 h-6 rounded-full transition-colors relative shrink-0",
      checked ? "bg-primary" : "bg-slate-300 dark:bg-slate-700"
    )}
  >
    <span className={cn(
      "absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform",
      checked ? "translate-x-5" : "translate-x-0.5"
    )} />
  </button>
);

const AccountCard = () => {
  const { user } = useUser();
  return (
    <div className="card-premium p-5 sm:p-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'w-11 h-11' } }} />
        <div className="min-w-0">
          <p className="font-bold text-sm sm:text-base truncate">{user?.fullName || user?.username || 'Аккаунт'}</p>
          <p className="text-xs text-slate-500 font-semibold truncate">{user?.primaryEmailAddress?.emailAddress}</p>
        </div>
      </div>
      <span className="shrink-0 text-[11px] font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full">Синхронизировано</span>
    </div>
  );
};

const Settings = () => {
  const {
    theme, setTheme, fontSize, setFontSize,
    translationLabel, setTranslation, language, setLanguage,
    notificationsEnabled, toggleNotifications,
    showAyahNumbers, toggleAyahNumbers,
  } = useSettingsStore();

  return (
    <div className="max-w-2xl mx-auto py-6 lg:py-16 space-y-10">
      <h1 className="text-2xl sm:text-3xl font-black tracking-tight px-1">Настройки</h1>

      <section className="px-1">
        <SignedIn>
          <AccountCard />
        </SignedIn>
        <SignedOut>
          <div className="card-premium p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Cloud size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base">Вы не вошли в аккаунт</p>
                <p className="text-xs text-slate-500 font-semibold">Войдите, чтобы синхронизировать закладки, настройки и прогресс чтения</p>
              </div>
            </div>
            <SignInButton mode="modal">
              <button className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm hover:opacity-90 transition-all">
                <LogIn size={16} />
                Войти
              </button>
            </SignInButton>
          </div>
        </SignedOut>
      </section>

      <section className="space-y-3 px-1">
        <h3 className="text-sm font-bold text-slate-500">Тема</h3>
        <div className="grid grid-cols-3 gap-3">
          {THEME_PREVIEWS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTheme(t.key)}
              className={cn(
                "rounded-2xl border-2 overflow-hidden transition-all",
                theme === t.key ? "border-primary shadow-lg shadow-primary/10" : "border-transparent"
              )}
            >
              <div className={cn("h-20 sm:h-24 p-3 flex flex-col items-end gap-1.5", t.bg, "border", t.border)}>
                <div className={cn("w-3/4 h-1.5 rounded-full opacity-40", t.text === 'text-slate-100' ? 'bg-slate-400' : 'bg-slate-400')} />
                <div className={cn("w-1/2 h-1.5 rounded-full opacity-30", t.text === 'text-slate-100' ? 'bg-slate-400' : 'bg-slate-400')} />
                <div className={cn("font-uthmanic text-sm mt-1", t.text)}>﷽</div>
              </div>
              <p className={cn(
                "text-xs font-bold py-2 text-center",
                theme === t.key ? "text-primary" : "text-slate-500"
              )}>
                {t.label}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4 px-1">
        <h3 className="text-sm font-bold text-slate-500">Размер шрифта</h3>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setFontSize(Math.max(20, fontSize - 4))}
            className="w-9 h-9 shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-black"
          >
            <Minus size={16} />
          </button>
          <input
            type="range"
            min="20" max="64" step="4"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value))}
            className="flex-1 h-1.5 accent-primary cursor-pointer"
          />
          <button
            onClick={() => setFontSize(Math.min(64, fontSize + 4))}
            className="w-9 h-9 shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-black"
          >
            <Plus size={16} />
          </button>
        </div>
      </section>

      <section className="divide-y divide-slate-100 dark:divide-slate-800 sepia:divide-sepia-200 px-1">
        <Dropdown
          label="Перевод"
          value={translationLabel}
          options={TRANSLATIONS.map((t) => t.label)}
          onSelect={(label) => {
            const t = TRANSLATIONS.find((tr) => tr.label === label);
            if (t) setTranslation(t.id, t.label);
          }}
        />
        <Dropdown
          label="Язык"
          value={language}
          options={LANGUAGES}
          onSelect={setLanguage}
        />
      </section>

      <section className="space-y-1 px-1">
        <h3 className="text-sm font-bold text-slate-500 mb-2">Прочее</h3>
        <div className="flex items-center justify-between py-3">
          <span className="font-bold text-sm sm:text-base">Уведомления</span>
          <Toggle checked={notificationsEnabled} onChange={toggleNotifications} />
        </div>
        <div className="flex items-center justify-between py-3">
          <span className="font-bold text-sm sm:text-base">Показывать номера аятов</span>
          <Toggle checked={showAyahNumbers} onChange={toggleAyahNumbers} />
        </div>
      </section>
    </div>
  );
};

export default Settings;

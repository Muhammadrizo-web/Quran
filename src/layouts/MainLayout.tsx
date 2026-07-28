import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import AudioPlayer from '@/components/player/AudioPlayer';
import BottomNav from '@/components/common/BottomNav';
import { useSettingsStore } from '@/store/useSettingsStore';
import { cn } from '@/lib/utils';

const MainLayout = () => {
  const { theme } = useSettingsStore();

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-300",
      theme === 'dark' ? "bg-slate-950 text-slate-100" :
      theme === 'sepia' ? "bg-sepia-50 text-sepia-900" :
      "bg-white text-slate-900"
    )}>
      <Sidebar className="hidden lg:flex" />

      <main className="lg:pl-72 pb-24 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Outlet />
        </div>
      </main>

      <AudioPlayer />

      <BottomNav className="lg:hidden" />
    </div>
  );
};

export default MainLayout;

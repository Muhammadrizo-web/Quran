import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import MainLayout from './layouts/MainLayout';
import { useSettingsStore } from './store/useSettingsStore';
import { useSettingsCloudSync } from './hooks/useSettingsCloudSync';

// Ленивая загрузка страниц: на первом экране грузится только Home,
// остальные страницы (в т.ч. тяжёлый Reader) подгружаются по мере перехода —
// это заметно ускоряет самую первую загрузку сайта.
import Home from './pages/Home';
const Reader = lazy(() => import('./pages/Reader'));
const Search = lazy(() => import('./pages/Search'));
const Bookmarks = lazy(() => import('./pages/Bookmarks'));
const Settings = lazy(() => import('./pages/Settings'));
const History = lazy(() => import('./pages/History'));
const ReadingPlan = lazy(() => import('./pages/ReadingPlan'));

const PageFallback = () => (
  <div className="max-w-3xl mx-auto py-16 space-y-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
    ))}
  </div>
);

const App = () => {
  const { theme } = useSettingsStore();
  useSettingsCloudSync();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark', 'sepia');
    root.classList.add(theme);
  }, [theme]);

  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route
            path="/reader/:surahId"
            element={
              <Suspense fallback={<PageFallback />}>
                <Reader />
              </Suspense>
            }
          />
          <Route
            path="/search"
            element={
              <Suspense fallback={<PageFallback />}>
                <Search />
              </Suspense>
            }
          />
          <Route
            path="/bookmarks"
            element={
              <Suspense fallback={<PageFallback />}>
                <Bookmarks />
              </Suspense>
            }
          />
          <Route
            path="/history"
            element={
              <Suspense fallback={<PageFallback />}>
                <History />
              </Suspense>
            }
          />
          <Route
            path="/reading-plan"
            element={
              <Suspense fallback={<PageFallback />}>
                <ReadingPlan />
              </Suspense>
            }
          />
          <Route
            path="/settings"
            element={
              <Suspense fallback={<PageFallback />}>
                <Settings />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;

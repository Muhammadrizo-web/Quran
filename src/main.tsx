import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { get, set, del } from 'idb-keyval';
import { ClerkProvider } from '@clerk/clerk-react';
import { ruRU } from '@clerk/localizations';
import App from './App';
import './styles/globals.css';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

// react-query кэширует ответы в памяти на время сессии; здесь мы дополнительно
// сохраняем их в IndexedDB, чтобы уже прочитанные суры открывались мгновенно
// даже после полной перезагрузки страницы (офлайн-first для чтения Корана).
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 60, // час — в течение часа данные считаются "свежими" и не перезапрашиваются
      gcTime: 1000 * 60 * 60 * 24 * 30, // храним в кэше до 30 дней
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

const idbStorage = {
  getItem: async (key: string) => (await get(key)) ?? null,
  setItem: async (key: string, value: string) => {
    await set(key, value);
  },
  removeItem: async (key: string) => {
    await del(key);
  },
};

const persister = createAsyncStoragePersister({ storage: idbStorage, key: 'quranway-cache' });

const root = ReactDOM.createRoot(document.getElementById('root')!);

function AppTree() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: 1000 * 60 * 60 * 24 * 30 }}
    >
      <App />
    </PersistQueryClientProvider>
  );
}

if (!CLERK_PUBLISHABLE_KEY) {
  // Ключ Clerk ещё не настроен — показываем понятную инструкцию вместо падения приложения.
  root.render(
    <React.StrictMode>
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Inter, sans-serif', background: '#0F172A', color: '#fff', padding: 24,
      }}>
        <div style={{ maxWidth: 560, textAlign: 'center' }}>
          <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 12 }}>Нужно настроить Clerk</h1>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>
            Добавьте <code>VITE_CLERK_PUBLISHABLE_KEY</code> в файл <code>.env.local</code>
            (скопируйте <code>.env.example</code>) и перезапустите <code>npm run dev</code>.
            Ключ берётся в дашборде Clerk: dashboard.clerk.com → ваш проект → API Keys.
          </p>
        </div>
      </div>
    </React.StrictMode>
  );
} else {
  root.render(
    <React.StrictMode>
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} localization={ruRU} afterSignOutUrl="/">
        <AppTree />
      </ClerkProvider>
    </React.StrictMode>
  );
}

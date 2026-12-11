'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'react-hot-toast';
import { Q } from '@/lib/queries';

const CACHE_KEY = 'fee-cache-v2';

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // 30 sec tak data taaza mana jata hai (dobara request nahi)
        gcTime: 24 * 60 * 60 * 1000, // 24 ghante tak memory/disk cache
        refetchOnWindowFocus: true, // app par wapas aao to chupke se refresh
        retry: (n, err) => err?.status !== 404 && n < 2,
      },
    },
  });
}

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function Providers({ children }) {
  const [qc] = useState(makeClient);
  const [persister] = useState(() =>
    typeof window === 'undefined'
      ? undefined
      : createSyncStoragePersister({ storage: window.localStorage, key: CACHE_KEY, throttleTime: 800 })
  );
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b1220' : '#f8fafc');
      try { localStorage.setItem('theme', next); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const clearCache = useCallback(() => {
    qc.clear();
    try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
  }, [qc]);

  const value = { theme, toggleTheme, clearCache };
  const toaster = (
    <Toaster
      position="top-center"
      containerStyle={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
      toastOptions={{
        duration: 2600,
        style: { borderRadius: '16px', fontSize: '14px', maxWidth: '92vw', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', boxShadow: '0 10px 30px rgba(15,23,42,.18)' },
      }}
    />
  );

  return (
    <PersistQueryClientProvider
      client={qc}
      persistOptions={{
        persister,
        maxAge: 24 * 60 * 60 * 1000,
        buster: 'v2',
        // sirf kaamyab data save karo
        dehydrateOptions: { shouldDehydrateQuery: (q) => q.state.status === 'success' },
      }}
    >
      <MotionConfig reducedMotion="user">
        <Ctx.Provider value={value}>
          {children}
          {toaster}
        </Ctx.Provider>
      </MotionConfig>
    </PersistQueryClientProvider>
  );
}

const DEFAULT_CONFIG = { academyName: 'The Harvard Academy', academyPhone: '', countryCode: '92' };
export function useConfig() {
  const { data } = useQuery(Q.config());
  return data || DEFAULT_CONFIG;
}

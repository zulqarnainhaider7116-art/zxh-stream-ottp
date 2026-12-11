import React, { createContext, useCallback, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  INITIAL_CONTINUE_WATCHING,
  type InitialContinueWatchingItem,
  type MediaItem,
  type MediaType,
} from '../services/catalogData';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { useToast } from './ToastContext';

export interface WatchlistEntry {
  id: string;
  type: MediaType;
  title: string;
  subtitle: string;
  year: number;
  imdbScore: string;
  durationMinutes: number;
  genres: string[];
  poster: string;
  backdrop: string;
  accentGradient: string;
  addedAt: number;
}

interface WatchlistContextValue {
  watchlist: WatchlistEntry[];
  continueWatching: InitialContinueWatchingItem[];
  isInWatchlist: (id: string) => boolean;
  toggleWatchlist: (item: MediaItem | WatchlistEntry) => void;
  removeFromWatchlist: (id: string) => void;
  saveWatchProgress: (entry: Omit<InitialContinueWatchingItem, 'updatedAt'>) => void;
  removeContinueWatching: (id: string) => void;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

const INITIAL_WATCHLIST: WatchlistEntry[] = [
  {
    id: 'the-last-horizon',
    type: 'movie',
    title: 'The Last Horizon',
    subtitle: 'Beyond the seventh ring, every signal becomes memory.',
    year: 2026,
    imdbScore: '8.9',
    durationMinutes: 138,
    genres: ['Sci-Fi', 'Adventure', 'IMAX'],
    poster: '/src/assets/images/poster_nebula_odyssey_1796966402161.jpg',
    backdrop: '/src/assets/images/hero_last_horizon_1796966402710.jpg',
    accentGradient: 'from-slate-900 via-amber-950 to-blue-950',
    addedAt: Date.now() - 1000 * 60 * 60 * 4,
  },
];

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [watchlist, setWatchlist] = useLocalStorage<WatchlistEntry[]>(
    STORAGE_KEYS.WATCHLIST,
    INITIAL_WATCHLIST
  );
  const [continueWatching, setContinueWatching] = useLocalStorage<
    InitialContinueWatchingItem[]
  >(STORAGE_KEYS.CONTINUE_WATCHING, INITIAL_CONTINUE_WATCHING);

  const isInWatchlist = useCallback(
    (id: string) => watchlist.some((item) => item.id === id),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (item: MediaItem | WatchlistEntry) => {
      const exists = watchlist.some((w) => w.id === item.id);
      if (exists) {
        setWatchlist((prev) => prev.filter((w) => w.id !== item.id));
        showToast(`Removed "${item.title}" from Watchlist`, 'info');
      } else {
        const entry: WatchlistEntry = {
          id: item.id,
          type: item.type,
          title: item.title,
          subtitle: item.subtitle,
          year: item.year,
          imdbScore: item.imdbScore,
          durationMinutes: item.durationMinutes,
          genres: item.genres,
          poster: item.poster,
          backdrop: item.backdrop,
          accentGradient: item.accentGradient,
          addedAt: Date.now(),
        };
        setWatchlist((prev) => [entry, ...prev]);
        showToast(`Saved "${item.title}" to Watchlist`, 'success');
      }
    },
    [watchlist, setWatchlist, showToast]
  );

  const removeFromWatchlist = useCallback(
    (id: string) => {
      setWatchlist((prev) => prev.filter((item) => item.id !== id));
    },
    [setWatchlist]
  );

  const saveWatchProgress = useCallback(
    (entry: Omit<InitialContinueWatchingItem, 'updatedAt'>) => {
      setContinueWatching((prev) => {
        const filtered = prev.filter((item) => item.id !== entry.id);
        return [{ ...entry, updatedAt: Date.now() }, ...filtered].slice(0, 10);
      });
    },
    [setContinueWatching]
  );

  const removeContinueWatching = useCallback(
    (id: string) => {
      setContinueWatching((prev) => prev.filter((item) => item.id !== id));
    },
    [setContinueWatching]
  );

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        continueWatching,
        isInWatchlist,
        toggleWatchlist,
        removeFromWatchlist,
        saveWatchProgress,
        removeContinueWatching,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within WatchlistProvider');
  }
  return ctx;
}

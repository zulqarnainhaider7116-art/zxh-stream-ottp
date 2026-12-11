import { Film, Music, Radio, Search, Trophy, Tv, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMusic } from '../../context/MusicContext';
import { usePlayer } from '../../context/PlayerContext';
import { useDebounce } from '../../hooks/useDebounce';
import { searchTmdb } from '../../services/tmdbService';
import {
  LIVE_CHANNELS_CATALOG,
  MOVIES_CATALOG,
  MUSIC_TRACKS_CATALOG,
  SERIES_CATALOG,
  SPORTS_MATCHES_SEED,
  type MediaItem,
} from '../../services/catalogData';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: 'Movie' | 'Series' | 'Live TV' | 'Sports' | 'Music';
  action: () => void;
}

export function SearchBar({ className = '' }: { className?: string }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState<MediaItem[]>([]);
  const debounced = useDebounce(query, 180);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    if (debounced.trim().length < 2) { setRemoteResults([]); return; }
    searchTmdb(debounced).then((items) => { if (active) setRemoteResults(items); }).catch(() => { if (active) setRemoteResults([]); });
    return () => { active = false; };
  }, [debounced]);
  const navigate = useNavigate();
  const { openDetailModal } = usePlayer();
  const { playTrack } = useMusic();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const results: SearchResult[] = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return [];

    const matchedMovies: SearchResult[] = MOVIES_CATALOG.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q))
    ).map((m: MediaItem) => ({
      id: m.id,
      title: m.title,
      subtitle: `${m.year} · ${m.genres[0]}`,
      category: 'Movie',
      action: () => openDetailModal(m),
    }));

    const matchedSeries: SearchResult[] = SERIES_CATALOG.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.genres.some((g) => g.toLowerCase().includes(q))
    ).map((s: MediaItem) => ({
      id: s.id,
      title: s.title,
      subtitle: `${s.seasons || 1} Seasons · ${s.genres[0]}`,
      category: 'Series',
      action: () => openDetailModal(s),
    }));

    const matchedLive: SearchResult[] = LIVE_CHANNELS_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.currentProgram.toLowerCase().includes(q)
    ).map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: c.currentProgram,
      category: 'Live TV',
      action: () => navigate(`/watch/live/${c.id}`),
    }));

    const matchedSports: SearchResult[] = SPORTS_MATCHES_SEED.filter(
      (sp) =>
        sp.league.toLowerCase().includes(q) ||
        sp.homeTeam.name.toLowerCase().includes(q) ||
        sp.awayTeam.name.toLowerCase().includes(q)
    ).map((sp) => ({
      id: sp.id,
      title: `${sp.homeTeam.short} vs ${sp.awayTeam.short}`,
      subtitle: `${sp.league} · ${sp.clock}`,
      category: 'Sports',
      action: () => navigate(`/watch/sports/${sp.id}`),
    }));

    const matchedMusic: SearchResult[] = MUSIC_TRACKS_CATALOG.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
    ).map((t) => ({
      id: t.id,
      title: t.title,
      subtitle: `${t.artist} · ${t.album}`,
      category: 'Music',
      action: () => playTrack(t, MUSIC_TRACKS_CATALOG),
    }));

    const remote: SearchResult[] = remoteResults.map((m) => ({
      id: m.id, title: m.title, subtitle: `${m.year || 'Title'} · ${m.genres[0] || (m.type === 'series' ? 'Series' : 'Movie')}`,
      category: m.type === 'series' ? 'Series' : 'Movie', action: () => navigate(`/watch/${m.type}/${m.id}`),
    }));
    const local = [
      ...matchedMovies,
      ...matchedSeries,
      ...matchedLive,
      ...matchedSports,
      ...matchedMusic,
    ];
    const unique = new Map<string, SearchResult>();
    [...remote, ...local].forEach((item) => { if (!unique.has(`${item.category}-${item.id}`)) unique.set(`${item.category}-${item.id}`, item); });
    return Array.from(unique.values()).slice(0, 10);
  }, [debounced, navigate, openDetailModal, playTrack, remoteResults]);

  const getIcon = (cat: SearchResult['category']) => {
    switch (cat) {
      case 'Movie':
        return <Film className="h-4 w-4 text-blue-600" />;
      case 'Series':
        return <Tv className="h-4 w-4 text-indigo-600" />;
      case 'Live TV':
        return <Radio className="h-4 w-4 text-orange-500" />;
      case 'Sports':
        return <Trophy className="h-4 w-4 text-amber-600" />;
      case 'Music':
        return <Music className="h-4 w-4 text-blue-600" />;
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            } else if (e.key === 'Enter' && results.length > 0) {
              results[0].action();
              setIsOpen(false);
            }
          }}
          placeholder="Search movies, series, channels, music..."
          aria-label="Search ZXH Stream catalog"
          className="h-10 w-full rounded-full border border-slate-200/80 bg-white/90 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition-colors focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label="Clear search query"
            className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div
          role="listbox"
          aria-label="Search results"
          className="clay-card absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl p-1.5"
        >
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate-500">
              No titles or channels matched “{query}”.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {results.map((item) => (
                <li key={`${item.category}-${item.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      item.action();
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        {getIcon(item.category)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {item.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

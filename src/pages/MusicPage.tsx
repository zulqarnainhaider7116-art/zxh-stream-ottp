import { Pause, Play, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { TrackCard } from '../components/music/TrackCard';
import { useMusic } from '../context/MusicContext';
import { useDebounce } from '../hooks/useDebounce';
import type { MusicTrack } from '../services/catalogData';
import { searchMusicTracks } from '../services/musicService';
import { formatDurationSeconds } from '../utils/formatters';

export function MusicPage() {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 280);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useMusic();

  useEffect(() => {
    let active = true;
    setIsSearching(true);
    searchMusicTracks(debounced).then((res) => {
      if (!active) return;
      setTracks(res);
      setIsSearching(false);
    }).catch(() => {
      if (!active) return;
      setTracks([]);
      setIsSearching(false);
    });
    return () => {
      active = false;
    };
  }, [debounced]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Music & Soundtracks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search real tracks and play official audio previews.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks or artists..."
            aria-label="Search music tracks"
            className="h-10 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {isSearching && (
        <p className="text-xs font-medium text-slate-500">Searching music library…</p>
      )}

      {tracks.length === 0 ? (
        <div className="clay-card rounded-3xl px-6 py-12 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            No matching tracks found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try another artist or track name.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {tracks.map((track) => (
            <TrackCard key={track.id} track={track} playlist={tracks} />
          ))}
        </div>
      )}

      {/* Tracklist Table */}
      <section aria-label="Track queue" className="clay-card overflow-hidden rounded-3xl">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Session Queue
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {tracks.map((track, idx) => {
            const active = currentTrack.id === track.id;
            return (
              <div
                key={track.id}
                className={`flex items-center justify-between gap-4 px-5 py-3 transition-colors ${
                  active ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="w-5 text-center font-mono text-xs text-slate-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <img
                    src={track.cover}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p
                      className={`truncate font-display text-sm font-bold ${
                        active ? 'text-blue-700' : 'text-slate-900'
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {track.artist} · {track.album}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <span className="hidden font-mono text-xs text-slate-400 tabular-nums sm:inline">
                    {formatDurationSeconds(track.duration)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      active ? togglePlayPause() : playTrack(track, tracks)
                    }
                    aria-label={
                      active && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`
                    }
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-800 hover:bg-blue-600 hover:text-white'
                    }`}
                  >
                    {active && isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

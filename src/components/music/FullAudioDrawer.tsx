import {
  ChevronDown,
  ListMusic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { useMusic } from '../../context/MusicContext';
import { formatDurationSeconds } from '../../utils/formatters';

export function FullAudioDrawer() {
  const {
    queue,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isDrawerOpen,
    playTrack,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    closeDrawer,
  } = useMusic();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full audio player"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={closeDrawer}
    >
      <div
        className="clay-card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ListMusic className="h-4 w-4 text-blue-600" />
            <span>Now Playing · Audio Lounge</span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Collapse audio drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 sm:grid-cols-12">
          {/* Cover + Transport */}
          <div className="flex flex-col items-center text-center sm:col-span-6">
            <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="aspect-square w-48 rounded-3xl object-cover shadow-xl sm:w-full"
            />
            <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
              {currentTrack.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {currentTrack.artist} · {currentTrack.album}
            </p>

            {/* Scrubber */}
            <div className="mt-5 w-full">
              <input
                type="range"
                min={0}
                max={duration}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Audio drawer seek slider"
                className="h-1.5 w-full cursor-pointer accent-blue-600"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>{formatDurationSeconds(currentTime)}</span>
                <span>{formatDurationSeconds(duration)}</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous track"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause track' : 'Play track'}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex w-full items-center gap-2.5 px-4">
              <Volume2 className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Audio drawer volume"
                className="h-1.5 flex-1 cursor-pointer accent-blue-600"
              />
            </div>
          </div>

          {/* Queue */}
          <div className="sm:col-span-6">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Up Next Queue
            </h3>
            <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-100">
              {queue.map((track) => {
                const active = track.id === currentTrack.id;
                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => playTrack(track, queue)}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                        active ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={track.cover}
                          alt={track.title}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold ${
                              active ? 'text-blue-700' : 'text-slate-900'
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {track.artist}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                        {formatDurationSeconds(track.duration)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

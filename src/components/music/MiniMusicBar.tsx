import {
  ChevronUp,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import React from 'react';
import { useMusic } from '../../context/MusicContext';
import { formatDurationSeconds } from '../../utils/formatters';

const WAVEFORM_BARS = [35, 65, 90, 50, 80, 45, 95, 60, 75, 40, 85, 55, 70, 45, 90, 55, 65, 40];

export function MiniMusicBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    openDrawer,
  } = useMusic();

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  if (!currentTrack.id) return null;

  return (
    <aside
      aria-label="Persistent music player"
      className="fixed bottom-[60px] left-3 right-3 z-30 md:bottom-4 md:left-6 md:right-6"
    >
      <div className="clay-glass mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 shadow-xl sm:h-14 sm:rounded-full sm:px-4">
        {/* Track Info */}
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Expand audio player for ${currentTrack.title}`}
          className="flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
        >
          <img
            src={currentTrack.cover}
            alt={currentTrack.title}
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-xs sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-slate-900 sm:text-sm">
              {currentTrack.title}
            </p>
            <p className="truncate text-[11px] text-slate-500">{currentTrack.artist}</p>
          </div>
        </button>

        {/* Waveform & Scrubber (Center) */}
        <div className="hidden min-w-0 flex-1 items-center gap-3 md:flex md:max-w-md lg:max-w-lg">
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {formatDurationSeconds(currentTime)}
          </span>
          <div className="relative flex flex-1 items-center gap-1">
            <div className="pointer-events-none flex h-6 flex-1 items-center justify-between gap-0.5">
              {WAVEFORM_BARS.map((height, idx) => {
                const barPercent = (idx / WAVEFORM_BARS.length) * 100;
                const filled = barPercent <= progress;
                return (
                  <span
                    key={idx}
                    className={`w-1 rounded-full transition-colors ${
                      filled ? 'bg-blue-600' : 'bg-slate-300/80'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
            <input
              type="range"
              min={0}
              max={duration}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Seek music track"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {formatDurationSeconds(duration)}
          </span>
        </div>

        {/* Transport & Expand Controls */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="Previous track"
            className="hidden h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 sm:flex"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition-transform hover:bg-blue-500 active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next track"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-1.5 pl-1 lg:flex">
            <Volume2 className="h-4 w-4 text-slate-500" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Music volume"
              className="h-1 w-16 cursor-pointer accent-blue-600"
            />
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open full audio drawer"
            className="inline-flex h-8 items-center gap-1 rounded-full bg-blue-600 px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Radio className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Audio</span>
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

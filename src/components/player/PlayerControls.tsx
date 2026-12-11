import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React from 'react';
import type { QualityLevel } from '../../hooks/useHlsStream';
import { formatDurationSeconds } from '../../utils/formatters';
import { QualitySelector } from './QualitySelector';

interface PlayerControlsProps {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  isLive?: boolean;
  isFullscreen: boolean;
  levels: QualityLevel[];
  currentLevel: number;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  onSeek: (time: number) => void;
  onSeekDelta: (delta: number) => void;
  onSelectQuality: (level: number) => void;
  onToggleFullscreen: () => void;
}

export function PlayerControls({
  isPlaying,
  isMuted,
  volume,
  currentTime,
  duration,
  isLive = false,
  isFullscreen,
  levels,
  currentLevel,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onSeek,
  onSeekDelta,
  onSelectQuality,
  onToggleFullscreen,
}: PlayerControlsProps) {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 100;
  const safeTime = Number.isFinite(currentTime) ? currentTime : 0;

  return (
    <div className="bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-transparent px-4 pb-3.5 pt-10 text-white">
      {/* Timeline Scrubber */}
      {!isLive && (
        <div className="mb-2.5 flex items-center gap-3">
          <span className="font-mono text-[11px] tabular-nums text-slate-200">
            {formatDurationSeconds(safeTime)}
          </span>
          <input
            type="range"
            min={0}
            max={safeDuration}
            value={Math.min(safeTime, safeDuration)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Video timeline position"
            className="h-1.5 flex-1 cursor-pointer accent-blue-500"
          />
          <span className="font-mono text-[11px] tabular-nums text-slate-300">
            {formatDurationSeconds(safeDuration)}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-500"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          {!isLive && (
            <>
              <button
                type="button"
                onClick={() => onSeekDelta(-10)}
                aria-label="Rewind 10 seconds"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSeekDelta(10)}
                aria-label="Forward 10 seconds"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="flex items-center gap-1.5 pl-1">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Video volume"
              className="hidden h-1 w-20 cursor-pointer accent-white sm:block"
            />
          </div>

          {isLive && (
            <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Live
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <QualitySelector
            levels={levels}
            currentLevel={currentLevel}
            onSelect={onSelectQuality}
          />
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            {isFullscreen ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

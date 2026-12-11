import { Pause, Play } from 'lucide-react';
import React from 'react';
import { useMusic } from '../../context/MusicContext';
import type { MusicTrack } from '../../services/catalogData';
import { formatDurationSeconds } from '../../utils/formatters';

interface TrackCardProps {
  track: MusicTrack;
  playlist: MusicTrack[];
}

export function TrackCard({ track, playlist }: TrackCardProps) {
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useMusic();
  const isActive = currentTrack.id === track.id;

  const handleAction = () => {
    if (isActive) {
      togglePlayPause();
    } else {
      playTrack(track, playlist);
    }
  };

  return (
    <article
      className={`clay-card group flex flex-col rounded-2xl p-3 transition-all duration-200 hover:-translate-y-0.5 ${
        isActive ? 'ring-2 ring-blue-600/35' : ''
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-900">
        <img
          src={track.cover}
          alt={`${track.title} album art`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={handleAction}
          aria-label={
            isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`
          }
          className={`absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-transform group-hover:scale-105 ${
            isActive
              ? 'bg-blue-600 text-white'
              : 'bg-white/95 text-slate-900 hover:bg-blue-600 hover:text-white'
          }`}
        >
          {isActive && isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          )}
        </button>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={handleAction}
          className="block w-full truncate text-left font-display text-sm font-bold text-slate-900 hover:text-blue-600"
        >
          {track.title}
        </button>
        <p className="mt-0.5 truncate text-xs text-slate-500">{track.artist}</p>
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
          <span className="truncate">{track.genre}</span>
          <span>{formatDurationSeconds(track.duration)}</span>
        </div>
      </div>
    </article>
  );
}

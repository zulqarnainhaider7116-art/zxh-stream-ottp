import { Check, Film, Play, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext';
import { useWatchlist, type WatchlistEntry } from '../../context/WatchlistContext';
import type { MediaItem } from '../../services/catalogData';

interface MediaCardProps {
  item: MediaItem | WatchlistEntry;
}

export function MediaCard({ item }: MediaCardProps) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openDetailModal } = usePlayer();
  const [imgError, setImgError] = useState(false);

  const saved = isInWatchlist(item.id);
  const canOpenDetail = 'synopsis' in item;
  const showFallbackArtwork = !item.poster || imgError;

  return (
    <article className="group flex flex-col">
      <div className="clay-card relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-slate-900 transition-transform duration-200 group-hover:-translate-y-1">
        {!showFallbackArtwork ? (
          <img
            src={item.poster}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${item.accentGradient} p-4 text-white`}
          >
            <div className="flex items-center opacity-75">
              <Film className="h-5 w-5" />
            </div>
            <div className="pb-9">
              <p className="text-xs font-medium text-white/75 tabular-nums">
                {item.genres[0] || 'Original'} · {item.year}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold leading-tight text-white">
                {item.title}
              </p>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/15 opacity-70 transition-opacity group-hover:opacity-90" />

        {/* Quick Watchlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWatchlist(item);
          }}
          aria-label={
            saved ? `Remove ${item.title} from Watchlist` : `Add ${item.title} to Watchlist`
          }
          className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
            saved
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-950/55 text-white hover:bg-blue-600'
          }`}
        >
          {saved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>

        {/* Bottom Play Overlay */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2">
          <Link
            to={`/watch/${item.type}/${item.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/95 px-3 text-xs font-bold text-slate-900 shadow-sm transition-transform hover:scale-105"
          >
            <Play className="h-3 w-3 fill-current" />
            Play
          </Link>

          {canOpenDetail && (
            <button
              type="button"
              onClick={() => openDetailModal(item as MediaItem)}
              className="rounded-full bg-slate-950/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-slate-950/85"
            >
              Details
            </button>
          )}
        </div>
      </div>

      {/* Clean Unboxed Metadata */}
      <div className="mt-2.5 px-0.5">
        {canOpenDetail ? (
          <button
            type="button"
            onClick={() => openDetailModal(item as MediaItem)}
            className="block w-full truncate text-left font-display text-sm font-bold text-slate-900 hover:text-blue-600"
          >
            {item.title}
          </button>
        ) : (
          <Link
            to={`/watch/${item.type}/${item.id}`}
            className="block truncate font-display text-sm font-bold text-slate-900 hover:text-blue-600"
          >
            {item.title}
          </Link>
        )}
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
          <span>{item.year}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.genres[0]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-700">{item.imdbScore}</span>
        </div>
      </div>
    </article>
  );
}

import { Check, Play, Plus, Star, X } from 'lucide-react';
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext';
import { useWatchlist } from '../../context/WatchlistContext';
import { formatRuntimeMinutes } from '../../utils/formatters';
import { ServerSwitcher } from './ServerSwitcher';

export function MediaDetailModal() {
  const { selectedDetailItem, closeDetailModal } = usePlayer();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    if (!selectedDetailItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDetailModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDetailItem, closeDetailModal]);

  if (!selectedDetailItem) return null;

  const saved = isInWatchlist(selectedDetailItem.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={selectedDetailItem.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={closeDetailModal}
    >
      <div
        className="clay-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeDetailModal}
          aria-label="Close details dialog"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur-md hover:bg-slate-950"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Backdrop */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
          <img
            src={selectedDetailItem.backdrop || selectedDetailItem.poster}
            alt={selectedDetailItem.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

          <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-200 tabular-nums">
                <span>{selectedDetailItem.year}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDetailItem.rating}</span>
                <span aria-hidden="true">·</span>
                <span>{formatRuntimeMinutes(selectedDetailItem.durationMinutes)}</span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {selectedDetailItem.title}
              </h2>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 tabular-nums">
              <span>IMDb</span>
              <Star className="h-3.5 w-3.5 fill-slate-950" />
              <span>{selectedDetailItem.imdbScore}</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/watch/${selectedDetailItem.type}/${selectedDetailItem.id}`}
              onClick={closeDetailModal}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch Now
            </Link>

            <button
              type="button"
              onClick={() => toggleWatchlist(selectedDetailItem)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              {saved ? <Check className="h-4 w-4 text-blue-600" /> : <Plus className="h-4 w-4" />}
              {saved ? 'Saved in Watchlist' : 'Add to Watchlist'}
            </button>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            {selectedDetailItem.synopsis}
          </p>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-400">Director</p>
              <p className="mt-0.5 font-medium text-slate-800">
                {selectedDetailItem.director}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">Cast</p>
              <p className="mt-0.5 font-medium text-slate-800">
                {selectedDetailItem.cast.join(', ')}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <ServerSwitcher />
          </div>

          {selectedDetailItem.episodes && selectedDetailItem.episodes.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Episodes
              </h3>
              <div className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-100">
                {selectedDetailItem.episodes.map((ep) => (
                  <Link
                    key={ep.id}
                    to={`/watch/series/${selectedDetailItem.id}?ep=${ep.id}`}
                    onClick={closeDetailModal}
                    className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        S{ep.season} · E{ep.episode} — {ep.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {ep.synopsis}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-blue-600 tabular-nums">
                      {ep.durationMinutes}m
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

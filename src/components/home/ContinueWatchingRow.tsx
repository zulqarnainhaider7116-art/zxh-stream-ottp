import { Play, X } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../../context/WatchlistContext';
import { calculateProgressPercent } from '../../utils/formatters';

export function ContinueWatchingRow() {
  const { continueWatching, removeContinueWatching } = useWatchlist();

  if (continueWatching.length === 0) return null;

  return (
    <section aria-label="Continue Watching">
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          Continue Watching
        </h2>
        <Link
          to="/watchlist"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
        >
          Manage History
        </Link>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">
        {continueWatching.slice(0, 3).map((item) => {
          const percent = calculateProgressPercent(
            item.progressSeconds,
            item.durationSeconds
          );
          return (
            <div
              key={item.id}
              className="clay-card group relative w-[270px] shrink-0 overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
            >
              <Link
                to={`/watch/${item.type}/${item.id}`}
                className="relative block aspect-video w-full overflow-hidden bg-slate-900"
              >
                <img
                  src={item.backdrop || item.poster}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg backdrop-blur-md transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </span>

                <div className="absolute bottom-3 left-3 right-3">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-slate-200">{item.subtitle}</p>
                </div>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
                  <div
                    className="h-full bg-blue-500 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </Link>

              <button
                type="button"
                onClick={() => removeContinueWatching(item.id)}
                aria-label={`Remove ${item.title} from Continue Watching`}
                className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/60 text-white opacity-90 backdrop-blur-sm transition-opacity hover:bg-slate-950"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

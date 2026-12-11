import { Check, Info, Play, Plus, Star } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext';
import { useWatchlist } from '../../context/WatchlistContext';
import type { MediaItem } from '../../services/catalogData';
import { formatRuntimeMinutes } from '../../utils/formatters';

interface HeroBannerProps {
  featuredItems: MediaItem[];
}

export function HeroBanner({ featuredItems }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openDetailModal } = usePlayer();

  const activeItem = featuredItems[activeIndex] || featuredItems[0];
  if (!activeItem) return null;

  const saved = isInWatchlist(activeItem.id);
  const queueItems = featuredItems.slice(0, 4);

  return (
    <section aria-label="Featured spotlight" className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
      {/* Main Widescreen Cinema Stage */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 shadow-xl lg:col-span-8 min-h-[280px] sm:min-h-[360px] lg:min-h-[410px]">
        <img
          src={activeItem.backdrop}
          alt={activeItem.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/40 to-transparent" />

        <div className="relative flex h-full flex-col justify-end p-5 sm:p-8 lg:p-10">
          <div className="max-w-xl">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-200/90">
              <span>{activeItem.year}</span>
              <span aria-hidden="true">·</span>
              <span>{activeItem.genres.slice(0, 2).join(' / ')}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRuntimeMinutes(activeItem.durationMinutes)}</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl [text-wrap:balance]">
              {activeItem.title}
            </h1>

            <p className="mt-2.5 line-clamp-2 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">
              {activeItem.synopsis}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/watch/${activeItem.type}/${activeItem.id}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Now
                </Link>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(activeItem)}
                  className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold backdrop-blur-md transition-all whitespace-nowrap shrink-0 ${
                    saved
                      ? 'border-white/40 bg-white/20 text-white'
                      : 'border-white/25 bg-slate-900/50 text-white hover:bg-white/20'
                  }`}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {saved ? 'Saved' : 'Add'}
                </button>

                <button
                  type="button"
                  onClick={() => openDetailModal(activeItem)}
                  aria-label={`View details for ${activeItem.title}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-900/50 text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>

              {/* Rating Flag */}
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-sm tabular-nums">
                <span>IMDb</span>
                <Star className="h-3.5 w-3.5 fill-slate-950" />
                <span>{activeItem.imdbScore}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Up Next Queue (Clay-Glass Right Panel on Desktop) */}
      <aside
        aria-label="Up Next Queue"
        className="clay-card hidden flex-col justify-between rounded-3xl p-4 sm:p-5 lg:col-span-4 lg:flex"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            Up Next Queue
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {activeIndex + 1} / {queueItems.length}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {queueItems.map((item, idx) => {
            const isSelected = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-all ${
                  isSelected
                    ? 'bg-blue-50/90 ring-1 ring-blue-600/25'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="relative h-14 w-22 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <img
                    src={item.backdrop || item.poster}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate font-display text-sm font-bold ${
                      isSelected ? 'text-blue-700' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {item.genres[0]} · {formatRuntimeMinutes(item.durationMinutes)}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-slate-400 tabular-nums">
                  {item.imdbScore}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

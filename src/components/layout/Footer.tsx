import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white/60 px-4 py-10 pb-36 sm:px-6 md:pb-24 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/icons/logo-mark.svg"
            alt="ZXH Stream"
            className="h-7 w-7 rounded-lg"
          />
          <div>
            <p className="font-display text-sm font-bold text-slate-900">ZXH Stream</p>
            <p className="text-xs text-slate-500">
              Daylight Cinema & Live Entertainment Platform
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600"
        >
          <Link to="/movies" className="hover:text-slate-900">
            Movies
          </Link>
          <Link to="/series" className="hover:text-slate-900">
            TV Series
          </Link>
          <Link to="/live-tv" className="hover:text-slate-900">
            Live TV
          </Link>
          <Link to="/sports" className="hover:text-slate-900">
            Live Sports
          </Link>
          <Link to="/music" className="hover:text-slate-900">
            Music
          </Link>
          <Link to="/watchlist" className="hover:text-slate-900">
            Watchlist
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} ZXH Stream. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

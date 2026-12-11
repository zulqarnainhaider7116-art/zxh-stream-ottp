import React from 'react';
import { ContinueWatchingRow } from '../components/home/ContinueWatchingRow';
import { MediaGrid } from '../components/media/MediaGrid';
import { useWatchlist } from '../context/WatchlistContext';

export function WatchlistPage() {
  const { watchlist } = useWatchlist();

  return (
    <div className="space-y-9">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Watchlist
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Saved titles and your playback progress stored locally in your browser.
        </p>
      </div>

      <MediaGrid
        items={watchlist}
        emptyTitle="Your Watchlist is empty"
        emptySubtitle="Tap the + button on any movie or series to save it here for later."
      />

      <ContinueWatchingRow />
    </div>
  );
}

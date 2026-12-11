import React from 'react';
import type { WatchlistEntry } from '../../context/WatchlistContext';
import type { MediaItem } from '../../services/catalogData';
import { SkeletonCard } from '../ui/SkeletonCard';
import { MediaCard } from './MediaCard';

interface MediaGridProps {
  items: Array<MediaItem | WatchlistEntry>;
  isLoading?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function MediaGrid({
  items,
  isLoading = false,
  emptyTitle = 'No titles found',
  emptySubtitle = 'Try choosing another genre or clearing your filters.',
}: MediaGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="clay-card rounded-3xl px-6 py-12 text-center">
        <p className="font-display text-base font-bold text-slate-900">{emptyTitle}</p>
        <p className="mt-1 text-sm text-slate-500">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </div>
  );
}

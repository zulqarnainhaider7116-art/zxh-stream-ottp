import { ChevronRight } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import type { MediaItem } from '../../services/catalogData';
import { MediaCard } from '../media/MediaCard';

interface TrendingCarouselProps {
  title: string;
  items: MediaItem[];
  seeAllTo?: string;
}

export function TrendingCarousel({
  title,
  items,
  seeAllTo = '/movies',
}: TrendingCarouselProps) {
  return (
    <section aria-label={title}>
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h2>
        <Link
          to={seeAllTo}
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
        >
          See All
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:overflow-visible">
        {items.slice(0, 5).map((item) => (
          <div key={item.id} className="w-[155px] shrink-0 snap-start sm:w-auto">
            <MediaCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}

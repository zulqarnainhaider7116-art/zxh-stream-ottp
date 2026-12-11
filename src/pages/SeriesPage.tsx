import React, { useEffect, useMemo, useState } from 'react';
import { MediaGrid } from '../components/media/MediaGrid';
import type { MediaItem } from '../services/catalogData';
import { getSeries, getSeriesGenres } from '../services/seriesService';

export function SeriesPage() {
  const genres = useMemo(() => getSeriesGenres(), []);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getSeries(selectedGenre).then((data) => {
      if (!active) return;
      setItems(data);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedGenre]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          TV Series & Originals
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Multi-season dramas, limited mysteries, and docuseries with episode guides.
        </p>
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {genres.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => setSelectedGenre(genre)}
            className={`whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedGenre === genre
                ? 'bg-blue-600 text-white shadow-xs'
                : 'clay-card text-slate-700 hover:bg-white'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      <MediaGrid items={items} isLoading={isLoading} />
    </div>
  );
}

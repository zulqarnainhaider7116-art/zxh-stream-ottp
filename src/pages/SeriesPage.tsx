import React, { useEffect, useMemo, useState } from 'react';
import { MediaGrid } from '../components/media/MediaGrid';
import type { MediaItem } from '../services/catalogData';
import { getSeries, getSeriesGenres } from '../services/seriesService';

export function SeriesPage() {
  const genres = useMemo(() => getSeriesGenres(), []);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [collection, setCollection] = useState('popular');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getSeries(selectedGenre, collection).then((data) => {
      if (!active) return;
      setItems(data);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedGenre, collection]);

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

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="series-collection" className="text-xs font-semibold text-slate-500">Collection</label>
        <select id="series-collection" value={collection} onChange={(e) => setCollection(e.target.value)} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs">
          <option value="popular">Popular</option><option value="trending">Trending This Week</option><option value="top_rated">Top Rated</option><option value="airing_today">Airing Today</option><option value="on_the_air">On The Air</option><option value="discover">Discover</option>
        </select>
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

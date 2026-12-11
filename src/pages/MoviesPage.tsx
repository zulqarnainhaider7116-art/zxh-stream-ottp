import React, { useEffect, useMemo, useState } from 'react';
import { MediaGrid } from '../components/media/MediaGrid';
import type { MediaItem } from '../services/catalogData';
import { getMovieGenres, getMovies } from '../services/movieService';

export function MoviesPage() {
  const genres = useMemo(() => getMovieGenres(), []);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [collection, setCollection] = useState('popular');
  const [sortBy, setSortBy] = useState<'rating' | 'year'>('rating');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getMovies(selectedGenre, collection).then((data) => {
      if (!active) return;
      setItems(data);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedGenre, collection]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) =>
      sortBy === 'rating'
        ? Number(b.imdbScore) - Number(a.imdbScore)
        : b.year - a.year
    );
  }, [items, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cinema Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Curated 4K HDR films and original premieres ready to stream.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="movies-collection" className="text-xs font-semibold text-slate-500">Collection</label>
          <select id="movies-collection" value={collection} onChange={(e) => setCollection(e.target.value)} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs">
            <option value="popular">Popular</option><option value="trending">Trending This Week</option><option value="top_rated">Top Rated</option><option value="now_playing">Now Playing</option><option value="upcoming">Upcoming</option><option value="discover">Discover</option>
          </select>
          <label htmlFor="movies-sort" className="text-xs font-semibold text-slate-500">
            Sort by
          </label>
          <select
            id="movies-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'rating' | 'year')}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="rating">Top Rated</option>
            <option value="year">Newest Release</option>
          </select>
        </div>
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

      <MediaGrid items={sortedItems} isLoading={isLoading} />
    </div>
  );
}

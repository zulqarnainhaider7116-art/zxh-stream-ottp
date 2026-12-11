import type { MediaItem } from './catalogData';
import { getTmdbCollection, getTmdbDetails } from './tmdbService';

export async function getMovies(genre?: string, collection = 'popular'): Promise<MediaItem[]> {
  try {
    const live = await getTmdbCollection('movie', collection, genre);
    if (live.length) return live;
  } catch {
    // Keep the app usable when TMDB is not configured.
  }
  if (!genre || genre === 'All') return [];
  return [];
}

export async function getFeaturedMovies(): Promise<MediaItem[]> {
  try {
    const live = await getTmdbCollection('movie', 'trending');
    if (live.length) return live.slice(0, 8);
  } catch {}
  return [];
}

export async function getMovieById(id: string): Promise<MediaItem | undefined> {
  return getTmdbDetails('movie', id);
}

export function getMovieGenres(): string[] {
  return ['All', 'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery', 'Romance', 'Sci-Fi', 'TV Movie', 'Thriller', 'War', 'Western'];
}

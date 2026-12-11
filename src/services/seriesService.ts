import type { MediaItem } from './catalogData';
import { getTmdbCollection, getTmdbDetails } from './tmdbService';

export async function getSeries(genre?: string, collection = 'popular'): Promise<MediaItem[]> {
  try {
    const live = await getTmdbCollection('tv', collection, genre);
    if (live.length) return live;
  } catch {
    // Graceful fallback when the TMDB key is not configured.
  }
  if (!genre || genre === 'All') return [];
  return [];
}

export async function getSeriesById(id: string): Promise<MediaItem | undefined> {
  return getTmdbDetails('tv', id);
}

export function getSeriesGenres(): string[] {
  return ['All', 'Action & Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Kids', 'Mystery', 'News', 'Reality', 'Sci-Fi & Fantasy', 'Soap', 'Talk', 'War & Politics', 'Western'];
}

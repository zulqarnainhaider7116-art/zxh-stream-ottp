import { MOVIES_CATALOG, type MediaItem } from './catalogData';

export async function getMovies(genre?: string): Promise<MediaItem[]> {
  if (!genre || genre === 'All') {
    return MOVIES_CATALOG;
  }
  const lower = genre.toLowerCase();
  return MOVIES_CATALOG.filter((item) =>
    item.genres.some((g) => g.toLowerCase() === lower)
  );
}

export async function getFeaturedMovies(): Promise<MediaItem[]> {
  return MOVIES_CATALOG.filter((m) => m.isFeatured);
}

export async function getMovieById(id: string): Promise<MediaItem | undefined> {
  return MOVIES_CATALOG.find((m) => m.id === id);
}

export function getMovieGenres(): string[] {
  const set = new Set<string>(['All']);
  MOVIES_CATALOG.forEach((m) => m.genres.forEach((g) => set.add(g)));
  return Array.from(set);
}

import { SERIES_CATALOG, type MediaItem } from './catalogData';

export async function getSeries(genre?: string): Promise<MediaItem[]> {
  if (!genre || genre === 'All') {
    return SERIES_CATALOG;
  }
  const lower = genre.toLowerCase();
  return SERIES_CATALOG.filter((item) =>
    item.genres.some((g) => g.toLowerCase() === lower)
  );
}

export async function getSeriesById(id: string): Promise<MediaItem | undefined> {
  return SERIES_CATALOG.find((s) => s.id === id);
}

export function getSeriesGenres(): string[] {
  const set = new Set<string>(['All']);
  SERIES_CATALOG.forEach((s) => s.genres.forEach((g) => set.add(g)));
  return Array.from(set);
}

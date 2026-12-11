import { LIVE_CHANNELS_CATALOG, type LiveChannel } from './catalogData';

export async function getLiveChannels(category?: string): Promise<LiveChannel[]> {
  if (!category || category === 'All') {
    return LIVE_CHANNELS_CATALOG;
  }
  return LIVE_CHANNELS_CATALOG.filter(
    (ch) => ch.category.toLowerCase() === category.toLowerCase()
  );
}

export async function getLiveChannelById(id: string): Promise<LiveChannel | undefined> {
  return LIVE_CHANNELS_CATALOG.find((ch) => ch.id === id);
}

export function getLiveCategories(): string[] {
  return ['All', 'News', 'Cinema', 'Documentary', 'Sports', 'Music'];
}

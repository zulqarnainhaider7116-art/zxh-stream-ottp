import { API_CONFIG } from '../config/apiConfig';
import type { SportsMatch } from './catalogData';

export async function getLiveSports(category?: string): Promise<SportsMatch[]> {
  let matches: SportsMatch[] = [];

  try {
    const res = await fetch(API_CONFIG.endpoints.sportsLive);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.matches)) matches = data.matches;
    }
  } catch {
    // No fabricated live scores are shown when the feed is unavailable.
  }

  if (!category || category === 'All') {
    return matches;
  }
  return matches.filter((m) => m.category.toLowerCase() === category.toLowerCase());
}

export async function getSportsMatchById(id: string): Promise<SportsMatch | undefined> {
  const all = await getLiveSports();
  return all.find((m) => m.id === id);
}

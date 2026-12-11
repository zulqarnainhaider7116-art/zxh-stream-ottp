import { API_CONFIG } from '../config/apiConfig';
import { SPORTS_MATCHES_SEED, type SportsMatch } from './catalogData';

export async function getLiveSports(category?: string): Promise<SportsMatch[]> {
  let matches: SportsMatch[] = SPORTS_MATCHES_SEED;

  try {
    const res = await fetch(API_CONFIG.endpoints.sportsLive);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.matches) && data.matches.length > 0) {
        matches = data.matches;
      }
    }
  } catch {
    // Graceful resilient fallback to seeded sports fixtures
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

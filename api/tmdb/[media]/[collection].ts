type ApiRequest = { query: Record<string, string | string[] | undefined> };
type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const allowedMedia = new Set(['movie', 'tv']);
const allowedCollections = new Set([
  'popular', 'top_rated', 'now_playing', 'upcoming', 'trending',
  'airing_today', 'on_the_air', 'search', 'discover', 'details', 'season', 'recommendations',
]);

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] || '') : String(value || '');
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const media = one(req.query.media);
  const collection = one(req.query.collection);

  if (!allowedMedia.has(media) || !allowedCollections.has(collection)) {
    res.status(400).json({ error: 'Unsupported TMDB media or collection.' });
    return;
  }

  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: 'TMDB_API_KEY is missing from Vercel environment variables.' });
    return;
  }

  const query = one(req.query.q).trim();
  const genre = one(req.query.genre).trim();
  const id = one(req.query.id).trim();

  if (collection === 'search' && !query) {
    res.status(400).json({ error: 'Search query is required.' });
    return;
  }
  const seasonNumber = one(req.query.season).trim();
  if (collection === 'season' && (!/^\d+$/.test(id) || !/^\d+$/.test(seasonNumber))) {
    res.status(400).json({ error: 'A valid TV id and season number are required.' });
    return;
  }
  if ((collection === 'details' || collection === 'recommendations') && !/^\d+$/.test(id)) {
    res.status(400).json({ error: 'A valid TMDB id is required.' });
    return;
  }

  let endpoint: string;
  if (collection === 'season' && media !== 'tv') {
    res.status(400).json({ error: 'Season episodes are only available for TV series.' });
    return;
  }
  if (collection === 'season') endpoint = `tv/${id}/season/${seasonNumber}`;
  else if (collection === 'details') endpoint = `${media}/${id}`;
  else if (collection === 'recommendations') endpoint = `${media}/${id}/recommendations`;
  else if (collection === 'trending') endpoint = 'trending/all/week';
  else if (collection === 'search') endpoint = `search/${media}`;
  else if (collection === 'discover') endpoint = `discover/${media}`;
  else endpoint = `${media}/${collection}`;

  const params = new URLSearchParams({ api_key: apiKey, language: 'en-US', page: '1' });
  if (query) params.set('query', query);
  if (genre) params.set('with_genres', genre);
  const language = one(req.query.language).trim();
  if (/^[a-z]{2,3}$/.test(language)) params.set('with_original_language', language);
  if (collection === 'details') params.set('append_to_response', 'external_ids');
  if (collection === 'discover') params.set('sort_by', 'popularity.desc');

  try {
    const upstream = await fetch(`https://api.themoviedb.org/3/${endpoint}?${params.toString()}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(9000),
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: payload?.status_message || 'TMDB request failed.',
      });
      return;
    }
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json(payload);
  } catch {
    res.status(502).json({ error: 'TMDB is temporarily unavailable.' });
  }
}

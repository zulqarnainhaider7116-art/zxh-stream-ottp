type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = {
  status(code: number): ResponseLike;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
};

const API_ORIGIN = 'https://apis.davidcyril.name.ng';
const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? String(value[0] || '') : String(value || '');

export default async function handler(req: RequestLike, res: ResponseLike) {
  const q = one(req.query.q).trim().slice(0, 160);
  const tmdb = one(req.query.tmdb).trim();
  const type = one(req.query.type).toLowerCase() === 'tv' ? 'tv' : 'movie';
  const season = one(req.query.season || '1').trim();
  const episode = one(req.query.episode || '1').trim();

  if (!q || !/^\d+$/.test(tmdb) || !/^\d+$/.test(season) || !/^\d+$/.test(episode)) {
    res.status(400).json({ success: false, error: { code: 'invalid_parameters', message: 'A title, TMDB ID, season and episode are required.' } });
    return;
  }

  try {
    const url = new URL('/movies/watch', API_ORIGIN);
    url.searchParams.set('q', q);
    url.searchParams.set('tmdb', tmdb);
    url.searchParams.set('type', type);
    url.searchParams.set('season', season);
    url.searchParams.set('episode', episode);

    const upstream = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(25000),
    });
    const payload = await upstream.json().catch(() => null);

    if (!upstream.ok || !payload || payload.success !== true || !payload.result) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502).json({
        success: false,
        error: { code: 'server_unavailable', message: payload?.error?.message || 'This server could not resolve the selected title.' },
      });
      return;
    }

    const streams = payload.result.streams && typeof payload.result.streams === 'object'
      ? Object.fromEntries(Object.entries(payload.result.streams).filter(([, value]) => typeof value === 'string' && /^https?:\/\//i.test(value)))
      : {};
    if (!Object.keys(streams).length) {
      res.status(502).json({ success: false, error: { code: 'no_streams', message: 'No playable stream was returned for this title.' } });
      return;
    }

    res.setHeader('Cache-Control', 'private, max-age=60');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).json({ success: true, result: { streams } });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ success: false, error: { code: 'server_connection_failed', message: 'Could not connect to this streaming server. Try another server.' } });
  }
}

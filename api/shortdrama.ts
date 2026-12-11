type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };
const ORIGIN = 'https://apishort.com/v1/shortmax/api/v1';
const one = (value: string | string[] | undefined) => Array.isArray(value) ? String(value[0] || '') : String(value || '');
const numberParam = (value: string, fallback: number, min: number, max: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
};
const unwrap = (value: any, depth = 0): any[] => {
  if (!value || typeof value !== 'object' || depth > 6) return [];
  if (Array.isArray(value)) return value;
  for (const key of ['data', 'result', 'list', 'items', 'episodes', 'alleps', 'records', 'content']) {
    if (value[key] !== undefined) {
      const found = unwrap(value[key], depth + 1);
      if (found.length) return found;
    }
  }
  return [];
};
const episodeNumber = (item: any, index: number) =>
  Number(item?.episode ?? item?.ep ?? item?.episodeNo ?? item?.episode_no ?? item?.episode_order ?? item?.order ?? item?.number ?? index + 1) || index + 1;
const directUrl = (value: any, depth = 0): string => {
  if (depth > 6 || !value) return '';
  if (typeof value === 'string') return /^https?:\/\//i.test(value) ? value : '';
  if (typeof value !== 'object') return '';
  for (const key of ['url', 'playUrl', 'play_url', 'videoUrl', 'video_url', 'video', 'm3u8', 'streamUrl', 'stream_url', 'src', 'playableUrl']) {
    const candidate = value[key];
    if (typeof candidate === 'string' && /^https?:\/\//i.test(candidate)) return candidate;
  }
  for (const child of Object.values(value)) {
    const found = directUrl(child, depth + 1);
    if (found) return found;
  }
  return '';
};
export default async function handler(req: RequestLike, res: ResponseLike) {
  const apiKey = process.env.APISHORT_API_KEY?.trim();
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ success: false, error: 'ShortMax is not configured. Add APISHORT_API_KEY to the Vercel environment.' });
    return;
  }
  const op = one(req.query.op || 'popular').toLowerCase();
  const lang = one(req.query.lang || 'en').trim().slice(0, 12);
  if (!/^[a-zA-Z_-]+$/.test(lang)) { res.status(400).json({ success: false, error: 'Invalid language code.' }); return; }
  const page = numberParam(one(req.query.page), 1, 1, 10000);
  const pageSize = numberParam(one(req.query.pageSize), 20, 1, 50);
  const upstream = new URLSearchParams({ lang });
  let path = '';
  if (op === 'languages') path = '/languages';
  else if (['popular', 'trending', 'recommended'].includes(op)) { path = '/popular'; upstream.set('page', String(page)); }
  else if (op === 'hot') { path = '/hot'; upstream.set('page', String(page)); }
  else if (op === 'new') { path = '/new'; upstream.set('page', String(page)); }
  else if (op === 'category') {
    const category = numberParam(one(req.query.category), 1, 1, 100000);
    path = '/category/' + category; upstream.set('page', String(page)); upstream.set('pageSize', String(pageSize));
  } else if (op === 'categories') {
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ success: true, data: [] }); return;
  } else if (op === 'search') {
    const q = one(req.query.q).trim().slice(0, 100);
    if (q.length < 2) { res.status(400).json({ success: false, error: 'Search requires at least two characters.' }); return; }
    path = '/search'; upstream.set('q', q); upstream.set('page', String(page));
  } else if (['detail', 'episodes', 'play'].includes(op)) {
    const id = one(req.query.id).trim();
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) { res.status(400).json({ success: false, error: 'A valid ShortMax drama ID is required.' }); return; }
    path = op === 'detail' ? '/detail/' + encodeURIComponent(id) : '/alleps/' + encodeURIComponent(id);
  } else { res.status(400).json({ success: false, error: 'Unsupported ShortMax operation.' }); return; }

  const url = new URL(ORIGIN + path);
  upstream.forEach((value, key) => url.searchParams.set(key, value));
  const cacheSeconds = op === 'play' ? 15 : ['detail', 'episodes'].includes(op) ? 60 : op === 'search' ? 20 : 45;
  try {
    const response = await fetch(url, { headers: { 'X-API-Key': apiKey, Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(25000) });
    const raw = await response.text();
    let payload: any = null;
    try { payload = JSON.parse(raw); } catch { /* upstream response was not JSON */ }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      res.status(502).json({ success: false, error: 'APIShort returned invalid data.' }); return;
    }
    if (!response.ok) {
      res.status(response.status).json({ success: false, error: 'APIShort ' + response.status + ': ' + String(payload.message || payload.error || 'Request failed').slice(0, 200) }); return;
    }
    if (op === 'play') {
      const requested = numberParam(one(req.query.episode), 1, 1, 100000);
      const episodes = unwrap(payload);
      const selected = episodes.find((item, index) => episodeNumber(item, index) === requested) || episodes[requested - 1];
      if (!selected) { res.status(404).json({ success: false, error: 'Requested episode was not returned.' }); return; }
      if (!directUrl(selected)) {
        res.status(501).json({ success: false, error: 'The provider returned episode metadata but no direct playback URL.' }); return;
      }
      res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=30');
      res.status(200).json({ success: true, data: selected }); return;
    }
    res.setHeader('Cache-Control', 'public, s-maxage=' + cacheSeconds + ', stale-while-revalidate=' + cacheSeconds * 2);
    res.status(200).json(payload);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ success: false, error: 'ShortMax service is temporarily unavailable.' });
  }
}

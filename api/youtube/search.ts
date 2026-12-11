type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };
const one = (value: string | string[] | undefined) => Array.isArray(value) ? String(value[0] || '') : String(value || '');
function videoIdOf(video: any): string {
  const raw = video?.id?.videoId || video?.id || video?.videoId || video?.video_id || video?.key || '';
  const value = String(raw).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;
  const match = value.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match?.[1] || '';
}
function normalizeVideos(payload: any): any[] {
  const candidates = [payload?.results?.videos, payload?.results, payload?.videos, payload?.data?.videos, payload?.data?.results, payload?.data?.items, payload?.items];
  const videos = candidates.find(Array.isArray) || [];
  return videos.flatMap((video: any) => {
    const id = videoIdOf(video); if (!id) return [];
    const snippet = video?.snippet || {};
    const author = video?.author || video?.channel || {};
    const thumbs = snippet?.thumbnails || video?.thumbnails || {};
    const thumbnail = video?.thumbnail || video?.thumbnail_url || video?.thumbnailUrl || thumbs?.maxres?.url || thumbs?.high?.url || thumbs?.medium?.url || 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
    return [{
      id,
      title: String(video?.title || snippet?.title || 'Untitled video').slice(0, 200),
      description: String(video?.description || snippet?.description || '').slice(0, 500),
      channel: String(author?.name || author?.title || author?.channelTitle || video?.channelTitle || snippet?.channelTitle || 'YouTube').slice(0, 100),
      channelUrl: String(author?.url || author?.channelUrl || ''),
      thumbnail: String(thumbnail),
      duration: String(video?.durationFormatted || video?.duration || video?.lengthText || video?.length?.simpleText || ''),
    }];
  });
}
async function officialYoutubeSearch(q: string) {
  const key = process.env.YOUTUBE_API_KEY?.trim() || process.env.YOUTUBE_DATA_API_KEY?.trim();
  if (!key) return [];
  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.searchParams.set('part', 'snippet'); url.searchParams.set('type', 'video'); url.searchParams.set('maxResults', '12');
  url.searchParams.set('safeSearch', 'moderate'); url.searchParams.set('regionCode', 'PK'); url.searchParams.set('relevanceLanguage', 'hi');
  url.searchParams.set('q', q); url.searchParams.set('key', key);
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error?.message || 'Official YouTube search failed.');
  return normalizeVideos(payload);
}
export default async function handler(req: RequestLike, res: ResponseLike) {
  const q = one(req.query.q).trim().slice(0, 120);
  if (q.length < 2) { res.status(400).json({ brand: 'XURVYNA', developer: 'ZULQARNAIN X HAIDER', error: { code: 'invalid_query', message: 'Provide a title to search.' } }); return; }
  try {
    const officialFirst = one(req.query.official) === '1';
    if (officialFirst) {
      const official = await officialYoutubeSearch(q).catch(() => []);
      if (official.length) { res.status(200).json({ api: 'YouTube Data API', count: official.length, results: official }); return; }
    }
    const allowOfficialFallback = one(req.query.fallback) !== '0';
    const url = new URL('https://eliteprotech-apis.zone.id/search/ytsearch');
    url.searchParams.set('q', q);
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000), cache: 'no-store' });
    const payload = await response.json().catch(() => null);
    let results = response.ok && payload?.success !== false ? normalizeVideos(payload) : [];
    let provider = 'Video Search';
    if (!results.length && allowOfficialFallback && !officialFirst) {
      const official = await officialYoutubeSearch(q).catch(() => []);
      if (official.length) { results = official; provider = 'YouTube Data API'; }
    }
    if (!response.ok && !results.length) { res.status(502).json({ error: { code: 'youtube_search_failed', message: 'The video search provider is temporarily unavailable.' } }); return; }
    res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=300');
    res.status(200).json({ api: provider, count: results.length, results });
  } catch {
    res.status(502).json({ error: { code: 'youtube_connection_failed', message: 'Could not connect to the video search provider.' } });
  }
}

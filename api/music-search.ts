type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

export default async function handler(req: RequestLike, res: ResponseLike) {
  const raw = req.query.q;
  const query = (Array.isArray(raw) ? raw[0] : raw || '').trim();
  if (!query) {
    res.status(200).json({ source: 'itunes', tracks: [] });
    return;
  }
  try {
    const url = `https://itunes.apple.com/search?media=music&entity=song&limit=20&term=${encodeURIComponent(query)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!response.ok) {
      res.status(502).json({ error: 'Music search provider unavailable', tracks: [] });
      return;
    }
    const data = await response.json();
    const tracks = Array.isArray(data?.results) ? data.results.filter((track: any) => track.trackName && track.artistName).map((track: any) => ({
      id: `itunes-${track.trackId}`,
      title: String(track.trackName),
      artist: String(track.artistName),
      album: String(track.collectionName || 'Single'),
      genre: String(track.primaryGenreName || 'Music'),
      duration: Math.max(30, Math.round((track.trackTimeMillis || 180000) / 1000)),
      cover: String(track.artworkUrl100 || ''),
      audioUrl: String(track.previewUrl || ''),
    })) : [];
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ source: 'itunes', tracks });
  } catch {
    res.status(502).json({ error: 'Music search is temporarily unavailable', tracks: [] });
  }
}

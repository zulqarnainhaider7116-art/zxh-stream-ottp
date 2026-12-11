type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

async function probe(url: string, countPath: string): Promise<{ ok: boolean; status: number; count: number }> {
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return { ok: false, status: response.status, count: 0 };
    const payload = await response.json();
    const rows = countPath.split('.').reduce((value: any, key) => value?.[key], payload);
    return { ok: true, status: response.status, count: Array.isArray(rows) ? rows.length : 0 };
  } catch {
    return { ok: false, status: 0, count: 0 };
  }
}

export default async function handler(_req: unknown, res: ResponseLike) {
  const key = process.env.TMDB_API_KEY?.trim();
  const shortDramaConfigured = Boolean(process.env.APISHORT_API_KEY?.trim());
  const youtubeConfigured = Boolean(process.env.YOUTUBE_API_KEY?.trim() || process.env.YOUTUBE_DATA_API_KEY?.trim());
  const checks = await Promise.all([
    key
      ? probe(`https://api.themoviedb.org/3/movie/popular?api_key=${encodeURIComponent(key)}&language=en-US&page=1`, 'results')
      : Promise.resolve({ ok: false, status: 0, count: 0 }),
    probe('https://itunes.apple.com/search?media=music&entity=song&limit=5&term=top%20songs', 'results'),
    probe('https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard', 'events'),
    probe('https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket&region=pk&tz=Asia/Karachi', 'sports.0.leagues'),
  ]);
  const [tmdb, music, football, cricket] = checks;
  const sportsOk = football.ok || cricket.ok;
  const allOk = tmdb.ok && music.ok && sportsOk;
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: allOk,
    service: 'XURVYNA',
    integrations: {
      tmdb: tmdb.ok ? 'online' : key ? 'offline' : 'missing_key',
      shortDrama: shortDramaConfigured ? 'configured' : 'missing_key',
      youtube: youtubeConfigured ? 'official_key_configured' : 'public_search_fallback',
    },
    shortDramaConfigured,
    youtubeConfigured,
    checks: {
      tmdb: { status: tmdb.ok ? 'online' : key ? 'offline' : 'missing_key', results: tmdb.count },
      music: { status: music.ok ? 'online' : 'offline', playablePreviews: music.count },
      sports: {
        status: sportsOk ? 'online' : 'offline',
        footballFixtures: football.count,
        cricketSeries: cricket.count,
      },
    },
    timestamp: new Date().toISOString(),
  });
}

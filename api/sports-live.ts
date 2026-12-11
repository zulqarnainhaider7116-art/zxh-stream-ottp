type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

export default async function handler(_req: RequestLike, res: ResponseLike) {
  const apiKey = process.env.SPORTS_API_KEY?.trim();
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ source: 'unconfigured', matches: [] });
    return;
  }
  try {
    const response = await fetch('https://v3.football.api-sports.io/fixtures?live=all', {
      headers: { 'x-apisports-key': apiKey },
      signal: AbortSignal.timeout(7000),
    });
    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json({ error: data?.message || 'Sports provider request failed', matches: [] });
      return;
    }
    const matches = Array.isArray(data?.response) ? data.response.slice(0, 20).map((item: any, index: number) => ({
      id: `api-sport-${item.fixture?.id ?? index}`,
      league: item.league?.name || 'Live Match',
      category: 'Football',
      status: item.fixture?.status?.short === 'HT' ? 'HALF TIME' : 'LIVE',
      clock: item.fixture?.status?.elapsed == null ? '' : `${item.fixture.status.elapsed}'`,
      venue: item.fixture?.venue?.name || 'Stadium',
      homeTeam: { name: item.teams?.home?.name || 'Home', short: String(item.teams?.home?.name || 'HOM').slice(0,3).toUpperCase(), score: String(item.goals?.home ?? 0), color: '#2563EB' },
      awayTeam: { name: item.teams?.away?.name || 'Away', short: String(item.teams?.away?.name || 'AWY').slice(0,3).toUpperCase(), score: String(item.goals?.away ?? 0), color: '#F97316' },
      streamUrl: '',
    })) : [];
    res.setHeader('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=20');
    res.status(200).json({ source: 'live-api', matches });
  } catch {
    res.status(502).json({ error: 'Live sports feed unavailable', matches: [] });
  }
}

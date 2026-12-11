type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

const FEEDS = [
  { path: 'soccer/eng.1', category: 'Football' },
  { path: 'soccer/uefa.champions', category: 'Football' },
  { path: 'basketball/nba', category: 'Basketball' },
  { path: 'baseball/mlb', category: 'Cricket' },
] as const;

function mapEvent(event: any, category: string) {
  const competition = event?.competitions?.[0];
  const teams = Array.isArray(competition?.competitors) ? competition.competitors : [];
  const home = teams.find((team: any) => team.homeAway === 'home') || teams[0] || {};
  const away = teams.find((team: any) => team.homeAway === 'away') || teams[1] || {};
  const state = event?.status?.type?.state;
  const status = state === 'in' ? 'LIVE' : state === 'post' ? 'FINAL' : 'UPCOMING';
  return {
    id: `espn-${event.id}`,
    league: event?.season?.name || event?.league?.name || event?.name || 'Live Sports',
    category,
    status,
    clock: event?.status?.type?.shortDetail || event?.status?.displayClock || '',
    venue: competition?.venue?.fullName || '—',
    homeTeam: { name: home?.team?.displayName || home?.team?.name || 'Home', short: home?.team?.abbreviation || 'HOM', score: String(home?.score ?? '0'), color: '#2563EB' },
    awayTeam: { name: away?.team?.displayName || away?.team?.name || 'Away', short: away?.team?.abbreviation || 'AWY', score: String(away?.score ?? '0'), color: '#F97316' },
    streamUrl: '',
  };
}

export default async function handler(_req: RequestLike, res: ResponseLike) {
  try {
    const results = await Promise.all(FEEDS.map(async (feed) => {
      const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${feed.path}/scoreboard`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) return [];
      const payload = await response.json();
      return (Array.isArray(payload?.events) ? payload.events : []).map((event: any) => mapEvent(event, feed.category));
    }));
    const matches = results.flat().sort((a: any, b: any) => {
      const rank = (x: any) => x.status === 'LIVE' ? 0 : x.status === 'UPCOMING' ? 1 : 2;
      return rank(a) - rank(b);
    });
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=30');
    res.status(200).json({ source: 'espn-scoreboard', matches });
  } catch {
    res.status(502).json({ error: 'Live sports scoreboard is temporarily unavailable', matches: [] });
  }
}

type RequestLike = { query: Record<string, string | string[] | undefined> };
type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

const FEEDS = [
  { path: 'soccer/eng.1', category: 'Football' },
  { path: 'soccer/uefa.champions', category: 'Football' },
  { path: 'basketball/nba', category: 'Basketball' },
  { path: 'racing/f1', category: 'Motorsport' },
] as const;

function mapEvent(event: any, category: string) {
  const competition = event?.competitions?.[0];
  const teams = Array.isArray(competition?.competitors) ? competition.competitors : [];
  const home = teams.find((team: any) => team.homeAway === 'home') || teams[0] || {};
  const away = teams.find((team: any) => team.homeAway === 'away') || teams[1] || {};
  const state = event?.status?.type?.state;
  return {
    id: `espn-${event.id}`,
    league: event?.name || event?.season?.name || 'Live Sports',
    category,
    status: state === 'in' ? 'LIVE' : state === 'post' ? 'FINAL' : 'UPCOMING',
    clock: event?.status?.type?.shortDetail || event?.status?.displayClock || '',
    venue: competition?.venue?.fullName || '—',
    homeTeam: { name: home?.team?.displayName || home?.team?.name || 'Home', short: home?.team?.abbreviation || 'HOM', score: String(home?.score ?? '0'), color: '#2563EB' },
    awayTeam: { name: away?.team?.displayName || away?.team?.name || 'Away', short: away?.team?.abbreviation || 'AWY', score: String(away?.score ?? '0'), color: '#F97316' },
    streamUrl: '',
  };
}

async function fetchScoreboard(path: string, category: string) {
  try {
    const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    return (Array.isArray(payload?.events) ? payload.events : []).map((event: any) => mapEvent(event, category));
  } catch {
    return [];
  }
}

async function fetchCricketScoreboards() {
  const headerResponse = await fetch('https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket&region=pk&tz=Asia/Karachi', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!headerResponse.ok) return [];
  const header = await headerResponse.json();
  const leagues = Array.isArray(header?.sports?.[0]?.leagues) ? header.sports[0].leagues.slice(0, 12) : [];
  const boards = await Promise.all(leagues.map(async (league: any) => {
    const id = String(league?.id || league?.slug || '');
    if (!id) return [];
    try {
      const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/cricket/${encodeURIComponent(id)}/scoreboard`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) return [];
      const payload = await response.json();
      return (Array.isArray(payload?.events) ? payload.events : []).map((event: any) => ({
        ...mapEvent(event, 'Cricket'),
        league: league?.name || event?.name || 'Cricket',
      }));
    } catch {
      return [];
    }
  }));
  return boards.flat();
}

export default async function handler(_req: RequestLike, res: ResponseLike) {
  try {
    const [feeds, cricket] = await Promise.all([
      Promise.all(FEEDS.map((feed) => fetchScoreboard(feed.path, feed.category))),
      fetchCricketScoreboards().catch(() => []),
    ]);
    const matches = [...feeds.flat(), ...cricket].sort((a: any, b: any) => {
      const rank = (x: any) => x.status === 'LIVE' ? 0 : x.status === 'UPCOMING' ? 1 : 2;
      return rank(a) - rank(b);
    });
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=30');
    res.status(200).json({ source: 'espn-scoreboards', matches });
  } catch {
    res.status(502).json({ error: 'Live sports scoreboard is temporarily unavailable', matches: [] });
  }
}

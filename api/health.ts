type ResponseLike = { status(code: number): ResponseLike; json(body: unknown): void; setHeader(name: string, value: string): void };

export default function handler(_req: unknown, res: ResponseLike) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    service: 'zxh-stream-ottp',
    apis: {
      tmdb: Boolean(process.env.TMDB_API_KEY),
      sports: 'espn-public-scoreboard',
      music: 'itunes-search',
    },
    timestamp: new Date().toISOString(),
  });
}

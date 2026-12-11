import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  const ipVersion = net.isIP(host);
  if (ipVersion === 4) {
    const parts = host.split('.').map(Number);
    const [a, b] = parts;
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  } else if (ipVersion === 6) {
    if (
      host === '::1' ||
      host === '::' ||
      host.startsWith('fe80:') ||
      host.startsWith('fc') ||
      host.startsWith('fd')
    ) {
      return true;
    }
  }
  return false;
}

function validateSafeExternalUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (isPrivateOrBlockedHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const FALLBACK_SPORTS_FIXTURES = [
  {
    id: 'sport-cricket-wc',
    league: 'Cricket World Cup',
    category: 'Cricket',
    status: 'LIVE',
    clock: '38.4 Ov',
    venue: 'Melbourne Cricket Ground',
    homeTeam: { name: 'Australia', short: 'AUS', score: '246/4', color: '#EAB308' },
    awayTeam: { name: 'India', short: 'IND', score: 'Target 284', color: '#2563EB' },
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'sport-fc-champions',
    league: 'FC Champions',
    category: 'Football',
    status: 'LIVE',
    clock: '64:18',
    venue: 'Northbridge Arena',
    homeTeam: { name: 'Real Madrid', short: 'RMA', score: '2', color: '#1E293B' },
    awayTeam: { name: 'Man City', short: 'MCI', score: '1', color: '#0284C7' },
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'sport-apex-gp',
    league: 'Apex Grand Prix',
    category: 'Motorsport',
    status: 'LIVE',
    clock: 'Lap 42/58',
    venue: 'Silverstone Circuit',
    homeTeam: { name: 'Veloce Racing', short: 'VEL', score: 'P1', color: '#DC2626' },
    awayTeam: { name: 'Aether Works', short: 'AET', score: '+1.42s', color: '#0F766E' },
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'sport-hoops-finals',
    league: 'Pro Court Finals',
    category: 'Basketball',
    status: 'UPCOMING',
    clock: '20:30 UTC',
    venue: 'Pacific Dome',
    homeTeam: { name: 'Bay Condors', short: 'BAY', score: '0', color: '#2563EB' },
    awayTeam: { name: 'Metro Kings', short: 'MET', score: '0', color: '#7C3AED' },
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
];

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'zxh-stream-ott', timestamp: new Date().toISOString() });
  });

  // Safe CORS Stream Proxy for HLS (.m3u8) manifests & media segments
  app.get('/api/stream-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({ error: 'Missing url query parameter' });
      return;
    }

    const targetUrl = validateSafeExternalUrl(rawUrl);
    if (!targetUrl) {
      res.status(400).json({ error: 'Invalid or disallowed stream URL' });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const headers: Record<string, string> = {
        'User-Agent': 'ZXHStreamPlayer/1.0',
      };
      if (typeof req.headers.range === 'string') {
        headers.Range = req.headers.range;
      }

      const upstream = await fetch(targetUrl.toString(), {
        headers,
        signal: controller.signal,
        redirect: 'manual',
      });

      if (upstream.status >= 300 && upstream.status < 400) {
        res.status(400).json({ error: 'Redirects are not followed by stream proxy' });
        return;
      }

      if (!upstream.ok && upstream.status !== 206) {
        res.status(upstream.status).json({ error: `Upstream stream returned ${upstream.status}` });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const isPlaylist =
        contentType.includes('mpegurl') ||
        targetUrl.pathname.toLowerCase().endsWith('.m3u8');

      res.setHeader('Cache-Control', 'public, max-age=30');

      if (isPlaylist) {
        const text = await upstream.text();
        const baseUrl = targetUrl.toString();
        const rewritten = text
          .split('\n')
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) {
              return line;
            }
            try {
              const resolved = new URL(trimmed, baseUrl).toString();
              return `/api/stream-proxy?url=${encodeURIComponent(resolved)}`;
            } catch {
              return line;
            }
          })
          .join('\n');

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.status(200).send(rewritten);
        return;
      }

      const allowedBinary =
        contentType.startsWith('video/') ||
        contentType.startsWith('audio/') ||
        contentType.includes('octet-stream') ||
        contentType.includes('mp2t');

      if (!allowedBinary) {
        res.status(415).json({ error: 'Unsupported media content type' });
        return;
      }

      res.status(upstream.status);
      res.setHeader('Content-Type', contentType);
      const acceptRanges = upstream.headers.get('accept-ranges');
      const contentLength = upstream.headers.get('content-length');
      const contentRange = upstream.headers.get('content-range');
      if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
      if (contentLength) res.setHeader('Content-Length', contentLength);
      if (contentRange) res.setHeader('Content-Range', contentRange);

      const arrayBuffer = await upstream.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Proxy request failed';
      res.status(502).json({ error: message });
    } finally {
      clearTimeout(timeout);
    }
  });

  // TMDB metadata API proxy. Keep the TMDB key on the server only.
  app.get('/api/tmdb/:media/:collection', async (req: Request, res: Response) => {
    const media = String(req.params.media || '');
    const collection = String(req.params.collection || '');
    const allowedMedia = ['movie', 'tv'];
    const allowedCollections = [
      'popular', 'top_rated', 'now_playing', 'upcoming', 'trending',
      'airing_today', 'on_the_air', 'search', 'discover', 'details',
    ];
    if (!allowedMedia.includes(media) || !allowedCollections.includes(collection)) {
      res.status(400).json({ error: 'Unsupported TMDB collection' });
      return;
    }
    const apiKey = process.env.TMDB_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({ error: 'TMDB_API_KEY is not configured on the server' });
      return;
    }
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : '';
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (collection === 'search' && !query) {
      res.status(400).json({ error: 'Search query is required' });
      return;
    }
    const detailId = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (collection === 'details' && !/^\\d+$/.test(detailId)) {
      res.status(400).json({ error: 'A valid TMDB id is required' });
      return;
    }
    const endpoint = collection === 'details'
      ? `${media}/${detailId}`
      : collection === 'trending'
      ? 'trending/all/week'
      : collection === 'search'
      ? `search/${media}`
      : collection === 'discover'
      ? `discover/${media}`
      : `${media}/${collection}`;
    const params = new URLSearchParams({ api_key: apiKey, language: 'en-US', page: '1' });
    if (query) params.set('query', query);
    if (genre) params.set('with_genres', genre);
    try {
      const upstream = await fetch(`https://api.themoviedb.org/3/${endpoint}?${params}`, {
        signal: AbortSignal.timeout(8000),
      });
      const payload = await upstream.json();
      if (!upstream.ok) {
        res.status(upstream.status).json({ error: payload?.status_message || 'TMDB request failed' });
        return;
      }
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      res.json(payload);
    } catch {
      res.status(502).json({ error: 'TMDB is temporarily unavailable' });
    }
  });

  // Live Sports Scoreboard API Route
  app.get('/api/sports-live', async (_req: Request, res: Response) => {
    const apiKey = process.env.SPORTS_API_KEY?.trim();
    if (apiKey) {
      try {
        const response = await fetch('https://v3.football.api-sports.io/fixtures?live=all', {
          headers: { 'x-apisports-key': apiKey },
          signal: AbortSignal.timeout(6000),
        });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data?.response) && data.response.length > 0) {
            const mapped = data.response.slice(0, 8).map((item: any, idx: number) => ({
              id: `api-sport-${item.fixture?.id ?? idx}`,
              league: item.league?.name || 'Live Match',
              category: 'Football',
              status: 'LIVE',
              clock: `${item.fixture?.status?.elapsed ?? 45}'`,
              venue: item.fixture?.venue?.name || 'Stadium',
              homeTeam: {
                name: item.teams?.home?.name || 'Home',
                short: (item.teams?.home?.name || 'HOM').slice(0, 3).toUpperCase(),
                score: String(item.goals?.home ?? 0),
                color: '#2563EB',
              },
              awayTeam: {
                name: item.teams?.away?.name || 'Away',
                short: (item.teams?.away?.name || 'AWY').slice(0, 3).toUpperCase(),
                score: String(item.goals?.away ?? 0),
                color: '#F97316',
              },
              streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            }));
            res.json({ source: 'live-api', matches: mapped });
            return;
          }
        }
      } catch {
        // Fall back to curated live sports fixtures cleanly
      }
    }

    res.json({ source: 'curated', matches: FALLBACK_SPORTS_FIXTURES });
  });

  // Music Search API Route (Server-side iTunes / Music API proxy with clean fallback)
  app.get('/api/music-search', async (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!query) {
      res.json({ source: 'curated', tracks: [] });
      return;
    }

    try {
      const url = `https://itunes.apple.com/search?media=music&entity=song&limit=12&term=${encodeURIComponent(query)}`;
      const upstream = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (upstream.ok) {
        const json = await upstream.json();
        const tracks = Array.isArray(json?.results)
          ? json.results
              .filter((r: any) => r.trackName && r.artistName)
              .map((r: any) => ({
                id: `itunes-${r.trackId}`,
                title: String(r.trackName),
                artist: String(r.artistName),
                album: String(r.collectionName || 'Single'),
                genre: String(r.primaryGenreName || 'Electronic'),
                duration: Math.max(30, Math.round((r.trackTimeMillis || 180000) / 1000)),
                cover: '/src/assets/images/album_midnight_echoes_1796966403246.jpg',
                audioUrl: typeof r.previewUrl === 'string' ? r.previewUrl : '',
              }))
          : [];
        res.json({ source: 'itunes', tracks });
        return;
      }
    } catch {
      // Fallback handled on client / below
    }

    res.json({ source: 'curated', tracks: [] });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZXH Stream server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

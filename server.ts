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
          .split('
')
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
          .join('
');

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
    if (collection === 'details' && !/^[0-9]+$/.test(detailId)) {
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
    if (collection === 'details') params.set('append_to_response', 'external_ids');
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

  // Dynamic legacy XURVYNA stream resolver (same endpoint as Vercel function).
  app.get('/api/davidcyril/watch', async (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 160) : '';
    const tmdb = typeof req.query.tmdb === 'string' ? req.query.tmdb.trim() : '';
    const type = req.query.type === 'tv' ? 'tv' : 'movie';
    const season = typeof req.query.season === 'string' ? req.query.season : '1';
    const episode = typeof req.query.episode === 'string' ? req.query.episode : '1';
    if (!q || !/^\d+$/.test(tmdb) || !/^\d+$/.test(season) || !/^\d+$/.test(episode)) {
      res.status(400).json({ success: false, error: { message: 'A title, TMDB ID, season and episode are required.' } });
      return;
    }
    try {
      const url = new URL('/movies/watch', 'https://apis.davidcyril.name.ng');
      url.searchParams.set('q', q);
      url.searchParams.set('tmdb', tmdb);
      url.searchParams.set('type', type);
      url.searchParams.set('season', season);
      url.searchParams.set('episode', episode);
      const upstream = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(25000) });
      const payload = await upstream.json().catch(() => null);
      const raw = payload?.result?.streams;
      const streams = raw && typeof raw === 'object'
        ? Object.fromEntries(Object.entries(raw).filter(([, value]) => typeof value === 'string' && /^https?:\/\//i.test(value)))
        : {};
      if (!upstream.ok || payload?.success !== true || !Object.keys(streams).length) {
        res.setHeader('Cache-Control', 'no-store');
        res.status(502).json({ success: false, error: { message: payload?.error?.message || 'No playable source was returned.' } });
        return;
      }
      res.setHeader('Cache-Control', 'private, max-age=60');
      res.json({ success: true, result: { streams } });
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({ success: false, error: { message: 'Could not connect to this streaming server. Try another server.' } });
    }
  });

  // Live sports scoreboard from ESPN public scoreboard feeds.
  app.get('/api/sports-live', async (_req: Request, res: Response) => {
    const feeds = [
      { path: 'soccer/eng.1', category: 'Football' },
      { path: 'soccer/uefa.champions', category: 'Football' },
      { path: 'basketball/nba', category: 'Basketball' },
    ];
    try {
      const results = await Promise.all(feeds.map(async (feed) => {
        const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${feed.path}/scoreboard`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(7000),
        });
        if (!response.ok) return [];
        const payload = await response.json();
        return (Array.isArray(payload?.events) ? payload.events : []).map((event: any) => {
          const competition = event?.competitions?.[0];
          const teams = Array.isArray(competition?.competitors) ? competition.competitors : [];
          const home = teams.find((team: any) => team.homeAway === 'home') || teams[0] || {};
          const away = teams.find((team: any) => team.homeAway === 'away') || teams[1] || {};
          const state = event?.status?.type?.state;
          return {
            id: `espn-${event.id}`,
            league: event?.name || 'Live Sports',
            category: feed.category,
            status: state === 'in' ? 'LIVE' : state === 'post' ? 'FINAL' : 'UPCOMING',
            clock: event?.status?.type?.shortDetail || '',
            venue: competition?.venue?.fullName || '—',
            homeTeam: { name: home?.team?.displayName || 'Home', short: home?.team?.abbreviation || 'HOM', score: String(home?.score ?? '0'), color: '#2563EB' },
            awayTeam: { name: away?.team?.displayName || 'Away', short: away?.team?.abbreviation || 'AWY', score: String(away?.score ?? '0'), color: '#F97316' },
            streamUrl: '',
          };
        });
      }));
      const matches = results.flat().sort((a: any, b: any) => (a.status === 'LIVE' ? 0 : 1) - (b.status === 'LIVE' ? 0 : 1));
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=30');
      res.json({ source: 'espn-scoreboard', matches });
    } catch {
      res.status(502).json({ error: 'Live sports scoreboard is temporarily unavailable', matches: [] });
    }
  });

  // Live iTunes music search. Returned audio URLs are official short previews.
  app.get('/api/music-search', async (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!query) {
      res.setHeader('Cache-Control', 'no-store');
      res.json({ source: 'itunes', tracks: [] });
      return;
    }
    try {
      const url = `https://itunes.apple.com/search?media=music&entity=song&limit=20&term=${encodeURIComponent(query)}`;
      const upstream = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!upstream.ok) {
        res.status(502).json({ error: 'Music provider unavailable', tracks: [] });
        return;
      }
      const data = await upstream.json();
      const tracks = Array.isArray(data?.results) ? data.results.filter((track: any) => track.trackName && track.artistName && track.previewUrl).map((track: any) => ({
        id: `itunes-${track.trackId}`,
        title: String(track.trackName),
        artist: String(track.artistName),
        album: String(track.collectionName || 'Single'),
        genre: String(track.primaryGenreName || 'Music'),
        duration: 30,
        cover: String(track.artworkUrl100 || ''),
        audioUrl: String(track.previewUrl || ''),
      })) : [];
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      res.json({ source: 'itunes', tracks });
    } catch {
      res.status(502).json({ error: 'Music search is temporarily unavailable', tracks: [] });
    }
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

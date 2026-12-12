import { API_CONFIG } from '../config/apiConfig';
import type { MediaType } from '../services/catalogData';

export type StreamKind = 'hls' | 'mp4' | 'embed';
export interface ResolvedStream { url: string; kind: StreamKind; proxied: boolean; serverId: string; }

export function detectStreamKind(url: string): StreamKind {
  const clean = url.trim().toLowerCase();
  if (/\.m3u8(?:$|\?)/.test(clean)) return 'hls';
  if (/\.(mp4|webm)(?:$|\?)/.test(clean)) return 'mp4';
  return 'embed';
}

export function buildProxiedStreamUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/api/stream-proxy')) return rawUrl;
  return `${API_CONFIG.endpoints.streamProxy}?url=${encodeURIComponent(rawUrl)}`;
}

export function buildProviderUrl(serverId: string, id: string, type: MediaType, season = 1, episode = 1, imdbId = ''): string {
  if (type === 'sports' || type === 'live') return '';
  const tv = type === 'series';
  const s = Math.max(1, season), e = Math.max(1, episode);
  const movie = (base: string) => `${base}/movie/${id}`;
  const show = (base: string) => `${base}/tv/${id}/${s}/${e}`;
  switch (serverId) {
    case 'vidlink': return tv ? show('https://vidlink.pro') : movie('https://vidlink.pro');
    case 'vidzee': return tv ? `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}` : `https://player.vidzee.wtf/embed/movie/${id}`;
    case 'vidrock': return tv ? `https://vidrock.net/embed/tv/${id}/${s}/${e}` : `https://vidrock.net/embed/movie/${id}`;
    case 'vidnest': return tv ? show('https://vidnest.fun') : movie('https://vidnest.fun');
    case 'cinesrc': return tv ? `https://cinesrc.st/embed/tv/${id}?s=${s}&e=${e}` : `https://cinesrc.st/embed/movie/${id}`;
    case 'anyplay': return tv ? `https://anyplay.stream/embed/movie/68ca4cf7203ee8afe6ee44cf/${id}/${s}/${e}` : `https://anyplay.stream/embed/movie/68ca4cf7203ee8afe6ee44cf/${id}`;
    case 'multiembed': return `https://multiembed.mov/?video_id=${id}&tmdb=1${tv ? `&s=${s}&e=${e}` : ''}`;
    case 'vidsrcme': return tv ? `https://vidsrcme.su/embed/tv/${id}/${s}/${e}` : `https://vidsrcme.su/embed/movie/${id}`;
    case 'thugtv': {
      const params = new URLSearchParams({ color: 'ffffff', theme: 'glass', quality: 'auto', autonext: '1' });
      return tv
        ? `https://embed.thugtv.cc/tv/${id}/${s}/${e}?${params.toString()}`
        : `https://embed.thugtv.cc/movie/${id}?${params.toString()}`;
    }
    case 'vidrift': {
      // Vidrift's supplied endpoint is TV-only. Use the compatible general embed for movies
      // rather than returning an empty URL and showing "Stream not configured".
      if (!tv) return movie('https://vidlink.pro');
      const params = new URLSearchParams({ color: 'ffffff', brand: 'ThugTv', hide: 'episodes', t: '49', startTime: '49', startAt: '49', progress: '4' });
      return `https://embed.vidrift.net/embed/tv/${id}/${s}/${e}?${params.toString()}`;
    }
    case 'autoembed': return imdbId ? (tv ? `https://autoembed.co/tv/imdb/${imdbId}-${s}-${e}` : `https://autoembed.co/movie/imdb/${imdbId}`) : '';
    case '2embed': return imdbId ? (tv ? `https://www.2embed.cc/embedtv/${imdbId}&s=${s}&e=${e}` : `https://www.2embed.cc/embed/${imdbId}`) : '';
    // The dynamic resolver uses the legacy XURVYNA API route.
    case 'dynamic':
    default: return '';
  }
}

export function resolvePlaybackStream(options: {
  primaryUrl?: string; fallbackMp4Url?: string; serverId: string;
  mediaId?: string; mediaType?: MediaType; season?: number; episode?: number; imdbId?: string;
}): ResolvedStream {
  const { primaryUrl = '', fallbackMp4Url = '', serverId, mediaId = '', mediaType = 'movie', season = 1, episode = 1, imdbId = '' } = options;
  if (serverId === 'srv-mp4-direct') return { url: fallbackMp4Url, kind: 'mp4', proxied: false, serverId };
  if (serverId === 'srv-proxy-relay') {
    const kind = detectStreamKind(primaryUrl);
    return { url: kind === 'embed' ? primaryUrl : buildProxiedStreamUrl(primaryUrl), kind, proxied: kind !== 'embed', serverId };
  }
  const providerUrl = buildProviderUrl(serverId, mediaId, mediaType, season, episode, imdbId);
  if (providerUrl) return { url: providerUrl, kind: 'embed', proxied: false, serverId };
  if (API_CONFIG.streamServers.some((server) => server.id === serverId)) {
    return { url: '', kind: 'embed', proxied: false, serverId };
  }
  const kind = detectStreamKind(primaryUrl);
  return { url: primaryUrl || API_CONFIG.defaultHlsStream, kind, proxied: false, serverId };
}

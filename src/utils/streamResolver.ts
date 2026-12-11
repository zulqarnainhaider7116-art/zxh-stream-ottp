import { API_CONFIG } from '../config/apiConfig';

export type StreamKind = 'hls' | 'mp4' | 'embed';

export interface ResolvedStream {
  url: string;
  kind: StreamKind;
  proxied: boolean;
  serverId: string;
}

export function detectStreamKind(url: string): StreamKind {
  const clean = url.trim().toLowerCase();
  if (clean.includes('.m3u8')) return 'hls';
  if (clean.includes('.mp4') || clean.includes('.webm')) return 'mp4';
  if (clean.includes('youtube.com') || clean.includes('vimeo.com') || clean.includes('embed')) {
    return 'embed';
  }
  return 'hls';
}

export function buildProxiedStreamUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/api/stream-proxy')) return rawUrl;
  return `${API_CONFIG.endpoints.streamProxy}?url=${encodeURIComponent(rawUrl)}`;
}

export function resolvePlaybackStream(options: {
  primaryUrl?: string;
  fallbackMp4Url?: string;
  serverId: string;
}): ResolvedStream {
  const { primaryUrl, fallbackMp4Url, serverId } = options;
  const baseHls = primaryUrl || API_CONFIG.defaultHlsStream;
  const baseMp4 = fallbackMp4Url || API_CONFIG.defaultMp4Fallback;

  if (serverId === 'srv-mp4-direct') {
    return {
      url: baseMp4,
      kind: 'mp4',
      proxied: false,
      serverId,
    };
  }

  if (serverId === 'srv-proxy-relay') {
    const kind = detectStreamKind(baseHls);
    return {
      url: kind === 'embed' ? baseHls : buildProxiedStreamUrl(baseHls),
      kind,
      proxied: kind !== 'embed',
      serverId,
    };
  }

  const kind = detectStreamKind(baseHls);
  return {
    url: baseHls,
    kind,
    proxied: false,
    serverId: 'srv-primary-hls',
  };
}

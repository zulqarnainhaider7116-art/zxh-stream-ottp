export interface StreamServerOption {
  id: string;
  label: string;
  region: string;
  latencyLabel: string;
  mode: 'hls' | 'mp4' | 'proxy';
}

const viteEnv: Record<string, string | undefined> =
  typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string | undefined> }).env
    ? (import.meta as { env: Record<string, string | undefined> }).env
    : {};

export const API_CONFIG = {
  appName: viteEnv.VITE_APP_NAME || 'ZXH Stream',
  endpoints: {
    streamProxy: '/api/stream-proxy',
    sportsLive: '/api/sports-live',
    musicSearch: '/api/music-search',
    health: '/api/health',
  },
  defaultHlsStream:
    viteEnv.VITE_DEFAULT_HLS_FALLBACK ||
    'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  defaultMp4Fallback:
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  streamServers: [
    {
      id: 'srv-primary-hls',
      label: 'Alpha Edge HLS',
      region: 'Global CDN',
      latencyLabel: '4K Adaptive',
      mode: 'hls',
    },
    {
      id: 'srv-proxy-relay',
      label: 'Beta Relay Proxy',
      region: 'CORS Tunnel',
      latencyLabel: '1080p Smooth',
      mode: 'proxy',
    },
    {
      id: 'srv-mp4-direct',
      label: 'Gamma Direct MP4',
      region: 'Backup Mirror',
      latencyLabel: 'Fast Start',
      mode: 'mp4',
    },
  ] as StreamServerOption[],
};

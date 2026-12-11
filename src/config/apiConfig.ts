export interface StreamServerOption {
  id: string;
  label: string;
  region: string;
  latencyLabel: string;
  mode: 'hls' | 'mp4' | 'proxy' | 'embed';
}

export const API_CONFIG = {
  appName: 'ZXH Stream',
  endpoints: {
    streamProxy: '/api/stream-proxy',
    sportsLive: '/api/sports-live',
    musicSearch: '/api/music-search',
    health: '/api/health',
  },
  defaultHlsStream: '',
  defaultMp4Fallback: '',
  streamServers: [
    { id: 'vidlink', label: 'Vidlink', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidzee', label: 'Vidzee', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidrock', label: 'Vidrock', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidnest', label: 'Vidnest', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'cinesrc', label: 'CineSRC', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'anyplay', label: 'AnyPlay', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'dynamic', label: 'Dynamic Server', region: 'Auto', latencyLabel: 'Auto select', mode: 'embed' },
    { id: 'multiembed', label: 'MultiEmbed', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidsrcme', label: 'VidSrcMe', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'autoembed', label: 'AutoEmbed', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: '2embed', label: '2Embed', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
  ] as StreamServerOption[],
};

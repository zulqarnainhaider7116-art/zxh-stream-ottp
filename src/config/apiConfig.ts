export interface StreamServerOption {
  id: string;
  label: string;
  region: string;
  latencyLabel: string;
  mode: 'hls' | 'mp4' | 'proxy' | 'embed';
}

export const API_CONFIG = {
  appName: 'XURVYNA',
  endpoints: {
    streamProxy: '/api/stream-proxy',
    sportsLive: '/api/sports-live',
    musicSearch: '/api/music-search',
    health: '/api/health',
  },
  defaultHlsStream: '',
  defaultMp4Fallback: '',
  streamServers: [
    { id: 'vidrift', label: 'Hindi Dubbed', region: 'Hindi', latencyLabel: 'Dubbed', mode: 'embed' },
    { id: 'thugtv', label: 'ThugTV', region: 'Global', latencyLabel: 'Auto fallback', mode: 'embed' },
    { id: 'vidlink', label: 'Server 1', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidzee', label: 'Server 2', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidrock', label: 'Server 3', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidnest', label: 'Server 4', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'cinesrc', label: 'Server 5', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'anyplay', label: 'Server 6', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'dynamic', label: 'Server 7', region: 'Auto', latencyLabel: 'Auto select', mode: 'embed' },
    { id: 'multiembed', label: 'Server 8', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'vidsrcme', label: 'Server 9', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: 'autoembed', label: 'Server 10', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
    { id: '2embed', label: 'Server 11', region: 'Global', latencyLabel: 'Adaptive', mode: 'embed' },
  ] as StreamServerOption[],
};

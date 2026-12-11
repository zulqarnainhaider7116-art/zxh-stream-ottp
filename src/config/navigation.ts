export interface NavItem {
  id: string;
  label: string;
  path: string;
  mobileOrder?: number;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', path: '/', mobileOrder: 1 },
  { id: 'movies', label: 'Movies', path: '/movies', mobileOrder: 2 },
  { id: 'series', label: 'TV Series', path: '/series' },
  { id: 'live-tv', label: 'Live TV', path: '/live-tv', mobileOrder: 3 },
  { id: 'sports', label: 'Sports', path: '/sports', mobileOrder: 4 },
  { id: 'music', label: 'Music', path: '/music', mobileOrder: 5 },
  { id: 'watchlist', label: 'Watchlist', path: '/watchlist', mobileOrder: 6 },
  { id: 'short-drama', label: 'Short Drama', path: '/short-drama' },
  { id: 'youtube', label: 'YouTube', path: '/youtube' },
];

export const CATEGORY_PILLS = [
  { id: 'all', label: 'All', path: '/' },
  { id: 'movies', label: 'Movies', path: '/movies' },
  { id: 'series', label: 'TV Series', path: '/series' },
  { id: 'live-tv', label: 'Live TV', path: '/live-tv' },
  { id: 'sports', label: 'Sports', path: '/sports' },
  { id: 'music', label: 'Music', path: '/music' },
  { id: 'watchlist', label: 'Watchlist', path: '/watchlist' },
  { id: 'short-drama', label: 'Short Drama', path: '/short-drama' },
  { id: 'youtube', label: 'YouTube', path: '/youtube' },
];

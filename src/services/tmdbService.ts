import type { MediaItem, MediaType } from './catalogData';

type TmdbMedia = {
  id: number;
  media_type?: 'movie' | 'tv';
  title?: string;
  name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  poster_path?: string | null;
  backdrop_path?: string | null;
  runtime?: number;
  number_of_seasons?: number;
  imdb_id?: string;
  external_ids?: { imdb_id?: string | null };
  genres?: Array<{ id: number; name: string }>;
};

const GENRES: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action & Adventure',
  10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi & Fantasy',
  10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics',
};

export function mapTmdbItem(item: TmdbMedia, forcedType?: 'movie' | 'tv'): MediaItem {
  const media = forcedType || item.media_type || 'movie';
  const title = item.title || item.name || 'Untitled';
  const date = item.release_date || item.first_air_date || '';
  const genres = item.genres?.length
    ? item.genres.map((genre) => genre.name)
    : (item.genre_ids || []).map((id) => GENRES[id]).filter(Boolean);
  return {
    id: String(item.id),
    type: media === 'tv' ? 'series' : 'movie',
    title,
    subtitle: media === 'tv' ? 'TV Series' : 'Movie',
    synopsis: item.overview || 'No synopsis available.',
    year: date ? Number(date.slice(0, 4)) || 0 : 0,
    rating: 'NR',
    imdbScore: Number(item.vote_average || 0).toFixed(1),
    durationMinutes: item.runtime || 0,
    genres: genres.length ? genres : ['Popular'],
    poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '',
    backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}` : '',
    accentGradient: 'from-slate-950 via-slate-800 to-blue-950',
    cast: [],
    director: '',
    streamUrl: '',
    fallbackMp4Url: '',
    seasons: item.number_of_seasons,
    imdbId: item.external_ids?.imdb_id || item.imdb_id || '',
    isTrending: true,
  };
}

export async function getTmdbCollection(
  media: 'movie' | 'tv',
  collection: string,
  genreId?: string,
  language?: string,
): Promise<MediaItem[]> {
  const params = new URLSearchParams();
  const genreMatch = genreId && genreId !== 'All'
    ? Object.entries(GENRES).find(([, name]) => name.toLowerCase() === genreId.toLowerCase())
    : undefined;
  if (genreMatch) params.set('genre', genreId && genreId.includes(',') ? genreId : genreMatch[0]);
  if (language) params.set('language', language);
  const endpoint = genreId || language ? 'discover' : collection;
  const response = await fetch(`/api/tmdb/${media}/${endpoint}${params.size ? `?${params}` : ''}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'TMDB request failed');
  }
  const payload = await response.json();
  return (Array.isArray(payload.results) ? payload.results : [])
    .filter((item: TmdbMedia) => {
      if (genreMatch && collection !== 'discover' && !item.genre_ids?.includes(Number(genreMatch[0]))) return false;
      if (collection !== 'trending' || !item.media_type) return true;
      return item.media_type === media;
    })
    .map((item: TmdbMedia) => mapTmdbItem(item, media));
}

export async function getTmdbRecommendations(media: 'movie' | 'tv', id: string): Promise<MediaItem[]> {
  if (!/^[0-9]+$/.test(id)) return [];
  const response = await fetch(`/api/tmdb/${media}/recommendations?id=${encodeURIComponent(id)}`);
  if (!response.ok) return [];
  const payload = await response.json();
  return (Array.isArray(payload.results) ? payload.results : []).map((item: TmdbMedia) => mapTmdbItem(item, media));
}

export async function searchTmdb(query: string): Promise<MediaItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const [movies, series] = await Promise.all([
    fetch(`/api/tmdb/movie/search?q=${encodeURIComponent(q)}`).then(r => r.ok ? r.json() : { results: [] }),
    fetch(`/api/tmdb/tv/search?q=${encodeURIComponent(q)}`).then(r => r.ok ? r.json() : { results: [] }),
  ]);
  return [
    ...(Array.isArray(movies.results) ? movies.results.map((item: TmdbMedia) => mapTmdbItem(item, 'movie')) : []),
    ...(Array.isArray(series.results) ? series.results.map((item: TmdbMedia) => mapTmdbItem(item, 'tv')) : []),
  ].sort((a,b) => Number(b.imdbScore) - Number(a.imdbScore)).slice(0, 12);
}

export async function getTmdbDetails(media: 'movie' | 'tv', id: string): Promise<MediaItem | undefined> {
  if (!/^[0-9]+$/.test(id)) return undefined;
  const response = await fetch(`/api/tmdb/${media}/details?id=${encodeURIComponent(id)}`);
  if (!response.ok) return undefined;
  return mapTmdbItem(await response.json(), media);
}

export function tmdbType(type: MediaType): 'movie' | 'tv' {
  return type === 'series' ? 'tv' : 'movie';
}


export async function getTmdbSeasonEpisodes(id: string, season: number) {
  if (!/^[0-9]+$/.test(id)) return [];
  const response = await fetch(`/api/tmdb/tv/season?id=${encodeURIComponent(id)}&season=${season}`);
  if (!response.ok) throw new Error('Unable to load this season');
  const payload = await response.json();
  return (Array.isArray(payload.episodes) ? payload.episodes : []).map((ep: any) => ({
    id: `tmdb-${id}-s${season}-e${ep.episode_number}`,
    season,
    episode: ep.episode_number,
    title: ep.name || `Episode ${ep.episode_number}`,
    durationMinutes: Number(ep.runtime || 0),
    synopsis: ep.overview || 'No episode synopsis available.',
    streamUrl: '',
  }));
}

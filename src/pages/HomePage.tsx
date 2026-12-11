import { ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryPills } from '../components/home/CategoryPills';
import { ContinueWatchingRow } from '../components/home/ContinueWatchingRow';
import { HeroBanner } from '../components/home/HeroBanner';
import { TrendingCarousel } from '../components/home/TrendingCarousel';
import { LiveChannelCard } from '../components/live/LiveChannelCard';
import { SportsMatchCard } from '../components/live/SportsMatchCard';
import { PlaylistRow } from '../components/music/PlaylistRow';
import {
  LIVE_CHANNELS_CATALOG,
  type MediaItem,
  type SportsMatch,
} from '../services/catalogData';
import { getTmdbCollection } from '../services/tmdbService';
import { getLiveSports } from '../services/sportsService';
import { getMusicCatalog } from '../services/musicService';

export function HomePage() {
  const [sportsMatches, setSportsMatches] = useState<SportsMatch[]>([]);
  const [musicTracks, setMusicTracks] = useState<import('../services/catalogData').MusicTrack[]>([]);
  const [featuredMovies, setFeaturedMovies] = useState<MediaItem[]>([]);
  const [trendingMovies, setTrendingMovies] = useState<MediaItem[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<MediaItem[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<MediaItem[]>([]);
  const [nowPlaying, setNowPlaying] = useState<MediaItem[]>([]);
  const [upcomingMovies, setUpcomingMovies] = useState<MediaItem[]>([]);
  const [popularSeries, setPopularSeries] = useState<MediaItem[]>([]);
  const [airingSeries, setAiringSeries] = useState<MediaItem[]>([]);
  const [extraShelves, setExtraShelves] = useState<Array<{ title: string; items: MediaItem[] }>>([]);

  useEffect(() => {
    let active = true;
    getLiveSports().then((data) => {
      if (active) setSportsMatches(data);
    }).catch(() => undefined);

    getMusicCatalog().then((tracks) => { if (active) setMusicTracks(tracks); }).catch(() => { if (active) setMusicTracks([]); });

    const load = async (
      media: 'movie' | 'tv',
      collection: string,
      setter: (items: MediaItem[]) => void,
    ) => {
      try {
        const items = await getTmdbCollection(media, collection);
        if (active) setter(items);
      } catch {
        // Keep unavailable shelves empty rather than showing unrelated demo titles.
      }
    };

    void Promise.all([
      load('movie', 'trending', setTrendingMovies),
      load('tv', 'trending', setTrendingSeries),
      load('movie', 'top_rated', setTopRatedMovies),
      load('movie', 'now_playing', setNowPlaying),
      load('movie', 'upcoming', setUpcomingMovies),
      load('tv', 'popular', setPopularSeries),
      load('tv', 'on_the_air', setAiringSeries),
      (async () => {
        const definitions: Array<{ title: string; media: 'movie' | 'tv'; genre?: string; language?: string }> = [
          { title: 'Action & Adventure', media: 'movie', genre: '28,12' },
          { title: 'Comedy Collection', media: 'movie', genre: '35' },
          { title: 'Horror Collection', media: 'movie', genre: '27' },
          { title: 'Romance Collection', media: 'movie', genre: '10749' },
          { title: 'Animation Collection', media: 'movie', genre: '16' },
          { title: 'Family Collection', media: 'movie', genre: '10751' },
          { title: 'Crime & Mystery', media: 'movie', genre: '80,9648' },
          { title: 'Sci-Fi & Fantasy', media: 'movie', genre: '878,14' },
          { title: 'Hindi Movies', media: 'movie', language: 'hi' },
          { title: 'Korean Series', media: 'tv', language: 'ko' },
          { title: 'Turkish Series', media: 'tv', language: 'tr' },
          { title: 'Japanese Anime', media: 'tv', genre: '16', language: 'ja' },
        ];
        const rows = await Promise.all(definitions.map(async (d) => {
          try { return { title: d.title, items: await getTmdbCollection(d.media, 'discover', d.genre, d.language) }; }
          catch { return { title: d.title, items: [] as MediaItem[] }; }
        }));
        if (active) setExtraShelves(rows.filter((row) => row.items.length));
      })(),
    ]).then(() => undefined);

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (trendingMovies.length && !featuredMovies.length) {
      setFeaturedMovies(trendingMovies.slice(0, 5));
    }
  }, [trendingMovies, featuredMovies.length]);

  return (
    <div className="space-y-9">
      <CategoryPills />

      <HeroBanner featuredItems={featuredMovies} />

      <TrendingCarousel title="Trending Movies" items={trendingMovies} seeAllTo="/movies" />
      <TrendingCarousel title="Trending Series" items={trendingSeries} seeAllTo="/series" />
      <ContinueWatchingRow />
      <TrendingCarousel title="Top Rated Movies" items={topRatedMovies} seeAllTo="/movies" />
      <TrendingCarousel title="Now Playing in Cinemas" items={nowPlaying} seeAllTo="/movies" />
      <TrendingCarousel title="Coming Soon" items={upcomingMovies} seeAllTo="/movies" />
      <TrendingCarousel title="Popular TV Series" items={popularSeries} seeAllTo="/series" />
      <TrendingCarousel title="Currently Airing Series" items={airingSeries} seeAllTo="/series" />
      {extraShelves.map((shelf) => <TrendingCarousel key={shelf.title} title={shelf.title} items={shelf.items} seeAllTo={shelf.title.includes('Series') || shelf.title.includes('Anime') ? '/series' : '/movies'} />)}

      {LIVE_CHANNELS_CATALOG.some((channel) => Boolean(channel.streamUrl)) && <section aria-label="Live TV Channels">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Live TV Channels</h2>
          <Link to="/live-tv" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0">
            See All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
          {LIVE_CHANNELS_CATALOG.filter((channel) => Boolean(channel.streamUrl)).slice(0, 4).map((channel) => (
            <div key={channel.id} className="w-[260px] shrink-0 sm:w-auto"><LiveChannelCard channel={channel} /></div>
          ))}
        </div>
      </section>}

      {sportsMatches.length > 0 && <section aria-label="Live Sports Hub">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Live Sports Hub</h2>
          <Link to="/sports" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0">
            See All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
          {sportsMatches.slice(0, 4).map((match) => (
            <div key={match.id} className="w-[265px] shrink-0 sm:w-auto"><SportsMatchCard match={match} /></div>
          ))}
        </div>
      </section>}

      {musicTracks.length > 0 && <PlaylistRow title="Soundtrack & Music Lounge" tracks={musicTracks} seeAllTo="/music" />}
    </div>
  );
}

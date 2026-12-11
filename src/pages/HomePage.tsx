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
  MOVIES_CATALOG,
  MUSIC_TRACKS_CATALOG,
  SERIES_CATALOG,
  SPORTS_MATCHES_SEED,
  type SportsMatch,
} from '../services/catalogData';
import { getLiveSports } from '../services/sportsService';

export function HomePage() {
  const [sportsMatches, setSportsMatches] = useState<SportsMatch[]>(SPORTS_MATCHES_SEED);

  useEffect(() => {
    let active = true;
    getLiveSports().then((data) => {
      if (active && data.length > 0) setSportsMatches(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const featuredItems = MOVIES_CATALOG.filter((m) => m.isFeatured);
  const trendingItems = [...MOVIES_CATALOG, ...SERIES_CATALOG]
    .filter((item) => item.isTrending)
    .sort((a, b) => Number(Boolean(b.poster)) - Number(Boolean(a.poster)));

  return (
    <div className="space-y-9">
      <CategoryPills />

      <HeroBanner featuredItems={featuredItems} />

      <TrendingCarousel
        title="Trending Originals"
        items={trendingItems}
        seeAllTo="/movies"
      />

      <ContinueWatchingRow />

      {/* Live TV Channels */}
      <section aria-label="Live TV Channels">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Live TV Channels
          </h2>
          <Link
            to="/live-tv"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            See All
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
          {LIVE_CHANNELS_CATALOG.slice(0, 4).map((channel) => (
            <div key={channel.id} className="w-[260px] shrink-0 sm:w-auto">
              <LiveChannelCard channel={channel} />
            </div>
          ))}
        </div>
      </section>

      {/* Live Sports Hub */}
      <section aria-label="Live Sports Hub">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Live Sports Hub
          </h2>
          <Link
            to="/sports"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            See All
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
          {sportsMatches.slice(0, 4).map((match) => (
            <div key={match.id} className="w-[265px] shrink-0 sm:w-auto">
              <SportsMatchCard match={match} />
            </div>
          ))}
        </div>
      </section>

      <PlaylistRow
        title="Soundtrack & Music Lounge"
        tracks={MUSIC_TRACKS_CATALOG}
        seeAllTo="/music"
      />
    </div>
  );
}

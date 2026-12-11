import { ArrowLeft, Check, Plus, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { MediaGrid } from '../components/media/MediaGrid';
import { ServerSwitcher } from '../components/media/ServerSwitcher';
import { UniversalVideoPlayer } from '../components/player/UniversalVideoPlayer';
import { useWatchlist } from '../context/WatchlistContext';
import {
  GENERATED_IMAGES,
  LIVE_CHANNELS_CATALOG,
  MOVIES_CATALOG,
  SERIES_CATALOG,
  SPORTS_MATCHES_SEED,
  type EpisodeItem,
  type LiveChannel,
  type MediaItem,
  type MediaType,
  type SportsMatch,
} from '../services/catalogData';
import { getLiveSports } from '../services/sportsService';
import { formatRuntimeMinutes } from '../utils/formatters';
import { getTmdbDetails, getTmdbSeasonEpisodes } from '../services/tmdbService';

export function WatchPage() {
  const { type = 'movie', id = '' } = useParams<{ type: MediaType; id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const episodeParam = searchParams.get('ep');
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const [sportsMatch, setSportsMatch] = useState<SportsMatch | undefined>(() =>
    SPORTS_MATCHES_SEED.find((s) => s.id === id)
  );
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [seasonLoading, setSeasonLoading] = useState(false);
  const [loadedSeasonKey, setLoadedSeasonKey] = useState('');

  useEffect(() => {
    if (type !== 'sports') return;
    getLiveSports().then((all) => {
      const found = all.find((s) => s.id === id);
      if (found) setSportsMatch(found);
    });
  }, [type, id]);

  const [remoteVodItem, setRemoteVodItem] = useState<MediaItem | undefined>();
  const localVodItem: MediaItem | undefined =
    type === 'series'
      ? SERIES_CATALOG.find((s) => s.id === id)
      : MOVIES_CATALOG.find((m) => m.id === id);

  useEffect(() => {
    if (localVodItem || (type !== 'movie' && type !== 'series')) return;
    let active = true;
    getTmdbDetails(type === 'series' ? 'tv' : 'movie', id).then((item) => {
      if (active) setRemoteVodItem(item);
    });
    return () => { active = false; };
  }, [type, id, localVodItem]);

  const vodItem = localVodItem || remoteVodItem;

  useEffect(() => {
    if (type !== 'series' || localVodItem || !/^\\d+$/.test(id) || !remoteVodItem || loadedSeasonKey === `${id}:${selectedSeason}`) return;
    let active = true;
    setSeasonLoading(true);
    getTmdbSeasonEpisodes(id, selectedSeason).then((episodes) => {
      if (!active) return;
      setRemoteVodItem((current) => current ? { ...current, episodes } : current);
    }).catch(() => {
      if (active) setRemoteVodItem((current) => current ? { ...current, episodes: [] } : current);
    }).finally(() => { if (active) { setSeasonLoading(false); setLoadedSeasonKey(`${id}:${selectedSeason}`); } });
    return () => { active = false; };
  }, [type, id, localVodItem, selectedSeason, remoteVodItem, loadedSeasonKey]);

  const liveChannel: LiveChannel | undefined =
    type === 'live' ? LIVE_CHANNELS_CATALOG.find((c) => c.id === id) : undefined;

  const availableSeasons = Array.from({ length: Math.max(1, vodItem?.seasons || 1) }, (_, index) => index + 1);
  const seasonEpisodes = (vodItem?.episodes || []).filter((ep) => ep.season === selectedSeason);
  const activeEpisode: EpisodeItem | undefined =
    vodItem?.episodes?.find((e) => e.id === episodeParam) || seasonEpisodes[0] || vodItem?.episodes?.[0];

  const isLive = type === 'live' || type === 'sports';

  const title =
    vodItem?.title ||
    liveChannel?.name ||
    (sportsMatch
      ? `${sportsMatch.homeTeam.name} vs ${sportsMatch.awayTeam.name}`
      : 'ZXH Stream Broadcast');

  const subtitle =
    (activeEpisode
      ? `S${activeEpisode.season} · E${activeEpisode.episode} · ${activeEpisode.title}`
      : vodItem?.subtitle) ||
    liveChannel?.currentProgram ||
    (sportsMatch ? `${sportsMatch.league} · ${sportsMatch.clock}` : 'Live HD Feed');

  const primaryUrl =
    activeEpisode?.streamUrl ||
    vodItem?.streamUrl ||
    liveChannel?.streamUrl ||
    sportsMatch?.streamUrl ||
    '';

  const fallbackMp4Url =
    vodItem?.fallbackMp4Url ||
    liveChannel?.fallbackMp4Url ||
    '';

  const backdrop =
    vodItem?.backdrop ||
    liveChannel?.thumbnail ||
    GENERATED_IMAGES.heroLastHorizon;

  const poster = vodItem?.poster || backdrop;

  const saved = vodItem ? isInWatchlist(vodItem.id) : false;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={
            type === 'series'
              ? '/series'
              : type === 'live'
              ? '/live-tv'
              : type === 'sports'
              ? '/sports'
              : '/movies'
          }
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {type === 'live' ? 'Live TV' : type === 'sports' ? 'Sports' : type === 'series' ? 'TV Series' : 'Movies'}
        </Link>

        {type !== 'sports' && type !== 'live' && <ServerSwitcher />}
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <UniversalVideoPlayer
          mediaId={id}
          mediaType={type}
          title={title}
          subtitle={subtitle}
          poster={poster}
          backdrop={backdrop}
          primaryUrl={primaryUrl}
          fallbackMp4Url={fallbackMp4Url}
          isLive={isLive}
          season={activeEpisode?.season || 1}
          episode={activeEpisode?.episode || 1}
        />
      </div>

      {/* Title & Metadata Card */}
      <section className="clay-card rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 tabular-nums">
              <span className="font-semibold uppercase text-blue-600">{type}</span>
              {vodItem && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{vodItem.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{vodItem.rating}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRuntimeMinutes(vodItem.durationMinutes)}</span>
                </>
              )}
              {liveChannel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>CH {liveChannel.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{liveChannel.viewers}</span>
                </>
              )}
            </div>

            <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">{subtitle}</p>
            {vodItem && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
                {vodItem.synopsis}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {vodItem && (
              <>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 tabular-nums">
                  <span>IMDb</span>
                  <Star className="h-3.5 w-3.5 fill-slate-950" />
                  <span>{vodItem.imdbScore}</span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(vodItem)}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors ${
                    saved
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {saved ? 'Saved' : 'Add to Watchlist'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Episode Selector for Series */}
        {vodItem?.episodes && vodItem.episodes.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-slate-900">Episodes</h2>
              <div className="flex flex-wrap items-center gap-2">
                {availableSeasons.map((season) => (
                  <button key={season} type="button" onClick={() => {
                    setSelectedSeason(season);
                    const first = (vodItem.episodes || []).find((ep) => ep.season === season);
                    if (first) setSearchParams({ ep: first.id });
                  }} className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${selectedSeason === season ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
                    Season {season}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {seasonLoading ? (
                <p className="col-span-full py-5 text-center text-sm text-slate-500">Loading season {selectedSeason} episodes…</p>
              ) : seasonEpisodes.length === 0 ? (
                <p className="col-span-full py-5 text-center text-sm text-slate-500">No episode details are available for this season yet.</p>
              ) : seasonEpisodes.map((ep) => {
                const isSelected = ep.id === activeEpisode?.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => setSearchParams({ ep: ep.id })}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-blue-600 tabular-nums">
                      <span>
                        S{ep.season} · E{ep.episode}
                      </span>
                      <span>{ep.durationMinutes}m</span>
                    </div>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900">
                      {ep.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {ep.synopsis}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Recommendations */}
      <section aria-label="More to Watch">
        <h2 className="mb-3.5 font-display text-lg font-bold text-slate-900 sm:text-xl">
          More to Watch
        </h2>
        <MediaGrid
          items={[...MOVIES_CATALOG, ...SERIES_CATALOG]
            .filter((item) => item.id !== id)
            .slice(0, 5)}
        />
      </section>
    </div>
  );
}

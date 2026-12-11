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
import { getTmdbDetails, getTmdbSeasonEpisodes, getTmdbRecommendations, getTmdbCollection } from '../services/tmdbService';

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
  const [relatedItems, setRelatedItems] = useState<MediaItem[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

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
    if ((type !== 'movie' && type !== 'series') || !id) { setRelatedItems([]); return; }
    let active = true;
    setRelatedLoading(true);
    const media = type === 'series' ? 'tv' : 'movie';
    const load = /^\\d+$/.test(id)
      ? getTmdbRecommendations(media, id)
      : getTmdbCollection(media, 'trending');
    load.then((items) => {
      if (!active) return;
      const currentGenres = vodItem?.genres || [];
      const filtered = items.filter((item) => item.id !== id);
      const ranked = currentGenres.length
        ? filtered.sort((a, b) => Number(b.genres.some((g) => currentGenres.includes(g))) - Number(a.genres.some((g) => currentGenres.includes(g))))
        : filtered;
      setRelatedItems(ranked.slice(0, 12));
    }).catch(() => { if (active) setRelatedItems([]); })
      .finally(() => { if (active) setRelatedLoading(false); });
    return () => { active = false; };
  }, [type, id, vodItem?.genres?.join('|')]);

  useEffect(() => {
    if (type !== 'series' || localVodItem || !/^[0-9]+$/.test(id) || !remoteVodItem || loadedSeasonKey === `${id}:${selectedSeason}`) return;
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
    vodItem?.episodes?.find((e) => e.id === episodeParam) || seasonEpisodes[0];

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

      </div>

      <div className="mx-auto w-full max-w-5xl space-y-4">
        <UniversalVideoPlayer
          mediaId={id}
          mediaType={type}
          imdbId={vodItem?.imdbId || ''}
          title={title}
          subtitle={subtitle}
          poster={poster}
          backdrop={backdrop}
          primaryUrl={primaryUrl}
          fallbackMp4Url={fallbackMp4Url}
          isLive={isLive}
          season={activeEpisode?.season || selectedSeason}
          episode={activeEpisode?.episode || 1}
        />

        {(type === 'movie' || type === 'series') && (
          <section aria-label="Playback selection" className="clay-card space-y-4 rounded-2xl p-4 sm:p-5">
            {type === 'series' && vodItem && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="shrink-0">Season</span>
                  <select
                    aria-label="Select season"
                    value={selectedSeason}
                    onChange={(event) => {
                      setSelectedSeason(Number(event.target.value));
                      setSearchParams({});
                    }}
                    className="min-h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500"
                  >
                    {availableSeasons.map((season) => (
                      <option key={season} value={season}>Season {season}</option>
                    ))}
                  </select>
                </label>
                <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="shrink-0">Episode</span>
                  <select
                    aria-label="Select episode"
                    value={activeEpisode?.episode || 1}
                    disabled={seasonLoading || seasonEpisodes.length === 0}
                    onChange={(event) => {
                      const episode = seasonEpisodes.find((item) => item.episode === Number(event.target.value));
                      if (episode) setSearchParams({ ep: episode.id });
                    }}
                    className="min-h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 disabled:opacity-50"
                  >
                    {seasonEpisodes.length ? seasonEpisodes.map((episode) => (
                      <option key={episode.id} value={episode.episode}>
                        Episode {episode.episode}{episode.title ? ` · ${episode.title}` : ''}
                      </option>
                    )) : <option value={1}>{seasonLoading ? 'Loading episodes…' : 'Episodes unavailable'}</option>}
                  </select>
                </label>
              </div>
            )}

            {(type === 'movie' || type === 'series') && (
              <div className="border-t border-slate-100 pt-4">
                <ServerSwitcher />
              </div>
            )}
          </section>
        )}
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


      </section>

      {/* Recommendations */}
      <section aria-label="More to Watch">
        <h2 className="mb-3.5 font-display text-lg font-bold text-slate-900 sm:text-xl">
          More to Watch
        </h2>
        <MediaGrid
          items={relatedItems}
          isLoading={relatedLoading}
        />
      </section>
    </div>
  );
}

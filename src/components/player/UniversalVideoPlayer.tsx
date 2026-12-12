import { Loader2 } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { useWatchlist } from '../../context/WatchlistContext';
import { useHlsStream } from '../../hooks/useHlsStream';
import type { MediaType } from '../../services/catalogData';
import { detectStreamKind, resolvePlaybackStream } from '../../utils/streamResolver';
import { PlayerControls } from './PlayerControls';

interface UniversalVideoPlayerProps {
  mediaId: string;
  mediaType: MediaType;
  imdbId?: string;
  title: string;
  subtitle: string;
  poster: string;
  backdrop: string;
  primaryUrl: string;
  fallbackMp4Url?: string;
  isLive?: boolean;
  season?: number;
  episode?: number;
}

export function UniversalVideoPlayer({
  mediaId,
  mediaType,
  imdbId = '',
  title,
  subtitle,
  poster,
  backdrop,
  primaryUrl,
  fallbackMp4Url,
  isLive = false,
  season = 1,
  episode = 1,
}: UniversalVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { activeServerId } = usePlayer();
  const { continueWatching, saveWatchProgress } = useWatchlist();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dynamicLoading, setDynamicLoading] = useState(false);
  const [dynamicError, setDynamicError] = useState('');
  const [dynamicUrl, setDynamicUrl] = useState('');

  const savedEntry = useMemo(
    () => continueWatching.find((c) => c.id === mediaId),
    [continueWatching, mediaId]
  );

  const isThugTv = activeServerId === 'thugtv' && (mediaType === 'movie' || mediaType === 'series');
  const thugTvResume = isThugTv && (savedEntry?.progressSeconds || 0) > 30 ? savedEntry!.progressSeconds : 0;

  const resolved = useMemo(
    () =>
      resolvePlaybackStream({
        primaryUrl,
        fallbackMp4Url,
        serverId: activeServerId,
        mediaId,
        mediaType,
        imdbId,
        season,
        episode,
      }),
    [primaryUrl, fallbackMp4Url, activeServerId, mediaId, mediaType, imdbId, season, episode]
  );

  useEffect(() => {
    if (activeServerId !== 'dynamic' || (mediaType !== 'movie' && mediaType !== 'series')) {
      setDynamicLoading(false);
      setDynamicError('');
      setDynamicUrl('');
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({
      q: title,
      tmdb: mediaId,
      type: mediaType === 'series' ? 'tv' : 'movie',
      season: String(season),
      episode: String(episode),
    });
    setDynamicLoading(true);
    setDynamicError('');
    setDynamicUrl('');
    fetch(`/api/davidcyril/watch?${params.toString()}`, { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || payload?.success !== true) {
          throw new Error(payload?.error?.message || 'This server could not find a playable source.');
        }
        const streams = Object.entries(payload?.result?.streams || {})
          .filter(([, url]) => typeof url === 'string' && /^https?:\/\//i.test(url))
          .map(([label, url]) => ({ label, url: String(url) }));
        if (!streams.length) throw new Error('No playable source was returned.');
        setDynamicUrl(streams[0].url);
      })
      .catch((reason) => {
        if (reason?.name !== 'AbortError') {
          setDynamicError(reason instanceof Error ? reason.message : 'Streaming server is unavailable.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDynamicLoading(false);
      });
    return () => controller.abort();
  }, [activeServerId, mediaId, mediaType, title, season, episode]);

  const playback = isThugTv
    ? { ...resolvePlaybackStream({ serverId: 'thugtv', mediaId, mediaType, season, episode }), url: resolvePlaybackStream({ serverId: 'thugtv', mediaId, mediaType, season, episode }).url + (thugTvResume ? `&t=${thugTvResume}` : ''), kind: 'embed' as const, proxied: false, serverId: 'thugtv' }
    : activeServerId === 'dynamic'
    ? { url: dynamicUrl, kind: dynamicUrl ? detectStreamKind(dynamicUrl) : 'embed' as const, proxied: false, serverId: activeServerId }
    : resolved;

  useEffect(() => {
    if (!isThugTv) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://embed.thugtv.cc') return;
      const msg = event.data;
      if (!msg || msg.source !== 'thugtv' || String(msg.tmdbId) !== mediaId) return;
      const expectedType = mediaType === 'series' ? 'tv' : 'movie';
      if (msg.mediaType !== expectedType) return;
      if ((msg.type === 'progress' || msg.type === 'pause' || msg.type === 'ended') && Number.isFinite(msg.currentTime) && Number.isFinite(msg.duration)) {
        saveWatchProgress({
          id: mediaId, type: mediaType, title, subtitle, poster, backdrop,
          progressSeconds: msg.type === 'ended' ? 0 : Math.floor(msg.currentTime),
          durationSeconds: Math.floor(msg.duration),
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isThugTv, mediaId, mediaType, title, subtitle, poster, backdrop, saveWatchProgress]);

  const { levels, currentLevel, selectQuality, isLoading, error } = useHlsStream({
    videoRef,
    src: playback.url,
    kind: playback.kind,
    autoPlay: false,
    startAtSeconds: isLive ? 0 : savedEntry?.progressSeconds || 0,
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setDuration(video.duration || 0);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, []);

  // Save Continue Watching progress periodically for VOD items
  useEffect(() => {
    if (isLive || !isPlaying || duration <= 10) return;
    const timer = setInterval(() => {
      const video = videoRef.current;
      if (!video) return;
      saveWatchProgress({
        id: mediaId,
        type: mediaType,
        title,
        subtitle,
        poster,
        backdrop,
        progressSeconds: Math.floor(video.currentTime),
        durationSeconds: Math.floor(video.duration),
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [
    isLive,
    isPlaying,
    duration,
    mediaId,
    mediaType,
    title,
    subtitle,
    poster,
    backdrop,
    saveWatchProgress,
  ]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleVolumeChange = (vol: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = vol;
    video.muted = vol === 0;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const handleSeek = (sec: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = sec;
    setCurrentTime(sec);
    if (!isLive && duration > 0) {
      saveWatchProgress({
        id: mediaId,
        type: mediaType,
        title,
        subtitle,
        poster,
        backdrop,
        progressSeconds: Math.floor(sec),
        durationSeconds: Math.floor(duration),
      });
    }
  };

  const handleSeekDelta = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    const next = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
    handleSeek(next);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-3xl bg-slate-950 shadow-2xl"
    >
      <div className="relative aspect-video w-full">
        {playback.kind === 'embed' ? (
          <iframe
            src={playback.url}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy={isThugTv ? 'origin' : undefined}
            className="h-full w-full border-0"
          />
        ) : (
          <video
            ref={videoRef}
            poster={backdrop || poster}
            playsInline
            onClick={togglePlay}
            className="h-full w-full cursor-pointer object-cover"
          />
        )}

        {!playback.url && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 p-6 text-center text-white">
            <p className="font-display text-lg font-bold">{dynamicLoading ? 'Finding a playable source…' : dynamicError ? 'Server unavailable' : 'Stream not configured'}</p>
            <p className="max-w-md text-sm text-slate-300">{(activeServerId === 'autoembed' || activeServerId === '2embed') && !imdbId ? 'This server needs an IMDb ID, which is not available for this title. Select another numbered server.' : dynamicError || 'This title has no connected playback source on the selected server. Choose another server or connect a source you are authorized to use.'}</p>
          </div>
        )}

        {(dynamicLoading || (isLoading && playback.url && playback.kind !== 'embed')) && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px]">
            <div className="flex items-center gap-2.5 rounded-full bg-slate-900/85 px-4 py-2 text-xs font-semibold text-white">
              <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
              Buffering stream…
            </div>
          </div>
        )}

        {(error || dynamicError) && playback.url && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 p-6 text-center text-white">
            <p className="font-display text-base font-bold">{error || dynamicError}</p>
            <p className="max-w-sm text-xs text-slate-300">Select another numbered server below the player to retry playback.</p>
          </div>
        )}

        {playback.url && playback.kind !== 'embed' && (
          <div className="absolute inset-x-0 bottom-0">
            <PlayerControls
              isPlaying={isPlaying}
              isMuted={isMuted}
              volume={volume}
              currentTime={currentTime}
              duration={duration}
              isLive={isLive}
              isFullscreen={isFullscreen}
              levels={levels}
              currentLevel={currentLevel}
              onTogglePlay={togglePlay}
              onToggleMute={toggleMute}
              onVolumeChange={handleVolumeChange}
              onSeek={handleSeek}
              onSeekDelta={handleSeekDelta}
              onSelectQuality={selectQuality}
              onToggleFullscreen={toggleFullscreen}
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { Loader2, RefreshCw } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { useWatchlist } from '../../context/WatchlistContext';
import { useHlsStream } from '../../hooks/useHlsStream';
import type { MediaType } from '../../services/catalogData';
import { resolvePlaybackStream } from '../../utils/streamResolver';
import { PlayerControls } from './PlayerControls';

interface UniversalVideoPlayerProps {
  mediaId: string;
  mediaType: MediaType;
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
  const { activeServerId, setActiveServerId } = usePlayer();
  const { continueWatching, saveWatchProgress } = useWatchlist();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const savedEntry = useMemo(
    () => continueWatching.find((c) => c.id === mediaId),
    [continueWatching, mediaId]
  );

  const resolved = useMemo(
    () =>
      resolvePlaybackStream({
        primaryUrl,
        fallbackMp4Url,
        serverId: activeServerId,
        mediaId,
        mediaType,
        season,
        episode,
      }),
    [primaryUrl, fallbackMp4Url, activeServerId, mediaId, mediaType, season, episode]
  );

  const { levels, currentLevel, selectQuality, isLoading, error } = useHlsStream({
    videoRef,
    src: resolved.url,
    kind: resolved.kind,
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
        {resolved.kind === 'embed' ? (
          <iframe
            src={resolved.url}
            title={title}
            allowFullScreen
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

        {!resolved.url && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 p-6 text-center text-white">
            <p className="font-display text-lg font-bold">Stream not configured</p>
            <p className="max-w-md text-sm text-slate-300">This title has no authorized playback source connected yet. Add a licensed HLS, MP4, or embed URL to enable playback.</p>
          </div>
        )}

        {isLoading && resolved.url && resolved.kind !== 'embed' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px]">
            <div className="flex items-center gap-2.5 rounded-full bg-slate-900/85 px-4 py-2 text-xs font-semibold text-white">
              <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
              Buffering stream…
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/85 p-6 text-center text-white">
            <p className="font-display text-base font-bold">{error}</p>
            <button
              type="button"
              onClick={() => setActiveServerId('srv-mp4-direct')}
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Switch to Backup MP4 Server
            </button>
          </div>
        )}

        {resolved.url && resolved.kind !== 'embed' && (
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

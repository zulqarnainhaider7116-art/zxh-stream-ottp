import Hls from 'hls.js';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { StreamKind } from '../utils/streamResolver';

export interface QualityLevel {
  index: number;
  label: string;
  height: number;
  bitrate: number;
}

interface UseHlsStreamOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  src: string;
  kind: StreamKind;
  autoPlay?: boolean;
  startAtSeconds?: number;
}

export function useHlsStream({
  videoRef,
  src,
  kind,
  autoPlay = false,
  startAtSeconds = 0,
}: UseHlsStreamOptions) {
  const hlsRef = useRef<Hls | null>(null);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || kind === 'embed') {
      setIsLoading(false);
      return;
    }

    setError(null);
    setIsLoading(true);
    setLevels([]);
    setCurrentLevel(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    let networkRetries = 0;

    const applyInitialSeek = () => {
      if (startAtSeconds > 0 && Number.isFinite(video.duration) && startAtSeconds < video.duration - 2) {
        video.currentTime = startAtSeconds;
      }
    };

    const handleLoadedMetadata = () => {
      setIsLoading(false);
      applyInitialSeek();
      if (autoPlay) {
        video.play().catch(() => {
          // Autoplay may be blocked without user gesture
        });
      }
    };

    const handleVideoError = () => {
      setIsLoading(false);
      setError('Stream unavailable on this server. Try switching to Backup Mirror.');
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleVideoError);

    if (kind === 'hls' && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        manifestLoadingMaxRetry: 2,
        levelLoadingMaxRetry: 2,
        fragLoadingMaxRetry: 3,
        manifestLoadingRetryDelay: 800,
        levelLoadingRetryDelay: 800,
        fragLoadingRetryDelay: 800,
      });
      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        networkRetries = 0;
        setIsLoading(false);
        const mapped: QualityLevel[] = data.levels.map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Stream ${idx + 1}`,
          height: lvl.height || 0,
          bitrate: lvl.bitrate || 0,
        }));
        setLevels(mapped);
        applyInitialSeek();
        if (autoPlay) {
          video.play().catch(() => {});
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
        setCurrentLevel(hls.autoLevelEnabled ? -1 : data.level);
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRetries < 2) {
            networkRetries += 1;
            hls.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            setIsLoading(false);
            setError(data.type === Hls.ErrorTypes.NETWORK_ERROR
              ? 'The stream server did not respond. Choose another server below.'
              : 'Unable to decode this stream. Choose another server below.');
          }
        }
      });
    } else if (kind === 'hls' && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    } else {
      video.src = src;
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleVideoError);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [videoRef, src, kind, autoPlay, startAtSeconds]);

  const selectQuality = useCallback((levelIndex: number) => {
    setCurrentLevel(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
  }, []);

  return {
    levels,
    currentLevel,
    selectQuality,
    isLoading,
    error,
  };
}

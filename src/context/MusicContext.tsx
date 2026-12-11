import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { MUSIC_TRACKS_CATALOG, type MusicTrack } from '../services/catalogData';
import { clampNumber } from '../utils/formatters';

interface MusicContextValue {
  queue: MusicTrack[];
  currentTrack: MusicTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isDrawerOpen: boolean;
  playTrack: (track: MusicTrack, newQueue?: MusicTrack[]) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (vol: number) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<MusicTrack[]>(MUSIC_TRACKS_CATALOG);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack>(MUSIC_TRACKS_CATALOG[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(38);
  const [volume, setVolumeState] = useState<number>(0.72);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const stopAmbientSynth = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    oscNodesRef.current = [];
  }, []);

  const startAmbientSynth = useCallback(
    (track: MusicTrack, targetVolume: number) => {
      stopAmbientSynth();
      if (typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(Math.max(0.0001, targetVolume * 0.045), ctx.currentTime);
        gain.connect(ctx.destination);
        gainNodeRef.current = gain;

        const freqs = track.frequencies?.length ? track.frequencies.slice(0, 2) : [220, 329.63];
        const oscs = freqs.map((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.connect(gain);
          osc.start();
          return osc;
        });
        oscNodesRef.current = oscs;
      } catch {
        // Web Audio optional when browser blocks audio context
      }
    },
    [stopAmbientSynth]
  );

  // Manage real HTMLAudioElement when track has an audioUrl, or clean ambient synth + timer
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const el = new Audio();
    el.preload = 'metadata';
    audioElRef.current = el;

    const handleTimeUpdate = () => {
      if (currentTrack.audioUrl) {
        setCurrentTime(el.currentTime);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    el.addEventListener('timeupdate', handleTimeUpdate);
    el.addEventListener('ended', handleEnded);

    return () => {
      el.pause();
      el.removeEventListener('timeupdate', handleTimeUpdate);
      el.removeEventListener('ended', handleEnded);
      stopAmbientSynth();
    };
  }, [stopAmbientSynth]);

  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.volume = volume;
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        Math.max(0.0001, volume * 0.045),
        audioCtxRef.current.currentTime
      );
    }
  }, [volume]);

  const nextTrack = useCallback(() => {
    setQueue((q) => {
      const idx = q.findIndex((t) => t.id === currentTrack.id);
      const next = q[(idx + 1) % q.length] || MUSIC_TRACKS_CATALOG[0];
      setCurrentTrack(next);
      setCurrentTime(0);
      return q;
    });
  }, [currentTrack.id]);

  const prevTrack = useCallback(() => {
    if (currentTime > 5) {
      setCurrentTime(0);
      if (audioElRef.current && currentTrack.audioUrl) {
        audioElRef.current.currentTime = 0;
      }
      return;
    }
    setQueue((q) => {
      const idx = q.findIndex((t) => t.id === currentTrack.id);
      const prev = q[(idx - 1 + q.length) % q.length] || MUSIC_TRACKS_CATALOG[0];
      setCurrentTrack(prev);
      setCurrentTime(0);
      return q;
    });
  }, [currentTrack.id, currentTrack.audioUrl, currentTime]);

  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;

    if (currentTrack.audioUrl) {
      stopAmbientSynth();
      if (el.src !== currentTrack.audioUrl) {
        el.src = currentTrack.audioUrl;
      }
      if (isPlaying) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    } else {
      el.pause();
      if (isPlaying) {
        startAmbientSynth(currentTrack, volume);
      } else {
        stopAmbientSynth();
      }
    }
  }, [currentTrack, isPlaying, startAmbientSynth, stopAmbientSynth, volume]);

  // Smooth progress ticker when playing curated tracks without external MP3 CORS
  useEffect(() => {
    if (!isPlaying || currentTrack.audioUrl) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          nextTrack();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack.audioUrl, currentTrack.duration, nextTrack]);

  const playTrack = useCallback((track: MusicTrack, newQueue?: MusicTrack[]) => {
    if (newQueue && newQueue.length > 0) {
      setQueue(newQueue);
    }
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = clampNumber(seconds, 0, currentTrack.duration);
      setCurrentTime(clamped);
      if (audioElRef.current && currentTrack.audioUrl) {
        audioElRef.current.currentTime = clamped;
      }
    },
    [currentTrack.duration, currentTrack.audioUrl]
  );

  const setVolume = useCallback((vol: number) => {
    setVolumeState(clampNumber(vol, 0, 1));
  }, []);

  return (
    <MusicContext.Provider
      value={{
        queue,
        currentTrack,
        isPlaying,
        currentTime,
        duration: currentTrack.duration,
        volume,
        isDrawerOpen,
        playTrack,
        togglePlayPause,
        nextTrack,
        prevTrack,
        seekTo,
        setVolume,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        toggleDrawer: () => setIsDrawerOpen((prev) => !prev),
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used within MusicProvider');
  }
  return ctx;
}

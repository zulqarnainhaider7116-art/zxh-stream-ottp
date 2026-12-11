import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { MusicTrack } from '../services/catalogData';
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

const EMPTY_TRACK: MusicTrack = {
  id: '',
  title: '',
  artist: '',
  album: '',
  genre: '',
  duration: 0,
  cover: '',
  accentGradient: '',
  audioUrl: '',
  bpm: 0,
  frequencies: [],
};

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<MusicTrack[]>([]);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack>(EMPTY_TRACK);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(0.72);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    audioElRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => setIsPlaying(false);
    const onError = () => setIsPlaying(false);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audioElRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioElRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioElRef.current;
    if (!audio) return;
    if (!currentTrack.audioUrl) {
      audio.pause();
      audio.removeAttribute('src');
      return;
    }
    if (audio.src !== currentTrack.audioUrl) {
      audio.src = currentTrack.audioUrl;
      audio.currentTime = 0;
    }
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying]);

  const nextTrack = useCallback(() => {
    setQueue((items) => {
      if (!items.length) {
        setIsPlaying(false);
        setCurrentTrack(EMPTY_TRACK);
        setCurrentTime(0);
        return items;
      }
      const index = items.findIndex((item) => item.id === currentTrack.id);
      const next = items[(index + 1 + items.length) % items.length];
      setCurrentTrack(next);
      setCurrentTime(0);
      setIsPlaying(Boolean(next.audioUrl));
      return items;
    });
  }, [currentTrack.id]);

  const prevTrack = useCallback(() => {
    if (currentTime > 5) {
      setCurrentTime(0);
      if (audioElRef.current) audioElRef.current.currentTime = 0;
      return;
    }
    setQueue((items) => {
      if (!items.length) return items;
      const index = items.findIndex((item) => item.id === currentTrack.id);
      const previous = items[(index - 1 + items.length) % items.length];
      setCurrentTrack(previous);
      setCurrentTime(0);
      setIsPlaying(Boolean(previous.audioUrl));
      return items;
    });
  }, [currentTrack.id, currentTime]);

  const playTrack = useCallback((track: MusicTrack, newQueue?: MusicTrack[]) => {
    if (!track.audioUrl) return;
    if (newQueue?.length) setQueue(newQueue);
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack.audioUrl) return;
    setIsPlaying((playing) => !playing);
  }, [currentTrack.audioUrl]);

  const seekTo = useCallback((seconds: number) => {
    const limit = currentTrack.duration || 0;
    const value = clampNumber(seconds, 0, limit);
    setCurrentTime(value);
    if (audioElRef.current && currentTrack.audioUrl) audioElRef.current.currentTime = value;
  }, [currentTrack.duration, currentTrack.audioUrl]);

  const setVolume = useCallback((value: number) => {
    setVolumeState(clampNumber(value, 0, 1));
  }, []);

  return (
    <MusicContext.Provider value={{
      queue, currentTrack, isPlaying, currentTime, duration: currentTrack.duration,
      volume, isDrawerOpen, playTrack, togglePlayPause, nextTrack, prevTrack, seekTo,
      setVolume, openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      toggleDrawer: () => setIsDrawerOpen((open) => !open),
    }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within MusicProvider');
  return context;
}

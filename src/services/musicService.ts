import { API_CONFIG } from '../config/apiConfig';
import {
  GENERATED_IMAGES,
  MUSIC_TRACKS_CATALOG,
  type MusicTrack,
} from './catalogData';

export async function getMusicCatalog(): Promise<MusicTrack[]> {
  return MUSIC_TRACKS_CATALOG;
}

export async function searchMusicTracks(query: string): Promise<MusicTrack[]> {
  const clean = query.trim();
  if (!clean) return MUSIC_TRACKS_CATALOG;

  const localMatches = MUSIC_TRACKS_CATALOG.filter(
    (t) =>
      t.title.toLowerCase().includes(clean.toLowerCase()) ||
      t.artist.toLowerCase().includes(clean.toLowerCase()) ||
      t.genre.toLowerCase().includes(clean.toLowerCase())
  );

  try {
    const res = await fetch(
      `${API_CONFIG.endpoints.musicSearch}?q=${encodeURIComponent(clean)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.tracks) && data.tracks.length > 0) {
        const mapped: MusicTrack[] = data.tracks.map((t: any, idx: number) => ({
          id: String(t.id || `api-track-${idx}`),
          title: String(t.title),
          artist: String(t.artist),
          album: String(t.album || 'Single'),
          genre: String(t.genre || 'Music'),
          duration: Number(t.duration || 180),
          cover: t.cover || GENERATED_IMAGES.albumMidnightEchoes,
          accentGradient: 'from-blue-800 via-indigo-900 to-slate-900',
          audioUrl: String(t.audioUrl || ''),
          bpm: 96,
          frequencies: [220, 277.18, 329.63, 440],
        }));
        return [...localMatches, ...mapped];
      }
    }
  } catch {
    // Fallback to local matches cleanly
  }

  return localMatches;
}

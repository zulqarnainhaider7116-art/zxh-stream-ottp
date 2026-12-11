import { API_CONFIG } from '../config/apiConfig';
import { GENERATED_IMAGES, type MusicTrack } from './catalogData';

function mapTrack(t: any, idx: number): MusicTrack {
  return {
    id: String(t.id || `music-${idx}`),
    title: String(t.title || 'Unknown track'),
    artist: String(t.artist || 'Unknown artist'),
    album: String(t.album || 'Single'),
    genre: String(t.genre || 'Music'),
    duration: Number(t.duration || 0),
    cover: String(t.cover || GENERATED_IMAGES.albumMidnightEchoes),
    accentGradient: 'from-blue-800 via-indigo-900 to-slate-900',
    audioUrl: String(t.audioUrl || ''),
    bpm: 96,
    frequencies: [220, 277.18, 329.63, 440],
  };
}

async function requestTracks(query: string): Promise<MusicTrack[]> {
  const response = await fetch(`${API_CONFIG.endpoints.musicSearch}?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Music provider is unavailable');
  }
  const data = await response.json();
  return Array.isArray(data?.tracks) ? data.tracks.map(mapTrack) : [];
}

export async function getMusicCatalog(): Promise<MusicTrack[]> {
  return requestTracks('top songs');
}

export async function searchMusicTracks(query: string): Promise<MusicTrack[]> {
  const clean = query.trim();
  if (!clean) return getMusicCatalog();
  return requestTracks(clean);
}

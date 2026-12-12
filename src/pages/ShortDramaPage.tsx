import React, { useEffect, useMemo, useState } from 'react';

type Drama = { id: string; title: string; poster: string; description: string };
const rows = (payload: any): any[] => {
  const candidates = [payload?.results, payload?.data?.results, payload?.data, payload?.result, payload?.list, payload?.items];
  return candidates.find(Array.isArray) || [];
};
const dramaOf = (item: any, index: number): Drama => ({
  id: String(item?.id || item?.bookId || item?.dramaId || item?.shortId || item?.slug || index),
  title: String(item?.title || item?.name || item?.bookName || item?.dramaName || 'Short Drama'),
  poster: String(item?.cover || item?.coverUrl || item?.poster || item?.thumbnail || item?.image || ''),
  description: String(item?.description || item?.intro || item?.desc || ''),
});

export function ShortDramaPage() {
  const [items, setItems] = useState<Drama[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Drama | null>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [playing, setPlaying] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [episodeBusy, setEpisodeBusy] = useState(false);

  const load = async (q = '') => {
    setLoading(true); setError('');
    try {
      const url = q ? `/api/shortdrama?op=search&q=${encodeURIComponent(q)}` : '/api/shortdrama?op=popular';
      const response = await fetch(url);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || 'Short Drama API is unavailable.');
      setItems(rows(payload).map(dramaOf).filter((x: Drama) => x.id && x.title !== 'Short Drama'));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load Short Drama.'); setItems([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);
  const openDrama = async (drama: Drama) => {
    setSelected(drama); setEpisodes([]); setPlaying(''); setEpisodeBusy(true); setError('');
    try {
      const response = await fetch(`/api/shortdrama?op=episodes&id=${encodeURIComponent(drama.id)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || 'Episodes unavailable.');
      setEpisodes(rows(payload));
    } catch (e) { setError(e instanceof Error ? e.message : 'Episodes unavailable.'); }
    finally { setEpisodeBusy(false); }
  };
  const playEpisode = async (episode: any, index: number) => {
    if (!selected) return;
    setEpisodeBusy(true); setError('');
    try {
      const num = Number(episode?.episode || episode?.ep || episode?.episodeNo || episode?.number || index + 1);
      const response = await fetch(`/api/shortdrama?op=play&id=${encodeURIComponent(selected.id)}&episode=${num}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || 'This episode has no playable stream.');
      const value = payload?.data || payload?.result || payload;
      const url = value?.url || value?.playUrl || value?.play_url || value?.videoUrl || value?.video_url || value?.m3u8 || '';
      if (typeof url !== 'string' || !url.startsWith('https://') && !url.startsWith('http://')) throw new Error('The provider did not return a direct playback URL.');
      setPlaying(url);
    } catch (e) { setError(e instanceof Error ? e.message : 'Playback unavailable.'); }
    finally { setEpisodeBusy(false); }
  };

  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">XURVYNA Originals</p><h1 className="mt-1 text-3xl font-black text-slate-900">Short Drama</h1><p className="mt-1 text-sm text-slate-500">Vertical mini-series and episode collections.</p></header>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void load(query.trim()); }}>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search short dramas..." className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-500" />
      <button className="rounded-xl bg-blue-600 px-5 text-sm font-bold text-white">Search</button>
    </form>
    {error && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    {selected && <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900">{selected.title}</h2><p className="text-xs text-slate-500">{episodes.length} episodes</p></div><button onClick={() => { setSelected(null); setPlaying(''); }} className="rounded-lg border px-3 py-2 text-xs font-semibold">Close</button></div>
      {playing && <video key={playing} src={playing} controls playsInline className="aspect-video w-full rounded-xl bg-black" />}
      {episodeBusy && <p className="text-sm text-slate-500">Loading episodes / stream…</p>}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">{episodes.map((ep, i) => <button key={String(ep?.id || i)} onClick={() => void playEpisode(ep, i)} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm font-bold hover:border-blue-500">EP {Number(ep?.episode || ep?.ep || ep?.episodeNo || i + 1)}</button>)}</div>
    </section>}
    {loading ? <p className="text-sm text-slate-500">Loading Short Drama…</p> : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">{items.map(item => <button key={item.id} onClick={() => void openDrama(item)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm"><div className="aspect-[3/4] bg-slate-100">{item.poster && <img src={item.poster} alt="" loading="lazy" className="h-full w-full object-cover" />}</div><div className="p-3"><p className="line-clamp-2 text-sm font-bold text-slate-900">{item.title}</p></div></button>)}</div>}
  </div>;
}

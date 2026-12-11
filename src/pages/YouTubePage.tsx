import React, { useEffect, useState } from 'react';
type Video = { id: string; title: string; channel: string; thumbnail: string; duration?: string; description?: string };
export function YouTubePage() {
  const [query, setQuery] = useState('trending official music videos');
  const [items, setItems] = useState<Video[]>([]);
  const [active, setActive] = useState<Video | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const search = async (q = query) => {
    if (q.trim().length < 2) return;
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(q.trim())}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || 'YouTube search is unavailable.');
      setItems(Array.isArray(payload.results) ? payload.results : []);
    } catch (e) { setItems([]); setError(e instanceof Error ? e.message : 'YouTube search failed.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void search('trending official music videos'); }, []);
  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Video Discovery</p><h1 className="mt-1 text-3xl font-black text-slate-900">YouTube</h1><p className="mt-1 text-sm text-slate-500">Search and watch videos inside XURVYNA.</p></header>
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); void search(); }}>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search YouTube videos..." className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-500" />
      <button className="rounded-xl bg-blue-600 px-5 text-sm font-bold text-white">Search</button>
    </form>
    {error && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    {active && <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between gap-2"><p className="font-bold text-slate-900">{active.title}</p><button onClick={() => setActive(null)} className="rounded-lg border px-3 py-1.5 text-xs">Close</button></div><div className="aspect-video overflow-hidden rounded-xl bg-black"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1`} title={active.title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div></section>}
    {loading ? <p className="text-sm text-slate-500">Searching videos…</p> : <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(video => <button key={video.id} onClick={() => setActive(video)} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-2 text-left"><img src={video.thumbnail} alt="" loading="lazy" className="aspect-video w-36 shrink-0 rounded-lg object-cover bg-slate-100" /><span className="min-w-0"><span className="line-clamp-2 block text-sm font-bold text-slate-900">{video.title}</span><span className="mt-1 block truncate text-xs text-slate-500">{video.channel}</span></span></button>)}</div>}
  </div>;
}

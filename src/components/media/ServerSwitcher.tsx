import React, { useEffect } from 'react';
import { Check, Server } from 'lucide-react';
import { API_CONFIG } from '../../config/apiConfig';
import { usePlayer } from '../../context/PlayerContext';

export function ServerSwitcher() {
  const { activeServerId, setActiveServerId } = usePlayer();
  const selected = API_CONFIG.streamServers.find((server) => server.id === activeServerId);

  useEffect(() => {
    if (!selected) setActiveServerId(API_CONFIG.streamServers[0].id);
  }, [selected, setActiveServerId]);

  return (
    <section className="space-y-3" aria-label="Choose playback server">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.12em] text-slate-600">
          <Server className="h-4 w-4 text-blue-600" /> Streaming Servers
        </span>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
          {selected ? selected.label + ' · Active' : 'Choose a server'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6" role="group" aria-label="Select streaming server">
        {API_CONFIG.streamServers.map((server) => {
          const active = server.id === activeServerId;
          return (
            <button
              key={server.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveServerId(server.id)}
              className={`relative flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${active
                ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/25 ring-2 ring-blue-200 ring-offset-1'
                : 'border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'}`}
            >
              {active && <Check className="h-3.5 w-3.5" />}
              {server.label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-500">Tap a server to switch playback. The highlighted server is currently selected.</p>
    </section>
  );
}

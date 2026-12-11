import React from 'react';
import { Server } from 'lucide-react';
import { API_CONFIG } from '../../config/apiConfig';
import { usePlayer } from '../../context/PlayerContext';

export function ServerSwitcher() {
  const { activeServerId, setActiveServerId } = usePlayer();
  const selected = API_CONFIG.streamServers.find((server) => server.id === activeServerId);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Server className="h-3.5 w-3.5 text-blue-600" /> Select Streaming Server
        </span>
        <span className="text-[11px] font-semibold text-blue-700">
          {selected?.label || 'Select a server'} {selected ? 'selected' : ''}
        </span>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Streaming servers">
        {API_CONFIG.streamServers.map((server) => {
          const active = server.id === activeServerId;
          return (
            <button
              key={server.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveServerId(server.id)}
              className={`min-h-10 min-w-[88px] rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${active ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'border border-slate-200 bg-white/90 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'}`}
            >
              {server.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

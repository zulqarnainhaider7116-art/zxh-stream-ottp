import React from 'react';
import { Server } from 'lucide-react';
import { API_CONFIG } from '../../config/apiConfig';
import { usePlayer } from '../../context/PlayerContext';

export function ServerSwitcher() {
  const { activeServerId, setActiveServerId } = usePlayer();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Server className="h-3.5 w-3.5 text-blue-600" /> Servers
      </span>
      <div className="flex flex-wrap gap-1.5">
        {API_CONFIG.streamServers.map((server) => {
          const active = server.id === activeServerId;
          return <button key={server.id} type="button" aria-pressed={active}
            onClick={() => setActiveServerId(server.id)}
            className={`min-w-20 rounded-full px-3.5 py-2 text-xs font-extrabold transition-all ${active ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'}`}>
            {server.label}
          </button>;
        })}
      </div>
    </div>
  );
}

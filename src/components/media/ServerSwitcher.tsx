import { Server } from 'lucide-react';
import React from 'react';
import { API_CONFIG } from '../../config/apiConfig';
import { usePlayer } from '../../context/PlayerContext';

export function ServerSwitcher() {
  const { activeServerId, setActiveServerId } = usePlayer();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Server className="h-3.5 w-3.5 text-blue-600" />
        Stream Server:
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {API_CONFIG.streamServers.map((srv) => {
          const isActive = srv.id === activeServerId;
          return (
            <button
              key={srv.id}
              type="button"
              onClick={() => setActiveServerId(srv.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {srv.label}
              <span className={`ml-1.5 ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                · {srv.latencyLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

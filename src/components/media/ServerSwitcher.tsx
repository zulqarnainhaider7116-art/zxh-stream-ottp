import { ChevronDown, Server } from 'lucide-react';
import React, { useState } from 'react';
import { API_CONFIG } from '../../config/apiConfig';
import { usePlayer } from '../../context/PlayerContext';

export function ServerSwitcher() {
  const { activeServerId, setActiveServerId } = usePlayer();
  const [showMore, setShowMore] = useState(false);
  const primary = API_CONFIG.streamServers.slice(0, 2);
  const extra = API_CONFIG.streamServers.slice(2);
  const visible = showMore ? API_CONFIG.streamServers : primary;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Server className="h-3.5 w-3.5 text-blue-600" /> Stream:
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {visible.map((srv) => {
          const active = srv.id === activeServerId;
          return (
            <button key={srv.id} type="button" onClick={() => setActiveServerId(srv.id)} aria-pressed={active}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition-all ${active ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'}`}>
              {srv.label}
            </button>
          );
        })}
        {extra.length > 0 && (
          <button type="button" onClick={() => setShowMore((value) => !value)} aria-expanded={showMore}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">
            {showMore ? 'Less' : 'More'} <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
}

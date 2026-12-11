import { Play, Radio } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import type { LiveChannel } from '../../services/catalogData';

export function LiveChannelCard({ channel }: { channel: LiveChannel }) {
  return (
    <Link
      to={`/watch/live/${channel.id}`}
      className="clay-card group flex flex-col overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={channel.thumbnail}
          alt={channel.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
          <span className="rounded-md bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-white tabular-nums backdrop-blur-sm">
            CH {channel.number}
          </span>
        </div>

        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm transition-transform group-hover:scale-110">
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </span>

        <div className="absolute bottom-3 left-3 right-3">
          <p className="truncate font-display text-sm font-bold text-white">
            {channel.name}
          </p>
          <p className="truncate text-xs text-slate-200">{channel.currentProgram}</p>
        </div>
      </div>

      <div className="flex items-center justify-between px-3.5 py-2.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
          <Radio className="h-3.5 w-3.5 text-orange-500" />
          {channel.category}
        </span>
        <span className="tabular-nums">{channel.viewers}</span>
      </div>
    </Link>
  );
}

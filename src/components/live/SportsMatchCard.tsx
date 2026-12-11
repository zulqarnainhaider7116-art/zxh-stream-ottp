import { Play } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import type { SportsMatch } from '../../services/catalogData';

export function SportsMatchCard({ match }: { match: SportsMatch }) {
  const isLive = match.status === 'LIVE';

  return (
    <Link
      to={`/watch/sports/${match.id}`}
      className="clay-card group flex flex-col justify-between rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
          {match.league}
        </span>
        {isLive ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
        ) : (
          <span className="shrink-0 text-xs font-semibold text-slate-500 tabular-nums">
            {match.clock}
          </span>
        )}
      </div>

      {/* Matchup Scoreboard */}
      <div className="my-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-center text-center">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl font-display text-xs font-extrabold text-white shadow-xs"
            style={{ backgroundColor: match.homeTeam.color }}
          >
            {match.homeTeam.short}
          </div>
          <p className="mt-1.5 truncate text-xs font-semibold text-slate-800">
            {match.homeTeam.name}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-center">
          <div className="font-display text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
            {match.category === 'Cricket' || match.category === 'Motorsport'
              ? 'VS'
              : `${match.homeTeam.score} : ${match.awayTeam.score}`}
          </div>
          <span className="mt-0.5 font-mono text-[11px] font-semibold text-blue-600 tabular-nums">
            {isLive ? match.clock : 'Scheduled'}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center text-center">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl font-display text-xs font-extrabold text-white shadow-xs"
            style={{ backgroundColor: match.awayTeam.color }}
          >
            {match.awayTeam.short}
          </div>
          <p className="mt-1.5 truncate text-xs font-semibold text-slate-800">
            {match.awayTeam.name}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
        <span className="truncate text-slate-500 tabular-nums">
          {match.category === 'Cricket' || match.category === 'Motorsport'
            ? `${match.homeTeam.score} · ${match.awayTeam.score}`
            : match.venue}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-600 group-hover:text-blue-700">
          <Play className="h-3 w-3 fill-current" />
          Watch
        </span>
      </div>
    </Link>
  );
}

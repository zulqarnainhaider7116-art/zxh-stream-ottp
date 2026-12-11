import { Play, Trophy } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import type { SportsMatch } from '../../services/catalogData';

export function LiveScoreboardBanner({ match }: { match: SportsMatch }) {
  return (
    <section
      aria-label="Featured live sports match"
      className="clay-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-6 text-white sm:p-8"
    >
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>{match.league}</span>
            <span aria-hidden="true">·</span>
            <span>{match.venue}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-orange-400">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
              {match.status} {match.clock}
            </span>
          </div>

          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {match.homeTeam.name} vs {match.awayTeam.name}
          </h2>

          <p className="mt-1.5 font-mono text-sm text-slate-300 tabular-nums">
            {match.homeTeam.short} {match.homeTeam.score} — {match.awayTeam.short}{' '}
            {match.awayTeam.score}
          </p>
        </div>

        <Link
          to={`/watch/sports/${match.id}`}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500"
        >
          <Play className="h-4 w-4 fill-current" />
          Watch Live Broadcast
        </Link>
      </div>
    </section>
  );
}

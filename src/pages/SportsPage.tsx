import { RefreshCw } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { LiveScoreboardBanner } from '../components/live/LiveScoreboardBanner';
import { SportsMatchCard } from '../components/live/SportsMatchCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { SPORTS_MATCHES_SEED, type SportsMatch } from '../services/catalogData';
import { getLiveSports } from '../services/sportsService';

const SPORT_CATEGORIES = ['All', 'Cricket', 'Football', 'Motorsport', 'Basketball'];

export function SportsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [matches, setMatches] = useState<SportsMatch[]>(SPORTS_MATCHES_SEED);
  const [isLoading, setIsLoading] = useState(true);

  const loadMatches = useCallback(async (category: string) => {
    setIsLoading(true);
    const data = await getLiveSports(category);
    setMatches(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadMatches(selectedCategory);
  }, [selectedCategory, loadMatches]);

  const featuredMatch = matches.find((m) => m.status === 'LIVE') || matches[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Live Sports Hub
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time scoreboards, match clocks, and multi-server stadium broadcasts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadMatches(selectedCategory)}
          className="clay-card inline-flex h-10 items-center gap-2 self-start rounded-full px-4 text-xs font-semibold text-slate-700 hover:bg-white sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Scores
        </button>
      </div>

      {featuredMatch && <LiveScoreboardBanner match={featuredMatch} />}

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {SPORT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'clay-card text-slate-700 hover:bg-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} variant="landscape" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="clay-card rounded-3xl px-6 py-12 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            No live fixtures in this category
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Select All to view active broadcasts across every sport.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {matches.map((match) => (
            <SportsMatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}

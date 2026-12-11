import React, { useEffect, useMemo, useState } from 'react';
import { LiveChannelCard } from '../components/live/LiveChannelCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import type { LiveChannel } from '../services/catalogData';
import { getLiveCategories, getLiveChannels } from '../services/liveTvService';

export function LiveTvPage() {
  const categories = useMemo(() => getLiveCategories(), []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [channels, setChannels] = useState<LiveChannel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getLiveChannels(selectedCategory).then((data) => {
      if (!active) return;
      setChannels(data);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Live TV Channels
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          24/7 broadcast feeds across world news, cinema, documentaries, and live sports.
        </p>
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} variant="landscape" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((channel) => (
            <LiveChannelCard key={channel.id} channel={channel} />
          ))}
        </div>
      )}
    </div>
  );
}

import { ChevronRight } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import type { MusicTrack } from '../../services/catalogData';
import { TrackCard } from './TrackCard';

interface PlaylistRowProps {
  title: string;
  tracks: MusicTrack[];
  seeAllTo?: string;
}

export function PlaylistRow({
  title,
  tracks,
  seeAllTo = '/music',
}: PlaylistRowProps) {
  return (
    <section aria-label={title}>
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h2>
        <Link
          to={seeAllTo}
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
        >
          See All
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:overflow-visible">
        {tracks.map((track) => (
          <div key={track.id} className="w-[155px] shrink-0 sm:w-auto">
            <TrackCard track={track} playlist={tracks} />
          </div>
        ))}
      </div>
    </section>
  );
}

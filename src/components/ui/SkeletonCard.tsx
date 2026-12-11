import React from 'react';

export function SkeletonCard({ variant = 'poster' }: { variant?: 'poster' | 'landscape' }) {
  return (
    <div className="animate-pulse">
      <div
        className={`w-full rounded-2xl bg-slate-200/80 ${
          variant === 'poster' ? 'aspect-[3/4]' : 'aspect-video'
        }`}
      />
      <div className="mt-2.5 h-4 w-3/4 rounded-md bg-slate-200/80" />
      <div className="mt-1.5 h-3 w-1/2 rounded-md bg-slate-200/60" />
    </div>
  );
}

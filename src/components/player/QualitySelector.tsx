import { SlidersHorizontal } from 'lucide-react';
import React from 'react';
import type { QualityLevel } from '../../hooks/useHlsStream';

interface QualitySelectorProps {
  levels: QualityLevel[];
  currentLevel: number;
  onSelect: (levelIndex: number) => void;
}

export function QualitySelector({
  levels,
  currentLevel,
  onSelect,
}: QualitySelectorProps) {
  return (
    <div className="flex items-center gap-1.5">
      <SlidersHorizontal className="h-3.5 w-3.5 text-slate-300" />
      <select
        aria-label="Stream resolution quality"
        value={currentLevel}
        onChange={(e) => onSelect(Number(e.target.value))}
        className="rounded-lg border border-white/20 bg-slate-900/80 px-2 py-1 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value={-1}>Auto (Adaptive)</option>
        {levels.map((lvl) => (
          <option key={lvl.index} value={lvl.index}>
            {lvl.label}
          </option>
        ))}
      </select>
    </div>
  );
}

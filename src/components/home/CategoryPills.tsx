import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CATEGORY_PILLS } from '../../config/navigation';

export function CategoryPills() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div
      role="navigation"
      aria-label="Category shortcuts"
      className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
    >
      {CATEGORY_PILLS.map((pill) => {
        const isActive =
          pill.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(pill.path);

        return (
          <button
            key={pill.id}
            type="button"
            onClick={() => navigate(pill.path)}
            className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                : 'clay-card text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}

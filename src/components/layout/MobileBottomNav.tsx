import { Bookmark, Film, Home, Music, Radio, Trophy } from 'lucide-react';
import React from 'react';
import { NavLink } from 'react-router-dom';

const MOBILE_DOCK_ITEMS = [
  { id: 'home', label: 'Home', path: '/', icon: Home },
  { id: 'movies', label: 'Movies', path: '/movies', icon: Film },
  { id: 'live-tv', label: 'Live TV', path: '/live-tv', icon: Radio },
  { id: 'sports', label: 'Sports', path: '/sports', icon: Trophy },
  { id: 'music', label: 'Music', path: '/music', icon: Music },
  { id: 'watchlist', label: 'Saved', path: '/watchlist', icon: Bookmark },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid h-14 max-w-lg grid-cols-6 items-center px-1">
        {MOBILE_DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'
                    }`}
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

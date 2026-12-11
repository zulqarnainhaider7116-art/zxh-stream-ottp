import { Bell, Bookmark, Check, Search, User, X } from 'lucide-react';
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS } from '../../config/navigation';
import { useWatchlist } from '../../context/WatchlistContext';
import { SearchBar } from '../ui/SearchBar';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'FC Champions Matchday is Live',
    detail: 'Real Madrid vs Man City — 2nd Half underway',
    time: '2m ago',
    unread: true,
    to: '/watch/sports/sport-fc-champions',
  },
  {
    id: 'n2',
    title: 'The Last Horizon in 4K HDR',
    detail: 'Director’s Cut now streaming on Alpha Edge',
    time: '1h ago',
    unread: true,
    to: '/watch/movie/the-last-horizon',
  },
  {
    id: 'n3',
    title: 'New Track: Midnight Echoes',
    detail: 'Nora Vance · Tidal Glass album',
    time: '3h ago',
    unread: false,
    to: '/music',
  },
];

export function Navbar() {
  const { watchlist } = useWatchlist();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="relative z-40 px-3 pt-3 sm:px-6 md:sticky md:top-0 lg:px-8">
      <div className="clay-glass mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full px-3.5 sm:h-16 sm:px-5">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
        >
          <img
            src="/icons/logo-mark.svg"
            alt="ZXH Stream logo"
            className="h-8 w-8 rounded-xl shadow-xs"
          />
          <span className="font-display text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
            ZXH <span className="font-semibold text-blue-600">STREAM</span>
          </span>
        </Link>

        {/* Desktop Search + Nav Links */}
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-5 lg:flex">
          <SearchBar className="w-64 xl:w-72" />
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 xl:gap-2"
          >
            {PRIMARY_NAV_ITEMS.filter((i) => i.id !== 'home').map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
                {item.id === 'watchlist' && watchlist.length > 0 && (
                  <span className="ml-1.5 text-xs tabular-nums opacity-85">
                    ({watchlist.length})
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Action Controls */}
        <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((prev) => !prev);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Toggle search bar"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 lg:hidden"
          >
            {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notifOpen}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-700 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Open viewer menu"
            aria-expanded={profileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-xs transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <User className="h-4 w-4" />
          </button>

          {notifOpen && (
            <div className="clay-card absolute right-0 top-13 z-50 w-80 rounded-2xl p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Live Alerts & Drops
                </h2>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <Link
                    key={n.id}
                    to={n.to}
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl px-2.5 py-2.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                      {n.unread && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{n.detail}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{n.time}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {profileOpen && (
            <div className="clay-card absolute right-0 top-13 z-50 w-64 rounded-2xl p-3">
              <div className="border-b border-slate-100 pb-2.5">
                <p className="font-display text-sm font-bold text-slate-900">
                  Cinema Pass
                </p>
                <p className="text-xs text-slate-500">4K Adaptive · Daylight UI</p>
              </div>
              <div className="mt-2 flex flex-col gap-1">
                <Link
                  to="/watchlist"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-blue-600" />
                    My Watchlist
                  </span>
                  <span className="tabular-nums text-xs text-slate-500">
                    {watchlist.length}
                  </span>
                </Link>
                <Link
                  to="/music"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Music Lounge
                </Link>
                <Link
                  to="/live-tv"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Live TV Guide
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="mx-auto mt-2 max-w-7xl lg:hidden">
          <SearchBar />
        </div>
      )}
    </header>
  );
}

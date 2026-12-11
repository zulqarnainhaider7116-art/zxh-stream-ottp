import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Navbar } from './components/layout/Navbar';
import { MediaDetailModal } from './components/media/MediaDetailModal';
import { FullAudioDrawer } from './components/music/FullAudioDrawer';
import { MiniMusicBar } from './components/music/MiniMusicBar';
import { ToastBanner } from './components/ui/ToastBanner';
import { MusicProvider } from './context/MusicContext';
import { PlayerProvider } from './context/PlayerContext';
import { ToastProvider } from './context/ToastContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { HomePage } from './pages/HomePage';
import { LiveTvPage } from './pages/LiveTvPage';
import { MoviesPage } from './pages/MoviesPage';
import { MusicPage } from './pages/MusicPage';
import { SeriesPage } from './pages/SeriesPage';
import { SportsPage } from './pages/SportsPage';
import { WatchPage } from './pages/WatchPage';
import { WatchlistPage } from './pages/WatchlistPage';
import { ShortDramaPage } from './pages/ShortDramaPage';
import { YouTubePage } from './pages/YouTubePage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <WatchlistProvider>
          <PlayerProvider>
            <MusicProvider>
              <div className="min-h-screen bg-[#F4F6FA] text-[#0F172A]">
                <Navbar />

                <main className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 lg:px-8">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/movies" element={<MoviesPage />} />
                    <Route path="/series" element={<SeriesPage />} />
                    <Route path="/live-tv" element={<LiveTvPage />} />
                    <Route path="/sports" element={<SportsPage />} />
                    <Route path="/music" element={<MusicPage />} />
                    <Route path="/watchlist" element={<WatchlistPage />} />
                    <Route path="/short-drama" element={<ShortDramaPage />} />
                    <Route path="/youtube" element={<YouTubePage />} />
                    <Route path="/watch/:type/:id" element={<WatchPage />} />
                    <Route path="*" element={<HomePage />} />
                  </Routes>
                </main>

                <Footer />
                <MiniMusicBar />
                <FullAudioDrawer />
                <MediaDetailModal />
                <MobileBottomNav />
                <ToastBanner />
              </div>
            </MusicProvider>
          </PlayerProvider>
        </WatchlistProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

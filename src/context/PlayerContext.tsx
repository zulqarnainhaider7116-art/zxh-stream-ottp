import React, { createContext, useCallback, useContext, useState } from 'react';
import { API_CONFIG } from '../config/apiConfig';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { MediaItem } from '../services/catalogData';
import { STORAGE_KEYS } from '../utils/storageKeys';

interface PlayerContextValue {
  activeServerId: string;
  setActiveServerId: (serverId: string) => void;
  selectedDetailItem: MediaItem | null;
  openDetailModal: (item: MediaItem) => void;
  closeDetailModal: () => void;
  preferredMuted: boolean;
  setPreferredMuted: (muted: boolean) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [activeServerId, setActiveServerId] = useLocalStorage<string>(
    STORAGE_KEYS.PREFERRED_SERVER,
    API_CONFIG.streamServers[0].id
  );
  const [selectedDetailItem, setSelectedDetailItem] = useState<MediaItem | null>(null);
  const [preferredMuted, setPreferredMuted] = useState<boolean>(false);

  const openDetailModal = useCallback((item: MediaItem) => {
    setSelectedDetailItem(item);
  }, []);

  const closeDetailModal = useCallback(() => {
    setSelectedDetailItem(null);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        activeServerId,
        setActiveServerId,
        selectedDetailItem,
        openDetailModal,
        closeDetailModal,
        preferredMuted,
        setPreferredMuted,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return ctx;
}

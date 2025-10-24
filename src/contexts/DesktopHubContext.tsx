import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Location {
  id: string;
  name: string;
  x: number;
  y: number;
  unlocked: boolean;
  completed: boolean;
  stickers: string[];
}

export interface DesktopHubState {
  locations: Location[];
  selectedLevel: string | null;
  showMascotRoom: boolean;
  showInventory: boolean;
  showLevelPreview: boolean;
  levelPreviewData: {
    id: string;
    name: string;
    description: string;
    difficulty: string;
  } | null;
}

interface DesktopHubContextType {
  state: DesktopHubState;
  updateLocationName: (id: string, name: string) => void;
  addSticker: (locationId: string, sticker: string) => void;
  removeSticker: (locationId: string, stickerIndex: number) => void;
  selectLevel: (levelId: string | null) => void;
  toggleMascotRoom: () => void;
  toggleInventory: () => void;
  showLevelPreviewModal: (data: DesktopHubState['levelPreviewData']) => void;
  hideLevelPreviewModal: () => void;
  completeLevel: (levelId: string) => void;
}

const DesktopHubContext = createContext<DesktopHubContextType | undefined>(undefined);

const defaultLocations: Location[] = [
  {
    id: 'math-land',
    name: 'Math Land',
    x: 100,
    y: 150,
    unlocked: true,
    completed: false,
    stickers: [],
  },
  {
    id: 'science-station',
    name: 'Science Station',
    x: 300,
    y: 200,
    unlocked: true,
    completed: false,
    stickers: [],
  },
  {
    id: 'history-haven',
    name: 'History Haven',
    x: 500,
    y: 150,
    unlocked: false,
    completed: false,
    stickers: [],
  },
  {
    id: 'art-arcade',
    name: 'Art Arcade',
    x: 250,
    y: 350,
    unlocked: false,
    completed: false,
    stickers: [],
  },
];

export const DesktopHubProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DesktopHubState>({
    locations: defaultLocations,
    selectedLevel: null,
    showMascotRoom: false,
    showInventory: false,
    showLevelPreview: false,
    levelPreviewData: null,
  });

  const updateLocationName = (id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === id ? { ...loc, name } : loc
      ),
    }));
  };

  const addSticker = (locationId: string, sticker: string) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === locationId ? { ...loc, stickers: [...loc.stickers, sticker] } : loc
      ),
    }));
  };

  const removeSticker = (locationId: string, stickerIndex: number) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === locationId
          ? { ...loc, stickers: loc.stickers.filter((_, i) => i !== stickerIndex) }
          : loc
      ),
    }));
  };

  const selectLevel = (levelId: string | null) => {
    setState((prev) => ({ ...prev, selectedLevel: levelId }));
  };

  const toggleMascotRoom = () => {
    setState((prev) => ({ ...prev, showMascotRoom: !prev.showMascotRoom }));
  };

  const toggleInventory = () => {
    setState((prev) => ({ ...prev, showInventory: !prev.showInventory }));
  };

  const showLevelPreviewModal = (data: DesktopHubState['levelPreviewData']) => {
    setState((prev) => ({ ...prev, showLevelPreview: true, levelPreviewData: data }));
  };

  const hideLevelPreviewModal = () => {
    setState((prev) => ({ ...prev, showLevelPreview: false, levelPreviewData: null }));
  };

  const completeLevel = (levelId: string) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === levelId ? { ...loc, completed: true } : loc
      ),
    }));
  };

  return (
    <DesktopHubContext.Provider
      value={{
        state,
        updateLocationName,
        addSticker,
        removeSticker,
        selectLevel,
        toggleMascotRoom,
        toggleInventory,
        showLevelPreviewModal,
        hideLevelPreviewModal,
        completeLevel,
      }}
    >
      {children}
    </DesktopHubContext.Provider>
  );
};

export const useDesktopHub = () => {
  const context = useContext(DesktopHubContext);
  if (!context) {
    throw new Error('useDesktopHub must be used within a DesktopHubProvider');
  }
  return context;
};

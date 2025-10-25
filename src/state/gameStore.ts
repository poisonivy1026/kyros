import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { WorldDefinition, WorldId } from "@/game/types";
import { DEFAULT_WORLD_ID, WORLDS } from "@/game/worldData";

type CollectibleReward = {
  id: string;
  worldId: WorldId;
  name: string;
  xp: number;
  description?: string;
  timestamp: number;
};

type WorldStageState = {
  worldId: WorldId;
  completed: boolean;
  attempts: number;
  completedAt?: number;
  questProgress: number;
  collectiblesFound: string[];
};

type GameSettings = {
  musicEnabled: boolean;
  sfxEnabled: boolean;
};

type GameState = {
  xp: number;
  level: number;
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  activeWorldId?: WorldId;
  collectibles: CollectibleReward[];
  worldStages: Record<WorldId, WorldStageState>;
  settings: GameSettings;
  grantXP: (amount: number) => void;
  addCollectibleReward: (payload: { id: string; worldId: WorldId; name: string; xp: number; description?: string }) => void;
  completeWorldStage: (worldId: WorldId) => void;
  setActiveWorld: (worldId?: WorldId) => void;
  resetVitals: () => void;
  updateQuestProgress: (worldId: WorldId, amount: number) => void;
  toggleMusic: () => void;
  toggleSfx: () => void;
};

const LEVEL_STEP = 150;
const LEVEL_EXPONENT = 1.15;

const calculateLevelFromXp = (xp: number) => {
  let level = 1;
  let threshold = LEVEL_STEP;

  while (xp >= threshold) {
    level += 1;
    threshold = Math.floor(LEVEL_STEP * Math.pow(level, LEVEL_EXPONENT));
  }

  return level;
};

export const xpThresholdForLevel = (level: number) => {
  if (level <= 1) {
    return LEVEL_STEP;
  }

  return Math.floor(LEVEL_STEP * Math.pow(level, LEVEL_EXPONENT));
};

const createDefaultWorldStages = (): Record<WorldId, WorldStageState> => {
  return Object.keys(WORLDS).reduce((acc, worldId) => {
    const typedId = worldId as WorldId;
    acc[typedId] = {
      worldId: typedId,
      completed: false,
      attempts: 0,
      questProgress: 0,
      collectiblesFound: [],
    };
    return acc;
  }, {} as Record<WorldId, WorldStageState>);
};

const useGameStoreBase = create<GameState>()(
  persist(
    (set, get) => ({
      xp: 0,
      level: 1,
      health: 100,
      maxHealth: 100,
      shield: 60,
      maxShield: 60,
      activeWorldId: undefined,
      collectibles: [],
      worldStages: createDefaultWorldStages(),
      settings: {
        musicEnabled: true,
        sfxEnabled: true,
      },
      grantXP: (amount) => {
        const safeAmount = Math.max(0, amount);
        if (!safeAmount) return;

        set((state) => {
          const totalXp = state.xp + safeAmount;
          const newLevel = Math.max(state.level, calculateLevelFromXp(totalXp));

          return {
            xp: totalXp,
            level: newLevel,
          };
        });
      },
      addCollectibleReward: ({ id, worldId, name, xp, description }) => {
        const { worldStages } = get();
        const currentStage = worldStages[worldId];
        if (currentStage.collectiblesFound.includes(id)) {
          return;
        }

        const timestamp = Date.now();

        set((state) => ({
          collectibles: [
            {
              id,
              worldId,
              name,
              xp,
              description,
              timestamp,
            },
            ...state.collectibles,
          ].slice(0, 25),
          worldStages: {
            ...state.worldStages,
            [worldId]: {
              ...state.worldStages[worldId],
              collectiblesFound: [...state.worldStages[worldId].collectiblesFound, id],
              questProgress: Math.min(
                WORLDS[worldId].quest.target,
                state.worldStages[worldId].questProgress + 1,
              ),
            },
          },
        }));

        get().grantXP(xp);
      },
      updateQuestProgress: (worldId, amount) => {
        const safeAmount = Math.max(0, amount);
        if (!safeAmount) return;

        set((state) => ({
          worldStages: {
            ...state.worldStages,
            [worldId]: {
              ...state.worldStages[worldId],
              questProgress: Math.min(
                WORLDS[worldId].quest.target,
                state.worldStages[worldId].questProgress + safeAmount,
              ),
            },
          },
        }));
      },
      completeWorldStage: (worldId) => {
        const now = Date.now();
        set((state) => ({
          worldStages: {
            ...state.worldStages,
            [worldId]: {
              ...state.worldStages[worldId],
              completed: true,
              completedAt: now,
              questProgress: WORLDS[worldId].quest.target,
              attempts: state.worldStages[worldId].attempts + 1,
            },
          },
        }));

        const reward = WORLDS[worldId].quest.rewardXp;
        if (reward) {
          get().grantXP(reward);
        }
      },
      setActiveWorld: (worldId) => {
        set((state) => ({
          activeWorldId: worldId ?? undefined,
          worldStages: worldId
            ? {
                ...state.worldStages,
                [worldId]: {
                  ...state.worldStages[worldId],
                  attempts: state.worldStages[worldId].attempts + 1,
                },
              }
            : state.worldStages,
          health: state.maxHealth,
          shield: state.maxShield,
        }));
      },
      resetVitals: () => {
        set((state) => ({
          health: state.maxHealth,
          shield: state.maxShield,
        }));
      },
      toggleMusic: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            musicEnabled: !state.settings.musicEnabled,
          },
        }));
      },
      toggleSfx: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            sfxEnabled: !state.settings.sfxEnabled,
          },
        }));
      },
    }),
    {
      name: "kyros-game-store",
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          const memoryStorage: Storage = {
            getItem: () => null,
            setItem: () => undefined,
            removeItem: () => undefined,
            clear: () => undefined,
            key: () => null,
            get length() {
              return 0;
            },
          };
          return memoryStorage;
        }

        return window.localStorage;
      }),
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        collectibles: state.collectibles,
        worldStages: state.worldStages,
        settings: state.settings,
      }),
      version: 1,
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...persistedState,
        worldStages: {
          ...createDefaultWorldStages(),
          ...(persistedState as GameState | undefined)?.worldStages,
        },
      }),
    },
  ),
);

export const useGameStore = useGameStoreBase;

export const selectWorldStage = (worldId: WorldId) => (state: GameState) => state.worldStages[worldId];

export const getWorldDefinitionFromStore = (worldId: WorldId): WorldDefinition => {
  return WORLDS[worldId] ?? WORLDS[DEFAULT_WORLD_ID];
};

export const calculateLevel = calculateLevelFromXp;
export const xpForNextLevel = xpThresholdForLevel;
export const BASE_LEVEL_STEP = LEVEL_STEP;

export type { GameState, GameSettings, CollectibleReward, WorldStageState };

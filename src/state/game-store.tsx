import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  createMicrogameAttemptId,
  getMicrogameById,
  microgameDefinitions,
  type MicrogameDefinition,
  type MicrogameReward,
  type MicrogameType,
  type TriggerContext,
} from "@/data/microgames";

export type MicrogameSource = TriggerContext | "pixel-sage" | "study";

type AlternateInputMode = "mixed" | "keyboard" | "tap";

export interface GameSettings {
  reducedMotion: boolean;
  alternateInput: AlternateInputMode;
  audioCues: boolean;
}

export interface ActiveMicrogame {
  definition: MicrogameDefinition;
  triggerSource: MicrogameSource;
  startedAt: number;
  difficulty: MicrogameDefinition["difficulty"];
  attemptIndex: number;
}

export interface MicrogameAttempt {
  attemptId: string;
  definitionId: string;
  name: string;
  type: MicrogameType;
  triggerSource: MicrogameSource;
  timestamp: number;
  success: boolean;
  score: number;
  xpAwarded: number;
  durationMs: number;
  notes?: string;
  rewardSummary?: string;
}

export interface ActiveBuff {
  id: string;
  name: string;
  description: string;
  duration: string;
}

export interface PlayerProfile {
  level: number;
  xp: number;
  xpForNextLevel: number;
  streak: number;
  achievements: string[];
  buffs: ActiveBuff[];
  inventory: string[];
}

export interface MicrogameStats {
  totalAttempts: number;
  totalSuccess: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayed?: {
    name: string;
    timestamp: number;
    success: boolean;
  };
}

interface GameState {
  profile: PlayerProfile;
  activeMicrogame: ActiveMicrogame | null;
  adventurePaused: boolean;
  microgameLog: MicrogameAttempt[];
  stats: MicrogameStats;
  settings: GameSettings;
}

type GameAction =
  | { type: "START_MICROGAME"; payload: { definition: MicrogameDefinition; source: MicrogameSource } }
  | {
      type: "COMPLETE_MICROGAME";
      payload: {
        success: boolean;
        score: number;
        durationMs: number;
        notes?: string;
        rewardOverride?: Partial<MicrogameReward>;
      };
    }
  | { type: "ABORT_MICROGAME"; payload?: { notes?: string } }
  | { type: "UPDATE_SETTINGS"; payload: Partial<GameSettings> };

const initialState: GameState = {
  profile: {
    level: 5,
    xp: 1250,
    xpForNextLevel: 1500,
    streak: 7,
    achievements: ["First Steps", "Streak Master", "Math Wizard"],
    buffs: [],
    inventory: ["Explorer Badge"],
  },
  activeMicrogame: null,
  adventurePaused: false,
  microgameLog: [],
  stats: {
    totalAttempts: 0,
    totalSuccess: 0,
    currentStreak: 0,
    longestStreak: 0,
  },
  settings: {
    reducedMotion: false,
    alternateInput: "mixed",
    audioCues: true,
  },
};

const GameStateContext = createContext<GameState | undefined>(undefined);
const GameDispatchContext = createContext<
  | {
      startMicrogame: (definitionId: string, source: MicrogameSource) => boolean;
      completeMicrogame: (payload: GameCompletionPayload) => void;
      abortMicrogame: (notes?: string) => void;
      updateSettings: (patch: Partial<GameSettings>) => void;
    }
  | undefined
>(undefined);

const levelUpProfile = (
  profile: PlayerProfile,
  xpEarned: number
): PlayerProfile => {
  let { level, xp, xpForNextLevel, streak, achievements, buffs, inventory } =
    profile;
  let workingXp = xp + xpEarned;
  let workingLevel = level;
  let workingThreshold = xpForNextLevel;

  while (workingXp >= workingThreshold) {
    workingXp -= workingThreshold;
    workingLevel += 1;
    workingThreshold = Math.round(workingThreshold * 1.25);
  }

  return {
    level: workingLevel,
    xp: workingXp,
    xpForNextLevel: workingThreshold,
    streak,
    achievements,
    buffs,
    inventory,
  };
};

const summarizeReward = (reward?: MicrogameReward): string | undefined => {
  if (!reward) return undefined;
  const parts: string[] = [];
  if (reward.xp) {
    parts.push(`${reward.xp} XP`);
  }
  if (reward.inventory?.length) {
    parts.push(reward.inventory.join(", "));
  }
  if (reward.buff) {
    parts.push(`Buff: ${reward.buff.name}`);
  }
  if (reward.achievement) {
    parts.push(`Achievement: ${reward.achievement}`);
  }
  return parts.join(" · ");
};

const mergeRewards = (
  base: MicrogameReward,
  override?: Partial<MicrogameReward>
): MicrogameReward => ({
  xp: Math.max(0, Math.round((override?.xp ?? base.xp))),
  inventory: override?.inventory ?? base.inventory,
  buff: override?.buff ?? base.buff,
  achievement: override?.achievement ?? base.achievement,
});

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case "START_MICROGAME": {
      const { definition, source } = action.payload;
      return {
        ...state,
        activeMicrogame: {
          definition,
          triggerSource: source,
          startedAt: Date.now(),
          difficulty: definition.difficulty,
          attemptIndex: state.stats.totalAttempts + 1,
        },
        adventurePaused: source === "platformer" ? true : state.adventurePaused,
      };
    }

    case "COMPLETE_MICROGAME": {
      if (!state.activeMicrogame) {
        return state;
      }

      const { payload } = action;
      const { definition, triggerSource, startedAt, attemptIndex } =
        state.activeMicrogame;
      const mergedReward = mergeRewards(definition.reward, payload.rewardOverride);
      const baseXp = payload.success
        ? mergedReward.xp
        : Math.round(mergedReward.xp * 0.25);
      const performanceBonus = Math.round(baseXp * (payload.score || 0) * 0.25);
      const xpAwarded = Math.max(0, baseXp + performanceBonus);

      const updatedProfile = (() => {
        const leveled = levelUpProfile(state.profile, xpAwarded);
        let buffs = leveled.buffs;
        let inventory = leveled.inventory;
        let achievements = leveled.achievements;

        if (payload.success) {
          if (mergedReward.buff) {
            const buffExists = buffs.some((buff) => buff.id === mergedReward.buff?.id);
            if (!buffExists) {
              buffs = [...buffs, mergedReward.buff];
            }
          }
          if (mergedReward.inventory?.length) {
            const unique = new Set([...inventory, ...mergedReward.inventory]);
            inventory = Array.from(unique);
          }
          if (mergedReward.achievement && !achievements.includes(mergedReward.achievement)) {
            achievements = [...achievements, mergedReward.achievement];
          }
        }

        return {
          ...leveled,
          buffs,
          inventory,
          achievements,
          streak: payload.success ? leveled.streak + 1 : 0,
        };
      })();

      const attempt: MicrogameAttempt = {
        attemptId: createMicrogameAttemptId(),
        definitionId: definition.id,
        name: definition.name,
        type: definition.type,
        triggerSource,
        timestamp: Date.now(),
        success: payload.success,
        score: payload.score,
        xpAwarded,
        durationMs: payload.durationMs || Date.now() - startedAt,
        notes: payload.notes,
        rewardSummary: summarizeReward(payload.success ? mergedReward : undefined),
      };

      const totalAttempts = state.stats.totalAttempts + 1;
      const totalSuccess = state.stats.totalSuccess + (payload.success ? 1 : 0);
      const currentStreak = payload.success ? state.stats.currentStreak + 1 : 0;
      const longestStreak = Math.max(state.stats.longestStreak, currentStreak);

      return {
        ...state,
        activeMicrogame: null,
        adventurePaused: false,
        profile: updatedProfile,
        microgameLog: [attempt, ...state.microgameLog].slice(0, 20),
        stats: {
          totalAttempts,
          totalSuccess,
          currentStreak,
          longestStreak,
          lastPlayed: {
            name: definition.name,
            timestamp: attempt.timestamp,
            success: payload.success,
          },
        },
      };
    }

    case "ABORT_MICROGAME": {
      if (!state.activeMicrogame) {
        return state;
      }

      const { definition, triggerSource } = state.activeMicrogame;
      const attempt: MicrogameAttempt = {
        attemptId: createMicrogameAttemptId(),
        definitionId: definition.id,
        name: definition.name,
        type: definition.type,
        triggerSource,
        timestamp: Date.now(),
        success: false,
        score: 0,
        xpAwarded: 0,
        durationMs: 0,
        notes: action.payload?.notes ?? "Aborted",
      };

      return {
        ...state,
        activeMicrogame: null,
        adventurePaused: false,
        microgameLog: [attempt, ...state.microgameLog].slice(0, 20),
        stats: {
          ...state.stats,
          totalAttempts: state.stats.totalAttempts + 1,
          currentStreak: 0,
          lastPlayed: {
            name: definition.name,
            timestamp: attempt.timestamp,
            success: false,
          },
        },
      };
    }

    case "UPDATE_SETTINGS": {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      };
    }

    default:
      return state;
  }
};

const GameProviderInternal: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const actions = useMemo(
    () => ({
      startMicrogame: (definitionId: string, source: MicrogameSource) => {
        const definition = getMicrogameById(definitionId);
        if (!definition) {
          console.warn(`Microgame ${definitionId} not found`);
          return false;
        }
        dispatch({ type: "START_MICROGAME", payload: { definition, source } });
        return true;
      },
      completeMicrogame: (payload: GameCompletionPayload) => {
        dispatch({ type: "COMPLETE_MICROGAME", payload });
      },
      abortMicrogame: (notes?: string) => {
        dispatch({ type: "ABORT_MICROGAME", payload: notes ? { notes } : undefined });
      },
      updateSettings: (patch: Partial<GameSettings>) => {
        dispatch({ type: "UPDATE_SETTINGS", payload: patch });
      },
    }),
    []
  );

  return (
    <GameStateContext.Provider value={state}>
      <GameDispatchContext.Provider value={actions}>
        {children}
      </GameDispatchContext.Provider>
    </GameStateContext.Provider>
  );
};

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
  <GameProviderInternal>{children}</GameProviderInternal>
);

export const useGameState = () => {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error("useGameState must be used within a GameProvider");
  }
  return context;
};

export const useGameActions = () => {
  const context = useContext(GameDispatchContext);
  if (!context) {
    throw new Error("useGameActions must be used within a GameProvider");
  }
  return context;
};

export const useGame = () => {
  return {
    state: useGameState(),
    ...useGameActions(),
  };
};

export interface GameCompletionPayload {
  success: boolean;
  score: number;
  durationMs: number;
  notes?: string;
  rewardOverride?: Partial<MicrogameReward>;
}

export const getDefaultMicrogameForSubject = (subjectId: string) => {
  const matches = microgameDefinitions.filter((definition) =>
    definition.subjects.includes(subjectId)
  );

  if (matches.length === 0) {
    return undefined;
  }

  return matches.reduce<MicrogameDefinition>((best, candidate) => {
    const difficultyRank = { easy: 1, moderate: 2, hard: 3 } as const;
    if (difficultyRank[candidate.difficulty] < difficultyRank[best.difficulty]) {
      return candidate;
    }
    return best;
  }, matches[0]);
};

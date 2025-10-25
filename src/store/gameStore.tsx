import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { formatISO, subHours, subMinutes } from "date-fns";
import {
  MentorPersona,
  mentorPersonas,
  careerMentorMap,
  quickActionPresets,
  PixelSagePromptContext,
  QuickActionPreset
} from "@/data/aiPrompts";

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

interface PlayerState {
  name: string;
  careerPath: string;
  mentorId: string;
  level: number;
  rankTitle: string;
  strengths: string[];
}

interface QuestState {
  id: string;
  title: string;
  summary: string;
  objective: string;
  reward: string;
  progress: number;
  milestone?: string;
  powerUps: string[];
  risks: string[];
  suggestedDeck?: string;
}

interface WellbeingState {
  mood: string;
  energy: number;
  focus: number;
  stressLevel: "low" | "moderate" | "elevated";
  affirmation: string;
  lastCheckIn: string;
}

export interface PlatformEventState {
  id: string;
  label: string;
  occurredAt: string;
  type: string;
}

interface QuickActionLogEntry {
  id: string;
  actionId: string;
  occurredAt: string;
}

interface AiAchievement {
  id: string;
  label: string;
  description: string;
  unlockedAt: string;
}

interface AiMetricsState {
  encouragementCount: number;
  lastEncouragementAt: string | null;
  offlineFallbackCount: number;
  lastResponse: string | null;
  achievements: AiAchievement[];
  quickActions: QuickActionLogEntry[];
}

interface SpellbookDeck {
  id: string;
  title: string;
  status: "ready" | "locked";
  powerUps: string[];
  lastLaunchedAt: string | null;
  focusTag: string;
}

interface SpellbookState {
  activeDeck: string | null;
  decks: Record<string, SpellbookDeck>;
}

interface GameState {
  player: PlayerState;
  mentor: MentorPersona;
  activeQuest: QuestState;
  wellbeing: WellbeingState;
  platformEvents: PlatformEventState[];
  ai: AiMetricsState;
  spellbook: SpellbookState;
}

const ACHIEVEMENTS = {
  FIRST_BOOST: {
    id: "first-boost",
    label: "First Encouragement",
    description: "Received your first spark of encouragement from Pixel Sage"
  },
  TRIPLE_BOOST: {
    id: "tri-boost",
    label: "Encouragement Streak",
    description: "Collected three encouragement boosts in one session"
  },
  MENTOR_SWITCH: {
    id: "mentor-switch",
    label: "Mentor Switchboard",
    description: "Experimented with a new mentor persona"
  },
  SPELLBOOK_SYNC: {
    id: "spellbook-sync",
    label: "Spellbook Synced",
    description: "Launched a spellbook deck from Pixel Sage"
  }
} as const;

const CAREER_DECK_MAP: Record<string, string> = {
  "game-designer": "logic-bridge-fundamentals",
  "software-innovator": "logic-bridge-fundamentals",
  "xr-architect": "logic-bridge-fundamentals",
  "digital-artist": "creative-story-beats",
  "ui-ux-alchemist": "creative-story-beats",
  "story-designer": "creative-story-beats",
  "astro-biologist": "logic-bridge-fundamentals",
  "data-navigator": "logic-bridge-fundamentals",
  "biotech-innovator": "logic-bridge-fundamentals"
};

type GameAction =
  | { type: "SET_CAREER"; payload: { careerId: string; timestamp: string } }
  | { type: "SET_MENTOR"; payload: { mentorId: string; timestamp: string } }
  | { type: "LOG_EVENT"; payload: PlatformEventState }
  | { type: "INCREMENT_ENCOURAGEMENT"; payload: { timestamp: string } }
  | { type: "CACHE_RESPONSE"; payload: { response: string | null } }
  | { type: "RECORD_FALLBACK" }
  | { type: "LAUNCH_DECK"; payload: { deckId: string; timestamp: string } }
  | { type: "UPDATE_WELLBEING"; payload: Partial<WellbeingState> }
  | { type: "RECORD_QUICK_ACTION"; payload: QuickActionLogEntry }
  | { type: "UPDATE_QUEST"; payload: Partial<QuestState> };

const withLimitedEvents = (events: PlatformEventState[]): PlatformEventState[] =>
  events
    .slice()
    .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1))
    .slice(0, 6);

const ensureAchievement = (
  state: AiMetricsState,
  achievement: (typeof ACHIEVEMENTS)[keyof typeof ACHIEVEMENTS],
  unlockedAt: string
): AiMetricsState => {
  if (state.achievements.some((item) => item.id === achievement.id)) {
    return state;
  }

  return {
    ...state,
    achievements: [
      {
        id: achievement.id,
        label: achievement.label,
        description: achievement.description,
        unlockedAt
      },
      ...state.achievements
    ]
  };
};

const getCachedResponse = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("pixel-sage-last-answer");
};

const DEFAULT_PERSONA = mentorPersonas[0];
const DEFAULT_CAREER = DEFAULT_PERSONA.compatibleCareers[0] ?? "game-designer";

const createInitialState = (): GameState => {
  const now = new Date();
  const cachedResponse = getCachedResponse();
  const personaId = careerMentorMap[DEFAULT_CAREER] ?? DEFAULT_PERSONA.id;
  const persona = mentorPersonas.find((item) => item.id === personaId) ?? DEFAULT_PERSONA;

  return {
    player: {
      name: "Scholar",
      careerPath: DEFAULT_CAREER,
      mentorId: persona.id,
      level: 5,
      rankTitle: "Arcade Apprentice",
      strengths: ["pattern spotting", "pixel prototyping"]
    },
    mentor: persona,
    activeQuest: {
      id: "quest-logic-bridge",
      title: "Repair the Logic Bridge",
      summary: "Rebuild the bridge logic so the team can reach the Mood Dragon's lair.",
      objective: "Design and test a stable bridge algorithm with power-up boosts.",
      reward: "Unlocks Mood Dragon corridor + 120 XP",
      progress: 52,
      milestone: "Simulated bridge stability at 60%",
      powerUps: ["Flashcard Forge", "Focus Brew", "Co-op Sync"],
      risks: ["Bridge collapse", "Mood fluctuation"],
      suggestedDeck: "logic-bridge-fundamentals"
    },
    wellbeing: {
      mood: "Energized",
      energy: 68,
      focus: 62,
      stressLevel: "moderate",
      affirmation: "Small wins unlock secret doors",
      lastCheckIn: formatISO(subHours(now, 1))
    },
    platformEvents: withLimitedEvents([
      {
        id: createId(),
        label: "Defeated the Mood Dragon's mini-boss",
        occurredAt: formatISO(subMinutes(now, 18)),
        type: "boss"
      },
      {
        id: createId(),
        label: "Unlocked Logic Mountains checkpoint",
        occurredAt: formatISO(subMinutes(now, 42)),
        type: "milestone"
      },
      {
        id: createId(),
        label: "Logged mindful streak day 5",
        occurredAt: formatISO(subHours(now, 3)),
        type: "wellbeing"
      }
    ]),
    ai: {
      encouragementCount: cachedResponse ? 1 : 0,
      lastEncouragementAt: cachedResponse ? formatISO(subMinutes(now, 30)) : null,
      offlineFallbackCount: 0,
      lastResponse: cachedResponse,
      achievements: [],
      quickActions: []
    },
    spellbook: {
      activeDeck: null,
      decks: {
        "logic-bridge-fundamentals": {
          id: "logic-bridge-fundamentals",
          title: "Logic Bridge Fundamentals",
          status: "ready",
          powerUps: ["parity check", "counterweight math", "stress test"],
          lastLaunchedAt: null,
          focusTag: "engineering"
        },
        "creative-story-beats": {
          id: "creative-story-beats",
          title: "Creative Story Beats",
          status: "ready",
          powerUps: ["narrative arc", "emotion palette", "character motive"],
          lastLaunchedAt: null,
          focusTag: "story"
        }
      }
    }
  };
};

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case "SET_CAREER": {
      const { careerId, timestamp } = action.payload;
      const mentorId = careerMentorMap[careerId] ?? state.mentor.id;
      const mentor = mentorPersonas.find((item) => item.id === mentorId) ?? state.mentor;
      const updatedEvents = withLimitedEvents([
        {
          id: createId(),
          label: `Pivoted to the ${careerId} path`,
          occurredAt: timestamp,
          type: "career"
        },
        ...state.platformEvents
      ]);

      return {
        ...state,
        player: {
          ...state.player,
          careerPath: careerId,
          mentorId: mentor.id
        },
        mentor,
        activeQuest: {
          ...state.activeQuest,
          suggestedDeck: CAREER_DECK_MAP[careerId] ?? state.activeQuest.suggestedDeck
        },
        platformEvents: updatedEvents,
        ai:
          state.player.mentorId !== mentor.id
            ? ensureAchievement(state.ai, ACHIEVEMENTS.MENTOR_SWITCH, timestamp)
            : state.ai
      };
    }
    case "SET_MENTOR": {
      const { mentorId, timestamp } = action.payload;
      const mentor = mentorPersonas.find((item) => item.id === mentorId);
      if (!mentor) return state;

      const updatedEvents = withLimitedEvents([
        {
          id: createId(),
          label: `Synced with mentor persona ${mentor.label}`,
          occurredAt: timestamp,
          type: "mentor"
        },
        ...state.platformEvents
      ]);

      return {
        ...state,
        player: {
          ...state.player,
          mentorId
        },
        mentor,
        platformEvents: updatedEvents,
        ai: ensureAchievement(state.ai, ACHIEVEMENTS.MENTOR_SWITCH, timestamp)
      };
    }
    case "LOG_EVENT": {
      return {
        ...state,
        platformEvents: withLimitedEvents([action.payload, ...state.platformEvents])
      };
    }
    case "INCREMENT_ENCOURAGEMENT": {
      const { timestamp } = action.payload;
      const newCount = state.ai.encouragementCount + 1;
      let metrics: AiMetricsState = {
        ...state.ai,
        encouragementCount: newCount,
        lastEncouragementAt: timestamp
      };

      if (newCount === 1) {
        metrics = ensureAchievement(metrics, ACHIEVEMENTS.FIRST_BOOST, timestamp);
      }
      if (newCount >= 3) {
        metrics = ensureAchievement(metrics, ACHIEVEMENTS.TRIPLE_BOOST, timestamp);
      }

      return {
        ...state,
        ai: metrics
      };
    }
    case "CACHE_RESPONSE": {
      return {
        ...state,
        ai: {
          ...state.ai,
          lastResponse: action.payload.response ?? null
        }
      };
    }
    case "RECORD_FALLBACK": {
      return {
        ...state,
        ai: {
          ...state.ai,
          offlineFallbackCount: state.ai.offlineFallbackCount + 1
        }
      };
    }
    case "LAUNCH_DECK": {
      const { deckId, timestamp } = action.payload;
      const deck = state.spellbook.decks[deckId];
      if (!deck) return state;

      return {
        ...state,
        spellbook: {
          activeDeck: deckId,
          decks: {
            ...state.spellbook.decks,
            [deckId]: {
              ...deck,
              lastLaunchedAt: timestamp
            }
          }
        },
        ai: ensureAchievement(state.ai, ACHIEVEMENTS.SPELLBOOK_SYNC, timestamp)
      };
    }
    case "UPDATE_WELLBEING": {
      return {
        ...state,
        wellbeing: {
          ...state.wellbeing,
          ...action.payload,
          lastCheckIn: action.payload.lastCheckIn ?? state.wellbeing.lastCheckIn
        }
      };
    }
    case "RECORD_QUICK_ACTION": {
      return {
        ...state,
        ai: {
          ...state.ai,
          quickActions: [action.payload, ...state.ai.quickActions].slice(0, 10)
        }
      };
    }
    case "UPDATE_QUEST": {
      return {
        ...state,
        activeQuest: {
          ...state.activeQuest,
          ...action.payload
        }
      };
    }
    default:
      return state;
  }
};

const derivePromptContext = (state: GameState): PixelSagePromptContext => ({
  player: {
    name: state.player.name,
    careerPath: state.player.careerPath,
    level: state.player.level,
    rankTitle: state.player.rankTitle,
    strengths: state.player.strengths
  },
  mentor: state.mentor,
  quest: {
    id: state.activeQuest.id,
    title: state.activeQuest.title,
    summary: state.activeQuest.summary,
    objective: state.activeQuest.objective,
    progress: state.activeQuest.progress,
    reward: state.activeQuest.reward,
    milestone: state.activeQuest.milestone,
    powerUps: state.activeQuest.powerUps,
    risks: state.activeQuest.risks,
    suggestedDeck: state.activeQuest.suggestedDeck
  },
  wellbeing: {
    mood: state.wellbeing.mood,
    energy: state.wellbeing.energy,
    focus: state.wellbeing.focus,
    stressLevel: state.wellbeing.stressLevel,
    affirmation: state.wellbeing.affirmation,
    lastCheckIn: state.wellbeing.lastCheckIn
  },
  recentEvents: state.platformEvents.map((event) => ({
    id: event.id,
    label: event.label,
    occurredAt: event.occurredAt
  })),
  encouragement: {
    totalEncouragements: state.ai.encouragementCount,
    lastEncouragementAt: state.ai.lastEncouragementAt,
    achievementBadges: state.ai.achievements.map((achievement) => achievement.id)
  }
});

interface GameStoreContextValue {
  state: GameState;
  promptContext: PixelSagePromptContext;
  mentorOptions: MentorPersona[];
  quickActions: QuickActionPreset[];
  setCareerPath: (careerId: string) => void;
  setMentorPersona: (mentorId: string) => void;
  recordEncouragement: () => void;
  cacheTutorResponse: (response: string | null) => void;
  logPlatformEvent: (label: string, type?: string) => void;
  launchSpellbookDeck: (deckId: string) => void;
  recordQuickAction: (actionId: string) => void;
  updateWellbeing: (payload: Partial<WellbeingState>) => void;
  recordFallback: () => void;
}

const GameStoreContext = createContext<GameStoreContextValue | undefined>(undefined);

export const GameStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (state.ai.lastResponse) {
      window.localStorage.setItem("pixel-sage-last-answer", state.ai.lastResponse);
    } else {
      window.localStorage.removeItem("pixel-sage-last-answer");
    }
  }, [state.ai.lastResponse]);

  const setCareerPath = useCallback((careerId: string) => {
    dispatch({ type: "SET_CAREER", payload: { careerId, timestamp: formatISO(new Date()) } });
  }, []);

  const setMentorPersona = useCallback((mentorId: string) => {
    dispatch({ type: "SET_MENTOR", payload: { mentorId, timestamp: formatISO(new Date()) } });
  }, []);

  const recordEncouragement = useCallback(() => {
    dispatch({ type: "INCREMENT_ENCOURAGEMENT", payload: { timestamp: formatISO(new Date()) } });
  }, []);

  const cacheTutorResponse = useCallback((response: string | null) => {
    dispatch({ type: "CACHE_RESPONSE", payload: { response } });
  }, []);

  const logPlatformEvent = useCallback((label: string, type = "system") => {
    dispatch({
      type: "LOG_EVENT",
      payload: {
        id: createId(),
        label,
        occurredAt: formatISO(new Date()),
        type
      }
    });
  }, []);

  const launchSpellbookDeck = useCallback((deckId: string) => {
    dispatch({ type: "LAUNCH_DECK", payload: { deckId, timestamp: formatISO(new Date()) } });
  }, []);

  const recordQuickAction = useCallback((actionId: string) => {
    dispatch({
      type: "RECORD_QUICK_ACTION",
      payload: {
        id: createId(),
        actionId,
        occurredAt: formatISO(new Date())
      }
    });
  }, []);

  const updateWellbeing = useCallback((payload: Partial<WellbeingState>) => {
    dispatch({ type: "UPDATE_WELLBEING", payload });
  }, []);

  const recordFallback = useCallback(() => {
    dispatch({ type: "RECORD_FALLBACK" });
  }, []);

  const promptContext = useMemo(() => derivePromptContext(state), [state]);

  const value = useMemo<GameStoreContextValue>(
    () => ({
      state,
      promptContext,
      mentorOptions: mentorPersonas,
      quickActions: quickActionPresets,
      setCareerPath,
      setMentorPersona,
      recordEncouragement,
      cacheTutorResponse,
      logPlatformEvent,
      launchSpellbookDeck,
      recordQuickAction,
      updateWellbeing,
      recordFallback
    }),
    [
      state,
      promptContext,
      setCareerPath,
      setMentorPersona,
      recordEncouragement,
      cacheTutorResponse,
      logPlatformEvent,
      launchSpellbookDeck,
      recordQuickAction,
      updateWellbeing,
      recordFallback
    ]
  );

  return <GameStoreContext.Provider value={value}>{children}</GameStoreContext.Provider>;
};

export const useGameStore = () => {
  const context = useContext(GameStoreContext);
  if (!context) {
    throw new Error("useGameStore must be used within a GameStoreProvider");
  }
  return context;
};

export type { GameState };
export { derivePromptContext };

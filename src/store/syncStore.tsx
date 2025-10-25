import React from "react";

import {
  fetchIRLEvents,
  fetchUpcomingGoals,
  type SyncEvent,
  type SyncGoal,
} from "@/services/syncEngine";
import { toast } from "@/components/ui/use-toast";

export type QuestCategory = "academic" | "focus" | "wellness" | "teamwork";
export type QuestStatus = "pending" | "in-progress" | "completed";

export interface Quest {
  id: string;
  name: string;
  description: string;
  category: QuestCategory;
  status: QuestStatus;
  progress: number;
  reward: string;
  linkedEventTypes: SyncEvent["type"][];
  lastUpdated?: string;
}

interface WorldObstacle {
  id: string;
  name: string;
  description: string;
  cleared: boolean;
  clearedAt?: string;
}

interface WorldBoss {
  id: string;
  name: string;
  description: string;
  defeated: boolean;
  defeatedAt?: string;
}

interface WorldState {
  obstacles: WorldObstacle[];
  bosses: WorldBoss[];
  unlockedPaths: string[];
}

interface MoodState {
  streak: number;
  status: "steady" | "glowing" | "charged";
  lastUpdated?: string;
}

export interface SyncLogEntry {
  id: string;
  eventId: string;
  title: string;
  timestamp: string;
  effects: string[];
  source: "api" | "mock";
}

interface SyncState {
  syncing: boolean;
  lastSyncAt: string | null;
  syncError: string | null;
  usingMockData: boolean;
  autoSyncInterval: number;
  quests: Quest[];
  world: WorldState;
  inventory: string[];
  mood: MoodState;
  syncLog: SyncLogEntry[];
  upcomingGoals: SyncGoal[];
}

interface SyncContextValue extends SyncState {
  syncProgress: (options?: { silent?: boolean }) => Promise<void>;
  setAutoSyncInterval: (interval: number) => void;
}

const MAX_LOG_ENTRIES = 20;
const BRIDGE_SCORE_THRESHOLD = 85;
const FOCUS_TARGET_MINUTES = 45;
const WELLNESS_TARGET_STREAK = 7;

const SyncContext = React.createContext<SyncContextValue | undefined>(undefined);

const createBaseQuests = (): Quest[] => [
  {
    id: "quest-logic-bridge",
    name: "Repair the Logic Bridge",
    description: "Ace your next math assessment to rebuild the bridge to Math Mountain.",
    category: "academic",
    status: "pending",
    progress: 0,
    reward: "Unlocks the Logic Bridge",
    linkedEventTypes: ["grade"],
  },
  {
    id: "quest-focus-fog",
    name: "Clear the Focus Forest",
    description: "Log at least 45 minutes of deep work to sweep away the focus fog.",
    category: "focus",
    status: "pending",
    progress: 0,
    reward: "Reveals a shortcut through Focus Forest",
    linkedEventTypes: ["focus-session"],
  },
  {
    id: "quest-mood-dragon",
    name: "Calm the Mood Dragon",
    description: "Maintain a multi-day wellness streak to soothe the Mood Dragon.",
    category: "wellness",
    status: "pending",
    progress: 0,
    reward: "Unlocks the Mood Dragon's blessing",
    linkedEventTypes: ["wellness"],
  },
  {
    id: "quest-team-flare",
    name: "Ignite the Team Beacon",
    description: "Collaborate on a group project to light the teamwork beacon.",
    category: "teamwork",
    status: "pending",
    progress: 0,
    reward: "Opens the Team Gate to Co-Op Caverns",
    linkedEventTypes: ["team-project"],
  },
];

const createInitialWorld = (): WorldState => ({
  obstacles: [
    {
      id: "logic-bridge",
      name: "Logic Bridge",
      description: "A collapsed bridge blocks the path to Math Mountain.",
      cleared: false,
    },
    {
      id: "focus-fog",
      name: "Focus Forest Fog",
      description: "Dense fog hides the shortcut across Focus Forest.",
      cleared: false,
    },
    {
      id: "team-gate",
      name: "Team Gate",
      description: "A sealed gate responds to coordinated teamwork.",
      cleared: false,
    },
  ],
  bosses: [
    {
      id: "mood-dragon",
      name: "Mood Dragon",
      description: "A majestic dragon whose mood mirrors your wellness streak.",
      defeated: false,
    },
  ],
  unlockedPaths: [],
});

const createInitialState = (): SyncState => ({
  syncing: false,
  lastSyncAt: null,
  syncError: null,
  usingMockData: false,
  autoSyncInterval: 120_000,
  quests: createBaseQuests(),
  world: createInitialWorld(),
  inventory: [],
  mood: {
    streak: 0,
    status: "steady",
  },
  syncLog: [],
  upcomingGoals: [],
});

type DraftState = {
  quests: Quest[];
  world: WorldState;
  inventory: string[];
  mood: MoodState;
};

type NotificationPayload = {
  title: string;
  description: string;
};

interface ReconcileContext {
  eventSource: "api" | "mock";
  goalSource: "api" | "mock";
  errorMessage?: string;
}

interface ReconcileResult {
  state: SyncState;
  notifications: NotificationPayload[];
}

const findQuest = (quests: Quest[], questId: string) =>
  quests.find((quest) => quest.id === questId);

const findObstacle = (obstacles: WorldObstacle[], obstacleId: string) =>
  obstacles.find((obstacle) => obstacle.id === obstacleId);

const findBoss = (bosses: WorldBoss[], bossId: string) =>
  bosses.find((boss) => boss.id === bossId);

const applyEvent = (
  event: SyncEvent,
  previous: SyncState,
  draft: DraftState,
): string[] => {
  const effects: string[] = [];

  switch (event.type) {
    case "grade": {
      const quest = findQuest(draft.quests, "quest-logic-bridge");
      if (!quest) break;

      const previousQuest = findQuest(previous.quests, quest.id);
      const score = event.payload.score ?? 0;
      const success = event.payload.status === "success" || score >= BRIDGE_SCORE_THRESHOLD;

      if (success) {
        quest.progress = 100;
        quest.status = "completed";
        quest.lastUpdated = event.timestamp;

        if (previousQuest?.status !== "completed") {
          effects.push("Math Mountain bridge rebuilt after your math mastery!");
        }

        const obstacle = findObstacle(draft.world.obstacles, "logic-bridge");
        if (obstacle && !obstacle.cleared) {
          obstacle.cleared = true;
          obstacle.clearedAt = event.timestamp;
          effects.push("Logic Bridge is now traversable.");
        }

        if (!draft.world.unlockedPaths.includes("Logic Bridge")) {
          draft.world.unlockedPaths.push("Logic Bridge");
        }

        if (!draft.inventory.includes("Logic Bridge Blueprint")) {
          draft.inventory.push("Logic Bridge Blueprint");
        }
      } else if (score > 0) {
        const progress = Math.min(
          100,
          Math.max(quest.progress, Math.round((score / BRIDGE_SCORE_THRESHOLD) * 90)),
        );

        if (progress > quest.progress) {
          quest.progress = progress;
          quest.status = progress >= 100 ? "completed" : "in-progress";
          quest.lastUpdated = event.timestamp;

          if ((previousQuest?.progress ?? 0) !== progress) {
            effects.push(`Logic quest advanced to ${progress}%.`);
          }
        }
      }

      break;
    }

    case "focus-session": {
      const quest = findQuest(draft.quests, "quest-focus-fog");
      if (!quest) break;

      const previousQuest = findQuest(previous.quests, quest.id);
      const minutes = event.payload.durationMinutes ?? 0;
      const success = event.payload.status === "success" || minutes >= FOCUS_TARGET_MINUTES;

      if (success) {
        quest.progress = 100;
        quest.status = "completed";
        quest.lastUpdated = event.timestamp;

        if (previousQuest?.status !== "completed") {
          effects.push("Focus Forest fog cleared thanks to your deep work streak!");
        }

        const obstacle = findObstacle(draft.world.obstacles, "focus-fog");
        if (obstacle && !obstacle.cleared) {
          obstacle.cleared = true;
          obstacle.clearedAt = event.timestamp;
          effects.push("Focus Forest shortcut revealed.");
        }

        if (!draft.world.unlockedPaths.includes("Focus Forest Shortcut")) {
          draft.world.unlockedPaths.push("Focus Forest Shortcut");
        }

        if (!draft.inventory.includes("Focus Brew Elixir")) {
          draft.inventory.push("Focus Brew Elixir");
        }
      } else if (minutes > 0) {
        const progress = Math.min(
          99,
          Math.max(quest.progress, Math.round((minutes / FOCUS_TARGET_MINUTES) * 100)),
        );

        if (progress > quest.progress) {
          quest.progress = progress;
          quest.status = "in-progress";
          quest.lastUpdated = event.timestamp;

          if ((previousQuest?.progress ?? 0) !== progress) {
            effects.push(`Focus quest progressed to ${progress}%.`);
          }
        }
      }

      break;
    }

    case "wellness": {
      const quest = findQuest(draft.quests, "quest-mood-dragon");
      if (!quest) break;

      const previousQuest = findQuest(previous.quests, quest.id);
      const streak = event.payload.streakDays ?? draft.mood.streak;
      const success = event.payload.status === "success" || streak >= WELLNESS_TARGET_STREAK;

      if (streak > draft.mood.streak) {
        draft.mood.streak = streak;
        draft.mood.lastUpdated = event.timestamp;
        draft.mood.status = streak >= WELLNESS_TARGET_STREAK ? "charged" : "glowing";
        effects.push(`Mood streak increased to ${streak} days!`);
      }

      const progress = success
        ? 100
        : Math.min(99, Math.max(quest.progress, Math.round((streak / WELLNESS_TARGET_STREAK) * 100)));

      if (progress > quest.progress) {
        quest.progress = progress;
        quest.status = progress >= 100 ? "completed" : "in-progress";
        quest.lastUpdated = event.timestamp;
      }

      if (quest.status === "completed" && previousQuest?.status !== "completed") {
        const boss = findBoss(draft.world.bosses, "mood-dragon");
        if (boss && !boss.defeated) {
          boss.defeated = true;
          boss.defeatedAt = event.timestamp;
          effects.push("Mood Dragon has been soothed and the skies clear up!");
        }

        if (!draft.inventory.includes("Glowstone Charm")) {
          draft.inventory.push("Glowstone Charm");
        }
      } else if (progress > (previousQuest?.progress ?? 0)) {
        effects.push(`Wellness quest advanced to ${progress}%.`);
      }

      break;
    }

    case "team-project": {
      const quest = findQuest(draft.quests, "quest-team-flare");
      if (!quest) break;

      const previousQuest = findQuest(previous.quests, quest.id);
      const success = event.payload.status === "success" || (!!event.payload.teamMembers && event.payload.teamMembers.length > 0);

      if (success) {
        quest.progress = 100;
        quest.status = "completed";
        quest.lastUpdated = event.timestamp;

        if (previousQuest?.status !== "completed") {
          effects.push("Team beacon ignited after your group collaboration!");
        }

        const obstacle = findObstacle(draft.world.obstacles, "team-gate");
        if (obstacle && !obstacle.cleared) {
          obstacle.cleared = true;
          obstacle.clearedAt = event.timestamp;
          effects.push("Team Gate swung open revealing co-op challenges.");
        }

        if (!draft.world.unlockedPaths.includes("Team Gate")) {
          draft.world.unlockedPaths.push("Team Gate");
        }

        if (!draft.inventory.includes("Team Beacon")) {
          draft.inventory.push("Team Beacon");
        }
      } else {
        if (quest.progress < 75) {
          quest.progress = 75;
          quest.status = "in-progress";
          quest.lastUpdated = event.timestamp;
          effects.push("Team quest advanced with partial collaboration.");
        }
      }

      break;
    }

    default:
      break;
  }

  return effects;
};

const reconcileState = (
  previous: SyncState,
  events: SyncEvent[],
  goals: SyncGoal[],
  context: ReconcileContext,
): ReconcileResult => {
  const quests = previous.quests.map((quest) => ({ ...quest }));
  const world: WorldState = {
    obstacles: previous.world.obstacles.map((obstacle) => ({ ...obstacle })),
    bosses: previous.world.bosses.map((boss) => ({ ...boss })),
    unlockedPaths: [...previous.world.unlockedPaths],
  };
  const inventory = [...previous.inventory];
  const mood: MoodState = { ...previous.mood };

  const draft: DraftState = { quests, world, inventory, mood };
  const notifications: NotificationPayload[] = [];
  const existingEventIds = new Set(previous.syncLog.map((entry) => entry.eventId));
  const syncLog = [...previous.syncLog];

  events.forEach((event, index) => {
    if (existingEventIds.has(event.id)) {
      return;
    }

    const effects = applyEvent(event, previous, draft);

    if (effects.length > 0) {
      syncLog.unshift({
        id: `${event.id}-${Date.now()}-${index}`,
        eventId: event.id,
        title: event.title,
        timestamp: event.timestamp,
        effects,
        source: context.eventSource,
      });
      existingEventIds.add(event.id);

      notifications.push({
        title: event.title,
        description: effects.join(" "),
      });
    }
  });

  const usingMockData = context.eventSource === "mock" || context.goalSource === "mock";

  const nextState: SyncState = {
    ...previous,
    syncing: false,
    syncError: context.errorMessage ?? (usingMockData ? "Using mock sync data while the API is offline." : null),
    usingMockData,
    lastSyncAt: new Date().toISOString(),
    quests: draft.quests,
    world: {
      ...draft.world,
      unlockedPaths: Array.from(new Set(draft.world.unlockedPaths)),
    },
    inventory: Array.from(new Set(draft.inventory)),
    mood: draft.mood,
    syncLog: syncLog.slice(0, MAX_LOG_ENTRIES),
    upcomingGoals: goals,
  };

  return {
    state: nextState,
    notifications,
  };
};

export const SyncProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = React.useState<SyncState>(() => createInitialState());
  const isMounted = React.useRef(true);

  React.useEffect(() => () => {
    isMounted.current = false;
  }, []);

  const safeSetState = React.useCallback((updater: React.SetStateAction<SyncState>) => {
    if (!isMounted.current) return;
    setState(updater);
  }, []);

  const syncProgress = React.useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      safeSetState((previous) => ({ ...previous, syncing: true, syncError: previous.syncError }));

      try {
        const [eventResult, goalResult] = await Promise.all([
          fetchIRLEvents(),
          fetchUpcomingGoals(),
        ]);

        if (!isMounted.current) {
          return;
        }

        const fallbackMessages = [eventResult, goalResult]
          .filter((result) => result.source === "mock" && result.error)
          .map((result) => result.error as string);

        let notifications: NotificationPayload[] = [];

        safeSetState((previous) => {
          const { state: nextState, notifications: nextNotifications } = reconcileState(
            previous,
            eventResult.data,
            goalResult.data,
            {
              eventSource: eventResult.source,
              goalSource: goalResult.source,
              errorMessage: fallbackMessages.join(" \u2013 ") || undefined,
            },
          );
          notifications = nextNotifications;
          return nextState;
        });

        if (!silent && notifications.length > 0) {
          notifications.forEach((notification) => {
            toast({
              title: notification.title,
              description: notification.description,
            });
          });
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to sync progress right now.";

        console.error("Sync error", error);

        safeSetState((previous) => ({
          ...previous,
          syncing: false,
          syncError: message,
        }));

        if (!silent) {
          toast({
            title: "Sync failed",
            description: message,
          });
        }
      }
    },
    [safeSetState],
  );

  const setAutoSyncInterval = React.useCallback(
    (interval: number) => {
      safeSetState((previous) => ({ ...previous, autoSyncInterval: interval }));
    },
    [safeSetState],
  );

  React.useEffect(() => {
    syncProgress({ silent: true });
  }, [syncProgress]);

  const autoSyncInterval = state.autoSyncInterval;

  React.useEffect(() => {
    if (typeof window === "undefined" || !autoSyncInterval) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      syncProgress({ silent: true });
    }, autoSyncInterval);

    return () => window.clearInterval(intervalId);
  }, [autoSyncInterval, syncProgress]);

  const contextValue = React.useMemo<SyncContextValue>(
    () => ({
      ...state,
      syncProgress,
      setAutoSyncInterval,
    }),
    [state, syncProgress, setAutoSyncInterval],
  );

  return <SyncContext.Provider value={contextValue}>{children}</SyncContext.Provider>;
};

export const useSync = (): SyncContextValue => {
  const context = React.useContext(SyncContext);
  if (!context) {
    throw new Error("useSync must be used within a SyncProvider");
  }
  return context;
};

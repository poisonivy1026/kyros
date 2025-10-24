import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { questDefinitions, achievementDefinitions } from "@/data/questData";
import { toast } from "@/hooks/use-toast";
import type {
  AchievementProgress,
  MicrogameResult,
  MicrogameSession,
  QuestDefinition,
  QuestInstance,
  QuestObjectiveInstance,
  QuestStatus,
} from "@/types/quest";
import { QuestHud } from "@/components/QuestHud";
import { QuestMicrogameOverlay } from "@/components/QuestMicrogameOverlay";

const QuestContext = createContext<QuestContextValue | undefined>(undefined);

const xpForLevel = (level: number): number => {
  const base = 220;
  const growth = 140;
  return Math.round(base + growth * Math.pow(level, 1.15));
};

const instantiateQuest = (definition: QuestDefinition, status: QuestStatus): QuestInstance => ({
  ...definition,
  status,
  objectives: definition.objectives.map((objective) => ({
    ...objective,
    progress: 0,
    completed: false,
  })),
  startedAt: status === "active" ? Date.now() : undefined,
  completedAt: undefined,
});

const sortQuests = (quests: QuestInstance[]): QuestInstance[] =>
  quests
    .slice()
    .sort((a, b) => {
      const orderDiff = (a.order ?? 999) - (b.order ?? 999);
      if (orderDiff !== 0) {
        return orderDiff;
      }
      return a.title.localeCompare(b.title);
    });

interface QuestState {
  level: number;
  xpIntoLevel: number;
  xpForCurrentLevel: number;
  totalXp: number;
  activeQuests: QuestInstance[];
  lockedQuests: QuestInstance[];
  completedQuests: QuestInstance[];
  achievements: AchievementProgress[];
  unlockedDowntime: string[];
  unlockedItems: string[];
}

interface AchievementEventResult {
  list: AchievementProgress[];
  bonusXp: number;
  changed: boolean;
}

const applyAchievementEvent = (
  achievements: AchievementProgress[],
  eventId: string,
  amount: number,
  effects: Array<() => void>,
): AchievementEventResult => {
  if (amount <= 0) {
    return { list: achievements, bonusXp: 0, changed: false };
  }

  let changed = false;
  let bonusXp = 0;

  const updated = achievements.map((achievement) => {
    if (achievement.eventId !== eventId) {
      return achievement;
    }

    if (achievement.unlocked && achievement.progress >= achievement.threshold) {
      return achievement;
    }

    const newProgress = Math.min(achievement.threshold, achievement.progress + amount);
    const progressChanged = newProgress !== achievement.progress;
    const unlockedNow = !achievement.unlocked && newProgress >= achievement.threshold;

    if (progressChanged) {
      changed = true;
    }

    if (unlockedNow) {
      changed = true;
      const xpReward = achievement.xpReward ?? 0;
      if (xpReward > 0) {
        bonusXp += xpReward;
      }
      effects.push(() =>
        toast({
          title: `Achievement unlocked: ${achievement.title}`,
          description: `${achievement.description}${xpReward ? ` (+${xpReward} XP)` : ""}`,
        }),
      );
    }

    if (progressChanged || unlockedNow) {
      return {
        ...achievement,
        progress: newProgress,
        unlocked: unlockedNow ? true : achievement.unlocked,
        unlockedAt: unlockedNow ? Date.now() : achievement.unlockedAt,
      };
    }

    return achievement;
  });

  return { list: updated, bonusXp, changed };
};

const applyXpGain = (state: QuestState, xpGain: number, effects: Array<() => void>): QuestState => {
  if (xpGain <= 0) {
    return state;
  }

  let level = state.level;
  let xpIntoLevel = state.xpIntoLevel + xpGain;
  let xpForCurrentLevel = state.xpForCurrentLevel;
  let totalXp = state.totalXp + xpGain;

  while (xpIntoLevel >= xpForCurrentLevel) {
    xpIntoLevel -= xpForCurrentLevel;
    level += 1;
    xpForCurrentLevel = xpForLevel(level);
    const newLevel = level;
    effects.push(() =>
      toast({
        title: "Level up!",
        description: `You reached level ${newLevel}.`,
      }),
    );
  }

  return {
    ...state,
    level,
    xpIntoLevel,
    xpForCurrentLevel,
    totalXp,
  };
};

const initialAchievements: AchievementProgress[] = achievementDefinitions.map((achievement) => ({
  ...achievement,
  progress: 0,
  unlocked: false,
  unlockedAt: undefined,
}));

const initialActive: QuestInstance[] = [];
const initialLocked: QuestInstance[] = [];

questDefinitions.forEach((definition) => {
  const prerequisites = definition.prerequisites ?? [];
  const prerequisitesMet = prerequisites.length === 0;

  if (definition.autoActivate && prerequisitesMet) {
    initialActive.push(instantiateQuest(definition, "active"));
  } else {
    initialLocked.push(instantiateQuest(definition, "locked"));
  }
});

const initialState: QuestState = {
  level: 1,
  xpIntoLevel: 0,
  xpForCurrentLevel: xpForLevel(1),
  totalXp: 0,
  activeQuests: sortQuests(initialActive),
  lockedQuests: sortQuests(initialLocked),
  completedQuests: [],
  achievements: initialAchievements,
  unlockedDowntime: [],
  unlockedItems: [],
};

interface QuestContextValue extends QuestState {
  completedQuestIds: string[];
  recordEvent: (eventId: string, amount?: number) => void;
  startQuest: (questId: string) => void;
  resetDailyQuests: () => void;
  launchObjectiveMicrogame: (questId: string, objectiveId: string) => void;
  resolveMicrogame: (result: MicrogameResult) => void;
  cancelMicrogame: () => void;
  activeMicrogame: MicrogameSession | null;
}

export const QuestProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<QuestState>(initialState);
  const [activeMicrogame, setActiveMicrogame] = useState<MicrogameSession | null>(null);

  const recordEvent = useCallback((eventId: string, amount = 1) => {
    if (!eventId || amount <= 0) {
      return;
    }

    const effects: Array<() => void> = [];

    setState((prev) => {
      let stateChanged = false;
      let xpGain = 0;

      const updatedActive: QuestInstance[] = [];
      const newlyCompleted: QuestInstance[] = [];
      const unlockedDowntimeSet = new Set(prev.unlockedDowntime);
      const unlockedItemsSet = new Set(prev.unlockedItems);

      prev.activeQuests.forEach((quest) => {
        let objectiveAffected = false;

        const updatedObjectives: QuestObjectiveInstance[] = quest.objectives.map((objective) => {
          if (objective.eventId !== eventId || objective.completed) {
            return objective;
          }

          objectiveAffected = true;
          stateChanged = true;

          const newProgress = Math.min(objective.target, objective.progress + amount);
          const completed = newProgress >= objective.target;

          if (newProgress !== objective.progress || completed !== objective.completed) {
            return {
              ...objective,
              progress: newProgress,
              completed,
            };
          }

          return objective;
        });

        if (!objectiveAffected) {
          updatedActive.push(quest);
          return;
        }

        const questComplete = updatedObjectives.every((objective) => objective.completed);
        if (questComplete) {
          const questDowntimeUnlocks: string[] = [];
          const questItemUnlocks: string[] = [];

          const completedQuest: QuestInstance = {
            ...quest,
            objectives: updatedObjectives,
            status: "completed",
            completedAt: Date.now(),
          };

          (completedQuest.reward.downtimeUnlocks ?? []).forEach((unlock) => {
            if (!unlockedDowntimeSet.has(unlock)) {
              unlockedDowntimeSet.add(unlock);
              questDowntimeUnlocks.push(unlock);
            }
          });

          (completedQuest.reward.items ?? []).forEach((item) => {
            if (!unlockedItemsSet.has(item)) {
              unlockedItemsSet.add(item);
              questItemUnlocks.push(item);
            }
          });

          xpGain += completedQuest.reward.xp;
          newlyCompleted.push(completedQuest);

          const downtimeNote = questDowntimeUnlocks.length
            ? ` Downtime unlocked: ${questDowntimeUnlocks.join(", ")}.`
            : "";
          const itemNote = questItemUnlocks.length
            ? ` Items unlocked: ${questItemUnlocks.join(", ")}.`
            : "";

          effects.push(() =>
            toast({
              title: `${completedQuest.title} complete!`,
              description: `You gained ${completedQuest.reward.xp} XP.${downtimeNote}${itemNote}`,
            }),
          );
        } else {
          updatedActive.push({
            ...quest,
            objectives: updatedObjectives,
          });
        }
      });

      const achievementEventResult = applyAchievementEvent(prev.achievements, eventId, amount, effects);
      let achievements = achievementEventResult.list;
      if (achievementEventResult.changed) {
        stateChanged = true;
      }
      xpGain += achievementEventResult.bonusXp;

      if (newlyCompleted.length > 0) {
        const questCompletionAchievement = applyAchievementEvent(
          achievements,
          "quest_completed",
          newlyCompleted.length,
          effects,
        );
        achievements = questCompletionAchievement.list;
        if (questCompletionAchievement.changed) {
          stateChanged = true;
        }
        xpGain += questCompletionAchievement.bonusXp;
      }

      if (!stateChanged && newlyCompleted.length === 0 && xpGain === 0) {
        return prev;
      }

      const completedQuests = [...prev.completedQuests, ...newlyCompleted];
      const completedIds = new Set(completedQuests.map((quest) => quest.id));

      const activated: QuestInstance[] = [];
      const remainingLocked: QuestInstance[] = [];

      prev.lockedQuests.forEach((quest) => {
        const prerequisites = quest.prerequisites ?? [];
        const prerequisitesMet = prerequisites.every((id) => completedIds.has(id));

        if (prerequisitesMet && quest.autoActivate) {
          activated.push({
            ...quest,
            status: "active",
            objectives: quest.objectives.map((objective) => ({
              ...objective,
              progress: 0,
              completed: false,
            })),
            startedAt: Date.now(),
            completedAt: undefined,
          });
          stateChanged = true;
        } else {
          remainingLocked.push(quest);
        }
      });

      const baseState: QuestState = {
        ...prev,
        activeQuests: sortQuests([...updatedActive, ...activated]),
        lockedQuests: sortQuests(remainingLocked),
        completedQuests,
        achievements,
        unlockedDowntime: Array.from(unlockedDowntimeSet),
        unlockedItems: Array.from(unlockedItemsSet),
      };

      return applyXpGain(baseState, xpGain, effects);
    });

    effects.forEach((effect) => effect());
  }, []);

  const startQuest = useCallback((questId: string) => {
    setState((prev) => {
      const questIndex = prev.lockedQuests.findIndex((quest) => quest.id === questId);
      if (questIndex === -1) {
        return prev;
      }

      const completedIds = new Set(prev.completedQuests.map((quest) => quest.id));
      const quest = prev.lockedQuests[questIndex];
      const prerequisites = quest.prerequisites ?? [];
      const prerequisitesMet = prerequisites.every((id) => completedIds.has(id));

      if (!prerequisitesMet) {
        return prev;
      }

      const unlockedQuest: QuestInstance = {
        ...quest,
        status: "active",
        objectives: quest.objectives.map((objective) => ({
          ...objective,
          progress: 0,
          completed: false,
        })),
        startedAt: Date.now(),
        completedAt: undefined,
      };

      const remainingLocked = [...prev.lockedQuests];
      remainingLocked.splice(questIndex, 1);

      return {
        ...prev,
        activeQuests: sortQuests([...prev.activeQuests, unlockedQuest]),
        lockedQuests: sortQuests(remainingLocked),
      };
    });
  }, []);

  const resetDailyQuests = useCallback(() => {
    const now = Date.now();
    setState((prev) => {
      const reactivated: QuestInstance[] = [];

      const completedQuests = prev.completedQuests.filter((quest) => {
        if (quest.repeatable === "daily") {
          reactivated.push({
            ...quest,
            status: "active",
            objectives: quest.objectives.map((objective) => ({
              ...objective,
              progress: 0,
              completed: false,
            })),
            completedAt: undefined,
            startedAt: now,
          });
          return false;
        }
        return true;
      });

      const activeQuests = prev.activeQuests.map((quest) => {
        if (quest.repeatable === "daily") {
          return {
            ...quest,
            objectives: quest.objectives.map((objective) => ({
              ...objective,
              progress: 0,
              completed: false,
            })),
            startedAt: now,
          };
        }
        return quest;
      });

      const lockedQuests: QuestInstance[] = [];
      prev.lockedQuests.forEach((quest) => {
        if (quest.repeatable === "daily" && quest.autoActivate) {
          reactivated.push({
            ...quest,
            status: "active",
            objectives: quest.objectives.map((objective) => ({
              ...objective,
              progress: 0,
              completed: false,
            })),
            startedAt: now,
            completedAt: undefined,
          });
        } else {
          lockedQuests.push(quest);
        }
      });

      return {
        ...prev,
        activeQuests: sortQuests([...activeQuests, ...reactivated]),
        completedQuests,
        lockedQuests: sortQuests(lockedQuests),
      };
    });
  }, []);

  const launchObjectiveMicrogame = useCallback(
    (questId: string, objectiveId: string) => {
      setActiveMicrogame(() => {
        const quest = state.activeQuests.find((q) => q.id === questId);
        if (!quest) {
          return null;
        }

        const objective = quest.objectives.find((obj) => obj.id === objectiveId);
        if (!objective || !objective.microgame || objective.completed) {
          return null;
        }

        return {
          questId,
          objectiveId,
          eventId: objective.eventId,
          questTitle: quest.title,
          objectiveLabel: objective.label,
          config: objective.microgame,
        };
      });
    },
    [state.activeQuests],
  );

  const resolveMicrogame = useCallback(
    (result: MicrogameResult) => {
      setActiveMicrogame((session) => {
        if (!session) {
          return null;
        }

        if (result === "success") {
          recordEvent(session.eventId, 1);
        }

        return null;
      });
    },
    [recordEvent],
  );

  const cancelMicrogame = useCallback(() => {
    setActiveMicrogame(null);
  }, []);

  const completedQuestIds = useMemo(
    () => state.completedQuests.map((quest) => quest.id),
    [state.completedQuests],
  );

  const contextValue = useMemo<QuestContextValue>(
    () => ({
      level: state.level,
      xpIntoLevel: state.xpIntoLevel,
      xpForCurrentLevel: state.xpForCurrentLevel,
      totalXp: state.totalXp,
      activeQuests: state.activeQuests,
      lockedQuests: state.lockedQuests,
      completedQuests: state.completedQuests,
      achievements: state.achievements,
      unlockedDowntime: state.unlockedDowntime,
      unlockedItems: state.unlockedItems,
      completedQuestIds,
      recordEvent,
      startQuest,
      resetDailyQuests,
      launchObjectiveMicrogame,
      resolveMicrogame,
      cancelMicrogame,
      activeMicrogame,
    }),
    [
      state.level,
      state.xpIntoLevel,
      state.xpForCurrentLevel,
      state.totalXp,
      state.activeQuests,
      state.lockedQuests,
      state.completedQuests,
      state.achievements,
      state.unlockedDowntime,
      state.unlockedItems,
      completedQuestIds,
      recordEvent,
      startQuest,
      resetDailyQuests,
      launchObjectiveMicrogame,
      resolveMicrogame,
      cancelMicrogame,
      activeMicrogame,
    ],
  );

  return (
    <QuestContext.Provider value={contextValue}>
      {children}
      <QuestHud />
      <QuestMicrogameOverlay
        session={activeMicrogame}
        onResolve={resolveMicrogame}
        onClose={cancelMicrogame}
      />
    </QuestContext.Provider>
  );
};

export const useQuest = (): QuestContextValue => {
  const context = useContext(QuestContext);
  if (!context) {
    throw new Error("useQuest must be used within a QuestProvider");
  }
  return context;
};

export type { QuestContextValue };

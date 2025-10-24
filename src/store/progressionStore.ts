import { create } from 'zustand';

import type { ActiveQuest, QuestDifficulty } from '@/game/types';

export interface AchievementState {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

interface ProgressionState {
  achievements: Record<string, AchievementState>;
  activeQuests: ActiveQuest[];
  unlockAchievement: (id: string) => void;
  setAchievementUnlocked: (id: string, unlocked: boolean) => void;
  addQuest: (quest: ActiveQuest) => void;
  removeQuest: (id: string) => void;
}

const buildActiveQuest = (
  id: string,
  title: string,
  levelId: string,
  objective: string,
  difficulty: QuestDifficulty,
): ActiveQuest => ({ id, title, levelId, objective, difficulty });

export const useProgressionStore = create<ProgressionState>((set, get) => ({
  achievements: {
    forest_initiate: {
      id: 'forest_initiate',
      name: 'Forest Initiate',
      description: 'Complete the onboarding journey with Kyros.',
      unlocked: true,
    },
    math_apprentice: {
      id: 'math_apprentice',
      name: 'Math Apprentice',
      description: 'Master the foundations in Math Mountain.',
      unlocked: true,
    },
    focus_mind: {
      id: 'focus_mind',
      name: 'Focused Mind',
      description: 'Unlock mindful breathing techniques.',
      unlocked: true,
    },
    dragon_sigil: {
      id: 'dragon_sigil',
      name: 'Dragon Sigil',
      description: 'Earn the trust of the elder wyrm guardians.',
      unlocked: false,
    },
  },
  activeQuests: [
    buildActiveQuest(
      'quest_forest_intro',
      'Gather Firefly Sparks',
      'enchanted-forest',
      'Collect three glows atop the mossy platforms.',
      'easy',
    ),
    buildActiveQuest(
      'quest_math_crystals',
      'Prime Crystal Calibration',
      'math-mountain',
      'Activate the prime-number pedestals across the ridge.',
      'normal',
    ),
    buildActiveQuest(
      'quest_focus_breath',
      'Breathing Interval',
      'focus-fields',
      'Hold a mindful perch for ten seconds without moving.',
      'easy',
    ),
  ],
  unlockAchievement: (id) =>
    set((state) => {
      const current = state.achievements[id];
      if (!current || current.unlocked) {
        return state;
      }

      return {
        achievements: {
          ...state.achievements,
          [id]: { ...current, unlocked: true },
        },
      };
    }),
  setAchievementUnlocked: (id, unlocked) =>
    set((state) => {
      const current = state.achievements[id];
      if (!current) {
        return state;
      }

      return {
        achievements: {
          ...state.achievements,
          [id]: { ...current, unlocked },
        },
      };
    }),
  addQuest: (quest) => set((state) => ({ activeQuests: [...state.activeQuests, quest] })),
  removeQuest: (id) => set((state) => ({ activeQuests: state.activeQuests.filter((quest) => quest.id !== id) })),
}));

export const selectAchievements = (state: ProgressionState) => state.achievements;
export const selectActiveQuests = (state: ProgressionState) => state.activeQuests;

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  AvatarAppearance,
  AssessmentResults,
  CareerPath,
  ChatMessage,
  CoOpParty,
  GameDataState,
  InventoryItem,
  MicrogameProgress,
  Quest,
  WellbeingEntry,
  WorldNode,
} from "@/types/game";

const initialGameData: GameDataState = {
  profile: {
    id: "player-kyros",
    name: "Scholar",
    level: 5,
    xp: 1250,
    xpToLevel: 1500,
    lifetimeXp: 1250,
    streak: 7,
    subjectsMastered: 8,
    completedMissions: 12,
    selectedCareerId: "creative-coder",
    mentorId: "mentor-aurora",
    lastLogin: new Date().toISOString(),
  },
  careerPaths: [
    {
      id: "creative-coder",
      title: "Creative Coder",
      theme: "Logic Mountains",
      description: "Blend storytelling and technology to craft immersive experiences.",
      focusAreas: ["Game Design", "Interactive Media", "Story Systems"],
      unlocked: true,
      progress: 65,
      nextMilestone: "Prototype a branching narrative quest",
    },
    {
      id: "wellbeing-architect",
      title: "Wellbeing Architect",
      theme: "Harmony Grove",
      description: "Design programs that nurture community wellbeing and resilience.",
      focusAreas: ["Positive Psychology", "Community Design", "Mindful Technology"],
      unlocked: false,
      progress: 20,
      nextMilestone: "Interview a wellbeing mentor",
    },
  ],
  mentor: {
    id: "mentor-aurora",
    name: "Aurora",
    title: "Navigator of Possibilities",
    specialties: ["Creative Careers", "Systems Thinking", "Purposeful Learning"],
    catchPhrase: "Let's turn your curiosity into a quest!",
    mood: "encouraging",
    avatar: "🌌",
  },
  avatar: {
    bodyType: "default",
    skinTone: "light",
    hairStyle: "short",
    hairColor: "brown",
    eyeStyle: "normal",
    eyeColor: "brown",
    outfit: "casual",
    accessory: "none",
    personality: "motivator",
  },
  quests: [
    {
      id: "quest-1",
      title: "Complete Math Quiz",
      description: "Finish the daily adaptive math challenge.",
      status: "active",
      progress: 80,
      reward: "Pixel Tokens",
      xpReward: 50,
      theme: "Logic Mountains",
      dueDate: new Date().toISOString(),
    },
    {
      id: "quest-2",
      title: "History Deep Dive",
      description: "Study for the upcoming history narrative analysis.",
      status: "active",
      progress: 45,
      reward: "Lore Fragment",
      xpReward: 75,
      theme: "Chronicle Archives",
      dueDate: new Date().toISOString(),
    },
    {
      id: "quest-3",
      title: "Science Project Finish",
      description: "Submit the collaborative science project.",
      status: "completed",
      progress: 100,
      reward: "Innovation Badge",
      xpReward: 100,
      theme: "Quantum Workshop",
      dueDate: new Date().toISOString(),
    },
    {
      id: "quest-4",
      title: "Practice Piano",
      description: "Maintain your creative flow with a 20 minute session.",
      status: "active",
      progress: 30,
      reward: "Harmony Notes",
      xpReward: 40,
      theme: "Melody Isles",
      dueDate: new Date().toISOString(),
    },
  ],
  achievements: [
    {
      id: "achievement-1",
      title: "First Steps",
      description: "Complete your first lesson",
      unlocked: true,
      unlockedAt: new Date().toISOString(),
      points: 10,
    },
    {
      id: "achievement-2",
      title: "Streak Master",
      description: "7-day learning streak",
      unlocked: true,
      unlockedAt: new Date().toISOString(),
      points: 25,
    },
    {
      id: "achievement-3",
      title: "Math Wizard",
      description: "Master level 3 in Mathematics",
      unlocked: true,
      unlockedAt: new Date().toISOString(),
      points: 40,
    },
    {
      id: "achievement-4",
      title: "Knowledge Seeker",
      description: "Study 5 different subjects",
      unlocked: false,
      points: 30,
    },
  ],
  inventory: [
    {
      id: "item-1",
      name: "Pixel Potion",
      type: "consumable",
      rarity: "rare",
      quantity: 3,
      description: "Restores focus and grants bonus XP for the next activity.",
    },
    {
      id: "item-2",
      name: "Mentor Token",
      type: "currency",
      rarity: "common",
      quantity: 12,
      description: "Redeem for mentor insights and guidance quests.",
    },
    {
      id: "item-3",
      name: "Lore Compass",
      type: "artifact",
      rarity: "epic",
      quantity: 1,
      description: "Reveals hidden narrative paths in the World Map.",
    },
  ],
  worlds: [
    {
      id: "logic-mountains",
      name: "Logic Mountains",
      status: "unlocked",
      description: "Trek through puzzles and strategy quests to sharpen reasoning.",
      requirements: ["Reach Level 3"],
      connections: ["harmony-grove", "melody-isles"],
      reward: "Access to Advanced Logic Lab",
    },
    {
      id: "harmony-grove",
      name: "Harmony Grove",
      status: "locked",
      description: "Integrate wellbeing rituals into your daily learning adventures.",
      requirements: ["Complete Wellbeing Journal"],
      connections: ["logic-mountains"],
      reward: "Calm Focus Buff",
    },
    {
      id: "melody-isles",
      name: "Melody Isles",
      status: "completed",
      description: "Compose and perform creative projects that unlock story beats.",
      requirements: ["Finish Creative Questline"],
      connections: ["logic-mountains"],
      reward: "Orchestra Stage Event",
    },
  ],
  wellbeing: [
    {
      id: "wellbeing-1",
      date: new Date().toISOString(),
      mood: "energized",
      energy: 8,
      focus: 7,
      notes: "Felt inspired after collaborating with the party!",
    },
    {
      id: "wellbeing-2",
      date: new Date(Date.now() - 86400000).toISOString(),
      mood: "balanced",
      energy: 6,
      focus: 8,
      notes: "Morning meditation kept me focused during the AHS test.",
    },
    {
      id: "wellbeing-3",
      date: new Date(Date.now() - 2 * 86400000).toISOString(),
      mood: "proud",
      energy: 7,
      focus: 7,
      notes: "Completed the science project with my team!",
    },
  ],
  party: {
    id: "party-aurora",
    name: "Aurora Collective",
    leaderId: "player-kyros",
    motto: "Curiosity is our compass",
    members: [
      {
        id: "player-kyros",
        name: "Scholar",
        role: "Strategist",
        isOnline: true,
        avatar: "🧠",
      },
      {
        id: "ally-lina",
        name: "Lina",
        role: "Creative Synthesizer",
        isOnline: false,
        avatar: "🎨",
      },
      {
        id: "ally-omar",
        name: "Omar",
        role: "Systems Builder",
        isOnline: true,
        avatar: "🛠️",
      },
    ],
  },
  microgames: [
    {
      id: "microgame-logic",
      name: "Logic Loop Dash",
      highScore: 14200,
      bestStreak: 12,
      lastPlayed: new Date().toISOString(),
      unlocked: true,
    },
    {
      id: "microgame-focus",
      name: "Focus Breathing",
      highScore: 8,
      bestStreak: 5,
      lastPlayed: new Date(Date.now() - 3600000).toISOString(),
      unlocked: true,
    },
    {
      id: "microgame-story",
      name: "Story Weaver",
      highScore: 0,
      bestStreak: 0,
      unlocked: false,
    },
  ],
  assessment: null,
  social: {
    chatPersona: "motivator",
    conversations: {},
    lastActiveChannel: "general",
  },
};

const noopStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
} as Storage;

const cloneGameData = (): GameDataState => {
  try {
    if (typeof structuredClone === "function") {
      return structuredClone(initialGameData);
    }
  } catch (error) {
    console.warn("structuredClone not available, falling back to JSON clone", error);
  }
  return JSON.parse(JSON.stringify(initialGameData)) as GameDataState;
};

const createId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 10);
};

export type GameStore = GameDataState & {
  hasHydrated: boolean;
  hydrateDefaults: () => void;
  resetGame: () => void;
  setHasHydrated: (value: boolean) => void;
  selectCareer: (careerId: string) => void;
  updateAvatar: (updates: Partial<AvatarAppearance>) => void;
  grantXP: (amount: number) => void;
  unlockWorld: (worldId: string) => void;
  completeQuest: (questId: string) => void;
  logMood: (entry: Omit<WellbeingEntry, "id"> & { id?: string }) => void;
  updateInventory: (
    itemId: string,
    quantityDelta: number,
    metadata?: Partial<InventoryItem>
  ) => void;
  setParty: (party: CoOpParty | null) => void;
  recordAssessment: (
    results: Omit<AssessmentResults, "completedAt"> & { completedAt?: string }
  ) => void;
  setChatPersona: (persona: string) => void;
  appendConversationMessage: (
    channel: string,
    message: Omit<ChatMessage, "id" | "timestamp"> & {
      id?: string;
      timestamp?: string;
    }
  ) => void;
  resetConversation: (channel: string) => void;
  getActiveQuests: () => Quest[];
  getCompletedQuests: () => Quest[];
  getUnlockedWorlds: () => WorldNode[];
  getConversation: (channel: string) => ChatMessage[];
  getLatestWellbeingEntry: () => WellbeingEntry | undefined;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...cloneGameData(),
      hasHydrated: false,
      hydrateDefaults: () => {
        const state = get();
        const defaults = cloneGameData();
        const updates: Partial<GameStore> = {};

        if (!state.careerPaths.length) {
          updates.careerPaths = defaults.careerPaths;
        }

        if (!state.inventory.length) {
          updates.inventory = defaults.inventory;
        }

        if (!state.quests.length) {
          updates.quests = defaults.quests;
        }

        if (!state.achievements.length) {
          updates.achievements = defaults.achievements;
        }

        if (!state.worlds.length) {
          updates.worlds = defaults.worlds;
        }

        if (!state.wellbeing.length) {
          updates.wellbeing = defaults.wellbeing;
        }

        if (!state.microgames.length) {
          updates.microgames = defaults.microgames;
        }

        if (
          typeof state.profile.lifetimeXp === "undefined" ||
          typeof state.profile.xpToLevel === "undefined" ||
          typeof state.profile.completedMissions === "undefined"
        ) {
          updates.profile = { ...defaults.profile, ...state.profile };
        }

        if (!state.mentor) {
          updates.mentor = defaults.mentor;
        }

        if (!state.avatar) {
          updates.avatar = defaults.avatar;
        }

        const nextSocial = {
          ...defaults.social,
          ...state.social,
          chatPersona:
            state.social.chatPersona || state.avatar?.personality || defaults.social.chatPersona,
          conversations: state.social.conversations ?? defaults.social.conversations,
        };

        if (
          state.social.chatPersona !== nextSocial.chatPersona ||
          state.social.conversations !== nextSocial.conversations
        ) {
          updates.social = nextSocial;
        }

        if (!state.party && defaults.party) {
          updates.party = defaults.party;
        }

        if (Object.keys(updates).length > 0) {
          set(updates);
        }
      },
      resetGame: () => {
        set(() => ({ ...cloneGameData(), hasHydrated: true }));
      },
      setHasHydrated: (value: boolean) => set({ hasHydrated: value }),
      selectCareer: (careerId: string) => {
        set((state) => ({
          profile: {
            ...state.profile,
            selectedCareerId: careerId,
          },
          careerPaths: state.careerPaths.map((career) =>
            career.id === careerId
              ? { ...career, unlocked: true }
              : career
          ),
        }));
      },
      updateAvatar: (updates: Partial<AvatarAppearance>) => {
        set((state) => {
          const nextAvatar = { ...state.avatar, ...updates };
          const nextSocial = updates.personality
            ? {
                ...state.social,
                chatPersona: updates.personality,
              }
            : state.social;
          return {
            avatar: nextAvatar,
            social: nextSocial,
          };
        });
      },
      grantXP: (amount: number) => {
        if (amount <= 0) return;
        set((state) => {
          let xp = state.profile.xp + amount;
          let level = state.profile.level;
          let xpToLevel = state.profile.xpToLevel;
          let lifetimeXp = state.profile.lifetimeXp + amount;

          while (xp >= xpToLevel) {
            xp -= xpToLevel;
            level += 1;
            xpToLevel = Math.round(xpToLevel * 1.2);
          }

          return {
            profile: {
              ...state.profile,
              xp,
              level,
              xpToLevel,
              lifetimeXp,
            },
          };
        });
      },
      unlockWorld: (worldId: string) => {
        set((state) => ({
          worlds: state.worlds.map((world) =>
            world.id === worldId
              ? { ...world, status: "unlocked" }
              : world
          ),
        }));
      },
      completeQuest: (questId: string) => {
        const quest = get().quests.find((q) => q.id === questId);
        if (!quest || quest.status === "completed") return;

        set((state) => ({
          quests: state.quests.map((existing) =>
            existing.id === questId
              ? { ...existing, status: "completed", progress: 100 }
              : existing
          ),
          profile: {
            ...state.profile,
            completedMissions: state.profile.completedMissions + 1,
          },
        }));

        if (quest.xpReward) {
          get().grantXP(quest.xpReward);
        }
      },
      logMood: (entry) => {
        const id = entry.id ?? createId();
        const date = entry.date ?? new Date().toISOString();
        const normalized = { ...entry, id, date } as WellbeingEntry;

        set((state) => ({
          wellbeing: [normalized, ...state.wellbeing]
            .sort(
              (a, b) =>
                new Date(b.date).getTime() - new Date(a.date).getTime()
            )
            .slice(0, 30),
          profile: {
            ...state.profile,
            streak: Math.max(state.profile.streak, state.profile.streak + 1),
          },
        }));
      },
      updateInventory: (itemId, quantityDelta, metadata) => {
        set((state) => {
          const existing = state.inventory.find((item) => item.id === itemId);
          if (existing) {
            const nextQuantity = existing.quantity + quantityDelta;
            if (nextQuantity <= 0) {
              return {
                inventory: state.inventory.filter((item) => item.id !== itemId),
              };
            }

            return {
              inventory: state.inventory.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      quantity: nextQuantity,
                      ...metadata,
                    }
                  : item
              ),
            };
          }

          if (quantityDelta <= 0) {
            return {};
          }

          const newItem: InventoryItem = {
            id: itemId,
            name: metadata?.name ?? "Mystery Item",
            type: (metadata?.type as InventoryItem["type"]) ?? "consumable",
            rarity: (metadata?.rarity as InventoryItem["rarity"]) ?? "common",
            quantity: quantityDelta,
            description: metadata?.description,
            meta: metadata?.meta,
          };

          return {
            inventory: [...state.inventory, newItem],
          };
        });
      },
      setParty: (party: CoOpParty | null) => set({ party }),
      recordAssessment: (results) => {
        const completedAt = results.completedAt ?? new Date().toISOString();
        const normalized: AssessmentResults = {
          ...results,
          completedAt,
        };

        set((state) => ({
          assessment: normalized,
          profile: {
            ...state.profile,
            subjectsMastered: Math.max(
              state.profile.subjectsMastered,
              Object.keys(results.subjectScores ?? {}).length
            ),
            streak: state.profile.streak + 1,
          },
        }));

        const xpReward = normalized.correctAnswers * 25;
        if (xpReward > 0) {
          get().grantXP(xpReward);
        }
      },
      setChatPersona: (persona: string) => {
        set((state) => ({
          social: {
            ...state.social,
            chatPersona: persona,
          },
        }));
      },
      appendConversationMessage: (channel, message) => {
        const channelKey = channel || "general";
        const id = message.id ?? createId();
        const timestamp = message.timestamp ?? new Date().toISOString();

        set((state) => {
          const existing = state.social.conversations[channelKey] ?? [];
          const nextMessage: ChatMessage = {
            id,
            timestamp,
            sender: message.sender,
            content: message.content,
            subject: message.subject,
            persona: message.persona ?? state.social.chatPersona,
          };

          return {
            social: {
              ...state.social,
              conversations: {
                ...state.social.conversations,
                [channelKey]: [...existing, nextMessage],
              },
              lastActiveChannel: channelKey,
            },
          };
        });
      },
      resetConversation: (channel: string) => {
        const channelKey = channel || "general";
        set((state) => ({
          social: {
            ...state.social,
            conversations: {
              ...state.social.conversations,
              [channelKey]: [],
            },
          },
        }));
      },
      getActiveQuests: () => get().quests.filter((quest) => quest.status === "active"),
      getCompletedQuests: () =>
        get().quests.filter((quest) => quest.status === "completed"),
      getUnlockedWorlds: () =>
        get().worlds.filter((world) => world.status !== "locked"),
      getConversation: (channel: string) =>
        get().social.conversations[channel || "general"] ?? [],
      getLatestWellbeingEntry: () => get().wellbeing[0],
    }),
    {
      name: "kyros-game-store",
      version: 1,
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? noopStorage : window.localStorage
      ),
      partialize: (state) => ({
        profile: state.profile,
        careerPaths: state.careerPaths,
        mentor: state.mentor,
        avatar: state.avatar,
        quests: state.quests,
        achievements: state.achievements,
        inventory: state.inventory,
        worlds: state.worlds,
        wellbeing: state.wellbeing,
        party: state.party,
        microgames: state.microgames,
        assessment: state.assessment,
        social: state.social,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Failed to rehydrate game store", error);
          state?.resetGame();
          return;
        }
        state?.hydrateDefaults();
        state?.setHasHydrated(true);
      },
      migrate: (persistedState, version) => {
        if (!persistedState || version === 1) {
          return persistedState;
        }
        return persistedState;
      },
    }
  )
);

export const selectGameStore = <T,>(selector: (state: GameStore) => T) =>
  useGameStore(selector);

export const getInitialGameData = () => cloneGameData();

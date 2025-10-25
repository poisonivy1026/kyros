import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  LucideIcon,
  Rocket,
  MapPinned,
  Sparkles,
  HeartPulse,
  ScrollText,
  ShieldHalf,
  Flame,
  Compass,
} from 'lucide-react';

export interface StickerDefinition {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export interface WorldPortalDefinition {
  id: string;
  title: string;
  description: string;
  route: string;
  requirements: string[];
  icon: LucideIcon;
  accentColor: string;
  backgroundGradient: string;
  callToAction: string;
  unlockedByDefault?: boolean;
}

export interface WorldNodeTemplate {
  id: string;
  title: string;
  notePlaceholder: string;
}

export interface WorldDefinition {
  id: string;
  name: string;
  tagline: string;
  backgroundImage: string;
  palette: {
    surface: string;
    accent: string;
    edge: string;
  };
  portals: WorldPortalDefinition[];
  defaultNodes: WorldNodeTemplate[];
  stickerPalette: string[];
}

export interface StickerInstance {
  id: string;
  stickerId: string;
  nodeId: string;
}

export interface JourneyNodeState {
  id: string;
  title: string;
  note: string;
  order: number;
  stickerInstanceIds: string[];
}

export interface WorldProgressState {
  unlockedPortals: string[];
  nodes: Record<string, JourneyNodeState>;
  nodeOrder: string[];
  stickerInstances: Record<string, StickerInstance>;
}

interface UpdateNodePayload {
  title?: string;
  note?: string;
}

export interface WorldStoreState {
  activeCareerId: string;
  worlds: Record<string, WorldDefinition>;
  stickers: Record<string, StickerDefinition>;
  progress: Record<string, WorldProgressState>;
  selectCareer: (careerId: string) => void;
  unlockPortal: (worldId: string, portalId: string) => void;
  updateWorldNode: (worldId: string, nodeId: string, updates: UpdateNodePayload) => void;
  addStickerToNode: (worldId: string, nodeId: string, stickerId: string) => void;
  moveStickerInstance: (worldId: string, instanceId: string, targetNodeId: string) => void;
  removeStickerInstance: (worldId: string, instanceId: string) => void;
  reorderNodes: (worldId: string, activeNodeId: string, overNodeId: string) => void;
}

const DEFAULT_CAREER_ID = 'software-developer';

const STICKER_DEFINITIONS: Record<string, StickerDefinition> = {
  'coding-badge': {
    id: 'coding-badge',
    label: 'Code Badge',
    icon: '💻',
    description: 'Celebrate a feature shipped or a solved bug.',
  },
  'quest-complete': {
    id: 'quest-complete',
    label: 'Quest Complete',
    icon: '🎯',
    description: 'Mark a milestone or mission victory.',
  },
  'mindful-moment': {
    id: 'mindful-moment',
    label: 'Mindful Moment',
    icon: '🧘',
    description: 'Capture a wellbeing win or mindful break.',
  },
  'new-ally': {
    id: 'new-ally',
    label: 'New Ally',
    icon: '🤝',
    description: 'Remember help from friends, mentors, or guild mates.',
  },
  'boss-key': {
    id: 'boss-key',
    label: 'Boss Key',
    icon: '🗝️',
    description: 'Track critical unlocks that opened new paths.',
  },
  'story-note': {
    id: 'story-note',
    label: 'Story Note',
    icon: '📝',
    description: 'Leave yourself lore notes and reminders.',
  },
};

const WORLD_DEFINITIONS: Record<string, WorldDefinition> = {
  'software-developer': {
    id: 'software-developer',
    name: 'Tech Forge Desktop',
    tagline: 'Prototype new builds from a neon-lit command center.',
    backgroundImage: '/assets/worlds/tech-forge.svg',
    palette: {
      surface: 'bg-slate-900/80',
      accent: 'from-cyan-500/20 via-sky-500/10 to-indigo-500/20',
      edge: 'border-cyan-400/40',
    },
    portals: [
      {
        id: 'code-platformer',
        title: 'Neon Platformer',
        description: 'Dash through logic challenges in a synthwave realm.',
        route: '/dashboard?tab=missions',
        requirements: ['Complete Debugging 101 mission'],
        icon: Rocket,
        accentColor: 'bg-cyan-500/20',
        backgroundGradient: 'from-cyan-500/30 to-indigo-500/20',
        callToAction: 'Launch Run',
        unlockedByDefault: true,
      },
      {
        id: 'mission-terminal',
        title: 'Mission Terminal',
        description: 'Queue up quests, build squads, and claim XP boosts.',
        route: '/dashboard?tab=missions',
        requirements: ['Unlock level 5 avatar companion'],
        icon: MapPinned,
        accentColor: 'bg-emerald-500/20',
        backgroundGradient: 'from-emerald-500/30 to-teal-500/20',
        callToAction: 'Open Terminal',
      },
      {
        id: 'research-lab',
        title: 'Research Lab',
        description: 'Experiment with spell-like functions and prototypes.',
        route: '/dashboard?tab=career',
        requirements: ['Sync one IRL achievement via Real-World Sync'],
        icon: Sparkles,
        accentColor: 'bg-purple-500/20',
        backgroundGradient: 'from-purple-500/30 to-fuchsia-500/20',
        callToAction: 'Enter Lab',
      },
    ],
    defaultNodes: [
      {
        id: 'call-to-adventure',
        title: 'Call to Adventure',
        notePlaceholder: 'Why does this quest matter? What sparked the journey?',
      },
      {
        id: 'skill-forging',
        title: 'Forge Core Skills',
        notePlaceholder: 'Which abilities need forging? List drills or resources.',
      },
      {
        id: 'ally-network',
        title: 'Allies & Mentors',
        notePlaceholder: 'Who can boost this run? Note guildmates, mentors, or tools.',
      },
      {
        id: 'boss-battle',
        title: 'Boss Battle Plan',
        notePlaceholder: 'What stands in the way? Outline the steps to win.',
      },
    ],
    stickerPalette: ['coding-badge', 'quest-complete', 'new-ally', 'story-note', 'boss-key'],
  },
  'wellbeing-guide': {
    id: 'wellbeing-guide',
    name: 'Mindful Grove Desktop',
    tagline: 'Keep your wellbeing hub grounded in tranquil ritual.',
    backgroundImage: '/assets/worlds/mindful-grove.svg',
    palette: {
      surface: 'bg-emerald-900/80',
      accent: 'from-emerald-500/20 via-lime-500/10 to-teal-400/20',
      edge: 'border-emerald-400/40',
    },
    portals: [
      {
        id: 'wellbeing-hub',
        title: 'Wellbeing Hub',
        description: 'Meditation timers, breath work, and restorative quests.',
        route: '/dashboard?tab=progress',
        requirements: ['Maintain a 3 day mindful streak'],
        icon: HeartPulse,
        accentColor: 'bg-emerald-500/25',
        backgroundGradient: 'from-emerald-400/30 to-teal-400/20',
        callToAction: 'Enter Sanctuary',
        unlockedByDefault: true,
      },
      {
        id: 'community-camp',
        title: 'Community Campfire',
        description: 'Host circles, reflections, and collaborative rituals.',
        route: '/dashboard?tab=hub',
        requirements: ['Complete one group project sync'],
        icon: ShieldHalf,
        accentColor: 'bg-amber-400/25',
        backgroundGradient: 'from-amber-400/30 to-rose-400/20',
        callToAction: 'Gather Party',
      },
      {
        id: 'starlight-archives',
        title: 'Starlight Archives',
        description: 'Curate knowledge spells for rest, focus, and reflection.',
        route: '/dashboard?tab=career',
        requirements: ['Unlock two achievement stickers'],
        icon: ScrollText,
        accentColor: 'bg-teal-400/25',
        backgroundGradient: 'from-teal-400/30 to-sky-300/20',
        callToAction: 'Browse Lore',
      },
    ],
    defaultNodes: [
      {
        id: 'center-point',
        title: 'Center Point',
        notePlaceholder: 'Describe the wellbeing focus anchoring this chapter.',
      },
      {
        id: 'ritual-routine',
        title: 'Ritual Routine',
        notePlaceholder: 'Which daily rituals reinforce your resilience?',
      },
      {
        id: 'support-circle',
        title: 'Support Circle',
        notePlaceholder: 'Who are your healers, friends, and guides?',
      },
      {
        id: 'celebrations',
        title: 'Celebrations',
        notePlaceholder: 'Document the sparks of joy and gratitude moments.',
      },
    ],
    stickerPalette: ['mindful-moment', 'new-ally', 'quest-complete', 'story-note'],
  },
  'arcane-researcher': {
    id: 'arcane-researcher',
    name: 'Arcane Skylab Desktop',
    tagline: 'Channel spellcraft and research into legendary breakthroughs.',
    backgroundImage: '/assets/worlds/arcane-skylab.svg',
    palette: {
      surface: 'bg-indigo-950/80',
      accent: 'from-indigo-500/20 via-violet-500/10 to-purple-500/20',
      edge: 'border-violet-400/40',
    },
    portals: [
      {
        id: 'spellbook',
        title: 'Grand Spellbook',
        description: 'Compile runes, snippets, and magical algorithms.',
        route: '/dashboard?tab=hub',
        requirements: ['Unlock three lore notes'],
        icon: ScrollText,
        accentColor: 'bg-violet-500/25',
        backgroundGradient: 'from-violet-500/30 to-purple-500/20',
        callToAction: 'Open Spellbook',
        unlockedByDefault: true,
      },
      {
        id: 'observatory',
        title: 'Observatory Deck',
        description: 'Track constellations of progress and cosmic quests.',
        route: '/dashboard?tab=progress',
        requirements: ['Reach level 6 in the companion progression'],
        icon: Compass,
        accentColor: 'bg-sky-500/25',
        backgroundGradient: 'from-sky-500/30 to-blue-500/20',
        callToAction: 'Chart Stars',
      },
      {
        id: 'ember-vault',
        title: 'Ember Vault',
        description: 'Secure legendary rewards and rare crafting materials.',
        route: '/dashboard?tab=achievements',
        requirements: ['Defeat the Mood Dragon once'],
        icon: Flame,
        accentColor: 'bg-rose-500/25',
        backgroundGradient: 'from-rose-500/30 to-orange-500/20',
        callToAction: 'Enter Vault',
      },
    ],
    defaultNodes: [
      {
        id: 'research-intent',
        title: 'Research Intent',
        notePlaceholder: 'What hypothesis or spell are you crafting?',
      },
      {
        id: 'arcane-trials',
        title: 'Arcane Trials',
        notePlaceholder: 'List experiments, rituals, or tests awaiting.',
      },
      {
        id: 'lore-fragments',
        title: 'Lore Fragments',
        notePlaceholder: 'Which discoveries or notes matter most?',
      },
      {
        id: 'final-insight',
        title: 'Final Insight',
        notePlaceholder: 'Document the breakthrough and next portal unlocked.',
      },
    ],
    stickerPalette: ['boss-key', 'story-note', 'quest-complete', 'coding-badge'],
  },
};

const createStickerInstanceId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `sticker-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const createProgressForWorld = (world: WorldDefinition): WorldProgressState => {
  const unlocked = world.portals.filter((portal) => portal.unlockedByDefault).map((portal) => portal.id);

  const nodes: Record<string, JourneyNodeState> = {};
  const order: string[] = [];

  world.defaultNodes.forEach((nodeTemplate, index) => {
    nodes[nodeTemplate.id] = {
      id: nodeTemplate.id,
      title: nodeTemplate.title,
      note: '',
      order: index,
      stickerInstanceIds: [],
    };
    order.push(nodeTemplate.id);
  });

  return {
    unlockedPortals: unlocked,
    nodes,
    nodeOrder: order,
    stickerInstances: {},
  };
};

const ensureWorldProgress = (state: WorldStoreState, worldId: string): WorldProgressState => {
  const existing = state.progress[worldId];
  if (existing) {
    return existing;
  }

  const world = state.worlds[worldId] ?? WORLD_DEFINITIONS[worldId];

  return createProgressForWorld(world);
};

export const useWorldStore = create<WorldStoreState>()(
  persist(
    (set, get) => ({
      activeCareerId: DEFAULT_CAREER_ID,
      worlds: WORLD_DEFINITIONS,
      stickers: STICKER_DEFINITIONS,
      progress: Object.fromEntries(
        Object.values(WORLD_DEFINITIONS).map((world) => [world.id, createProgressForWorld(world)])
      ),
      selectCareer: (careerId) => {
        set((state) => {
          const progress = state.progress[careerId] ?? createProgressForWorld(state.worlds[careerId]);
          return {
            activeCareerId: careerId,
            progress: {
              ...state.progress,
              [careerId]: progress,
            },
          };
        });
      },
      unlockPortal: (worldId, portalId) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          if (current.unlockedPortals.includes(portalId)) {
            return {};
          }

          const updated: WorldProgressState = {
            ...current,
            unlockedPortals: [...current.unlockedPortals, portalId],
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updated,
            },
          };
        });
      },
      updateWorldNode: (worldId, nodeId, updates) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          const node = current.nodes[nodeId];
          if (!node) {
            return {};
          }

          const updatedNode: JourneyNodeState = {
            ...node,
            ...updates,
          };

          const updatedProgress: WorldProgressState = {
            ...current,
            nodes: {
              ...current.nodes,
              [nodeId]: updatedNode,
            },
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updatedProgress,
            },
          };
        });
      },
      addStickerToNode: (worldId, nodeId, stickerId) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          const node = current.nodes[nodeId];
          if (!node) {
            return {};
          }

          const instanceId = createStickerInstanceId();

          const updatedNode: JourneyNodeState = {
            ...node,
            stickerInstanceIds: [...node.stickerInstanceIds, instanceId],
          };

          const updatedProgress: WorldProgressState = {
            ...current,
            nodes: {
              ...current.nodes,
              [nodeId]: updatedNode,
            },
            stickerInstances: {
              ...current.stickerInstances,
              [instanceId]: {
                id: instanceId,
                stickerId,
                nodeId,
              },
            },
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updatedProgress,
            },
          };
        });
      },
      moveStickerInstance: (worldId, instanceId, targetNodeId) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          const instance = current.stickerInstances[instanceId];
          const targetNode = current.nodes[targetNodeId];
          if (!instance || !targetNode) {
            return {};
          }

          if (instance.nodeId === targetNodeId) {
            return {};
          }

          const sourceNode = current.nodes[instance.nodeId];
          if (!sourceNode) {
            return {};
          }

          const updatedSource: JourneyNodeState = {
            ...sourceNode,
            stickerInstanceIds: sourceNode.stickerInstanceIds.filter((id) => id !== instanceId),
          };

          const updatedTarget: JourneyNodeState = {
            ...targetNode,
            stickerInstanceIds: [...targetNode.stickerInstanceIds, instanceId],
          };

          const updatedProgress: WorldProgressState = {
            ...current,
            nodes: {
              ...current.nodes,
              [sourceNode.id]: updatedSource,
              [targetNodeId]: updatedTarget,
            },
            stickerInstances: {
              ...current.stickerInstances,
              [instanceId]: {
                ...instance,
                nodeId: targetNodeId,
              },
            },
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updatedProgress,
            },
          };
        });
      },
      removeStickerInstance: (worldId, instanceId) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          const instance = current.stickerInstances[instanceId];
          if (!instance) {
            return {};
          }

          const hostNode = current.nodes[instance.nodeId];
          if (!hostNode) {
            return {};
          }

          const { [instanceId]: _removed, ...restInstances } = current.stickerInstances;

          const updatedNode: JourneyNodeState = {
            ...hostNode,
            stickerInstanceIds: hostNode.stickerInstanceIds.filter((id) => id !== instanceId),
          };

          const updatedProgress: WorldProgressState = {
            ...current,
            nodes: {
              ...current.nodes,
              [hostNode.id]: updatedNode,
            },
            stickerInstances: restInstances,
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updatedProgress,
            },
          };
        });
      },
      reorderNodes: (worldId, activeNodeId, overNodeId) => {
        set((state) => {
          const current = ensureWorldProgress(state, worldId);
          if (activeNodeId === overNodeId) {
            return {};
          }

          const sourceIndex = current.nodeOrder.indexOf(activeNodeId);
          const targetIndex = current.nodeOrder.indexOf(overNodeId);
          if (sourceIndex === -1 || targetIndex === -1) {
            return {};
          }

          const newOrder = [...current.nodeOrder];
          newOrder.splice(sourceIndex, 1);
          newOrder.splice(targetIndex, 0, activeNodeId);

          const updatedNodes: Record<string, JourneyNodeState> = { ...current.nodes };
          newOrder.forEach((id, index) => {
            updatedNodes[id] = {
              ...updatedNodes[id],
              order: index,
            };
          });

          const updatedProgress: WorldProgressState = {
            ...current,
            nodeOrder: newOrder,
            nodes: updatedNodes,
          };

          return {
            progress: {
              ...state.progress,
              [worldId]: updatedProgress,
            },
          };
        });
      },
    }),
    {
      name: 'kyros-world-store',
      partialize: (state) => ({
        activeCareerId: state.activeCareerId,
        progress: state.progress,
      }),
    }
  )
);

export const selectActiveWorld = (state: WorldStoreState) => state.worlds[state.activeCareerId];

export const selectActiveWorldProgress = (state: WorldStoreState): WorldProgressState => {
  const progress = state.progress[state.activeCareerId];
  if (progress) {
    return progress;
  }

  const world = state.worlds[state.activeCareerId];
  return createProgressForWorld(world);
};

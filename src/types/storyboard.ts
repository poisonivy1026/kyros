export interface StoryNode {
  id: string;
  title: string;
  description: string;
  type: 'milestone' | 'quest' | 'choice' | 'achievement';
  status: 'locked' | 'available' | 'in-progress' | 'completed';
  progress: number;
  position: { x: number; y: number };
  connections: string[]; // IDs of connected nodes
  requiredNodes?: string[]; // IDs of nodes that must be completed first
  rewards?: {
    xp: number;
    items?: string[];
  };
  questIds?: string[]; // Link to missions/quests
  achievementIds?: string[]; // Link to achievements
  sticker?: string; // Emoji or icon for completed nodes
  goal?: string; // User-set personal goal
}

export interface StoryPath {
  id: string;
  name: string;
  description: string;
  theme: string; // Color theme
  nodes: StoryNode[];
  isActive: boolean;
  progress: number; // Overall path progress percentage
}

export interface StoryBoardState {
  paths: StoryPath[];
  activePathId: string | null;
  customGoals: { nodeId: string; goal: string }[];
  lastUpdated: string;
}

export interface StoryTemplate {
  id: string;
  name: string;
  description: string;
  targetAudience: string; // e.g., "elementary", "middle school", "high school"
  subject?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: string;
  paths: Omit<StoryPath, 'isActive' | 'progress'>[];
}

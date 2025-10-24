export type QuestCategory = "main" | "side" | "daily";

export interface QuestReward {
  xp: number;
  downtimeUnlocks?: string[];
  items?: string[];
}

export type MicrogameType = "focus-timer" | "knowledge-quiz";

export interface FocusTimerMicrogameConfig {
  type: "focus-timer";
  title: string;
  description?: string;
  durationSeconds: number;
}

export interface KnowledgeQuizMicrogameConfig {
  type: "knowledge-quiz";
  title: string;
  question: string;
  description?: string;
  options: Array<{
    id: string;
    label: string;
    correct?: boolean;
  }>;
}

export type MicrogameConfig = FocusTimerMicrogameConfig | KnowledgeQuizMicrogameConfig;

export interface QuestObjectiveDefinition {
  id: string;
  label: string;
  description?: string;
  eventId: string;
  target: number;
  microgame?: MicrogameConfig;
  manualTriggerLabel?: string;
}

export interface QuestDefinition {
  id: string;
  type: QuestCategory;
  title: string;
  summary: string;
  description: string;
  reward: QuestReward;
  objectives: QuestObjectiveDefinition[];
  prerequisites?: string[];
  autoActivate?: boolean;
  repeatable?: "daily";
  order?: number;
  tags?: string[];
}

export type QuestStatus = "locked" | "active" | "completed";

export interface QuestObjectiveInstance extends QuestObjectiveDefinition {
  progress: number;
  completed: boolean;
}

export interface QuestInstance extends Omit<QuestDefinition, "objectives"> {
  status: QuestStatus;
  objectives: QuestObjectiveInstance[];
  startedAt?: number;
  completedAt?: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  eventId: string;
  threshold: number;
  xpReward?: number;
  icon?: string;
}

export interface AchievementProgress extends AchievementDefinition {
  progress: number;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface QuestEventPayload {
  eventId: string;
  amount?: number;
}

export type MicrogameResult = "success" | "failure";

export interface MicrogameSession {
  questId: string;
  objectiveId: string;
  eventId: string;
  questTitle: string;
  objectiveLabel: string;
  config: MicrogameConfig;
}

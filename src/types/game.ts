export type QuestStatus = "locked" | "active" | "completed";
export type WorldStatus = "locked" | "unlocked" | "completed";
export type MentorMood = "encouraging" | "focused" | "cheerful" | "reflective";
export type ChatSender = "user" | "bot" | "system";

export interface PlayerProfile {
  id: string;
  name: string;
  level: number;
  xp: number;
  xpToLevel: number;
  lifetimeXp: number;
  streak: number;
  subjectsMastered: number;
  completedMissions: number;
  selectedCareerId: string;
  mentorId: string;
  lastLogin: string;
}

export interface CareerPath {
  id: string;
  title: string;
  theme: string;
  description: string;
  focusAreas: string[];
  unlocked: boolean;
  progress: number;
  nextMilestone: string;
}

export interface Mentor {
  id: string;
  name: string;
  title: string;
  specialties: string[];
  catchPhrase: string;
  mood: MentorMood;
  avatar: string;
}

export interface AvatarAppearance {
  bodyType: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  eyeColor: string;
  outfit: string;
  accessory: string;
  personality: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  status: QuestStatus;
  progress: number;
  reward: string;
  xpReward: number;
  theme: string;
  dueDate?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  points: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: "consumable" | "artifact" | "currency" | "cosmetic";
  rarity: "common" | "rare" | "epic" | "legendary";
  quantity: number;
  description?: string;
  meta?: Record<string, unknown>;
}

export interface WorldNode {
  id: string;
  name: string;
  status: WorldStatus;
  description: string;
  requirements: string[];
  connections: string[];
  reward?: string;
}

export interface WellbeingEntry {
  id: string;
  date: string;
  mood: "energized" | "balanced" | "stressed" | "tired" | "proud";
  energy: number;
  focus: number;
  notes?: string;
}

export interface PartyMember {
  id: string;
  name: string;
  role: string;
  isOnline: boolean;
  avatar?: string;
}

export interface CoOpParty {
  id: string;
  name: string;
  members: PartyMember[];
  leaderId: string;
  motto?: string;
}

export interface MicrogameProgress {
  id: string;
  name: string;
  highScore: number;
  bestStreak: number;
  lastPlayed?: string;
  unlocked: boolean;
}

export interface AssessmentResults {
  totalQuestions: number;
  correctAnswers: number;
  skillGaps: string[];
  strengths: string[];
  recommendedLevel: string;
  subjectScores: Record<string, number>;
  completedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  content: string;
  timestamp: string;
  subject?: string;
  persona?: string;
}

export interface SocialState {
  chatPersona: string;
  conversations: Record<string, ChatMessage[]>;
  lastActiveChannel: string;
}

export interface GameDataState {
  profile: PlayerProfile;
  careerPaths: CareerPath[];
  mentor: Mentor;
  avatar: AvatarAppearance;
  quests: Quest[];
  achievements: Achievement[];
  inventory: InventoryItem[];
  worlds: WorldNode[];
  wellbeing: WellbeingEntry[];
  party: CoOpParty | null;
  microgames: MicrogameProgress[];
  assessment: AssessmentResults | null;
  social: SocialState;
}

import Phaser from "phaser";

export type WorldId = "harmony" | "logic" | "innovation" | "empathy";

export interface ParallaxLayerConfig {
  key: string;
  asset: string;
  scrollFactor: number;
  depth?: number;
  y?: number;
  scale?: number;
  tint?: number;
}

export interface PlatformConfig {
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
}

export interface HazardPatrolConfig {
  minX: number;
  maxX: number;
  speed: number;
}

export interface HazardConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  damage: number;
  patrol?: HazardPatrolConfig;
  oscillate?: {
    axis: "x" | "y";
    amplitude: number;
    speed: number;
  };
}

export interface CollectibleConfig {
  id: string;
  x: number;
  y: number;
  xp: number;
  label: string;
  description?: string;
}

export interface GoalConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LevelLayout {
  width: number;
  height: number;
  groundY: number;
  start: { x: number; y: number };
  platforms: PlatformConfig[];
  hazards: HazardConfig[];
  collectibles: CollectibleConfig[];
  parallaxLayers: ParallaxLayerConfig[];
  goal: GoalConfig;
}

export interface WorldQuest {
  id: string;
  label: string;
  target: number;
  rewardXp: number;
}

export interface WorldPalette {
  background: string;
  primary: string;
  secondary: string;
  accent: string;
  hud: string;
}

export interface WorldAudioConfig {
  music: { key: string; asset: string; loop?: boolean; volume?: number };
  sfx: {
    collect: { key: string; asset: string; volume?: number };
    damage: { key: string; asset: string; volume?: number };
    jump: { key: string; asset: string; volume?: number };
  };
}

export interface WorldAssets {
  player: { key: string; asset: string; scale?: number };
  platform: { key: string; asset: string };
  collectible: { key: string; asset: string };
  hazard: { key: string; asset: string };
  goal: { key: string; asset: string };
}

export interface WorldDefinition {
  id: WorldId;
  name: string;
  description: string;
  sceneKey: string;
  palette: WorldPalette;
  assets: WorldAssets;
  audio: WorldAudioConfig;
  layout: LevelLayout;
  quest: WorldQuest;
}

export interface HudUpdatePayload {
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  questProgress: number;
  questTarget: number;
  collectiblesFound: number;
  totalCollectibles: number;
}

export interface CollectibleEventPayload extends CollectibleConfig {
  worldId: WorldId;
}

export interface AdventureSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface SceneInitPayload {
  world: WorldDefinition;
  events: Phaser.Events.EventEmitter;
  settings: AdventureSettings;
}

export interface HudSceneInitPayload {
  world: WorldDefinition;
  events: Phaser.Events.EventEmitter;
  targetSceneKey: string;
  settings: AdventureSettings;
}

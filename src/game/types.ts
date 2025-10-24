import Phaser from 'phaser';

export type QuestDifficulty = 'easy' | 'normal' | 'hard';

export interface ActiveQuest {
  id: string;
  title: string;
  levelId: string;
  objective: string;
  difficulty: QuestDifficulty;
}

export interface LevelRuntimeContext {
  activeQuests: ActiveQuest[];
  difficulty: QuestDifficulty;
}

export interface TileDefinition {
  id: number;
  name: string;
  color: number;
  collision: boolean;
  alpha?: number;
}

export interface LevelLayerDefinition {
  name: string;
  data: number[][];
  collisionTileIds: number[];
}

export interface LevelMapDefinition {
  tileSize: number;
  tiles: TileDefinition[];
  layers: LevelLayerDefinition[];
}

export interface ParallaxLayerConfig {
  color: number;
  alpha: number;
  scrollFactor: number;
  height: number;
  offsetY?: number;
  blendMode?: Phaser.BlendModes;
}

export interface QuestLevelDefinition {
  key: string;
  title: string;
  description: string;
  map: LevelMapDefinition;
  theme: {
    backgroundColor: number;
    parallax: ParallaxLayerConfig[];
    playerTint: number;
    accentColor: number;
  };
  spawnPoint: { x: number; y: number };
  exitZone: { x: number; y: number; width: number; height: number };
}

export interface QuestLevelMeta {
  id: string;
  name: string;
  summary: string;
  sceneKey: string;
  defaultDifficulty: QuestDifficulty;
  requirements: string[];
  lockedCopy: string;
  flavorText: string;
}

export interface QuestExitPayload {
  sceneKey: string;
  reason: 'portal' | 'escape';
}

export type QuestLevelSceneClass = (new () => Phaser.Scene) & { meta: QuestLevelMeta };

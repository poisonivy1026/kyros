import { QuestLevelScene } from '../QuestLevelScene';
import { mathMountainMap } from '../maps/mathMountainMap';
import { QuestLevelDefinition, QuestLevelMeta } from '../types';

const tileSize = mathMountainMap.tileSize;
const mapWidth = mathMountainMap.layers[0].data[0].length * tileSize;
const mapHeight = mathMountainMap.layers[0].data.length * tileSize;

const mathMountainDefinition: QuestLevelDefinition = {
  key: 'scene-math-mountain',
  title: 'Math Mountain',
  description: 'Scale crystalline ridges while decoding numeric runes.',
  map: mathMountainMap,
  theme: {
    backgroundColor: 0x121425,
    parallax: [
      { color: 0x1f233d, alpha: 0.9, scrollFactor: 0.2, height: mapHeight * 0.65, offsetY: -160 },
      { color: 0x262c4f, alpha: 0.6, scrollFactor: 0.45, height: mapHeight * 0.4, offsetY: -60 },
      { color: 0x2f3561, alpha: 0.35, scrollFactor: 0.6, height: mapHeight * 0.25, offsetY: 20 },
    ],
    playerTint: 0xaad4ff,
    accentColor: 0x7bb8f0,
  },
  spawnPoint: {
    x: 180,
    y: mapHeight - tileSize * 4,
  },
  exitZone: {
    x: mapWidth - tileSize * 1.5,
    y: mapHeight - tileSize * 6,
    width: 96,
    height: 136,
  },
};

export class MathMountainScene extends QuestLevelScene {
  static meta: QuestLevelMeta = {
    id: 'math-mountain',
    name: 'Math Mountain',
    summary: 'Algorithmic peaks hide glowing prime crystals and mental challenges.',
    sceneKey: mathMountainDefinition.key,
    defaultDifficulty: 'normal',
    requirements: ['math_apprentice'],
    lockedCopy: 'Master the foundational numerics before attempting Math Mountain.',
    flavorText: 'Each platform hums with geometric energy waiting to be balanced.',
  };

  constructor() {
    super(mathMountainDefinition);
  }
}

import { QuestLevelScene } from '../QuestLevelScene';
import { focusFieldsMap } from '../maps/focusFieldsMap';
import { QuestLevelDefinition, QuestLevelMeta } from '../types';

const tileSize = focusFieldsMap.tileSize;
const mapWidth = focusFieldsMap.layers[0].data[0].length * tileSize;
const mapHeight = focusFieldsMap.layers[0].data.length * tileSize;

const focusFieldsDefinition: QuestLevelDefinition = {
  key: 'scene-focus-fields',
  title: 'Focus Fields',
  description: 'Navigate tranquil terraces while maintaining mindful balance.',
  map: focusFieldsMap,
  theme: {
    backgroundColor: 0x041117,
    parallax: [
      { color: 0x0b1f26, alpha: 0.95, scrollFactor: 0.18, height: mapHeight * 0.6, offsetY: -120 },
      { color: 0x12303a, alpha: 0.55, scrollFactor: 0.35, height: mapHeight * 0.4, offsetY: -40 },
      { color: 0x1b4952, alpha: 0.3, scrollFactor: 0.55, height: mapHeight * 0.25, offsetY: 20 },
    ],
    playerTint: 0xf6ffb5,
    accentColor: 0xfff5c3,
  },
  spawnPoint: {
    x: 140,
    y: mapHeight - tileSize * 5,
  },
  exitZone: {
    x: mapWidth - tileSize * 1.8,
    y: mapHeight - tileSize * 5,
    width: 92,
    height: 120,
  },
};

export class FocusFieldsScene extends QuestLevelScene {
  static meta: QuestLevelMeta = {
    id: 'focus-fields',
    name: 'Focus Fields',
    summary: 'Gentle winds carry mindfulness whispers across terraced meadows.',
    sceneKey: focusFieldsDefinition.key,
    defaultDifficulty: 'easy',
    requirements: ['focus_mind'],
    lockedCopy: 'Unlock the Focused Mind achievement to enter these serene meadows.',
    flavorText: 'Breathing blossoms sway in rhythm with every careful jump.',
  };

  constructor() {
    super(focusFieldsDefinition);
  }
}

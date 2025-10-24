import { QuestLevelScene } from '../QuestLevelScene';
import { enchantedForestMap } from '../maps/enchantedForestMap';
import { QuestLevelDefinition, QuestLevelMeta } from '../types';

const tileSize = enchantedForestMap.tileSize;
const mapWidth = enchantedForestMap.layers[0].data[0].length * tileSize;
const mapHeight = enchantedForestMap.layers[0].data.length * tileSize;

const enchantedForestDefinition: QuestLevelDefinition = {
  key: 'scene-enchanted-forest',
  title: 'Enchanted Forest',
  description: 'Glide through a luminous grove to learn the basics of movement.',
  map: enchantedForestMap,
  theme: {
    backgroundColor: 0x081a12,
    parallax: [
      { color: 0x0f2a1b, alpha: 1, scrollFactor: 0.15, height: mapHeight * 0.6, offsetY: -120 },
      { color: 0x1a3a24, alpha: 0.7, scrollFactor: 0.35, height: mapHeight * 0.4, offsetY: -40 },
      { color: 0x274c30, alpha: 0.35, scrollFactor: 0.55, height: mapHeight * 0.25, offsetY: 40 },
    ],
    playerTint: 0x7ed9aa,
    accentColor: 0x9ff5bf,
  },
  spawnPoint: {
    x: 160,
    y: mapHeight - tileSize * 4,
  },
  exitZone: {
    x: mapWidth - tileSize * 1.5,
    y: mapHeight - tileSize * 5,
    width: 96,
    height: 128,
  },
};

export class EnchantedForestScene extends QuestLevelScene {
  static meta: QuestLevelMeta = {
    id: 'enchanted-forest',
    name: 'Enchanted Forest',
    summary: 'Glide through shimmering trees and collect firefly wisdom.',
    sceneKey: enchantedForestDefinition.key,
    defaultDifficulty: 'easy',
    requirements: [],
    lockedCopy: 'Complete the onboarding journey to access the Enchanted Forest.',
    flavorText: 'Fireflies flicker between mossy platforms, illuminating your first quest.',
  };

  constructor() {
    super(enchantedForestDefinition);
  }
}

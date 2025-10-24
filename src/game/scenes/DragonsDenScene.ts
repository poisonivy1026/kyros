import { QuestLevelScene } from '../QuestLevelScene';
import { dragonsDenMap } from '../maps/dragonsDenMap';
import { QuestLevelDefinition, QuestLevelMeta } from '../types';

const tileSize = dragonsDenMap.tileSize;
const mapWidth = dragonsDenMap.layers[0].data[0].length * tileSize;
const mapHeight = dragonsDenMap.layers[0].data.length * tileSize;

const dragonsDenDefinition: QuestLevelDefinition = {
  key: 'scene-dragons-den',
  title: "Dragon's Den",
  description: "Leap across molten vents inside a blazing cavern guarded by ancient wyrms.",
  map: dragonsDenMap,
  theme: {
    backgroundColor: 0x1a0500,
    parallax: [
      { color: 0x290804, alpha: 0.9, scrollFactor: 0.2, height: mapHeight * 0.65, offsetY: -160 },
      { color: 0x3a0d06, alpha: 0.55, scrollFactor: 0.4, height: mapHeight * 0.4, offsetY: -40 },
      { color: 0x53160b, alpha: 0.3, scrollFactor: 0.6, height: mapHeight * 0.25, offsetY: 30 },
    ],
    playerTint: 0xffe07a,
    accentColor: 0xff7b53,
  },
  spawnPoint: {
    x: 120,
    y: mapHeight - tileSize * 5,
  },
  exitZone: {
    x: mapWidth - tileSize * 1.6,
    y: mapHeight - tileSize * 6,
    width: 110,
    height: 140,
  },
};

export class DragonsDenScene extends QuestLevelScene {
  static meta: QuestLevelMeta = {
    id: 'dragons-den',
    name: "Dragon's Den",
    summary: 'Navigate obsidian ledges while lava pulses with legendary heat.',
    sceneKey: dragonsDenDefinition.key,
    defaultDifficulty: 'hard',
    requirements: ['dragon_sigil'],
    lockedCopy: 'You need the Dragon Sigil achievement before daring to enter the Den.',
    flavorText: 'Wingbeats echo through ember clouds as you chase ancient treasure.',
  };

  constructor() {
    super(dragonsDenDefinition);
  }
}

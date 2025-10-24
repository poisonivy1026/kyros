import { DragonsDenScene, EnchantedForestScene, FocusFieldsScene, MathMountainScene } from './scenes';
import { QuestLevelMeta, QuestLevelSceneClass } from './types';

export const questScenes: QuestLevelSceneClass[] = [
  EnchantedForestScene,
  MathMountainScene,
  FocusFieldsScene,
  DragonsDenScene,
];

export const questLevelMetas: QuestLevelMeta[] = questScenes.map((sceneClass) => sceneClass.meta);

export const questMetaById = new Map<string, QuestLevelMeta>(
  questLevelMetas.map((meta) => [meta.id, meta]),
);

export const questMetaBySceneKey = new Map<string, QuestLevelMeta>(
  questLevelMetas.map((meta) => [meta.sceneKey, meta]),
);

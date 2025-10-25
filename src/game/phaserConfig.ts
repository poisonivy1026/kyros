import Phaser from "phaser";
import { HarmonyScene } from "@/game/scenes/HarmonyScene";
import { LogicScene } from "@/game/scenes/LogicScene";
import { HUDScene } from "@/game/scenes/HUDScene";
import { AdventureSettings, WorldDefinition } from "@/game/types";

const SCENE_REGISTRY: Record<string, typeof Phaser.Scene> = {
  [HarmonyScene.SCENE_KEY]: HarmonyScene,
  [LogicScene.SCENE_KEY]: LogicScene,
};

interface CreateAdventureGameParams {
  container: HTMLDivElement;
  world: WorldDefinition;
  events: Phaser.Events.EventEmitter;
  settings: AdventureSettings;
}

export const createAdventureGame = ({
  container,
  world,
  events,
  settings,
}: CreateAdventureGameParams) => {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: 960,
    height: 540,
    backgroundColor: world.palette.background,
    pixelArt: true,
    roundPixels: true,
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 900 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [HarmonyScene, LogicScene, HUDScene],
  };

  const game = new Phaser.Game(config);
  const targetSceneClass = (SCENE_REGISTRY[world.sceneKey] ?? HarmonyScene) as typeof Phaser.Scene;
  const sceneKey = (targetSceneClass as { SCENE_KEY: string }).SCENE_KEY ?? HarmonyScene.SCENE_KEY;

  game.scene.start(sceneKey, { world, events, settings });
  game.scene.start(HUDScene.SCENE_KEY, {
    world,
    events,
    targetSceneKey: sceneKey,
    settings,
  });
  game.scene.bringToTop(HUDScene.SCENE_KEY);

  events.emit("settings:update", settings);

  return { game, sceneKey };
};

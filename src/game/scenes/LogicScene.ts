import { BaseScene } from "@/game/scenes/BaseScene";

export class LogicScene extends BaseScene {
  static readonly SCENE_KEY = "LogicScene";

  constructor() {
    super(LogicScene.SCENE_KEY);
  }
}

import Phaser from "phaser";
import {
  AdventureSettings,
  HudSceneInitPayload,
  HudUpdatePayload,
  WorldDefinition,
} from "@/game/types";

export class HUDScene extends Phaser.Scene {
  static readonly SCENE_KEY = "HUDScene";

  private world!: WorldDefinition;
  private gameEvents!: Phaser.Events.EventEmitter;
  private targetSceneKey!: string;
  private settings!: AdventureSettings;

  private healthBar!: Phaser.GameObjects.Graphics;
  private shieldBar!: Phaser.GameObjects.Graphics;
  private questText!: Phaser.GameObjects.Text;
  private collectibleText!: Phaser.GameObjects.Text;
  private pauseContainer!: Phaser.GameObjects.Container;
  private paused = false;
  private latestStats?: HudUpdatePayload;

  constructor() {
    super(HUDScene.SCENE_KEY);
  }

  init(data: HudSceneInitPayload) {
    this.world = data.world;
    this.gameEvents = data.events;
    this.targetSceneKey = data.targetSceneKey;
    this.settings = data.settings;

    this.gameEvents.on("hud:update", this.updateHudDisplay, this);
    this.gameEvents.on("hud:pause-changed", this.onPauseChanged, this);
  }

  create() {
    this.healthBar = this.add.graphics();
    this.shieldBar = this.add.graphics();

    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: "14px",
      color: "#ffffff",
      stroke: "#0f172a",
      strokeThickness: 3,
    };

    this.add
      .text(24, 16, this.world.name.toUpperCase(), {
        ...textStyle,
        color: this.world.palette.hud,
        fontSize: "16px",
      })
      .setDepth(100);

    this.questText = this.add.text(24, 54, "Quest: 0 / 0", textStyle).setDepth(100);
    this.collectibleText = this.add.text(24, 78, "Collectibles: 0 / 0", textStyle).setDepth(100);

    this.pauseContainer = this.createPauseOverlay();
    this.pauseContainer.setVisible(false);

    this.input.keyboard?.on("keydown-P", () => this.gameEvents.emit("ui:togglePause"));
    this.input.keyboard?.on("keydown-ESC", () => this.gameEvents.emit("ui:togglePause"));

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onSceneShutdown, this);
  }

  updateHudDisplay = (payload: HudUpdatePayload) => {
    this.latestStats = payload;
    this.drawBars(payload);
    this.questText.setText(
      `Quest: ${Math.min(payload.questProgress, payload.questTarget)} / ${payload.questTarget}`,
    );
    this.collectibleText.setText(
      `Collectibles: ${payload.collectiblesFound} / ${payload.totalCollectibles}`,
    );
  };

  private drawBars(payload: HudUpdatePayload) {
    const { palette } = this.world;

    this.healthBar.clear();
    this.healthBar.fillStyle(0x0f172a, 0.6);
    this.healthBar.fillRoundedRect(20, 90, 220, 16, 6);
    this.healthBar.fillStyle(Phaser.Display.Color.HexStringToColor(palette.secondary).color, 1);
    const healthWidth = Phaser.Math.Clamp((payload.health / payload.maxHealth) * 220, 0, 220);
    this.healthBar.fillRoundedRect(20, 90, healthWidth, 16, 6);

    this.shieldBar.clear();
    this.shieldBar.fillStyle(0x0f172a, 0.6);
    this.shieldBar.fillRoundedRect(20, 114, 220, 10, 6);
    this.shieldBar.fillStyle(Phaser.Display.Color.HexStringToColor(palette.primary).color, 1);
    const shieldWidth = Phaser.Math.Clamp((payload.shield / payload.maxShield) * 220, 0, 220);
    this.shieldBar.fillRoundedRect(20, 114, shieldWidth, 10, 6);
  }

  private createPauseOverlay() {
    const { width, height } = this.scale;
    const container = this.add.container(width / 2, height / 2);
    container.setDepth(200);

    const backdrop = this.add
      .rectangle(0, 0, width, height, 0x0f172a, 0.75)
      .setOrigin(0.5);

    const panel = this.add
      .rectangle(0, 0, width * 0.6, height * 0.55, 0x1f2937, 0.9)
      .setStrokeStyle(3, Phaser.Display.Color.HexStringToColor(this.world.palette.accent).color)
      .setOrigin(0.5);

    const title = this.add
      .text(0, -height * 0.18, "Paused", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: "24px",
        color: this.world.palette.accent,
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const resume = this.add
      .text(0, -20, "Resume", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: "16px",
        color: "#ffffff",
        backgroundColor: "rgba(56,189,248,0.25)",
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => this.gameEvents.emit("ui:resume"));

    const exit = this.add
      .text(0, 48, "Exit to Desktop", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: "16px",
        color: "#f87171",
        backgroundColor: "rgba(248,113,113,0.25)",
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => this.gameEvents.emit("ui:exit"));

    container.add([backdrop, panel, title, resume, exit]);
    return container;
  }

  private onPauseChanged = ({ paused }: { paused: boolean }) => {
    this.paused = paused;
    this.pauseContainer.setVisible(paused);
  };

  private onSceneShutdown = () => {
    this.gameEvents.off("hud:update", this.updateHudDisplay, this);
    this.gameEvents.off("hud:pause-changed", this.onPauseChanged, this);
  };
}

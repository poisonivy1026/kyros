import Phaser from "phaser";
import { Collectible } from "@/game/prefabs/Collectible";
import { Player } from "@/game/prefabs/Player";
import {
  AdventureSettings,
  CollectibleEventPayload,
  HudUpdatePayload,
  SceneInitPayload,
  WorldDefinition,
} from "@/game/types";

interface HazardMetadata {
  id: string;
  damage: number;
  patrol?: {
    minX: number;
    maxX: number;
    speed: number;
    direction: 1 | -1;
  };
}

export abstract class BaseScene extends Phaser.Scene {
  protected world!: WorldDefinition;
  protected gameEvents!: Phaser.Events.EventEmitter;
  protected settings!: AdventureSettings;

  protected player!: Player;
  protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  protected wasd!: {
    up: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  protected platforms!: Phaser.Physics.Arcade.StaticGroup;
  protected collectibles!: Phaser.Physics.Arcade.Group;
  protected hazards!: Phaser.Physics.Arcade.Group;
  protected goalZone?: Phaser.GameObjects.Zone;

  protected questProgress = 0;
  protected totalCollectibles = 0;
  protected completed = false;

  protected stats: HudUpdatePayload = {
    health: 100,
    maxHealth: 100,
    shield: 60,
    maxShield: 60,
    questProgress: 0,
    questTarget: 0,
    collectiblesFound: 0,
    totalCollectibles: 0,
  };

  private lastDamageTime = 0;
  private readonly damageCooldown = 900;
  private hazardMeta = new Map<string, HazardMetadata>();
  private music?: Phaser.Sound.BaseSound;
  private sfx: Partial<Record<"collect" | "damage" | "jump", Phaser.Sound.BaseSound>> = {};

  constructor(sceneKey: string) {
    super(sceneKey);
  }

  init(data: SceneInitPayload) {
    this.world = data.world;
    this.gameEvents = data.events;
    this.settings = data.settings;

    this.stats = {
      health: 100,
      maxHealth: 100,
      shield: 60,
      maxShield: 60,
      questProgress: 0,
      questTarget: this.world.quest.target,
      collectiblesFound: 0,
      totalCollectibles: this.world.layout.collectibles.length,
    };

    this.questProgress = 0;
    this.totalCollectibles = this.world.layout.collectibles.length;
    this.completed = false;

    this.gameEvents.on("settings:update", this.handleSettingsUpdate, this);
    this.gameEvents.on("ui:togglePause", this.togglePause, this);
    this.gameEvents.on("ui:resume", this.resumePlay, this);
    this.gameEvents.on("ui:exit", this.requestExit, this);
  }

  preload() {
    const { assets, audio, layout } = this.world;

    this.load.image(assets.platform.key, assets.platform.asset);
    this.load.image(assets.collectible.key, assets.collectible.asset);
    this.load.image(assets.hazard.key, assets.hazard.asset);
    this.load.image(assets.goal.key, assets.goal.asset);
    this.load.image(assets.player.key, assets.player.asset);

    layout.parallaxLayers.forEach((layer) => {
      if (!this.textures.exists(layer.key)) {
        this.load.image(layer.key, layer.asset);
      }
    });

    if (!this.sound.get(audio.music.key)) {
      this.load.audio(audio.music.key, audio.music.asset);
    }

    this.load.audio(audio.sfx.collect.key, audio.sfx.collect.asset);
    this.load.audio(audio.sfx.damage.key, audio.sfx.damage.asset);
    this.load.audio(audio.sfx.jump.key, audio.sfx.jump.asset);
  }

  create() {
    const { layout, palette, assets, audio } = this.world;

    this.cameras.main.setBackgroundColor(palette.background);
    this.physics.world.setBounds(0, 0, layout.width, layout.height);
    this.cameras.main.setBounds(0, 0, layout.width, layout.height);

    layout.parallaxLayers.forEach((layer) => {
      const image = this.add.image(0, layer.y ?? 0, layer.key);
      image.setOrigin(0, 0.5);
      image.setScale(layer.scale ?? 1);
      image.setScrollFactor(layer.scrollFactor, 0);
      image.setDepth(layer.depth ?? -10);
      if (layer.tint !== undefined) {
        image.setTint(layer.tint);
      }
    });

    this.platforms = this.physics.add.staticGroup();
    this.collectibles = this.physics.add.group({ allowGravity: false });
    this.hazards = this.physics.add.group();

    this.createGround();
    this.createPlatforms();
    this.createCollectibles();
    this.createHazards();
    this.createGoal();

    this.player = new Player(this, layout.start.x, layout.start.y, assets.player.key, assets.player.scale ?? 1);
    this.player.setDepth(20);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as BaseScene["wasd"];

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.hazards, this.platforms);
    this.physics.add.collider(this.collectibles, this.platforms);

    this.physics.add.overlap(
      this.player,
      this.collectibles,
      (_, collected) => this.handleCollectible(collected as Collectible),
    );

    if (this.goalZone) {
      this.physics.add.overlap(this.player, this.goalZone, () => this.handleLevelComplete());
    }

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.05);

    this.music = this.sound.add(audio.music.key, {
      loop: audio.music.loop ?? true,
      volume: audio.music.volume ?? 0.35,
    });

    this.sfx.collect = this.sound.add(audio.sfx.collect.key, {
      volume: audio.sfx.collect.volume ?? 0.6,
    });
    this.sfx.damage = this.sound.add(audio.sfx.damage.key, {
      volume: audio.sfx.damage.volume ?? 0.5,
    });
    this.sfx.jump = this.sound.add(audio.sfx.jump.key, {
      volume: audio.sfx.jump.volume ?? 0.4,
    });

    if (this.settings.musicEnabled) {
      this.music?.play();
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onSceneShutdown, this);
    this.emitHudUpdate();
  }

  update(_: number, delta: number) {
    this.player.update(this.cursors, this.wasd, () => {
      if (this.settings.sfxEnabled) {
        this.sfx.jump?.play();
      }
    });

    this.updateHazards(delta);

    // gently regenerate shield over time
    const regenRate = delta * 0.015;
    if (this.stats.shield < this.stats.maxShield) {
      this.stats.shield = Math.min(this.stats.maxShield, this.stats.shield + regenRate);
    }

    this.emitHudUpdate();
  }

  protected createGround() {
    const { layout, assets, palette } = this.world;
    const groundY = layout.groundY;
    const segmentWidth = 180;
    const segments = Math.ceil(layout.width / segmentWidth);

    for (let i = 0; i <= segments; i += 1) {
      const platform = this.platforms.create(i * segmentWidth, groundY, assets.platform.key) as Phaser.Physics.Arcade.Sprite;
      platform.setOrigin(0, 0.5);
      platform.setScale(1.8, 1);
      platform.refreshBody();
      platform.setTint(Phaser.Display.Color.HexStringToColor(palette.primary).color);
    }
  }

  protected createPlatforms() {
    const { assets, palette, layout } = this.world;

    layout.platforms.forEach((platformConfig) => {
      const platform = this.platforms.create(platformConfig.x, platformConfig.y, assets.platform.key) as Phaser.Physics.Arcade.Sprite;
      platform.setScale(platformConfig.scaleX ?? 1, platformConfig.scaleY ?? 1);
      platform.refreshBody();
      platform.setTint(Phaser.Display.Color.HexStringToColor(palette.secondary).color);
    });
  }

  protected createCollectibles() {
    const { assets, palette, layout, id } = this.world;

    layout.collectibles.forEach((collectibleConfig) => {
      const collectible = new Collectible(this, collectibleConfig.x, collectibleConfig.y, assets.collectible.key, {
        id: collectibleConfig.id,
        xp: collectibleConfig.xp,
        label: collectibleConfig.label,
        description: collectibleConfig.description,
      });

      collectible.setTint(Phaser.Display.Color.HexStringToColor(palette.accent).color);
      collectible.setData("worldId", id);
      this.collectibles.add(collectible);
    });
  }

  protected createHazards() {
    const { assets, palette, layout } = this.world;

    layout.hazards.forEach((hazardConfig) => {
      const hazard = this.hazards.create(hazardConfig.x, hazardConfig.y, assets.hazard.key) as Phaser.Physics.Arcade.Sprite;
      hazard.setImmovable(true);
      hazard.body.setAllowGravity(false);
      hazard.setScale(0.9);
      hazard.setTint(Phaser.Display.Color.HexStringToColor(palette.accent).color);
      hazard.setData("hazardId", hazardConfig.id);

      this.hazardMeta.set(hazardConfig.id, {
        id: hazardConfig.id,
        damage: hazardConfig.damage,
        patrol: hazardConfig.patrol
          ? {
              ...hazardConfig.patrol,
              direction: 1,
            }
          : undefined,
      });
    });

    this.physics.add.overlap(this.player, this.hazards, (_, hazard) => {
      this.handleHazardCollision(hazard as Phaser.Physics.Arcade.Sprite);
    });
  }

  protected createGoal() {
    const { layout, assets, palette } = this.world;

    const goal = this.add.sprite(layout.goal.x, layout.goal.y, assets.goal.key);
    goal.setOrigin(0.5, 1);
    goal.setTint(Phaser.Display.Color.HexStringToColor(palette.hud).color);
    goal.setDepth(15);

    this.goalZone = this.add.zone(
      layout.goal.x,
      layout.goal.y - layout.goal.height / 2,
      layout.goal.width,
      layout.goal.height,
    );
    this.goalZone.setOrigin(0.5, 0.5);
    this.physics.add.existing(this.goalZone, true);
  }

  protected updateHazards(delta: number) {
    this.hazards.children.iterate((hazardSprite) => {
      const hazard = hazardSprite as Phaser.Physics.Arcade.Sprite;
      if (!hazard) return;

      const hazardId = hazard.getData("hazardId");
      const meta = hazardId ? this.hazardMeta.get(hazardId) : undefined;
      if (!meta?.patrol) {
        return;
      }

      const patrol = meta.patrol;
      const body = hazard.body as Phaser.Physics.Arcade.Body;

      body.setVelocityX(patrol.direction * patrol.speed);

      if (patrol.direction === 1 && hazard.x >= patrol.maxX) {
        patrol.direction = -1;
      } else if (patrol.direction === -1 && hazard.x <= patrol.minX) {
        patrol.direction = 1;
      }
    });
  }

  protected handleCollectible(collectible: Collectible) {
    if (!collectible.active) return;

    collectible.collect();
    this.questProgress += 1;
    this.stats.collectiblesFound = Math.min(this.totalCollectibles, this.stats.collectiblesFound + 1);
    this.stats.questProgress = Math.min(this.world.quest.target, this.stats.questProgress + 1);

    if (this.settings.sfxEnabled) {
      this.sfx.collect?.play();
    }

    const payload: CollectibleEventPayload = {
      id: collectible.collectibleId,
      xp: collectible.xp,
      x: collectible.x,
      y: collectible.y,
      label: collectible.label,
      description: collectible.description,
      worldId: this.world.id,
    };

    this.gameEvents.emit("collectible:collected", payload);
    this.emitHudUpdate();
  }

  protected handleHazardCollision(hazard: Phaser.Physics.Arcade.Sprite) {
    const now = this.time.now;
    if (now - this.lastDamageTime < this.damageCooldown) {
      return;
    }
    this.lastDamageTime = now;

    const hazardId = hazard.getData("hazardId") as string | undefined;
    const meta = hazardId ? this.hazardMeta.get(hazardId) : undefined;
    const damage = meta?.damage ?? 10;

    if (this.stats.shield > 0) {
      this.stats.shield = Math.max(0, this.stats.shield - damage * 0.7);
    } else {
      this.stats.health = Math.max(0, this.stats.health - damage);
    }

    if (this.settings.sfxEnabled) {
      this.sfx.damage?.play();
    }

    this.player.knockBack(hazard.x);

    this.emitHudUpdate();

    if (this.stats.health <= 0) {
      this.handlePlayerDefeat();
    }
  }

  protected handlePlayerDefeat() {
    const { layout } = this.world;
    this.stats.health = this.stats.maxHealth;
    this.stats.shield = Math.max(this.stats.maxShield * 0.5, 20);

    this.time.delayedCall(250, () => {
      this.player.setVelocity(0, 0);
      this.player.setPosition(layout.start.x, layout.start.y);
      this.emitHudUpdate();
    });
  }

  protected handleLevelComplete() {
    if (this.completed) return;
    this.completed = true;
    this.music?.stop();

    this.gameEvents.emit("game:complete", {
      worldId: this.world.id,
      questProgress: this.questProgress,
      totalCollectibles: this.totalCollectibles,
    });

    this.time.delayedCall(100, () => {
      this.scene.pause();
    });
  }

  protected emitHudUpdate() {
    const payload: HudUpdatePayload = {
      ...this.stats,
      health: Math.round(this.stats.health),
      shield: Math.round(this.stats.shield),
    };
    this.gameEvents.emit("hud:update", payload);
  }

  protected handleSettingsUpdate = (settings: AdventureSettings) => {
    this.settings = settings;

    if (!this.music) return;

    if (this.settings.musicEnabled) {
      if (!this.music.isPlaying) {
        this.music.play();
      }
    } else {
      this.music.stop();
    }
  };

  protected togglePause = () => {
    if (this.scene.isPaused()) {
      this.resumePlay();
      return;
    }

    this.scene.pause();
    this.gameEvents.emit("hud:pause-changed", { paused: true });
  };

  protected resumePlay = () => {
    if (!this.scene.isPaused()) return;

    this.scene.resume();
    this.gameEvents.emit("hud:pause-changed", { paused: false });
  };

  protected requestExit = () => {
    this.gameEvents.emit("game:exit", {
      worldId: this.world.id,
      questProgress: this.questProgress,
      totalCollectibles: this.totalCollectibles,
    });
    this.music?.stop();
    this.scene.stop();
  };

  protected onSceneShutdown() {
    this.music?.stop();
    this.gameEvents.off("settings:update", this.handleSettingsUpdate, this);
    this.gameEvents.off("ui:togglePause", this.togglePause, this);
    this.gameEvents.off("ui:resume", this.resumePlay, this);
    this.gameEvents.off("ui:exit", this.requestExit, this);
  }
}

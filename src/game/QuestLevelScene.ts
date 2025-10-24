import Phaser from 'phaser';
import {
  ActiveQuest,
  LevelRuntimeContext,
  ParallaxLayerConfig,
  QuestLevelDefinition,
} from './types';

interface MovementSettings {
  speed: number;
  jumpVelocity: number;
}

export abstract class QuestLevelScene extends Phaser.Scene {
  protected definition: QuestLevelDefinition;
  protected runtimeContext: LevelRuntimeContext | null = null;
  protected cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  protected player?: Phaser.Physics.Arcade.Sprite;
  protected tileLayer?: Phaser.Tilemaps.TilemapLayer;
  protected hudText?: Phaser.GameObjects.Text;
  private exiting = false;
  private movementSettings: MovementSettings = { speed: 200, jumpVelocity: -360 };

  constructor(definition: QuestLevelDefinition) {
    super({ key: definition.key, active: false });
    this.definition = definition;
  }

  init(data: LevelRuntimeContext) {
    this.runtimeContext = data;
    this.exiting = false;
    this.movementSettings = this.resolveMovementSettings();
  }

  preload() {
    this.ensureTilesetTexture();
    this.ensurePlayerTexture();
  }

  create() {
    const { theme } = this.definition;

    this.cameras.main.setBackgroundColor(theme.backgroundColor);

    this.createParallaxBackgrounds();

    const layer = this.createTilemap();
    this.tileLayer = layer;

    this.createPlayer();
    if (this.player && this.tileLayer) {
      this.physics.add.collider(this.player, this.tileLayer);
    }

    this.cursors = this.input.keyboard?.createCursorKeys();

    this.createExitZone();
    this.createHUD();

    this.cameras.main.startFollow(this.player!, true, 0.1, 0.1, 0, 60);

    this.input.keyboard?.on('keydown-ESC', this.handleEscape, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanup();
    });
  }

  update() {
    if (!this.player || !this.cursors) {
      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body | undefined;
    if (!body) {
      return;
    }

    const { speed, jumpVelocity } = this.movementSettings;

    if (this.cursors.left?.isDown) {
      this.player.setVelocityX(-speed);
      this.player.setFlipX(true);
    } else if (this.cursors.right?.isDown) {
      this.player.setVelocityX(speed);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    if (this.cursors.up && Phaser.Input.Keyboard.JustDown(this.cursors.up) && body.blocked.down) {
      this.player.setVelocityY(jumpVelocity);
    }
  }

  protected resolveMovementSettings(): MovementSettings {
    const difficulty = this.runtimeContext?.difficulty ?? 'normal';

    switch (difficulty) {
      case 'easy':
        return { speed: 185, jumpVelocity: -320 };
      case 'hard':
        return { speed: 230, jumpVelocity: -420 };
      default:
        return { speed: 205, jumpVelocity: -360 };
    }
  }

  protected getTilesetTextureKey() {
    return `${this.definition.key}-tileset`;
  }

  protected getPlayerTextureKey() {
    return 'quest-player';
  }

  protected ensureTilesetTexture() {
    const textureKey = this.getTilesetTextureKey();
    if (this.textures.exists(textureKey)) {
      return;
    }

    const { tiles, tileSize } = this.definition.map;
    const canvas = this.textures.createCanvas(textureKey, tileSize * tiles.length, tileSize);
    const ctx = canvas.getContext();

    tiles.forEach((tile, index) => {
      const color = Phaser.Display.Color.IntegerToColor(tile.color);
      const alpha = tile.alpha ?? 1;
      const startX = index * tileSize;

      ctx.fillStyle = `rgba(${color.red},${color.green},${color.blue},${alpha})`;
      ctx.fillRect(startX, 0, tileSize, tileSize);

      if (tile.collision && alpha > 0) {
        ctx.strokeStyle = `rgba(${color.red},${color.green},${color.blue},0.75)`;
        ctx.lineWidth = 2;
        ctx.strokeRect(startX + 1, 1, tileSize - 2, tileSize - 2);
      }
    });

    canvas.refresh();
  }

  protected ensurePlayerTexture() {
    const key = this.getPlayerTextureKey();
    if (this.textures.exists(key)) {
      return;
    }

    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(this.definition.theme.playerTint, 1);
    graphics.fillRoundedRect(0, 0, 28, 28, 8);
    graphics.lineStyle(2, 0xffffff, 0.85);
    graphics.strokeRoundedRect(0, 0, 28, 28, 8);
    graphics.generateTexture(key, 28, 28);
    graphics.destroy();
  }

  protected createParallaxBackgrounds() {
    const { parallax } = this.definition.theme;
    if (!parallax.length) {
      return;
    }

    const width = Math.max(this.cameras.main.width, this.definition.map.layers[0].data[0].length * this.definition.map.tileSize);

    parallax.forEach((layerConfig) => {
      this.createParallaxLayer(layerConfig, width);
    });
  }

  protected createParallaxLayer(layer: ParallaxLayerConfig, width: number) {
    const height = layer.height;
    const y = this.cameras.main.height - height / 2 + (layer.offsetY ?? 0);
    const rect = this.add.rectangle(width / 2, y, width * 1.5, height, layer.color, layer.alpha);
    rect.setScrollFactor(layer.scrollFactor, 1);
    rect.setDepth(-20 + layer.scrollFactor * 10);

    if (layer.blendMode) {
      rect.setBlendMode(layer.blendMode);
    }
  }

  protected createTilemap() {
    const mapDefinition = this.definition.map;
    const baseLayer = mapDefinition.layers[0];

    const tilemap = this.make.tilemap({
      data: baseLayer.data,
      tileWidth: mapDefinition.tileSize,
      tileHeight: mapDefinition.tileSize,
    });

    const tileset = tilemap.addTilesetImage(
      this.getTilesetTextureKey(),
      undefined,
      mapDefinition.tileSize,
      mapDefinition.tileSize,
      0,
      0,
      0,
    );

    const layer = tilemap.createLayer(0, tileset, 0, 0);
    layer.setCollision(baseLayer.collisionTileIds, true);

    this.physics.world.setBounds(0, 0, tilemap.widthInPixels, tilemap.heightInPixels);
    this.cameras.main.setBounds(0, 0, tilemap.widthInPixels, tilemap.heightInPixels);

    return layer;
  }

  protected createPlayer() {
    const { spawnPoint } = this.definition;

    this.player = this.physics.add.sprite(spawnPoint.x, spawnPoint.y, this.getPlayerTextureKey());
    this.player.setDepth(10);
    this.player.setBounce(0.08);
    this.player.setCollideWorldBounds(true);
    this.player.setTint(this.definition.theme.playerTint);

    const body = this.player.body as Phaser.Physics.Arcade.Body | undefined;
    if (body) {
      body.setSize(20, 26);
      body.setOffset(4, 2);
    }
  }

  protected createHUD() {
    const difficulty = this.runtimeContext?.difficulty ?? 'normal';
    const quests = this.runtimeContext?.activeQuests ?? [];

    const questLines = this.formatQuestLines(quests);

    const hudMessage = [`Difficulty: ${difficulty.toUpperCase()}`, questLines, 'Press ESC to return to the Hub'].join('\n');

    this.hudText = this.add.text(18, 18, hudMessage, {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#ffffff',
      align: 'left',
    });
    this.hudText.setScrollFactor(0);
    this.hudText.setDepth(50);
    this.hudText.setShadow(2, 2, '#000000', 4);
  }

  protected formatQuestLines(quests: ActiveQuest[]) {
    if (!quests.length) {
      return 'Active Quests: None';
    }

    const lines = quests.map((quest) => `• ${quest.title} (${quest.objective})`);
    return ['Active Quests:', ...lines].join('\n');
  }

  protected createExitZone() {
    const { exitZone, theme } = this.definition;
    const portalZone = this.add.zone(exitZone.x, exitZone.y, exitZone.width, exitZone.height);
    this.physics.add.existing(portalZone, true);

    const visual = this.add.rectangle(exitZone.x, exitZone.y, exitZone.width, exitZone.height, theme.accentColor, 0.25);
    visual.setStrokeStyle(2, theme.accentColor, 0.8);
    visual.setDepth(25);
    visual.setBlendMode(Phaser.BlendModes.ADD);

    if (this.player) {
      this.physics.add.overlap(this.player, portalZone, () => this.requestSceneExit('portal'));
    }
  }

  protected handleEscape = () => {
    this.requestSceneExit('escape');
  };

  protected requestSceneExit(reason: 'portal' | 'escape') {
    if (this.exiting) {
      return;
    }

    this.exiting = true;
    this.scene.pause();
    this.game.events.emit('quest:exit', {
      sceneKey: this.definition.key,
      reason,
    });
  }

  protected cleanup() {
    this.input.keyboard?.off('keydown-ESC', this.handleEscape, this);

    this.player?.destroy();
    this.player = undefined;

    this.tileLayer?.destroy();
    this.tileLayer = undefined;

    this.hudText?.destroy();
    this.hudText = undefined;

    this.runtimeContext = null;
    this.cursors = undefined;
    this.exiting = false;
  }
}

import Phaser from 'phaser';

interface LevelIcon {
  id: string;
  name: string;
  sprite: Phaser.GameObjects.Container;
  unlocked: boolean;
  completed: boolean;
}

interface LevelData {
  id: string;
  name: string;
  description: string;
  difficulty: string;
}

interface SceneCallbacks {
  onLevelClick: (levelId: string, levelData: LevelData) => void;
  onLevelHover: (levelId: string, hovered: boolean) => void;
}

export class DesktopHubScene extends Phaser.Scene {
  private levelIcons: LevelIcon[] = [];
  private callbacks?: SceneCallbacks;
  private backgroundPattern?: Phaser.GameObjects.TileSprite;
  private windowFrames: Phaser.GameObjects.Container[] = [];

  constructor() {
    super({ key: 'DesktopHubScene' });
  }

  setCallbacks(callbacks: SceneCallbacks) {
    this.callbacks = callbacks;
  }

  preload() {
    // Create placeholder graphics since we don't have actual assets yet
    this.createPlaceholderAssets();
  }

  create() {
    this.createBackground();
    this.createLevelIcons();
    this.createFloatingWindows();
    this.setupInputHandlers();
  }

  private createPlaceholderAssets() {
    // Create desktop background pattern
    const bgGraphics = this.add.graphics();
    bgGraphics.fillStyle(0x1a1a2e, 1);
    bgGraphics.fillRect(0, 0, 64, 64);
    bgGraphics.fillStyle(0x16213e, 1);
    bgGraphics.fillRect(0, 0, 32, 32);
    bgGraphics.fillRect(32, 32, 32, 32);
    bgGraphics.generateTexture('desktop-bg', 64, 64);
    bgGraphics.destroy();

    // Create icon templates
    this.createIconTexture('icon-math', 0x4cc9f0);
    this.createIconTexture('icon-science', 0x4361ee);
    this.createIconTexture('icon-history', 0x7209b7);
    this.createIconTexture('icon-art', 0xf72585);
    this.createIconTexture('icon-locked', 0x666666);
    
    // Create window frame texture
    const windowGraphics = this.add.graphics();
    windowGraphics.lineStyle(3, 0x4cc9f0, 1);
    windowGraphics.fillStyle(0x0f0f1e, 0.9);
    windowGraphics.fillRoundedRect(0, 0, 200, 150, 8);
    windowGraphics.strokeRoundedRect(0, 0, 200, 150, 8);
    windowGraphics.fillStyle(0x1a1a2e, 1);
    windowGraphics.fillRoundedRect(0, 0, 200, 25, { tl: 8, tr: 8, bl: 0, br: 0 });
    windowGraphics.generateTexture('window-frame', 200, 150);
    windowGraphics.destroy();
  }

  private createIconTexture(key: string, color: number) {
    const graphics = this.add.graphics();
    
    // Icon background
    graphics.fillStyle(color, 1);
    graphics.fillRoundedRect(0, 0, 80, 80, 8);
    
    // Icon border
    graphics.lineStyle(3, 0xffffff, 0.5);
    graphics.strokeRoundedRect(0, 0, 80, 80, 8);
    
    // Add some detail (simplified folder/document look)
    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillRoundedRect(15, 20, 50, 40, 4);
    
    graphics.generateTexture(key, 80, 80);
    graphics.destroy();
  }

  private createBackground() {
    // Animated retro-futuristic desktop background
    this.backgroundPattern = this.add.tileSprite(
      0,
      0,
      this.cameras.main.width,
      this.cameras.main.height,
      'desktop-bg'
    );
    this.backgroundPattern.setOrigin(0, 0);

    // Add grid overlay for retro feel
    const grid = this.add.grid(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      64,
      64,
      0x4cc9f0,
      0,
      0x4cc9f0,
      0.1
    );
  }

  private createLevelIcons() {
    const levels = [
      { id: 'math-land', name: 'Math\nLand', x: 150, y: 150, icon: 'icon-math', unlocked: true },
      { id: 'science-station', name: 'Science\nStation', x: 350, y: 200, icon: 'icon-science', unlocked: true },
      { id: 'history-haven', name: 'History\nHaven', x: 550, y: 150, icon: 'icon-history', unlocked: false },
      { id: 'art-arcade', name: 'Art\nArcade', x: 300, y: 400, icon: 'icon-art', unlocked: false },
    ];

    levels.forEach((level) => {
      const container = this.createLevelIcon(
        level.x,
        level.y,
        level.id,
        level.name,
        level.icon,
        level.unlocked
      );
      
      this.levelIcons.push({
        id: level.id,
        name: level.name,
        sprite: container,
        unlocked: level.unlocked,
        completed: false,
      });
    });
  }

  private createLevelIcon(
    x: number,
    y: number,
    id: string,
    name: string,
    iconTexture: string,
    unlocked: boolean
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    // Icon sprite
    const icon = this.add.sprite(0, 0, unlocked ? iconTexture : 'icon-locked');
    icon.setInteractive({ useHandCursor: true });
    icon.setScale(1);

    // Label
    const label = this.add.text(0, 60, name, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ffffff',
      align: 'center',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 },
    });
    label.setOrigin(0.5);

    // Add glow effect for unlocked icons
    if (unlocked) {
      const glow = this.add.circle(0, 0, 50, 0x4cc9f0, 0.2);
      container.add(glow);
      
      // Pulse animation
      this.tweens.add({
        targets: glow,
        scale: { from: 1, to: 1.2 },
        alpha: { from: 0.2, to: 0.05 },
        duration: 2000,
        repeat: -1,
        yoyo: true,
      });
    }

    container.add([icon, label]);

    // Interactive behaviors
    if (unlocked) {
      icon.on('pointerover', () => {
        this.tweens.add({
          targets: icon,
          scale: 1.1,
          duration: 200,
        });
        if (this.callbacks?.onLevelHover) {
          this.callbacks.onLevelHover(id, true);
        }
      });

      icon.on('pointerout', () => {
        this.tweens.add({
          targets: icon,
          scale: 1,
          duration: 200,
        });
        if (this.callbacks?.onLevelHover) {
          this.callbacks.onLevelHover(id, false);
        }
      });

      icon.on('pointerdown', () => {
        this.tweens.add({
          targets: icon,
          scale: 0.95,
          duration: 100,
          yoyo: true,
          onComplete: () => {
            if (this.callbacks?.onLevelClick) {
              this.callbacks.onLevelClick(id, {
                id,
                name: name.replace('\n', ' '),
                description: `Explore the ${name.replace('\n', ' ')} and master its challenges!`,
                difficulty: 'Medium',
              });
            }
          },
        });
      });
    } else {
      icon.on('pointerdown', () => {
        // Shake animation for locked levels
        this.tweens.add({
          targets: container,
          x: x + 5,
          duration: 50,
          yoyo: true,
          repeat: 3,
        });
      });
    }

    // Float animation
    this.tweens.add({
      targets: container,
      y: y + 10,
      duration: 2000 + Math.random() * 1000,
      repeat: -1,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });

    return container;
  }

  private createFloatingWindows() {
    // Create a few decorative floating windows
    this.createFloatingWindow(50, 50, 'Quest Log');
    this.createFloatingWindow(this.cameras.main.width - 250, 50, 'Achievements');
  }

  private createFloatingWindow(x: number, y: number, title: string) {
    const window = this.add.container(x, y);
    
    const frame = this.add.sprite(0, 0, 'window-frame');
    frame.setOrigin(0, 0);
    
    const titleText = this.add.text(10, 5, title, {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#ffffff',
    });
    
    // Close button
    const closeBtn = this.add.circle(180, 12, 6, 0xff0000);
    closeBtn.setInteractive({ useHandCursor: true });
    
    window.add([frame, titleText, closeBtn]);
    this.windowFrames.push(window);
    
    frame.setInteractive({ draggable: false, useHandCursor: true });
    
    // Minimize/maximize animation on double-click
    frame.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.downTime - pointer.upTime < 300) {
        // Double click
        const currentScale = window.scale;
        this.tweens.add({
          targets: window,
          scale: currentScale === 1 ? 0.5 : 1,
          duration: 300,
          ease: 'Back.easeOut',
        });
      }
    });
  }

  update() {
    // Subtle background animation
    if (this.backgroundPattern) {
      this.backgroundPattern.tilePositionX += 0.1;
      this.backgroundPattern.tilePositionY += 0.05;
    }
  }

  // Public method to update level completion status
  public markLevelComplete(levelId: string) {
    const level = this.levelIcons.find((l) => l.id === levelId);
    if (level) {
      level.completed = true;
      // Add a checkmark or star to the icon
      const checkmark = this.add.text(30, -30, '✓', {
        fontSize: '32px',
        color: '#00ff00',
      });
      level.sprite.add(checkmark);
    }
  }

  // Public method to unlock a level
  public unlockLevel(levelId: string) {
    const levelIndex = this.levelIcons.findIndex((l) => l.id === levelId);
    if (levelIndex !== -1 && !this.levelIcons[levelIndex].unlocked) {
      this.levelIcons[levelIndex].unlocked = true;
      // Recreate the icon as unlocked
      // (In production, this would be more sophisticated)
    }
  }
}

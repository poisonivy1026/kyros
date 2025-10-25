import Phaser from "phaser";

interface MovementKeys {
  up: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private readonly speed = 260;
  private readonly jumpVelocity = 520;
  private readonly knockbackForce = 260;
  private readonly jumpCooldown = 120;
  private lastJumpTime = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, scale = 1) {
    super(scene, x, y, texture);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(scale);
    this.setCollideWorldBounds(true);
    this.setBounce(0.05, 0);
    this.setDragX(900);
    this.body.setSize(this.width * 0.45, this.height * 0.85);
    this.body.setOffset(this.width * 0.25, this.height * 0.1);
  }

  public update(
    cursors: Phaser.Types.Input.Keyboard.CursorKeys,
    wasd: MovementKeys,
    onJump?: () => void,
  ) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!body) return;

    const left = Boolean(cursors.left?.isDown || wasd.left?.isDown);
    const right = Boolean(cursors.right?.isDown || wasd.right?.isDown);

    if (left) {
      body.setVelocityX(-this.speed);
      this.setFlipX(true);
    } else if (right) {
      body.setVelocityX(this.speed);
      this.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }

    const canJump = body.onFloor() || body.blocked.down;
    const wantsToJump =
      Phaser.Input.Keyboard.JustDown(cursors.up!) || Phaser.Input.Keyboard.JustDown(wasd.up!);

    if (wantsToJump && canJump && this.scene.time.now - this.lastJumpTime > this.jumpCooldown) {
      body.setVelocityY(-this.jumpVelocity);
      this.lastJumpTime = this.scene.time.now;
      onJump?.();
    }
  }

  public knockBack(fromX: number) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!body) return;

    const direction = this.x < fromX ? -1 : 1;
    body.setVelocityX(direction * this.knockbackForce);
    body.setVelocityY(-this.knockbackForce);
  }
}

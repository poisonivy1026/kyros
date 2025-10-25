import Phaser from "phaser";

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  readonly collectibleId: string;
  readonly xp: number;
  readonly label: string;
  readonly description?: string;

  private pulseTween?: Phaser.Tweens.Tween;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    options: { id: string; xp: number; label: string; description?: string },
  ) {
    super(scene, x, y, texture);

    this.collectibleId = options.id;
    this.xp = options.xp;
    this.label = options.label;
    this.description = options.description;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(0.9);
    this.setBounce(0.4);
    this.setDepth(5);
    this.body.setAllowGravity(false);

    this.pulseTween = scene.tweens.add({
      targets: this,
      duration: 1500,
      repeat: -1,
      yoyo: true,
      props: {
        y: { value: "-=12", duration: 1500, ease: Phaser.Math.Easing.Sine.InOut },
        scale: { value: 1.05, duration: 1500, ease: Phaser.Math.Easing.Sine.InOut },
      },
    });
  }

  collect() {
    this.disableBody(true, true);
    this.pulseTween?.stop();
  }
}

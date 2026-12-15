import Phaser from 'phaser';
import { DEPTH, INNER_LEFT, INNER_RIGHT, INNER_TOP, INNER_BOTTOM } from '../config.js';

// Pooled projectile used by both the player and enemies.
export default class Bullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'bul_p');
    this.setDepth(DEPTH.bullet);
  }

  fire(x, y, angle, opts) {
    this.enableBody(true, x, y, true, true);
    this.setTexture(opts.texture || 'bul_p');
    this.setScale(opts.scale || 1);
    this.setAlpha(1);
    this.setAngle(0);
    this.body.setAllowGravity(false);
    this.body.setCircle(Math.max(2, (this.width * (opts.scale || 1)) / 2 - 1));
    this.body.setOffset((this.width - this.body.width) / 2, (this.height - this.body.height) / 2);
    this.damage = opts.damage;
    this.range = opts.range || 400;
    this.pierce = !!opts.pierce;
    this.ricochet = !!opts.ricochet;
    this.burn = !!opts.burn;
    this.explosive = opts.explosive || 0;
    this.flame = !!opts.flame;
    this.fromPlayer = !!opts.fromPlayer;
    this.travelled = 0;
    this.hits = new Set();
    this.speed = opts.speed;
    const vx = Math.cos(angle) * opts.speed;
    const vy = Math.sin(angle) * opts.speed;
    this.setVelocity(vx, vy);
    this.body.setBounce(this.ricochet ? 1 : 0);
    this.bounces = this.ricochet ? 1 : 0;
    if (opts.texture === 'rocket') this.setRotation(angle);
    if (this.flame) {
      this.anims.play('flame_burn', true);
      this.setAngle(Phaser.Math.Between(0, 360));
    } else {
      this.anims.stop();
      this.setFrame(0);
    }
    if (opts.tint) this.setTint(opts.tint);
    else this.clearTint();
    return this;
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    this.travelled += (this.speed * delta) / 1000;
    if (this.flame) {
      const f = this.travelled / this.range;
      this.setScale(0.6 + f * 1.2);
      this.setAlpha(1 - f * 0.7);
    }
    if (this.travelled >= this.range) {
      if (this.explosive) this.scene.explode(this.x, this.y, this.explosive, this.damage, this.fromPlayer);
      this.kill();
      return;
    }
    const outX = this.x < INNER_LEFT || this.x > INNER_RIGHT;
    const outY = this.y < INNER_TOP || this.y > INNER_BOTTOM;
    if (outX || outY) {
      if (this.ricochet && this.bounces > 0) {
        this.bounces -= 1;
        if (outX) {
          this.x = Phaser.Math.Clamp(this.x, INNER_LEFT, INNER_RIGHT);
          this.setVelocityX(-this.body.velocity.x);
        }
        if (outY) {
          this.y = Phaser.Math.Clamp(this.y, INNER_TOP, INNER_BOTTOM);
          this.setVelocityY(-this.body.velocity.y);
        }
      } else {
        this.x = Phaser.Math.Clamp(this.x, INNER_LEFT, INNER_RIGHT);
        this.y = Phaser.Math.Clamp(this.y, INNER_TOP, INNER_BOTTOM);
        this.onWall();
      }
    }
  }

  // Called when a wall or obstacle is hit. Returns true if the bullet survived (ricochet).
  onWall() {
    if (this.explosive) {
      this.scene.explode(this.x, this.y, this.explosive, this.damage, this.fromPlayer);
      this.kill();
      return false;
    }
    if (this.ricochet && this.bounces > 0) {
      this.bounces -= 1;
      return true;
    }
    if (!this.flame) this.scene.spark(this.x, this.y);
    this.kill();
    return false;
  }

  kill() {
    this.disableBody(true, true);
    this.hits.clear();
  }
}

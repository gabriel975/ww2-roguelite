import Phaser from 'phaser';
import { DEPTH } from '../config.js';
import { ENEMY_STATS } from '../data/enemies.js';
import { sfx } from '../systems/sfx.js';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type, stats = ENEMY_STATS[type]) {
    super(scene, x, y, stats.texture, 0);
    this.scene = scene;
    this.type = type;
    this.def = stats;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // Join the group first: a physics group resets body defaults (world bounds, immovable) on add.
    scene.enemies.add(this);
    this.setDepth(DEPTH.entity);
    this.setCollideWorldBounds(true);
    this.body.setSize(18, 20).setOffset(7, 10);

    this.maxHp = stats.hp * scene.enemyHpMul;
    this.hp = this.maxHp;
    this.speed = stats.speed;
    this.contactDamage = stats.contact;
    this.isBoss = false;
    this.dead = false;
    this.activeAt = scene.time.now + 600;
    this.stunUntil = 0;
    this.burnUntil = 0;
    this.burnTick = 0;
    this.flashTimer = null;
    this.hasWalk = scene.anims.exists(`${stats.texture}_walk`);

    // Spawn-in: pop up from nothing.
    this.setScale(0.2);
    this.setAlpha(0.3);
    scene.tweens.add({ targets: this, scale: 1, alpha: 1, duration: 350, ease: 'Back.Out' });
  }

  get player() {
    return this.scene.player;
  }

  distToPlayer() {
    return Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y);
  }

  angleToPlayer() {
    return Phaser.Math.Angle.Between(this.x, this.y, this.player.x, this.player.y);
  }

  moveToward(x, y, speed = this.speed) {
    const a = Phaser.Math.Angle.Between(this.x, this.y, x, y);
    this.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
  }

  moveAway(x, y, speed = this.speed) {
    const a = Phaser.Math.Angle.Between(x, y, this.x, this.y);
    this.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
  }

  // Stays between min and max distance of the player, strafing a little.
  keepDistance(min, max, time) {
    const d = this.distToPlayer();
    if (d > max) this.moveToward(this.player.x, this.player.y);
    else if (d < min) this.moveAway(this.player.x, this.player.y);
    else {
      const a = this.angleToPlayer() + Math.PI / 2 * (Math.sin(time / 900 + this.strafeSeed) > 0 ? 1 : -1);
      this.setVelocity(Math.cos(a) * this.speed * 0.6, Math.sin(a) * this.speed * 0.6);
    }
  }

  shootAt(x, y, opts = {}) {
    const a = Phaser.Math.Angle.Between(this.x, this.y, x, y) + (opts.offset || 0);
    this.scene.fireEnemyBullet(this.x, this.y, a, {
      speed: opts.speed || 200,
      damage: opts.damage || 1,
      range: opts.range || 520,
      texture: opts.texture || 'bul_e',
      scale: opts.scale || 1,
    });
  }

  takeDamage(amount, source) {
    if (this.dead) return;
    this.hp -= amount;
    this.setTintFill(0xffffff);
    if (this.flashTimer) this.flashTimer.remove(false);
    this.flashTimer = this.scene.time.delayedCall(60, () => {
      if (this.active) this.clearTint();
    });
    if (source && source.burn) this.burnUntil = this.scene.time.now + 2000;
    if (source && !this.isBoss && this.speed > 0 && source.x != null) {
      const a = Phaser.Math.Angle.Between(source.x, source.y, this.x, this.y);
      this.setVelocity(Math.cos(a) * 160, Math.sin(a) * 160);
      this.stunUntil = this.scene.time.now + 90;
    }
    if (this.hp <= 0) this.die();
    else sfx.play('hit');
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.scene.onEnemyKilled(this);
    this.destroy();
  }

  update(time, delta) {
    if (this.dead || !this.active) return;
    if (time < this.burnUntil && time > this.burnTick) {
      this.burnTick = time + 400;
      this.scene.flamePuff(this.x, this.y - 8);
      this.takeDamage(0.5, null);
      if (this.dead) return;
    }
    if (time < this.activeAt || time < this.stunUntil) return;
    this.think(time, delta);
    if (this.hasWalk) {
      if (this.body.velocity.lengthSq() > 4) {
        this.anims.play(`${this.def.texture}_walk`, true);
        if (Math.abs(this.body.velocity.x) > 5) this.setFlipX(this.body.velocity.x < 0);
      } else this.anims.play(`${this.def.texture}_idle`, true);
    }
    this.setDepth(DEPTH.entity + this.y / 10000);
  }

  // Overridden per enemy type.
  think() {}
}

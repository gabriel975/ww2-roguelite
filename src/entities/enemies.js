import Phaser from 'phaser';
import Enemy from './Enemy.js';
import { DEPTH } from '../config.js';
import { sfx } from '../systems/sfx.js';

const rnd = (a, b) => Phaser.Math.Between(a, b);

export class Rifleman extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'rifle');
    this.nextShot = scene.time.now + rnd(900, 1800);
    this.strafeSeed = Math.random() * 10;
  }
  think(time) {
    this.keepDistance(140, 260, time);
    if (time > this.nextShot) {
      this.nextShot = time + rnd(1300, 1900) / this.scene.enemyAggro;
      this.shootAt(this.player.x, this.player.y, { speed: 210 });
      sfx.play('eshoot');
    }
  }
}

export class Charger extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'charger');
    this.state = 'chase';
    this.stateUntil = 0;
  }
  think(time) {
    const d = this.distToPlayer();
    if (this.state === 'chase') {
      this.moveToward(this.player.x, this.player.y);
      if (d < 130) {
        this.state = 'windup';
        this.stateUntil = time + 350;
        this.setVelocity(0, 0);
        this.target = { x: this.player.x, y: this.player.y };
        this.setTint(0xffaaaa);
      }
    } else if (this.state === 'windup') {
      this.setVelocity(0, 0);
      if (time > this.stateUntil) {
        this.state = 'dash';
        this.stateUntil = time + 420;
        this.clearTint();
        const a = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
        this.setVelocity(Math.cos(a) * this.speed * 2.6, Math.sin(a) * this.speed * 2.6);
      }
    } else if (this.state === 'dash') {
      if (time > this.stateUntil) {
        this.state = 'rest';
        this.stateUntil = time + 500;
        this.setVelocity(0, 0);
      }
    } else if (time > this.stateUntil) this.state = 'chase';
  }
}

export class Hound extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'hound');
    this.body.setSize(22, 12).setOffset(5, 12);
    this.seed = Math.random() * 100;
  }
  think(time) {
    const a = this.angleToPlayer() + Math.sin(time / 180 + this.seed) * 0.8;
    this.setVelocity(Math.cos(a) * this.speed, Math.sin(a) * this.speed);
  }
}

export class Grenadier extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'grenadier');
    this.nextThrow = scene.time.now + rnd(1200, 2000);
    this.strafeSeed = Math.random() * 10;
  }
  think(time) {
    this.keepDistance(180, 300, time);
    if (time > this.nextThrow) {
      this.nextThrow = time + rnd(2200, 3000) / this.scene.enemyAggro;
      const tx = this.player.x + rnd(-24, 24);
      const ty = this.player.y + rnd(-24, 24);
      this.scene.throwGrenade(this.x, this.y, tx, ty, { fromPlayer: false, damage: 2, radius: 50 });
      sfx.play('grenade');
    }
  }
}

export class MGNest extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'mg');
    this.setImmovable(true);
    this.body.moves = false;
    this.body.setSize(26, 24).setOffset(3, 4);
    this.nextBurst = scene.time.now + rnd(800, 1500);
    this.burstLeft = 0;
    this.burstTick = 0;
  }
  think(time) {
    const d = this.distToPlayer();
    if (this.burstLeft > 0) {
      if (time > this.burstTick) {
        this.burstTick = time + 95;
        this.burstLeft -= 1;
        this.shootAt(this.player.x, this.player.y, { speed: 260, offset: (Math.random() - 0.5) * 0.35 });
        sfx.play('eshoot');
      }
      return;
    }
    if (d < 360 && time > this.nextBurst) {
      this.nextBurst = time + rnd(1800, 2600) / this.scene.enemyAggro;
      this.burstLeft = 7;
      this.setTint(0xffcc88);
      this.scene.time.delayedCall(250, () => this.active && this.clearTint());
    }
  }
}

export class Flamer extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'flamer');
    this.spewUntil = 0;
    this.nextSpew = 0;
    this.spewTick = 0;
  }
  think(time) {
    const d = this.distToPlayer();
    if (time < this.spewUntil) {
      this.setVelocity(0, 0);
      if (time > this.spewTick) {
        this.spewTick = time + 60;
        this.scene.fireEnemyBullet(this.x, this.y, this.angleToPlayer() + (Math.random() - 0.5) * 0.5, {
          speed: 190,
          damage: 1,
          range: 120,
          texture: 'flame',
          flame: true,
          scale: 1,
        });
        sfx.play('flame');
      }
      return;
    }
    if (d < 115 && time > this.nextSpew) {
      this.spewUntil = time + 1100;
      this.nextSpew = time + 2600;
      return;
    }
    this.moveToward(this.player.x, this.player.y);
  }
}

export class Sniper extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'sniper');
    this.state = 'reposition';
    this.stateUntil = scene.time.now + 800;
    this.strafeSeed = Math.random() * 10;
    this.laser = scene.add.graphics().setDepth(DEPTH.fx);
  }
  think(time) {
    if (this.state === 'reposition') {
      this.keepDistance(240, 360, time);
      if (time > this.stateUntil) {
        this.state = 'aim';
        this.stateUntil = time + 1100;
        this.setVelocity(0, 0);
        sfx.play('sniper_aim');
      }
    } else if (this.state === 'aim') {
      this.setVelocity(0, 0);
      const a = this.angleToPlayer();
      const pulse = 0.4 + 0.6 * ((this.stateUntil - time) / 1100 < 0.3 ? 1 : 0.4);
      this.laser.clear().lineStyle(1, 0xff5a36, pulse).lineBetween(this.x, this.y, this.x + Math.cos(a) * 700, this.y + Math.sin(a) * 700);
      if (time > this.stateUntil) {
        this.laser.clear();
        this.shootAt(this.player.x, this.player.y, { speed: 560, damage: 2, texture: 'bul_sniper', range: 800 });
        sfx.play('shoot_heavy');
        this.state = 'reposition';
        this.stateUntil = time + rnd(1500, 2400);
      }
    }
  }
  destroy(fromScene) {
    this.laser?.destroy();
    super.destroy(fromScene);
  }
}

export class Officer extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'officer');
    this.nextShot = scene.time.now + 1200;
    this.nextCall = scene.time.now + 4000;
    this.calls = 2;
    this.strafeSeed = Math.random() * 10;
  }
  think(time) {
    this.keepDistance(120, 220, time);
    if (time > this.nextShot) {
      this.nextShot = time + 1700 / this.scene.enemyAggro;
      for (const off of [-0.3, 0, 0.3]) this.shootAt(this.player.x, this.player.y, { speed: 220, offset: off });
      sfx.play('eshoot');
    }
    if (this.calls > 0 && time > this.nextCall && this.scene.enemies.countActive(true) < 9) {
      this.calls -= 1;
      this.nextCall = time + 6000;
      this.scene.spawnText(this.x, this.y - 24, 'REINFORCE!', 0xf3c94a);
      this.scene.spawnEnemy('rifle', this.x - 40, this.y);
      this.scene.spawnEnemy('charger', this.x + 40, this.y);
    }
  }
}

export const ENEMY_CLASSES = {
  rifle: Rifleman,
  charger: Charger,
  hound: Hound,
  grenadier: Grenadier,
  mg: MGNest,
  flamer: Flamer,
  sniper: Sniper,
  officer: Officer,
};

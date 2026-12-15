import Phaser from 'phaser';
import Enemy from './Enemy.js';
import { BOSS_STATS } from '../data/enemies.js';
import { CENTER_X, INNER_TOP, INNER_LEFT, INNER_RIGHT, INNER_BOTTOM, DEPTH } from '../config.js';
import { sfx } from '../systems/sfx.js';
import { bus, EV } from '../systems/events.js';

const rnd = (a, b) => Phaser.Math.Between(a, b);

class Boss extends Enemy {
  constructor(scene, x, y, id) {
    const st = BOSS_STATS[id];
    super(scene, x, y, id, { ...st, speed: 0, contact: 2, cost: 0 });
    this.isBoss = true;
    this.bossId = id;
    this.maxHp = st.hp * scene.bossHpMul;
    this.hp = this.maxHp;
    this.activeAt = scene.time.now + 1500;
    this.setScale(1).setAlpha(1);
    this.shadow = scene.add.image(x, y + this.height / 2 - 4, 'shadow').setDepth(DEPTH.shadow).setScale(this.width / 24, 1.2);
    this.emitHp();
  }

  emitHp() {
    bus.emit(EV.BOSS, { name: this.def.name, hp: Math.max(0, this.hp), maxHp: this.maxHp });
  }

  get hpFrac() {
    return this.hp / this.maxHp;
  }

  takeDamage(amount, source) {
    if (this.dead) return;
    super.takeDamage(amount, source);
    if (!this.dead) this.emitHp();
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    bus.emit(EV.BOSS, null);
    this.scene.onBossKilled(this);
    this.shadow?.destroy();
    this.destroy();
  }

  destroy(fromScene) {
    this.shadow?.destroy();
    super.destroy(fromScene);
  }

  update(time, delta) {
    super.update(time, delta);
    if (this.active && this.shadow) this.shadow.setPosition(this.x, this.y + this.height / 2 - 4);
  }
}

// ---------- Floor 1: Steel Boar (heavy tank) ----------
export class TankBoss extends Boss {
  constructor(scene) {
    super(scene, CENTER_X, INNER_TOP + 70, 'tank');
    this.body.setSize(68, 48).setOffset(6, 4);
    this.setImmovable(true);
    this.state = 'patrol';
    this.stateUntil = scene.time.now + 2500;
    this.targetX = CENTER_X;
    this.houndsSpawned = 0;
    this.contactDamage = 2;
  }

  pickAttack(time) {
    const opts = ['cannon', 'mg'];
    if (this.hpFrac < 0.6) opts.push('charge', 'charge');
    this.state = Phaser.Utils.Array.GetRandom(opts);
    this.setVelocity(0, 0);
    if (this.state === 'cannon') {
      this.shots = this.hpFrac < 0.5 ? 3 : 2;
      this.stateUntil = time + 450;
      this.setTint(0xffcc88);
    } else if (this.state === 'mg') {
      this.shots = 10;
      this.stateUntil = time + 300;
    } else {
      this.stateUntil = time + 700;
      this.setTint(0xff8888);
      this.scene.shake(2, 600);
    }
  }

  think(time) {
    switch (this.state) {
      case 'patrol': {
        const dx = this.targetX - this.x;
        if (Math.abs(dx) < 6) this.targetX = rnd(INNER_LEFT + 60, INNER_RIGHT - 60);
        this.setVelocityX(Math.sign(dx) * 70);
        // Drift toward the player's row but stay in the upper two thirds of the arena.
        const wantY = Phaser.Math.Clamp(this.player.y, INNER_TOP + 60, INNER_TOP + 190);
        this.setVelocityY(Math.sign(wantY - this.y) * 25);
        if (time > this.stateUntil) this.pickAttack(time);
        break;
      }
      case 'cannon':
        if (time > this.stateUntil) {
          this.clearTint();
          this.shots -= 1;
          this.scene.fireEnemyBullet(this.x, this.y, this.angleToPlayer(), { speed: 200, damage: 2, range: 600, texture: 'shell', explosive: 56 });
          this.scene.muzzleFlash(this.x + Math.cos(this.angleToPlayer()) * 40, this.y + Math.sin(this.angleToPlayer()) * 20);
          sfx.play('shoot_heavy');
          this.scene.shake(3, 150);
          if (this.shots > 0) this.stateUntil = time + 650;
          else this.rest(time, 1200);
        }
        break;
      case 'mg':
        if (time > this.stateUntil) {
          this.shots -= 1;
          this.shootAt(this.player.x, this.player.y, { speed: 250, offset: (Math.random() - 0.5) * 0.4 });
          sfx.play('eshoot');
          this.stateUntil = time + 85;
          if (this.shots <= 0) this.rest(time, 1000);
        }
        break;
      case 'charge':
        if (time > this.stateUntil) {
          this.clearTint();
          const a = this.angleToPlayer();
          this.setVelocity(Math.cos(a) * 340, Math.sin(a) * 340);
          this.state = 'charging';
          this.stateUntil = time + 1100;
          sfx.play('roar');
        }
        break;
      case 'charging':
        if (time > this.stateUntil || this.body.blocked.none === false) {
          this.setVelocity(0, 0);
          this.scene.shake(6, 250);
          sfx.play('explode');
          if (this.houndsSpawned < 2 && this.scene.enemies.countActive(true) < 4) {
            this.houndsSpawned += 1;
            this.scene.spawnEnemy('hound', this.x - 50, this.y + 40);
            this.scene.spawnEnemy('hound', this.x + 50, this.y + 40);
          }
          this.rest(time, 900);
        }
        break;
      case 'rest':
        if (time > this.stateUntil) {
          this.state = 'patrol';
          this.stateUntil = time + rnd(1200, 2200);
        }
        break;
      default:
        break;
    }
  }

  rest(time, ms) {
    this.state = 'rest';
    this.setVelocity(0, 0);
    this.stateUntil = time + ms;
  }
}

// ---------- Floor 2: Thunder Bunker (fortified emplacement) ----------
class Turret extends Enemy {
  constructor(scene, x, y, owner) {
    super(scene, x, y, 'turret', { hp: 12, speed: 0, contact: 1, texture: 'b_turret', name: 'Turret', cost: 0 });
    this.owner = owner;
    this.setImmovable(true);
    this.body.moves = false;
    this.body.setSize(22, 22).setOffset(1, 1);
    this.nextBurst = scene.time.now + rnd(1500, 2500);
    this.burstLeft = 0;
    this.burstTick = 0;
  }
  think(time) {
    if (this.burstLeft > 0) {
      if (time > this.burstTick) {
        this.burstTick = time + 110;
        this.burstLeft -= 1;
        this.shootAt(this.player.x, this.player.y, { speed: 230, offset: (Math.random() - 0.5) * 0.3 });
        sfx.play('eshoot');
      }
      return;
    }
    if (time > this.nextBurst) {
      this.nextBurst = time + rnd(2000, 3200);
      this.burstLeft = 5;
    }
  }
  die() {
    if (this.dead) return;
    this.owner?.onTurretDown();
    super.die();
  }
}

export class BunkerBoss extends Boss {
  constructor(scene) {
    super(scene, CENTER_X, INNER_TOP + 46, 'bunker');
    this.body.setSize(88, 48).setOffset(4, 8);
    this.setImmovable(true);
    this.body.moves = false;
    this.turrets = [];
    this.nextAttack = scene.time.now + 2500;
    this.nextSpawn = scene.time.now + 6000;
    this.nextSpecial = scene.time.now + 8000;
    this.contactDamage = 1;
    scene.time.delayedCall(800, () => {
      if (!this.active) return;
      for (const sx of [-1, 1]) {
        this.turrets.push(new Turret(scene, CENTER_X + sx * 160, INNER_TOP + 60, this));
      }
    });
  }

  onTurretDown() {
    this.turrets = this.turrets.filter((t) => !t.dead);
    this.scene.spawnText(this.x, this.y - 40, this.turrets.length ? 'TURRET DOWN' : 'ARMOR BREACHED', 0xf3c94a);
  }

  takeDamage(amount, source) {
    const reduced = this.turrets.length > 0 ? amount * 0.5 : amount;
    super.takeDamage(reduced, source);
  }

  think(time) {
    const p = this.player;
    if (time > this.nextAttack) {
      this.nextAttack = time + (this.hpFrac < 0.45 ? 2000 : 2800);
      const rings = this.hpFrac < 0.45 ? 6 : 4;
      const pts = [{ x: p.x, y: p.y }];
      for (let i = 1; i < rings; i++) pts.push({ x: p.x + rnd(-110, 110), y: p.y + rnd(-90, 90) });
      for (const pt of pts) this.scene.artilleryStrike(pt.x, pt.y, 1000, 52, 2);
      sfx.play('shoot_heavy');
    }
    if (time > this.nextSpawn && this.scene.enemies.countActive(true) < 6) {
      this.nextSpawn = time + 9000;
      this.scene.spawnEnemy(Math.random() < 0.5 ? 'rifle' : 'charger', INNER_LEFT + 40, INNER_BOTTOM - 40);
      this.scene.spawnEnemy(Math.random() < 0.5 ? 'rifle' : 'charger', INNER_RIGHT - 40, INNER_BOTTOM - 40);
      this.scene.spawnText(this.x, this.y - 40, 'REINFORCEMENTS', 0xf3c94a);
    }
    if (time > this.nextSpecial) {
      this.nextSpecial = time + (this.hpFrac < 0.45 ? 3200 : 5000);
      const n = this.hpFrac < 0.45 ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (time % 1000) / 1000;
        this.scene.fireEnemyBullet(this.x, this.y + 20, a, { speed: 150, damage: 1, range: 520, texture: 'shell', scale: 0.8 });
      }
      sfx.play('shoot_heavy');
    }
  }
}

// ---------- Floor 3: General Vulture ----------
export class GeneralBoss extends Boss {
  constructor(scene) {
    super(scene, CENTER_X, INNER_TOP + 80, 'general');
    this.body.setSize(20, 26).setOffset(6, 12);
    this.speed = 95;
    this.state = 'move';
    this.stateUntil = scene.time.now + 2000;
    this.strafeSeed = Math.random() * 10;
    this.summons = [0.7, 0.35];
    this.attackIndex = 0;
    this.contactDamage = 2;
  }

  think(time) {
    const phase2 = this.hpFrac < 0.5;
    if (this.summons.length && this.hpFrac < this.summons[0] && this.scene.enemies.countActive(true) < 6) {
      this.summons.shift();
      this.scene.spawnText(this.x, this.y - 30, 'GUARDS!', 0xf3c94a);
      this.scene.spawnEnemy('rifle', INNER_LEFT + 40, INNER_TOP + 40);
      this.scene.spawnEnemy('rifle', INNER_RIGHT - 40, INNER_TOP + 40);
      this.scene.spawnEnemy('charger', CENTER_X, INNER_BOTTOM - 40);
    }

    switch (this.state) {
      case 'move':
        this.speed = phase2 ? 130 : 95;
        this.keepDistance(140, 230, time);
        if (time > this.stateUntil) {
          const cycle = phase2 ? ['fan', 'ring', 'strike', 'artillery', 'ring'] : ['fan', 'strike', 'artillery'];
          this.state = cycle[this.attackIndex++ % cycle.length];
          this.setVelocity(0, 0);
          this.stateUntil = time + (this.state === 'strike' ? 600 : 250);
          if (this.state === 'strike') this.setTint(0xff8888);
        }
        break;
      case 'fan':
        if (time > this.stateUntil) {
          for (const off of [-0.5, -0.25, 0, 0.25, 0.5]) this.shootAt(this.player.x, this.player.y, { speed: 230, offset: off });
          sfx.play('eshoot');
          this.backToMove(time, 1300);
        }
        break;
      case 'ring':
        if (time > this.stateUntil) {
          const n = 14;
          for (let i = 0; i < n; i++) this.scene.fireEnemyBullet(this.x, this.y, (i / n) * Math.PI * 2, { speed: 140, damage: 1, range: 500 });
          sfx.play('shoot_heavy');
          this.backToMove(time, 1200);
        }
        break;
      case 'strike':
        if (time > this.stateUntil) {
          this.clearTint();
          const a = this.angleToPlayer();
          this.setVelocity(Math.cos(a) * 420, Math.sin(a) * 420);
          this.state = 'striking';
          this.stateUntil = time + 380;
          sfx.play('dash');
        }
        break;
      case 'striking':
        if (time > this.stateUntil) {
          this.setVelocity(0, 0);
          for (let i = 0; i < 6; i++) this.scene.fireEnemyBullet(this.x, this.y, (i / 6) * Math.PI * 2 + 0.3, { speed: 170, damage: 1, range: 300 });
          this.backToMove(time, 900);
        }
        break;
      case 'artillery':
        if (time > this.stateUntil) {
          const p = this.player;
          this.scene.artilleryStrike(p.x, p.y, 900, 50, 2);
          this.scene.artilleryStrike(p.x + rnd(-80, 80), p.y + rnd(-60, 60), 1100, 50, 2);
          this.scene.artilleryStrike(p.x + rnd(-80, 80), p.y + rnd(-60, 60), 1300, 50, 2);
          this.backToMove(time, 1500);
        }
        break;
      default:
        break;
    }
  }

  backToMove(time, ms) {
    this.state = 'move';
    this.stateUntil = time + ms;
  }
}

export const BOSS_CLASSES = { tank: TankBoss, bunker: BunkerBoss, general: GeneralBoss };

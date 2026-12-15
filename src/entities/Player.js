import Phaser from 'phaser';
import { DEPTH } from '../config.js';
import { CHARACTERS } from '../data/characters.js';
import { WEAPONS } from '../data/weapons.js';
import { ITEMS } from '../data/items.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';

const DIR_VEC = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, run) {
    const def = CHARACTERS[run.characterId];
    super(scene, x, y, def.texture, 0);
    this.scene = scene;
    this.run = run;
    this.def = def;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.entity);
    this.body.setSize(16, 18).setOffset(8, 12);
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(x, y + 14, 'shadow').setDepth(DEPTH.shadow).setAlpha(0.6);

    this.facing = 'down';
    this.lastShot = 0;
    this.invulnUntil = 0;
    this.abilityReadyAt = 0;
    this.dashUntil = 0;
    this.dead = false;
    this.controlsEnabled = true;
    this.wireSlowUntil = 0;

    this.recompute();
    if (run.hp == null) run.hp = this.stats.maxHp;
    this.hp = Math.min(run.hp, this.stats.maxHp);
    this.armor = run.armor || 0;
  }

  get weapon() {
    return WEAPONS[this.run.weaponId];
  }

  recompute() {
    const def = this.def;
    const s = {
      maxHp: def.hp + save.rank('vitality') * 2,
      speed: def.speed * (1 + 0.06 * save.rank('fitness')),
      damage: def.damage * (1 + 0.1 * save.rank('marksman')),
      fireRate: def.fireRate,
      range: 1,
      bulletSpeed: 1,
      extraShots: 0,
      spreadShots: 0,
      luck: 0,
      cooldownMul: 1 - 0.12 * save.rank('drill'),
      armor: 0,
      heal: 0,
      flags: {},
    };
    for (const id of this.run.items) ITEMS[id]?.apply(s);
    this.stats = s;
    if (this.hp != null) this.hp = Math.min(this.hp, s.maxHp);
    return s;
  }

  addItem(id) {
    const before = this.stats;
    this.run.items.push(id);
    const after = this.recompute();
    const heal = after.heal - before.heal;
    if (heal > 0) this.heal(heal);
    if (id === 'vest' && this.armor < 1) this.armor = 1;
    this.hp = Math.min(this.hp, after.maxHp);
    this.syncRun();
  }

  setWeapon(id) {
    this.run.weaponId = id;
    this.syncRun();
  }

  syncRun() {
    this.run.hp = this.hp;
    this.run.armor = this.armor;
  }

  heal(amount) {
    this.hp = Math.min(this.stats.maxHp, this.hp + amount);
    this.syncRun();
    this.scene.events.emit('hud');
  }

  addArmor(n = 1) {
    this.armor = Math.min(3, this.armor + n);
    this.syncRun();
    this.scene.events.emit('hud');
  }

  isInvulnerable(time) {
    return time < this.invulnUntil || time < this.dashUntil || this.scene.godMode;
  }

  hurt(amount, time = this.scene.time.now) {
    if (this.dead || this.isInvulnerable(time)) return false;
    if (this.armor > 0) {
      this.armor -= 1;
      sfx.play('hit');
      this.scene.spawnText(this.x, this.y - 20, 'ARMOR', 0xa9adb5);
    } else {
      this.hp -= amount;
      sfx.play('hurt');
      this.scene.shake(4, 120);
    }
    this.invulnUntil = time + 900;
    this.scene.tweens.add({ targets: this, alpha: { from: 0.25, to: 1 }, duration: 110, yoyo: true, repeat: 3 });
    this.syncRun();
    this.scene.events.emit('hud');
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
    }
    return true;
  }

  die() {
    this.dead = true;
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.anims.stop();
    sfx.play('death');
    this.scene.tweens.add({ targets: this, angle: 90, alpha: 0.4, duration: 500 });
    this.scene.onPlayerDied();
  }

  // ---------- per-frame ----------

  update(time, delta) {
    if (this.dead) return;
    const keys = this.scene.keys;
    const s = this.stats;

    // Movement
    let mx = 0;
    let my = 0;
    if (this.controlsEnabled && time > this.dashUntil) {
      if (keys.A.isDown) mx -= 1;
      if (keys.D.isDown) mx += 1;
      if (keys.W.isDown) my -= 1;
      if (keys.S.isDown) my += 1;
      const len = Math.hypot(mx, my) || 1;
      let speed = s.speed;
      if (time < this.wireSlowUntil) speed *= 0.5;
      this.setVelocity((mx / len) * speed, (my / len) * speed);
      if (mx || my) {
        this.anims.play(`${this.def.texture}_walk`, true);
        if (mx) this.setFlipX(mx < 0);
      } else {
        this.anims.play(`${this.def.texture}_idle`, true);
      }
    }

    // Shooting (arrow keys), diagonals allowed.
    let sx = 0;
    let sy = 0;
    if (this.controlsEnabled) {
      if (keys.LEFT.isDown) sx -= 1;
      if (keys.RIGHT.isDown) sx += 1;
      if (keys.UP.isDown) sy -= 1;
      if (keys.DOWN.isDown) sy += 1;
    }
    if (sx || sy) {
      this.facing = sx ? (sx < 0 ? 'left' : 'right') : sy < 0 ? 'up' : 'down';
      if (sx) this.setFlipX(sx < 0);
      if (time - this.lastShot >= this.fireInterval()) {
        this.lastShot = time;
        this.shoot(Math.atan2(sy, sx));
      }
    } else if (mx || my) {
      this.facing = mx ? (mx < 0 ? 'left' : 'right') : my < 0 ? 'up' : 'down';
    }

    if (this.controlsEnabled && Phaser.Input.Keyboard.JustDown(keys.SPACE)) this.useAbility(time);

    this.shadow.setPosition(this.x, this.y + 14);
    this.setDepth(DEPTH.entity + this.y / 10000);
  }

  fireInterval() {
    return this.weapon.rate * this.stats.fireRate;
  }

  shoot(angle) {
    const w = this.weapon;
    const s = this.stats;
    const dmg = w.damage * s.damage;
    const speed = w.speed * s.bulletSpeed;
    const range = w.range * s.range;
    const angles = [angle];
    for (let i = 1; i <= s.spreadShots / 2; i++) angles.push(angle + 0.22 * i, angle - 0.22 * i);
    const ox = Math.cos(angle) * 12;
    const oy = Math.sin(angle) * 6;
    for (const a of angles) {
      for (let p = 0; p < w.pellets; p++) {
        const jitter = (Math.random() - 0.5) * 2 * w.spread;
        const fa = a + jitter;
        for (let e = 0; e <= s.extraShots; e++) {
          const perp = e === 0 ? 0 : (e % 2 ? 1 : -1) * 6 * Math.ceil(e / 2);
          const px = this.x + ox + Math.cos(fa + Math.PI / 2) * perp;
          const py = this.y + oy + Math.cos(fa) * 0 + Math.sin(fa + Math.PI / 2) * perp;
          this.scene.firePlayerBullet(px, py, fa, {
            damage: dmg,
            speed,
            range,
            pierce: !!s.flags.pierce,
            ricochet: !!s.flags.ricochet,
            burn: !!s.flags.burn,
            explosive: w.explosive || 0,
            flame: !!w.flame,
            texture: w.flame ? 'flame' : w.explosive ? 'rocket' : 'bul_p',
            scale: w.size,
          });
        }
      }
    }
    if (!w.flame) this.scene.muzzleFlash(this.x + ox, this.y + oy);
    sfx.play(w.flame ? 'flame' : w.explosive ? 'shoot_heavy' : 'shoot');
  }

  abilityCooldown() {
    return this.def.ability.cooldown * this.stats.cooldownMul;
  }

  abilityFraction(time) {
    const cd = this.abilityCooldown();
    return Phaser.Math.Clamp(1 - (this.abilityReadyAt - time) / cd, 0, 1);
  }

  useAbility(time) {
    if (time < this.abilityReadyAt) {
      sfx.play('deny');
      return;
    }
    const dir = DIR_VEC[this.facing];
    switch (this.def.ability.id) {
      case 'grenade':
        this.scene.throwGrenade(this.x, this.y, this.x + dir.x * 150, this.y + dir.y * 150, { fromPlayer: true, damage: 6 * this.stats.damage, radius: 60 });
        sfx.play('grenade');
        break;
      case 'medkit':
        if (this.hp >= this.stats.maxHp) {
          sfx.play('deny');
          return;
        }
        this.heal(2);
        sfx.play('heal');
        this.scene.spawnText(this.x, this.y - 24, '+1 HEART', 0x58a84c);
        break;
      case 'dash': {
        let dx = dir.x;
        let dy = dir.y;
        if (this.body.velocity.lengthSq() > 1) {
          const v = this.body.velocity.clone().normalize();
          dx = v.x;
          dy = v.y;
        }
        this.setVelocity(dx * 520, dy * 520);
        this.dashUntil = time + 220;
        sfx.play('dash');
        this.scene.dashTrail(this);
        break;
      }
      default:
        break;
    }
    this.abilityReadyAt = time + this.abilityCooldown();
    this.scene.events.emit('hud');
  }

  destroy(fromScene) {
    this.shadow?.destroy();
    super.destroy(fromScene);
  }
}

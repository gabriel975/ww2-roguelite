import Phaser from 'phaser';
import {
  TILE, ROOM_X, ROOM_Y, ROOM_W, ROOM_H, ROOM_COLS, ROOM_ROWS, INNER_LEFT, INNER_TOP, INNER_RIGHT, INNER_BOTTOM,
  CENTER_X, CENTER_Y, DEPTH, DEBUG, GAME_WIDTH,
} from '../config.js';
import { FLOORS } from '../data/floors.js';
import { ITEMS, ITEM_POOL } from '../data/items.js';
import { WEAPONS, WEAPON_ORDER } from '../data/weapons.js';
import { CHARACTERS } from '../data/characters.js';
import { generateFloor, ROOM_TYPES, DIRS } from '../gen/dungeon.js';
import { text } from '../gen/font.js';
import Player from '../entities/Player.js';
import Bullet from '../entities/Bullet.js';
import Pickup from '../entities/Pickup.js';
import { ENEMY_CLASSES } from '../entities/enemies.js';
import { BOSS_CLASSES } from '../entities/bosses.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';
import { bus, EV } from '../systems/events.js';
import { newRun } from '../systems/run.js';

const OPPOSITE = { n: 's', s: 'n', e: 'w', w: 'e' };

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init(data) {
    this.run = data.run;
  }

  create() {
    sfx.unlock();
    this.godMode = false;
    this.transitioning = false;
    this.paused = false;
    this.gameOver = false;
    this.restartArmedUntil = 0;
    this.roomTimers = [];
    this.roomTweens = [];

    this.keys = this.input.keyboard.addKeys({
      W: 'W', A: 'A', S: 'S', D: 'D',
      UP: 'UP', DOWN: 'DOWN', LEFT: 'LEFT', RIGHT: 'RIGHT',
      SPACE: 'SPACE', P: 'P', ESC: 'ESC', R: 'R', M: 'M', ENTER: 'ENTER',
      K: 'K', G: 'G', N: 'N',
    });
    this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);

    this.physics.world.setBounds(INNER_LEFT, INNER_TOP, INNER_RIGHT - INNER_LEFT, INNER_BOTTOM - INNER_TOP);

    // Static layers (rebuilt per floor).
    this.tileLayers = [];
    this.doorSprites = {};
    this.doorBacks = {};

    // Dynamic groups.
    this.obstacles = this.physics.add.staticGroup();
    this.hazards = this.physics.add.staticGroup();
    this.decals = this.add.group();
    this.enemies = this.physics.add.group({ runChildUpdate: false });
    this.pickups = this.physics.add.group();
    this.playerBullets = this.physics.add.group({ classType: Bullet, maxSize: 200, runChildUpdate: true });
    this.enemyBullets = this.physics.add.group({ classType: Bullet, maxSize: 300, runChildUpdate: true });
    this.fx = this.add.group();

    this.player = new Player(this, CENTER_X, CENTER_Y, this.run);
    this.player.setDepth(DEPTH.entity);

    this.setupCollisions();
    this.buildFloor(this.run.floor);
    this.enterRoom(this.floor.start, null, true);

    this.scene.launch('UI', { run: this.run });
    this.events.on('hud', () => this.pushHud());
    this.events.once('shutdown', this.onShutdown, this);

    this.cameras.main.fadeIn(300, 0, 0, 0);
    if (DEBUG) window.__game = this;
  }

  onShutdown() {
    this.clearRoomTimers();
    this.scene.stop('UI');
    bus.emit(EV.BOSS, null);
  }

  // ---------------------------------------------------------------- difficulty

  get floorDef() {
    return FLOORS[this.run.floor];
  }

  get enemyHpMul() {
    return 1 + this.run.floor * 0.3;
  }

  get enemyAggro() {
    return 1 + this.run.floor * 0.12;
  }

  get bossHpMul() {
    return 1;
  }

  // ---------------------------------------------------------------- floor & rooms

  buildFloor(index) {
    this.run.floor = index;
    const def = FLOORS[index];
    this.floor = generateFloor(def, this.run.seed + index * 7919, 1);

    for (const l of this.tileLayers) l.destroy();
    this.tileLayers = [];
    for (const k of Object.keys(this.doorSprites)) {
      this.doorSprites[k].destroy();
      this.doorBacks[k].destroy();
    }
    this.doorSprites = {};
    this.doorBacks = {};

    // Floor tiles.
    const data = [];
    for (let r = 0; r < ROOM_ROWS; r++) {
      const row = [];
      for (let c = 0; c < ROOM_COLS; c++) {
        const edge = r === 0 || c === 0 || r === ROOM_ROWS - 1 || c === ROOM_COLS - 1;
        row.push(edge ? -1 : Math.random() < 0.04 ? 2 : Math.random() < 0.5 ? 0 : 1);
      }
      data.push(row);
    }
    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tiles = map.addTilesetImage(`floor_${def.theme}`, `floor_${def.theme}`, TILE, TILE, 0, 0);
    const floorLayer = map.createLayer(0, tiles, ROOM_X, ROOM_Y).setDepth(DEPTH.floor);
    this.tileLayers.push(floorLayer);

    // Wall tiles.
    const wdata = [];
    for (let r = 0; r < ROOM_ROWS; r++) {
      const row = [];
      for (let c = 0; c < ROOM_COLS; c++) {
        const edge = r === 0 || c === 0 || r === ROOM_ROWS - 1 || c === ROOM_COLS - 1;
        row.push(edge ? 0 : -1);
      }
      wdata.push(row);
    }
    const wmap = this.make.tilemap({ data: wdata, tileWidth: TILE, tileHeight: TILE });
    const wtiles = wmap.addTilesetImage(`wall_${def.theme}`, `wall_${def.theme}`, TILE, TILE, 0, 0);
    const wallLayer = wmap.createLayer(0, wtiles, ROOM_X, ROOM_Y).setDepth(DEPTH.wall);
    this.tileLayers.push(wallLayer);

    const doorPos = {
      n: [CENTER_X, ROOM_Y + TILE / 2],
      s: [CENTER_X, ROOM_Y + ROOM_H - TILE / 2],
      w: [ROOM_X + TILE / 2, CENTER_Y],
      e: [ROOM_X + ROOM_W - TILE / 2, CENTER_Y],
    };
    for (const [dir, [x, y]] of Object.entries(doorPos)) {
      this.doorBacks[dir] = this.add.image(x, y, 'px').setDisplaySize(TILE, TILE).setTint(0x15130f).setDepth(DEPTH.wall + 0.1).setVisible(false);
      this.doorSprites[dir] = this.add.image(x, y, 'door', 0).setDepth(DEPTH.wall + 0.2).setVisible(false);
      if (dir === 'w') this.doorSprites[dir].setAngle(-90);
      if (dir === 'e') this.doorSprites[dir].setAngle(90);
      if (dir === 's') this.doorSprites[dir].setAngle(180);
    }
  }

  clearRoomTimers() {
    for (const t of this.roomTimers) t.remove(false);
    this.roomTimers = [];
    for (const tw of this.roomTweens) tw.stop();
    this.roomTweens = [];
  }

  // Timers/tweens registered here are cancelled when the player leaves the room.
  roomDelay(ms, fn) {
    const t = this.time.delayedCall(ms, fn);
    this.roomTimers.push(t);
    return t;
  }

  clearRoom() {
    this.clearRoomTimers();
    this.enemies.clear(true, true);
    this.playerBullets.getChildren().forEach((b) => b.active && b.kill());
    this.enemyBullets.getChildren().forEach((b) => b.active && b.kill());
    this.pickups.clear(true, true);
    this.obstacles.clear(true, true);
    this.hazards.clear(true, true);
    this.decals.clear(true, true);
    this.fx.clear(true, true);
    bus.emit(EV.BOSS, null);
  }

  enterRoom(room, fromDir, first = false) {
    const prev = this.room;
    if (prev && prev !== room) {
      // Remember uncollected consumables so they are still there on return.
      prev.pickups = this.pickups.getChildren().filter((p) => p.active && ['heart', 'coin', 'armor'].includes(p.kind) && !p.price).map((p) => ({ kind: p.kind, x: p.x, y: p.y, value: p.value }));
    }
    this.clearRoom();
    this.room = room;
    room.visited = true;
    this.roomLocked = false;

    // Player position just inside the door they came through.
    const p = this.player;
    if (fromDir === 'n') p.setPosition(CENTER_X, INNER_BOTTOM - 22);
    else if (fromDir === 's') p.setPosition(CENTER_X, INNER_TOP + 22);
    else if (fromDir === 'w') p.setPosition(INNER_RIGHT - 22, CENTER_Y);
    else if (fromDir === 'e') p.setPosition(INNER_LEFT + 22, CENTER_Y);
    else p.setPosition(CENTER_X, CENTER_Y + 40);
    p.setVelocity(0, 0);
    if (p.body) p.body.reset(p.x, p.y);

    this.buildLayout(room);

    for (const pk of room.pickups || []) this.spawnPickup(pk.x, pk.y, pk.kind, { value: pk.value });
    room.pickups = [];

    if (room.type === ROOM_TYPES.COMBAT && !room.cleared) {
      this.lockDoors();
      room.spawning = true;
      this.roomDelay(350, () => {
        this.spawnWave(room.enemies);
        room.spawning = false;
      });
    } else if (room.type === ROOM_TYPES.TREASURE) {
      this.setupTreasure(room);
    } else if (room.type === ROOM_TYPES.SHOP) {
      this.setupShop(room);
    } else if (room.type === ROOM_TYPES.BOSS) {
      if (!room.cleared) this.startBossFight(room);
      else if (this.run.floor < FLOORS.length - 1) this.spawnPickup(CENTER_X, CENTER_Y, 'hatch');
    }

    if (this.player.stats.flags.vest && room.type === ROOM_TYPES.COMBAT && !room.cleared && this.player.armor < 1) this.player.armor = 1;

    this.updateDoors();
    this.pushMap();
    this.pushHud();
    if (!first) {
      sfx.play('door');
      this.cameras.main.fadeIn(160, 0, 0, 0);
    }
  }

  buildLayout(room) {
    const layout = room.layout;
    for (let r = 0; r < layout.length; r++) {
      for (let c = 0; c < layout[r].length; c++) {
        const ch = layout[r][c];
        if (ch === '.') continue;
        const x = INNER_LEFT + c * TILE + TILE / 2;
        const y = INNER_TOP + r * TILE + TILE / 2;
        if (ch === 'S' || ch === 'C' || ch === 'B') {
          const key = ch === 'S' ? 'sandbag' : ch === 'C' ? 'crate' : 'barrel';
          const o = this.obstacles.create(x, y, key).setDepth(DEPTH.obstacle);
          if (ch === 'S') o.body.setSize(28, 20).setOffset(2, 8);
          else if (ch === 'B') {
            o.body.setSize(20, 24).setOffset(6, 4);
            o.isBarrel = true;
          } else o.body.setSize(28, 28).setOffset(2, 2);
        } else if (ch === 'W') {
          const h = this.hazards.create(x, y, 'wire').setDepth(DEPTH.decal);
          h.body.setSize(26, 20).setOffset(3, 6);
        } else if (ch === 'O') {
          this.decals.add(this.add.image(x, y, 'crater').setDepth(DEPTH.decal));
        }
      }
    }
    if (room.type === ROOM_TYPES.START && this.run.floor === 0 && !room.introShown) {
      room.introShown = true;
      const t = text(this, CENTER_X, CENTER_Y - 60, 'WASD MOVE   ARROWS SHOOT   SPACE ABILITY', 2, 0xb5a470).setOrigin(0.5).setDepth(DEPTH.decal + 0.1).setAlpha(0.8);
      this.decals.add(t);
    }
  }

  // ---------------------------------------------------------------- doors

  lockDoors() {
    this.roomLocked = true;
    this.updateDoors();
    sfx.play('lock');
  }

  unlockDoors() {
    this.roomLocked = false;
    this.updateDoors();
    sfx.play('door');
  }

  updateDoors() {
    for (const dir of ['n', 's', 'e', 'w']) {
      const has = !!this.room.doors[dir];
      this.doorSprites[dir].setVisible(has);
      this.doorBacks[dir].setVisible(has);
      if (!has) continue;
      const neighbour = this.floor.neighbour(this.room, dir);
      const frame = this.roomLocked ? 1 : neighbour && neighbour.type === ROOM_TYPES.BOSS ? 2 : 0;
      this.doorSprites[dir].setFrame(frame);
    }
  }

  checkDoors() {
    if (this.roomLocked || this.transitioning || this.player.dead) return;
    const p = this.player;
    const b = p.body;
    const lane = 14;
    let dir = null;
    if (this.room.doors.n && b.blocked.up && Math.abs(p.x - CENTER_X) < lane) dir = 'n';
    else if (this.room.doors.s && b.blocked.down && Math.abs(p.x - CENTER_X) < lane) dir = 's';
    else if (this.room.doors.w && b.blocked.left && Math.abs(p.y - CENTER_Y) < lane) dir = 'w';
    else if (this.room.doors.e && b.blocked.right && Math.abs(p.y - CENTER_Y) < lane) dir = 'e';
    if (!dir) return;
    const next = this.floor.neighbour(this.room, dir);
    if (!next) return;
    this.transitioning = true;
    this.player.controlsEnabled = false;
    this.player.setVelocity(0, 0);
    this.cameras.main.fadeOut(140, 0, 0, 0);
    this.time.delayedCall(150, () => {
      this.enterRoom(next, dir);
      this.transitioning = false;
      this.player.controlsEnabled = true;
    });
  }

  // ---------------------------------------------------------------- spawning

  freeSpot(minDist = 150) {
    for (let i = 0; i < 40; i++) {
      const c = Phaser.Math.Between(1, 15);
      const r = Phaser.Math.Between(1, 7);
      if (this.room.layout[r][c] !== '.') continue;
      const x = INNER_LEFT + c * TILE + TILE / 2;
      const y = INNER_TOP + r * TILE + TILE / 2;
      if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < minDist) continue;
      return { x, y };
    }
    return { x: CENTER_X, y: INNER_TOP + 40 };
  }

  spawnWave(types) {
    for (const t of types) {
      const s = this.freeSpot();
      this.spawnEnemy(t, s.x, s.y);
    }
  }

  spawnEnemy(type, x, y) {
    const Cls = ENEMY_CLASSES[type];
    if (!Cls) return null;
    const e = new Cls(this, Phaser.Math.Clamp(x, INNER_LEFT + 16, INNER_RIGHT - 16), Phaser.Math.Clamp(y, INNER_TOP + 16, INNER_BOTTOM - 16));
    this.enemies.add(e);
    return e;
  }

  spawnPickup(x, y, kind, opts = {}) {
    const p = new Pickup(this, x, y, kind, opts);
    this.pickups.add(p);
    const names = { item: (id) => ITEMS[id].name, weapon: (id) => WEAPONS[id].name, heart: () => 'Rations', armor: () => 'Armor Plate' };
    if (p.price) {
      const name = names[kind] ? names[kind](opts.id) : '';
      const label = text(this, x, y + 24, name.toUpperCase(), 1, 0xd9d2b8).setOrigin(0.5).setDepth(DEPTH.pickup);
      const price = text(this, x + 6, y + 33, `${p.price}`, 2, 0xf3c94a).setOrigin(0.5).setDepth(DEPTH.pickup);
      const coin = this.add.image(x - price.width / 2 - 4, y + 38, 'pk_coin').setDepth(DEPTH.pickup).setScale(0.8);
      p.setLabel(label);
      const origDestroy = p.destroy.bind(p);
      p.destroy = (fs) => {
        coin.destroy();
        price.destroy();
        origDestroy(fs);
      };
    } else if (kind === 'item' || kind === 'weapon') {
      const label = text(this, x, y + 26, names[kind](opts.id).toUpperCase(), 1, 0xd9d2b8).setOrigin(0.5).setDepth(DEPTH.pickup);
      p.setLabel(label);
    }
    return p;
  }

  rollItem(exclude = []) {
    const owned = new Set([...this.run.items, ...exclude]);
    const pool = ITEM_POOL.filter((id) => !owned.has(id));
    return pool.length ? Phaser.Utils.Array.GetRandom(pool) : Phaser.Utils.Array.GetRandom(ITEM_POOL);
  }

  rollWeapon() {
    const pool = WEAPON_ORDER.filter((id) => id !== this.run.weaponId && (!WEAPONS[id].unlock || save.isUnlocked(WEAPONS[id].unlock)));
    return pool.length ? Phaser.Utils.Array.GetRandom(pool) : null;
  }

  setupTreasure(room) {
    if (room.consumed) return;
    if (!room.items) {
      const a = this.rollItem();
      const weapon = Math.random() < 0.3 ? this.rollWeapon() : null;
      room.items = [
        { kind: 'item', id: a },
        weapon ? { kind: 'weapon', id: weapon } : { kind: 'item', id: this.rollItem([a]) },
      ];
    }
    room.items.forEach((it, i) => {
      const p = this.spawnPickup(CENTER_X + (i === 0 ? -70 : 70), CENTER_Y - 10, it.kind, { id: it.id });
      p.choice = true;
    });
    const t = text(this, CENTER_X, INNER_TOP + 24, 'SUPPLY DROP - CHOOSE ONE', 2, 0xb5a470).setOrigin(0.5).setDepth(DEPTH.decal + 0.1);
    this.decals.add(t);
  }

  setupShop(room) {
    if (!room.items) {
      const a = this.rollItem();
      const w = this.rollWeapon();
      room.items = [
        { kind: 'item', id: a, price: 10 },
        w ? { kind: 'weapon', id: w, price: 12 } : { kind: 'item', id: this.rollItem([a]), price: 10 },
        { kind: 'heart', price: 4 },
        { kind: 'armor', price: 6 },
      ];
      room.sold = [false, false, false, false];
    }
    const xs = [CENTER_X - 150, CENTER_X - 50, CENTER_X + 50, CENTER_X + 150];
    room.items.forEach((it, i) => {
      if (room.sold[i]) return;
      const p = this.spawnPickup(xs[i], CENTER_Y - 10, it.kind, { id: it.id, price: it.price });
      p.shopIndex = i;
    });
    this.decals.add(this.add.image(CENTER_X, CENTER_Y - 70, 'shop_table').setDepth(DEPTH.decal).setScale(3, 1.5));
    const t = text(this, CENTER_X, INNER_TOP + 24, 'QUARTERMASTER - WALK OVER TO BUY', 2, 0xb5a470).setOrigin(0.5).setDepth(DEPTH.decal + 0.1);
    this.decals.add(t);
  }

  startBossFight(room) {
    this.lockDoors();
    const def = this.floorDef;
    bus.emit(EV.TOAST, { title: def.bossName, sub: def.bossSub, duration: 2200, big: true });
    sfx.play('roar');
    this.shake(3, 600);
    room.spawning = true;
    this.roomDelay(900, () => {
      const Cls = BOSS_CLASSES[def.boss];
      this.boss = new Cls(this);
      this.enemies.add(this.boss);
      room.spawning = false;
    });
  }

  // ---------------------------------------------------------------- combat helpers

  firePlayerBullet(x, y, angle, opts) {
    const b = this.playerBullets.get(x, y);
    if (!b) return null;
    b.fire(x, y, angle, { ...opts, fromPlayer: true });
    return b;
  }

  fireEnemyBullet(x, y, angle, opts) {
    const b = this.enemyBullets.get(x, y);
    if (!b) return null;
    b.fire(x, y, angle, { ...opts, fromPlayer: false });
    return b;
  }

  throwGrenade(x, y, tx, ty, { fromPlayer, damage, radius }) {
    tx = Phaser.Math.Clamp(tx, INNER_LEFT + 8, INNER_RIGHT - 8);
    ty = Phaser.Math.Clamp(ty, INNER_TOP + 8, INNER_BOTTOM - 8);
    const g = this.add.image(x, y, 'grenade').setDepth(DEPTH.bullet);
    this.fx.add(g);
    let ring = null;
    if (!fromPlayer) {
      ring = this.add.image(tx, ty, 'target_ring').setDepth(DEPTH.decal).setTint(0xff5a36).setAlpha(0.7);
      this.fx.add(ring);
    }
    const dur = 650;
    const tw = this.tweens.add({
      targets: g,
      x: tx,
      y: ty,
      angle: 540,
      duration: dur,
      onUpdate: (t) => {
        const k = t.progress;
        g.setScale(1 + Math.sin(k * Math.PI) * 1.2);
      },
      onComplete: () => {
        g.destroy();
        ring?.destroy();
        this.explode(tx, ty, radius, damage, fromPlayer);
      },
    });
    this.roomTweens.push(tw);
  }

  artilleryStrike(x, y, delay, radius, damage) {
    x = Phaser.Math.Clamp(x, INNER_LEFT + 8, INNER_RIGHT - 8);
    y = Phaser.Math.Clamp(y, INNER_TOP + 8, INNER_BOTTOM - 8);
    const ring = this.add.image(x, y, 'target_ring').setDepth(DEPTH.decal).setTint(0xff5a36).setAlpha(0.35).setScale(radius / 12);
    this.fx.add(ring);
    const tw = this.tweens.add({ targets: ring, scale: radius / 16, alpha: 1, duration: delay, ease: 'Quad.In' });
    this.roomTweens.push(tw);
    this.roomDelay(delay, () => {
      ring.destroy();
      this.explode(x, y, radius, damage, false);
    });
  }

  explode(x, y, radius, damage, fromPlayer, hurtsAll = false) {
    const boom = this.add.sprite(x, y, 'explosion', 0).setDepth(DEPTH.fx).setScale(Math.max(1, radius / 18));
    boom.play('explode');
    boom.once('animationcomplete', () => boom.destroy());
    this.fx.add(boom);
    sfx.play('explode');
    this.shake(Math.min(8, radius / 10), 160);

    if (fromPlayer || hurtsAll) {
      this.enemies.getChildren().slice().forEach((e) => {
        if (e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < radius + 10) e.takeDamage(damage, { x, y });
      });
      this.obstacles.getChildren().slice().forEach((o) => {
        if (o.active && o.isBarrel && Phaser.Math.Distance.Between(x, y, o.x, o.y) < radius) this.roomDelay(120, () => this.explodeBarrel(o));
      });
    }
    if (!fromPlayer || hurtsAll) {
      if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < radius) this.player.hurt(damage);
    }
  }

  explodeBarrel(o) {
    if (!o.active) return;
    const { x, y } = o;
    o.destroy();
    this.explode(x, y, 64, 3, false, true);
  }

  muzzleFlash(x, y) {
    const m = this.add.image(x, y, 'muzzle').setDepth(DEPTH.fx).setAngle(Phaser.Math.Between(0, 360));
    this.time.delayedCall(50, () => m.destroy());
  }

  spark(x, y) {
    const s = this.add.image(x, y, 'px').setDepth(DEPTH.fx).setTint(0xf3c94a);
    this.tweens.add({ targets: s, alpha: 0, scale: 2, duration: 120, onComplete: () => s.destroy() });
  }

  flamePuff(x, y) {
    const f = this.add.sprite(x, y, 'flame', 0).setDepth(DEPTH.fx).setScale(0.8);
    f.play('flame_burn');
    this.tweens.add({ targets: f, y: y - 12, alpha: 0, duration: 350, onComplete: () => f.destroy() });
  }

  smokePuff(x, y, tint = 0xffffff) {
    const s = this.add.sprite(x, y, 'smoke', 0).setDepth(DEPTH.fx).setTint(tint).setScale(1.5);
    s.play('smoke_puff');
    s.once('animationcomplete', () => s.destroy());
  }

  dashTrail(target) {
    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * 40, () => {
        if (!target.active) return;
        const g = this.add.image(target.x, target.y, target.texture.key, target.frame.name).setDepth(DEPTH.entity - 0.1).setAlpha(0.4).setFlipX(target.flipX).setTint(0x7fd8d0);
        this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
      });
    }
  }

  spawnText(x, y, str, color = 0xf5f1e6) {
    const t = text(this, x, y, str, 2, color).setOrigin(0.5).setDepth(DEPTH.overlay);
    this.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 900, ease: 'Quad.Out', onComplete: () => t.destroy() });
  }

  shake(intensity, duration) {
    this.cameras.main.shake(duration, intensity / 1000);
  }

  // ---------------------------------------------------------------- collisions

  setupCollisions() {
    const P = this.physics;
    P.add.collider(this.player, this.obstacles);
    P.add.collider(this.enemies, this.obstacles);
    P.add.collider(this.enemies, this.enemies);

    P.add.collider(this.playerBullets, this.obstacles, (b, o) => this.bulletHitsObstacle(b, o));
    P.add.collider(this.enemyBullets, this.obstacles, (b, o) => this.bulletHitsObstacle(b, o));

    P.add.overlap(this.playerBullets, this.enemies, (b, e) => this.bulletHitsEnemy(b, e));
    P.add.overlap(this.enemyBullets, this.player, (p, b) => this.bulletHitsPlayer(b));
    P.add.overlap(this.player, this.enemies, (p, e) => this.playerTouchesEnemy(e));
    P.add.overlap(this.player, this.pickups, (p, k) => this.collect(k));
    P.add.overlap(this.player, this.hazards, () => {
      this.player.wireSlowUntil = this.time.now + 120;
      this.player.hurt(1);
    });
  }

  bulletHitsObstacle(b, o) {
    if (!b.active) return;
    if (o.isBarrel) {
      b.kill();
      this.explodeBarrel(o);
      return;
    }
    b.onWall();
  }

  bulletHitsEnemy(b, e) {
    if (!b.active || !e.active || e.dead) return;
    if (b.hits.has(e)) return;
    if (b.explosive) {
      this.explode(b.x, b.y, b.explosive, b.damage, true);
      b.kill();
      return;
    }
    e.takeDamage(b.damage, b);
    if (b.pierce || b.flame) {
      b.hits.add(e);
    } else b.kill();
  }

  bulletHitsPlayer(b) {
    if (!b.active) return;
    if (this.player.isInvulnerable(this.time.now)) {
      if (!b.flame) b.kill();
      return;
    }
    if (b.explosive) {
      this.explode(b.x, b.y, b.explosive, b.damage, false);
      b.kill();
      return;
    }
    this.player.hurt(b.damage);
    b.kill();
  }

  playerTouchesEnemy(e) {
    if (!e.active || e.dead) return;
    const now = this.time.now;
    if (this.player.stats.flags.bayonet && (!e.bayonetTick || now > e.bayonetTick)) {
      e.bayonetTick = now + 350;
      e.takeDamage(1.5 * this.player.stats.damage, this.player);
    }
    if (now < this.player.dashUntil) return;
    this.player.hurt(e.contactDamage, now);
  }

  collect(k) {
    if (!k.active) return;
    const p = this.player;
    if (k.price) {
      if (this.run.supplies < k.price) {
        if (!k.deniedUntil || this.time.now > k.deniedUntil) {
          k.deniedUntil = this.time.now + 800;
          this.spawnText(k.x, k.y - 30, `NEED ${k.price}`, 0xc0392b);
          sfx.play('deny');
        }
        return;
      }
      this.run.supplies -= k.price;
      this.room.sold[k.shopIndex] = true;
      sfx.play('buy');
    }
    switch (k.kind) {
      case 'heart':
        if (p.hp >= p.stats.maxHp && !k.price) return;
        p.heal(2 * k.value);
        if (!k.price) sfx.play('pickup');
        this.spawnText(k.x, k.y - 20, '+1 HEART', 0xc0392b);
        break;
      case 'coin':
        this.run.supplies += k.value;
        if (!k.price) sfx.play('coin');
        this.spawnText(k.x, k.y - 20, `+${k.value}`, 0xf3c94a);
        break;
      case 'armor':
        if (p.armor >= 3 && !k.price) return;
        p.addArmor(1);
        if (!k.price) sfx.play('pickup');
        this.spawnText(k.x, k.y - 20, 'ARMOR', 0xa9adb5);
        break;
      case 'item':
        p.addItem(k.id);
        sfx.play('item');
        bus.emit(EV.TOAST, { title: ITEMS[k.id].name, sub: ITEMS[k.id].desc, duration: 1800 });
        if (k.choice) this.consumeChoice(k);
        break;
      case 'weapon':
        p.setWeapon(k.id);
        sfx.play('item');
        bus.emit(EV.TOAST, { title: WEAPONS[k.id].name, sub: WEAPONS[k.id].desc, duration: 1800 });
        if (k.choice) this.consumeChoice(k);
        break;
      case 'hatch':
        this.descend();
        return;
      default:
        break;
    }
    k.destroy();
    this.pushHud();
  }

  consumeChoice(k) {
    this.room.consumed = true;
    this.pickups.getChildren().slice().forEach((o) => {
      if (o !== k && o.choice) {
        this.smokePuff(o.x, o.y);
        o.destroy();
      }
    });
  }

  // ---------------------------------------------------------------- kills, drops, clears

  dropChance() {
    return 0.14 + this.player.stats.luck * 0.08 + save.rank('scavenger') * 0.05;
  }

  maybeDrop(x, y) {
    if (Math.random() > this.dropChance()) return;
    const r = Math.random();
    const kind = r < 0.62 ? 'coin' : r < 0.9 ? 'heart' : 'armor';
    this.spawnPickup(x, y, kind, { value: 1 });
  }

  onEnemyKilled(e) {
    this.run.kills += 1;
    this.smokePuff(e.x, e.y, 0xc0392b);
    if (!e.isBoss && !this.bossDying && e.type !== 'turret') this.maybeDrop(e.x, e.y);
    this.time.delayedCall(0, () => this.checkRoomClear());
    this.pushHud();
  }

  checkRoomClear() {
    const room = this.room;
    if (!room || room.cleared || room.spawning || this.gameOver) return;
    if (this.enemies.countActive(true) > 0) return;
    room.cleared = true;
    this.run.roomsCleared += 1;
    this.unlockDoors();
    if (Math.random() < 0.5) {
      const r = Math.random();
      this.spawnPickup(CENTER_X, CENTER_Y, r < 0.55 ? 'coin' : r < 0.85 ? 'heart' : 'armor', { value: r < 0.55 ? 2 : 1 });
    }
    this.pushMap();
  }

  onBossKilled(boss) {
    this.bossDying = true;
    this.run.bossKills.push(boss.bossId);
    const { x, y } = boss;
    sfx.play('roar');
    for (let i = 0; i < 7; i++) {
      this.roomDelay(i * 140, () => this.explode(x + Phaser.Math.Between(-40, 40), y + Phaser.Math.Between(-24, 24), 40, 0, true));
    }
    this.enemies.getChildren().slice().forEach((e) => e.active && !e.isBoss && e.die());
    this.roomDelay(1100, () => {
      this.bossDying = false;
      this.room.cleared = true;
      this.room.spawning = false;
      this.unlockDoors();
      const item = this.rollItem();
      const p = this.spawnPickup(CENTER_X - 90, CENTER_Y, 'item', { id: item });
      p.choice = false;
      this.spawnPickup(CENTER_X + 70, CENTER_Y + 30, 'heart');
      this.spawnPickup(CENTER_X + 100, CENTER_Y, 'coin', { value: 3 });
      this.spawnPickup(CENTER_X + 70, CENTER_Y - 30, 'coin', { value: 2 });
      if (this.run.floor < FLOORS.length - 1) {
        this.spawnPickup(CENTER_X, CENTER_Y + 60, 'hatch');
        bus.emit(EV.TOAST, { title: 'AREA SECURED', sub: 'Take the hatch to advance', duration: 2200 });
      } else {
        this.roomDelay(1800, () => this.victory());
      }
      this.pushMap();
      this.pushHud();
    });
  }

  descend() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.player.controlsEnabled = false;
    this.player.setVelocity(0, 0);
    sfx.play('descend');
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(420, () => {
      const next = this.run.floor + 1;
      if (this.player.stats.flags.canteen) this.player.heal(2);
      this.buildFloor(next);
      this.enterRoom(this.floor.start, null, true);
      bus.emit(EV.TOAST, { title: `FLOOR ${next + 1}`, sub: this.floorDef.name, duration: 2200, big: true });
      this.cameras.main.fadeIn(400, 0, 0, 0);
      this.transitioning = false;
      this.player.controlsEnabled = true;
    });
  }

  onPlayerDied() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.shake(8, 400);
    this.time.delayedCall(1400, () => {
      const result = save.recordRun({
        won: false,
        floorReached: this.run.floor + 1,
        kills: this.run.kills,
        characterId: this.run.characterId,
        bossKills: this.run.bossKills,
      });
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.time.delayedCall(320, () => this.scene.start('GameOver', { run: this.run, result }));
    });
  }

  victory() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.player.controlsEnabled = false;
    this.player.setVelocity(0, 0);
    sfx.play('victory');
    const result = save.recordRun({
      won: true,
      floorReached: FLOORS.length,
      kills: this.run.kills,
      characterId: this.run.characterId,
      bossKills: this.run.bossKills,
    });
    this.cameras.main.fadeOut(900, 255, 255, 255);
    this.time.delayedCall(950, () => this.scene.start('Victory', { run: this.run, result }));
  }

  restartRun() {
    const run = newRun(this.run.characterId);
    this.scene.start('Game', { run });
  }

  abandonRun() {
    if (this.gameOver) return;
    this.player.hp = 0;
    this.player.die();
  }

  // ---------------------------------------------------------------- HUD feeds

  pushHud() {
    const p = this.player;
    if (!p) return;
    bus.emit(EV.HUD, {
      hp: p.hp,
      maxHp: p.stats.maxHp,
      armor: p.armor,
      supplies: this.run.supplies,
      weaponId: this.run.weaponId,
      items: this.run.items,
      floor: this.run.floor,
      floorName: this.floorDef.name,
      ability: { name: p.def.ability.name, frac: p.abilityFraction(this.time.now) },
      kills: this.run.kills,
      character: CHARACTERS[this.run.characterId].name,
    });
  }

  pushMap() {
    const flags = this.player.stats.flags;
    const rooms = [];
    for (const r of this.floor.rooms.values()) {
      let known = r.visited || flags.map;
      if (!known) {
        for (const [dir, d] of Object.entries(DIRS)) {
          const n = this.floor.get(r.gx + d.dx, r.gy + d.dy);
          if (n && n.visited && n.doors[dir]) known = true;
        }
      }
      if (!known) continue;
      rooms.push({ gx: r.gx, gy: r.gy, type: r.visited || flags.map || flags.binoculars ? r.type : 'unknown', visited: r.visited, cleared: r.cleared, current: r === this.room });
    }
    bus.emit(EV.ROOM, { rooms, current: { gx: this.room.gx, gy: this.room.gy } });
  }

  // ---------------------------------------------------------------- main loop

  update(time, delta) {
    const keys = this.keys;
    if (Phaser.Input.Keyboard.JustDown(keys.M)) {
      save.data.settings.sound = !save.data.settings.sound;
      save.save();
      sfx.setEnabled(save.data.settings.sound);
      bus.emit(EV.TOAST, { title: save.data.settings.sound ? 'SOUND ON' : 'SOUND OFF', duration: 800 });
    }
    if (!this.gameOver && (Phaser.Input.Keyboard.JustDown(keys.P) || Phaser.Input.Keyboard.JustDown(keys.ESC))) {
      this.pauseGame();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(keys.R)) {
      if (time < this.restartArmedUntil) {
        this.restartRun();
        return;
      }
      this.restartArmedUntil = time + 1500;
      bus.emit(EV.TOAST, { title: 'PRESS R AGAIN TO RESTART', duration: 1400 });
    }
    if (DEBUG) this.debugKeys();

    this.player.update(time, delta);
    this.enemies.getChildren().forEach((e) => e.update(time, delta));
    this.checkDoors();

    if (!this.hudTick || time > this.hudTick) {
      this.hudTick = time + 120;
      this.pushHud();
    }
  }

  pauseGame() {
    this.paused = true;
    bus.emit(EV.PAUSE, { paused: true, at: performance.now() });
    this.scene.pause();
  }

  debugKeys() {
    const keys = this.keys;
    if (Phaser.Input.Keyboard.JustDown(keys.K)) this.enemies.getChildren().slice().forEach((e) => e.active && e.takeDamage(9999, null));
    if (Phaser.Input.Keyboard.JustDown(keys.G)) {
      this.godMode = !this.godMode;
      bus.emit(EV.TOAST, { title: `GOD MODE ${this.godMode ? 'ON' : 'OFF'}`, duration: 800 });
    }
    if (Phaser.Input.Keyboard.JustDown(keys.N) && this.run.floor < FLOORS.length - 1) this.descend();
  }
}

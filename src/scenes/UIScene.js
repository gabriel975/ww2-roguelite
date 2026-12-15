import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, ROOM_Y, DEPTH } from '../config.js';
import { text, fontSize } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { WEAPONS, weaponFrame } from '../data/weapons.js';
import { itemFrame, ITEMS } from '../data/items.js';
import { bus, EV } from '../systems/events.js';
import { sfx } from '../systems/sfx.js';
import { newRun } from '../systems/run.js';
import { save } from '../systems/save.js';

const MAP_CELL_W = 9;
const MAP_CELL_H = 7;
const MAP_COLS = 7;
const MAP_ROWS = 5;

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  init(data) {
    this.run = data.run;
  }

  create() {
    this.keys = this.input.keyboard.addKeys({ P: 'P', ESC: 'ESC', R: 'R', Q: 'Q', M: 'M' });

    this.add.rectangle(0, 0, GAME_WIDTH, HUD_HEIGHT, COLORS.panel).setOrigin(0).setDepth(0);
    this.add.rectangle(0, HUD_HEIGHT - 2, GAME_WIDTH, 2, COLORS.panelLight).setOrigin(0).setDepth(0);

    this.hearts = [];
    this.shields = [];
    this.heartGroup = this.add.container(8, 6);

    this.coinIcon = this.add.image(132, 13, 'pk_coin').setOrigin(0, 0.5);
    this.coinText = text(this, 152, 8, '0', 2, COLORS.yellow);

    this.weaponIcon = this.add.image(132, 33, 'weapons', 0).setOrigin(0, 0.5).setScale(1.2);
    this.weaponText = text(this, 164, 29, 'RIFLE', 1, 0xd9d2b8);

    this.abilityBox = this.add.rectangle(254, 22, 26, 26, 0x000000, 0.5).setStrokeStyle(1, 0x6a6d76);
    this.abilityFill = this.add.rectangle(254 - 12, 22 + 12, 24, 24, COLORS.cyan, 0.8).setOrigin(0, 1);
    this.abilityKey = text(this, 254, 38, 'SPACE', 1, 0xa9adb5).setOrigin(0.5, 0);
    this.abilityName = text(this, 272, 11, 'ABILITY', 1, 0xd9d2b8);
    this.abilityReady = text(this, 272, 22, 'READY', 1, COLORS.cyan);

    this.itemIcons = [];
    this.itemsContainer = this.add.container(352, 4);

    this.floorText = text(this, GAME_WIDTH - 76, 39, '', 1, 0xb5a470).setOrigin(1, 0);
    this.charText = text(this, GAME_WIDTH - 76, 30, '', 1, 0x8f8f86).setOrigin(1, 0);

    // Minimap: a 7x5 window of rooms, current room centered.
    this.mapX = GAME_WIDTH - 6 - MAP_COLS * MAP_CELL_W;
    this.mapY = 4;
    this.add.rectangle(this.mapX - 2, this.mapY - 2, MAP_COLS * MAP_CELL_W + 4, MAP_ROWS * MAP_CELL_H + 4, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, 0x3a3d45);
    this.mapGfx = this.add.graphics();
    this.mapData = null;

    // Boss bar.
    this.bossBar = this.add.container(0, GAME_HEIGHT - 22).setVisible(false).setDepth(DEPTH.ui);
    const bw = 320;
    this.bossBar.add(this.add.rectangle(GAME_WIDTH / 2, 8, bw + 4, 12, 0x000000, 0.7).setStrokeStyle(1, 0x7a1f1f));
    this.bossFill = this.add.rectangle(GAME_WIDTH / 2 - bw / 2, 8, bw, 8, COLORS.red).setOrigin(0, 0.5);
    this.bossBar.add(this.bossFill);
    this.bossName = text(this, GAME_WIDTH / 2, -9, '', 2, 0xf5f1e6).setOrigin(0.5, 0.5);
    this.bossBar.add(this.bossName);

    // Toasts.
    this.toast = this.add.container(GAME_WIDTH / 2, ROOM_Y + 104).setDepth(DEPTH.ui).setAlpha(0);
    this.toastBg = this.add.rectangle(0, 0, 10, 10, 0x000000, 0.6);
    this.toastTitle = text(this, 0, 0, '', 3, COLORS.yellow).setOrigin(0.5);
    this.toastSub = text(this, 0, 0, '', 1, 0xd9d2b8).setOrigin(0.5);
    this.toast.add([this.toastBg, this.toastTitle, this.toastSub]);
    this.toastQueue = [];
    this.toastBusy = false;

    // Pause overlay.
    this.pauseLayer = this.add.container(0, 0).setDepth(DEPTH.ui + 1).setVisible(false);
    this.pauseLayer.add(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.72).setOrigin(0));
    this.pauseLayer.add(text(this, GAME_WIDTH / 2, 120, 'PAUSED', 5, COLORS.yellow).setOrigin(0.5));
    const lines = [
      'WASD  MOVE',
      'ARROWS  SHOOT',
      'SPACE  ABILITY',
      'P / ESC  RESUME',
      'R  RESTART RUN',
      'Q  ABANDON RUN (RETURN TO HQ)',
      'M  TOGGLE SOUND',
    ];
    lines.forEach((l, i) => this.pauseLayer.add(text(this, GAME_WIDTH / 2, 180 + i * 20, l, 2, i >= 3 ? 0xb5a470 : 0xf5f1e6).setOrigin(0.5)));
    this.pausedAt = 0;
    this.paused = false;

    bus.on(EV.HUD, this.onHud, this);
    bus.on(EV.ROOM, this.onRoom, this);
    bus.on(EV.BOSS, this.onBoss, this);
    bus.on(EV.TOAST, this.onToast, this);
    bus.on(EV.PAUSE, this.onPause, this);
    // The game scene emitted its first snapshots before this scene existed; pull them now.
    const game = this.scene.get('Game');
    if (game && game.player) {
      game.pushHud();
      game.pushMap();
    }
    this.events.once('shutdown', () => {
      bus.off(EV.HUD, this.onHud, this);
      bus.off(EV.ROOM, this.onRoom, this);
      bus.off(EV.BOSS, this.onBoss, this);
      bus.off(EV.TOAST, this.onToast, this);
      bus.off(EV.PAUSE, this.onPause, this);
    });
  }

  // ---------------------------------------------------------------- HUD

  onHud(h) {
    this.lastHud = h;
    const hearts = Math.ceil(h.maxHp / 2);
    while (this.hearts.length < hearts) {
      const img = this.add.image(0, 0, 'hearts', 0).setOrigin(0);
      this.heartGroup.add(img);
      this.hearts.push(img);
    }
    this.hearts.forEach((img, i) => {
      const visible = i < hearts;
      img.setVisible(visible);
      if (!visible) return;
      const col = i % 6;
      const row = Math.floor(i / 6);
      img.setPosition(col * 18, row * 18);
      const hpLeft = h.hp - i * 2;
      img.setFrame(hpLeft >= 2 ? 0 : hpLeft === 1 ? 1 : 2);
    });
    const armorRow = hearts > 6 ? 2 : 1;
    while (this.shields.length < 3) {
      const s = this.add.image(0, 0, 'ui_shield').setOrigin(0);
      this.heartGroup.add(s);
      this.shields.push(s);
    }
    this.shields.forEach((s, i) => {
      s.setVisible(i < h.armor);
      s.setPosition(i * 18, armorRow * 18 + (hearts > 6 ? 0 : 2));
    });

    this.coinText.setText(String(h.supplies));
    this.weaponIcon.setFrame(weaponFrame(h.weaponId));
    this.weaponText.setText(WEAPONS[h.weaponId].name.toUpperCase());

    const frac = h.ability.frac;
    this.abilityFill.setScale(1, frac);
    this.abilityFill.setFillStyle(frac >= 1 ? COLORS.cyan : 0x6a6d76, 0.8);
    this.abilityName.setText(h.ability.name.toUpperCase());
    this.abilityReady.setText(frac >= 1 ? 'READY' : `${Math.ceil((1 - frac) * 100)}%`);
    this.abilityReady.setTint(frac >= 1 ? COLORS.cyan : 0x8f8f86);

    if (this.itemIds !== h.items.join(',')) {
      this.itemIds = h.items.join(',');
      this.itemsContainer.removeAll(true);
      h.items.slice(0, 20).forEach((id, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const icon = this.add.image(col * 18, row * 18, 'items', itemFrame(id)).setOrigin(0);
        this.itemsContainer.add(icon);
      });
    }

    this.floorText.setText(`FLOOR ${h.floor + 1} - ${h.floorName.toUpperCase()}`);
    this.charText.setText(`${h.character.toUpperCase()}  KILLS ${h.kills}`);
  }

  onRoom(data) {
    this.mapData = data;
    this.drawMap();
  }

  drawMap() {
    const g = this.mapGfx;
    g.clear();
    if (!this.mapData) return;
    const { rooms, current } = this.mapData;
    const ox = current.gx - Math.floor(MAP_COLS / 2);
    const oy = current.gy - Math.floor(MAP_ROWS / 2);
    for (const r of rooms) {
      const cx = r.gx - ox;
      const cy = r.gy - oy;
      if (cx < 0 || cy < 0 || cx >= MAP_COLS || cy >= MAP_ROWS) continue;
      const x = this.mapX + cx * MAP_CELL_W;
      const y = this.mapY + cy * MAP_CELL_H;
      let color = 0x3a3d45;
      if (r.visited) color = r.cleared ? 0x7f9450 : 0xb5a470;
      if (r.type === 'boss') color = r.visited ? 0x7a1f1f : 0xc0392b;
      else if (r.type === 'treasure') color = 0xf3c94a;
      else if (r.type === 'shop') color = 0x4a7bb5;
      g.fillStyle(color, r.visited ? 1 : 0.6);
      g.fillRect(x + 1, y + 1, MAP_CELL_W - 2, MAP_CELL_H - 2);
      if (r.current) {
        g.lineStyle(1, 0xf5f1e6, 1);
        g.strokeRect(x + 0.5, y + 0.5, MAP_CELL_W - 1, MAP_CELL_H - 1);
      }
    }
  }

  onBoss(b) {
    if (!b) {
      this.bossBar.setVisible(false);
      return;
    }
    this.bossBar.setVisible(true);
    this.bossName.setText(b.name.toUpperCase());
    this.bossFill.setScale(Phaser.Math.Clamp(b.hp / b.maxHp, 0, 1), 1);
  }

  // ---------------------------------------------------------------- toasts

  onToast(t) {
    if (typeof t === 'string') t = { title: t };
    if (t.big) {
      // Boss and floor banners take priority over whatever is queued.
      this.toastQueue = [];
      this.toastTimer?.remove(false);
      this.tweens.killTweensOf(this.toast);
      this.toastBusy = false;
    }
    this.toastQueue.push(t);
    if (!this.toastBusy) this.nextToast();
  }

  nextToast() {
    const t = this.toastQueue.shift();
    if (!t) {
      this.toastBusy = false;
      return;
    }
    this.toastBusy = true;
    const scale = t.big ? 4 : 3;
    this.toastTitle.setFontSize(fontSize(scale)).setLetterSpacing(1).setText(t.title.toUpperCase());
    this.toastSub.setText((t.sub || '').toUpperCase()).setVisible(!!t.sub);
    this.toastTitle.setY(t.sub ? -8 : 0);
    this.toastSub.setY(12);
    const w = Math.max(this.toastTitle.width, this.toastSub.visible ? this.toastSub.width : 0) + 32;
    const h = t.sub ? 44 : 30;
    this.toastBg.setSize(w, h).setPosition(0, t.sub ? 2 : 0);
    this.toast.setAlpha(0).setScale(0.9);
    this.tweens.add({ targets: this.toast, alpha: 1, scale: 1, duration: 150 });
    this.toastTimer = this.time.delayedCall(t.duration || 1200, () => {
      this.tweens.add({ targets: this.toast, alpha: 0, duration: 200, onComplete: () => this.nextToast() });
    });
  }

  // ---------------------------------------------------------------- pause

  onPause(p) {
    this.paused = p.paused;
    this.pausedAt = p.at;
    this.pauseLayer.setVisible(this.paused);
  }

  update() {
    if (!this.paused) return;
    if (performance.now() - this.pausedAt < 250) return;
    const k = this.keys;
    if (Phaser.Input.Keyboard.JustDown(k.P) || Phaser.Input.Keyboard.JustDown(k.ESC)) this.resume();
    else if (Phaser.Input.Keyboard.JustDown(k.R)) {
      this.pauseLayer.setVisible(false);
      this.paused = false;
      sfx.play('select');
      this.scene.stop('Game');
      this.scene.start('Game', { run: newRun(this.run.characterId) });
    } else if (Phaser.Input.Keyboard.JustDown(k.Q)) {
      this.pauseLayer.setVisible(false);
      this.paused = false;
      sfx.play('ui');
      const game = this.scene.get('Game');
      game.scene.resume();
      game.abandonRun();
    } else if (Phaser.Input.Keyboard.JustDown(k.M)) {
      save.data.settings.sound = !save.data.settings.sound;
      save.save();
      sfx.setEnabled(save.data.settings.sound);
      sfx.play('ui');
    }
  }

  resume() {
    this.paused = false;
    this.pauseLayer.setVisible(false);
    sfx.play('ui');
    const game = this.scene.get('Game');
    game.paused = false;
    game.scene.resume();
  }
}

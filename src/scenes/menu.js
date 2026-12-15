import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { text } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { sfx } from '../systems/sfx.js';

// Keyboard-driven vertical menu shared by the title, HQ and result screens.
export class Menu {
  constructor(scene, x, y, entries, { scale = 2, gap = 18, align = 0.5 } = {}) {
    this.scene = scene;
    this.entries = entries;
    this.index = 0;
    this.texts = [];
    this.cursor = scene.add.image(0, 0, 'ui_arrow').setOrigin(0.5);
    entries.forEach((e, i) => {
      const t = text(scene, x, y + i * gap, e.label, scale, COLORS.white).setOrigin(align, 0);
      this.texts.push(t);
    });
    this.x = x;
    this.y = y;
    this.gap = gap;
    this.scale = scale;
    this.align = align;
    this.keys = scene.input.keyboard.addKeys({ W: 'W', S: 'S', UP: 'UP', DOWN: 'DOWN', ENTER: 'ENTER', SPACE: 'SPACE' });
    this.refresh();
  }

  setLabel(i, label) {
    this.texts[i].setText(label);
    this.refresh();
  }

  refresh() {
    this.texts.forEach((t, i) => {
      const e = this.entries[i];
      const active = i === this.index;
      t.setTint(e.disabled ? 0x6a6d76 : active ? COLORS.yellow : COLORS.white);
    });
    const t = this.texts[this.index];
    const left = this.align === 0.5 ? t.x - t.width / 2 : t.x;
    this.cursor.setPosition(left - 14, t.y + t.height / 2);
  }

  update() {
    const k = this.keys;
    const J = Phaser.Input.Keyboard.JustDown;
    if (J(k.W) || J(k.UP)) this.move(-1);
    else if (J(k.S) || J(k.DOWN)) this.move(1);
    else if (J(k.ENTER) || J(k.SPACE)) {
      const e = this.entries[this.index];
      if (e.disabled) sfx.play('deny');
      else {
        sfx.play('select');
        e.action();
      }
    }
  }

  move(d) {
    this.index = (this.index + d + this.entries.length) % this.entries.length;
    sfx.play('ui');
    this.refresh();
  }

  destroy() {
    this.texts.forEach((t) => t.destroy());
    this.cursor.destroy();
  }
}

export function panelBackground(scene, color = COLORS.bg) {
  scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, color).setOrigin(0);
  // Subtle scanline texture to keep large flat areas from looking empty.
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 0.025);
  for (let y = 0; y < GAME_HEIGHT; y += 4) g.fillRect(0, y, GAME_WIDTH, 1);
}

export function footer(scene, str) {
  return text(scene, GAME_WIDTH / 2, GAME_HEIGHT - 16, str, 1, 0x8f8f86).setOrigin(0.5);
}

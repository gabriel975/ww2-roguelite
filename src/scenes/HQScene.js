import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { text } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { META_UPGRADES, UNLOCKS } from '../data/meta.js';
import { panelBackground, footer } from './menu.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';

// Between-run screen: spend medals on permanent upgrades, review unlocks.
export default class HQScene extends Phaser.Scene {
  constructor() {
    super('HQ');
  }

  create() {
    panelBackground(this);
    text(this, 20, 14, 'HEADQUARTERS', 4, COLORS.yellow);
    this.medalIcon = this.add.image(GAME_WIDTH - 110, 24, 'pk_medal').setScale(1.5);
    this.medalText = text(this, GAME_WIDTH - 96, 17, '', 2, COLORS.white);

    text(this, 20, 48, 'PERMANENT UPGRADES', 1, COLORS.khaki);
    this.rows = META_UPGRADES.map((u, i) => {
      const y = 62 + i * 30;
      const name = text(this, 34, y, u.name.toUpperCase(), 2, COLORS.white);
      const desc = text(this, 34, y + 13, u.desc.toUpperCase(), 1, 0xa9adb5);
      const pips = [];
      for (let p = 0; p < u.max; p++) pips.push(this.add.rectangle(230 + p * 12, y + 6, 9, 9, 0x3a3d45).setStrokeStyle(1, 0x6a6d76));
      const cost = text(this, 300, y + 2, '', 2, COLORS.yellow);
      return { u, name, desc, pips, cost };
    });
    this.resetRow = { name: text(this, 34, 62 + META_UPGRADES.length * 30, 'RESET SAVE DATA', 2, 0xc0392b), confirm: 0 };
    this.cursor = this.add.image(0, 0, 'ui_arrow');
    this.index = 0;

    text(this, 380, 48, 'UNLOCKS', 1, COLORS.khaki);
    UNLOCKS.forEach((u, i) => {
      const y = 62 + i * 30;
      const done = save.isUnlocked(u.id);
      this.add.image(388, y + 8, done ? 'ui_star' : 'ui_lock').setScale(1.2).setAlpha(done ? 1 : 0.6);
      text(this, 402, y, u.name.toUpperCase(), 2, done ? COLORS.white : 0x6a6d76);
      text(this, 402, y + 13, (done ? 'UNLOCKED' : u.desc).toUpperCase(), 1, done ? COLORS.green : 0xa9adb5);
    });

    const s = save.data.stats;
    text(this, 380, 230, 'SERVICE RECORD', 1, COLORS.khaki);
    const record = [
      `RUNS: ${s.runs}`,
      `VICTORIES: ${s.wins}`,
      `ENEMIES DEFEATED: ${s.kills}`,
      `DEEPEST FLOOR: ${s.bestFloor}`,
      `MEDALS EARNED: ${s.medalsEarned}`,
    ];
    record.forEach((r, i) => text(this, 380, 244 + i * 12, r, 1, 0xd9d2b8));

    this.hint = text(this, 20, GAME_HEIGHT - 36, '', 1, 0x8f8f86);
    footer(this, 'W/S SELECT   ENTER BUY   ESC BACK   MEDALS ARE EARNED EVERY RUN');

    this.keys = this.input.keyboard.addKeys({ W: 'W', S: 'S', UP: 'UP', DOWN: 'DOWN', ENTER: 'ENTER', SPACE: 'SPACE', ESC: 'ESC' });
    this.refresh();
    this.cameras.main.fadeIn(200, 0, 0, 0);
  }

  refresh() {
    this.medalText.setText(`${save.data.medals} MEDALS`);
    this.rows.forEach((r, i) => {
      const rank = save.rank(r.u.id);
      r.pips.forEach((p, k) => p.setFillStyle(k < rank ? COLORS.yellow : 0x3a3d45));
      const maxed = rank >= r.u.max;
      const cost = maxed ? null : r.u.cost[rank];
      r.cost.setText(maxed ? 'MAX' : `${cost}`);
      r.cost.setTint(maxed ? COLORS.green : save.data.medals >= cost ? COLORS.yellow : 0xc0392b);
      r.name.setTint(i === this.index ? COLORS.yellow : COLORS.white);
    });
    const onReset = this.index === this.rows.length;
    this.resetRow.name.setTint(onReset ? COLORS.yellow : 0xc0392b);
    const y = onReset ? this.resetRow.name.y : this.rows[this.index].name.y;
    this.cursor.setPosition(22, y + 5);
    if (onReset) this.hint.setText(this.resetRow.confirm ? 'PRESS ENTER AGAIN TO WIPE ALL PROGRESS' : 'WIPES MEDALS, UPGRADES AND UNLOCKS');
    else {
      const r = this.rows[this.index];
      const rank = save.rank(r.u.id);
      this.hint.setText(rank >= r.u.max ? 'FULLY UPGRADED' : `RANK ${rank}/${r.u.max} - NEXT RANK COSTS ${r.u.cost[rank]} MEDALS`);
    }
  }

  buy() {
    if (this.index === this.rows.length) {
      if (this.resetRow.confirm) {
        save.reset();
        sfx.play('explode');
        this.scene.restart();
      } else {
        this.resetRow.confirm = 1;
        sfx.play('deny');
        this.refresh();
      }
      return;
    }
    const r = this.rows[this.index];
    const rank = save.rank(r.u.id);
    if (rank >= r.u.max) {
      sfx.play('deny');
      return;
    }
    const cost = r.u.cost[rank];
    if (save.data.medals < cost) {
      sfx.play('deny');
      this.cameras.main.shake(100, 0.004);
      return;
    }
    save.data.medals -= cost;
    save.data.upgrades[r.u.id] = rank + 1;
    save.save();
    sfx.play('buy');
    this.refresh();
  }

  update() {
    const k = this.keys;
    const J = Phaser.Input.Keyboard.JustDown;
    const n = this.rows.length + 1;
    if (J(k.W) || J(k.UP)) {
      this.index = (this.index + n - 1) % n;
      this.resetRow.confirm = 0;
      sfx.play('ui');
      this.refresh();
    } else if (J(k.S) || J(k.DOWN)) {
      this.index = (this.index + 1) % n;
      this.resetRow.confirm = 0;
      sfx.play('ui');
      this.refresh();
    } else if (J(k.ENTER) || J(k.SPACE)) this.buy();
    else if (J(k.ESC)) this.scene.start('Title');
  }
}

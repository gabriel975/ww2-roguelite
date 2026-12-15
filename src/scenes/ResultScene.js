import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { text } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { FLOORS } from '../data/floors.js';
import { CHARACTERS } from '../data/characters.js';
import { itemFrame } from '../data/items.js';
import { Menu, panelBackground } from './menu.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';
import { newRun } from '../systems/run.js';

// Shared end-of-run screen; GameOverScene and VictoryScene configure the header.
class ResultScene extends Phaser.Scene {
  constructor(key, won) {
    super(key);
    this.won = won;
  }

  init(data) {
    this.run = data.run;
    this.result = data.result;
  }

  create() {
    panelBackground(this, this.won ? 0x14200f : 0x1a0b0b);
    const cx = GAME_WIDTH / 2;
    const run = this.run;
    const res = this.result;

    if (this.won) {
      text(this, cx, 30, 'MISSION ACCOMPLISHED', 5, COLORS.yellow).setOrigin(0.5, 0);
      text(this, cx, 66, 'THE GREY LEGION IS BROKEN. THE FRONT IS OURS.', 1, COLORS.khaki).setOrigin(0.5, 0);
      this.add.image(cx, 110, 'ui_star').setScale(4);
    } else {
      text(this, cx, 30, 'KILLED IN ACTION', 5, COLORS.red).setOrigin(0.5, 0);
      text(this, cx, 66, `FELL ON FLOOR ${run.floor + 1} - ${FLOORS[run.floor].name.toUpperCase()}`, 1, COLORS.khaki).setOrigin(0.5, 0);
      this.add.image(cx, 110, 'ui_skull').setScale(4);
    }

    const def = CHARACTERS[run.characterId];
    const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
    const lines = [
      `${def.name.toUpperCase()} - ${def.role.toUpperCase()}`,
      `ENEMIES DEFEATED: ${run.kills}`,
      `ROOMS CLEARED: ${run.roomsCleared}`,
      `BOSSES DEFEATED: ${run.bossKills.length}`,
      `TIME IN THE FIELD: ${minutes} MIN`,
    ];
    lines.forEach((l, i) => text(this, cx, 142 + i * 13, l, 1, COLORS.white).setOrigin(0.5, 0));

    if (run.items.length) {
      const n = Math.min(run.items.length, 14);
      const startX = cx - (n - 1) * 11;
      run.items.slice(0, n).forEach((id, i) => this.add.image(startX + i * 22, 218, 'items', itemFrame(id)).setScale(1.25));
    }

    const medalLabel = text(this, cx + 8, 236, `+${res.medals} MEDALS  (TOTAL ${save.data.medals})`, 2, COLORS.yellow).setOrigin(0.5, 0);
    this.add.image(medalLabel.x - medalLabel.width / 2 - 12, 242, 'pk_medal').setScale(1.25);

    if (res.unlocks.length) {
      sfx.play('unlock');
      res.unlocks.forEach((u, i) => text(this, cx, 256 + i * 11, `NEW UNLOCK: ${u.name.toUpperCase()}`, 1, COLORS.cyan).setOrigin(0.5, 0));
    }

    this.menu = new Menu(this, cx, 306, [
      { label: 'REDEPLOY', action: () => this.scene.start('Game', { run: newRun(run.characterId) }) },
      { label: 'HQ - SPEND MEDALS', action: () => this.scene.start('HQ') },
      { label: 'CHANGE SOLDIER', action: () => this.scene.start('Select') },
      { label: 'TITLE SCREEN', action: () => this.scene.start('Title') },
    ], { scale: 2, gap: 18 });

    text(this, cx, GAME_HEIGHT - 14, 'W/S SELECT   ENTER CONFIRM', 1, 0x6a6d76).setOrigin(0.5);
    this.cameras.main.fadeIn(400, 0, 0, 0);
  }

  update() {
    this.menu.update();
  }
}

export class GameOverScene extends ResultScene {
  constructor() {
    super('GameOver', false);
  }
}

export class VictoryScene extends ResultScene {
  constructor() {
    super('Victory', true);
  }
}

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { text } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { Menu, panelBackground } from './menu.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    panelBackground(this);
    const cx = GAME_WIDTH / 2;

    // Decorative ground strip with a tank and soldiers.
    this.add.rectangle(0, 150, GAME_WIDTH, 60, 0x2a1f14).setOrigin(0, 0.5).setAlpha(0.8);
    for (let i = 0; i < 12; i++) this.add.image(40 + i * 48, 170, 'sandbag').setAlpha(0.8).setScale(1, 0.8);
    this.tank = this.add.image(cx + 150, 128, 'b_tank').setScale(1.2);
    this.add.image(cx - 170, 142, 'p_infantry', 0).setScale(1.5);
    this.add.image(cx - 215, 146, 'p_medic', 0).setScale(1.5);
    this.add.image(cx - 125, 146, 'p_commando', 0).setScale(1.5).setAlpha(save.isUnlocked('commando') ? 1 : 0.35);

    text(this, cx, 36, 'IRON FRONT', 8, COLORS.yellow).setOrigin(0.5, 0);
    text(this, cx, 84, 'A WWII ACTION ROGUELITE', 2, COLORS.khaki).setOrigin(0.5, 0);

    this.add.image(cx - 2, 220, 'pk_medal').setScale(1.5);
    text(this, cx + 12, 213, `${save.data.medals} MEDALS`, 2, COLORS.white).setOrigin(0, 0);

    this.menu = new Menu(this, cx, 244, [
      { label: 'DEPLOY', action: () => this.go('Select') },
      { label: 'HQ - UPGRADES & UNLOCKS', action: () => this.go('HQ') },
      { label: save.data.settings.sound ? 'SOUND: ON' : 'SOUND: OFF', action: () => this.toggleSound() },
    ], { scale: 2, gap: 20 });

    const controls = [
      ['WASD', 'MOVE'],
      ['ARROWS', 'SHOOT'],
      ['SPACE', 'ABILITY'],
      ['P / ESC', 'PAUSE'],
      ['R', 'RESTART (TAP TWICE)'],
      ['M', 'SOUND'],
    ];
    this.add.rectangle(cx, 345, 420, 62, 0x000000, 0.35).setStrokeStyle(1, 0x3a3d45);
    text(this, cx, 320, 'CONTROLS', 1, 0x8f8f86).setOrigin(0.5, 0);
    controls.forEach(([k, v], i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = cx - 200 + col * 145;
      const y = 334 + row * 16;
      text(this, x, y, k, 2, COLORS.yellow);
      text(this, x + 62, y + 2, v, 1, COLORS.white);
    });

    const s = save.data.stats;
    text(this, cx, GAME_HEIGHT - 14, `RUNS ${s.runs}   WINS ${s.wins}   KILLS ${s.kills}`, 1, 0x6a6d76).setOrigin(0.5);

    this.keys = this.input.keyboard.addKeys({ M: 'M' });
    this.cameras.main.fadeIn(300, 0, 0, 0);
  }

  toggleSound() {
    save.data.settings.sound = !save.data.settings.sound;
    save.save();
    sfx.setEnabled(save.data.settings.sound);
    this.menu.setLabel(2, save.data.settings.sound ? 'SOUND: ON' : 'SOUND: OFF');
  }

  go(scene) {
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(210, () => this.scene.start(scene));
  }

  update(time) {
    this.menu.update();
    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) this.toggleSound();
    this.tank.y = 128 + Math.sin(time / 300) * 1;
  }
}

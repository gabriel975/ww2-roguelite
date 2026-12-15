import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { text } from '../gen/font.js';
import { COLORS } from '../gen/palette.js';
import { CHARACTERS, CHARACTER_ORDER } from '../data/characters.js';
import { WEAPONS } from '../data/weapons.js';
import { UNLOCKS } from '../data/meta.js';
import { panelBackground, footer } from './menu.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';
import { newRun } from '../systems/run.js';

export default class SelectScene extends Phaser.Scene {
  constructor() {
    super('Select');
  }

  create() {
    panelBackground(this);
    const cx = GAME_WIDTH / 2;
    text(this, cx, 24, 'CHOOSE YOUR SOLDIER', 4, COLORS.yellow).setOrigin(0.5, 0);

    this.index = Math.max(0, CHARACTER_ORDER.indexOf(save.data.lastCharacter));
    if (!this.available(CHARACTER_ORDER[this.index])) this.index = 0;

    this.cards = CHARACTER_ORDER.map((id, i) => {
      const def = CHARACTERS[id];
      const x = cx + (i - 1) * 190;
      const y = 150;
      const unlocked = this.available(id);
      const card = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, 170, 150, 0x1b2018).setStrokeStyle(2, 0x3a3d45);
      card.add(bg);
      const sprite = this.add.sprite(0, -40, def.texture, 0).setScale(3);
      card.add(sprite);
      card.add(text(this, 0, 10, def.name.toUpperCase(), 2, COLORS.white).setOrigin(0.5, 0));
      card.add(text(this, 0, 26, def.role.toUpperCase(), 1, COLORS.khaki).setOrigin(0.5, 0));
      const hearts = Math.ceil(def.hp / 2);
      for (let h = 0; h < hearts; h++) card.add(this.add.image(-(hearts - 1) * 7 + h * 14, 46, 'hearts', 0).setScale(0.8));
      card.add(text(this, 0, 56, `DMG ${Math.round(def.damage * 100)}%  SPD ${Math.round(def.speed / 1.5)}%`, 1, 0xa9adb5).setOrigin(0.5, 0));
      if (!unlocked) {
        sprite.setTint(0x000000).setAlpha(0.6);
        card.add(this.add.image(0, -40, 'ui_lock').setScale(2));
        const u = UNLOCKS.find((u) => u.id === def.unlock);
        card.add(text(this, 0, 66, u ? u.desc.toUpperCase() : 'LOCKED', 1, 0xc0392b).setOrigin(0.5, 0));
      }
      return { card, bg, sprite, unlocked };
    });

    this.descTitle = text(this, cx, 250, '', 2, COLORS.white).setOrigin(0.5, 0);
    this.descText = text(this, cx, 268, '', 1, 0xd9d2b8).setOrigin(0.5, 0);
    this.abilityText = text(this, cx, 284, '', 1, COLORS.cyan).setOrigin(0.5, 0);
    this.weaponText = text(this, cx, 298, '', 1, COLORS.khaki).setOrigin(0.5, 0);

    text(this, cx, 332, 'A / D OR ARROWS TO CHOOSE   ENTER TO DEPLOY   ESC BACK', 1, 0x8f8f86).setOrigin(0.5, 0);
    footer(this, `HQ UPGRADES ACTIVE: ${Object.values(save.data.upgrades).reduce((a, b) => a + b, 0)} RANKS`);

    this.keys = this.input.keyboard.addKeys({ A: 'A', D: 'D', LEFT: 'LEFT', RIGHT: 'RIGHT', ENTER: 'ENTER', SPACE: 'SPACE', ESC: 'ESC' });
    this.refresh();
    this.cameras.main.fadeIn(200, 0, 0, 0);
  }

  available(id) {
    const def = CHARACTERS[id];
    return !def.unlock || save.isUnlocked(def.unlock);
  }

  refresh() {
    this.cards.forEach((c, i) => {
      const active = i === this.index;
      c.bg.setStrokeStyle(2, active ? COLORS.yellow : 0x3a3d45);
      c.card.setScale(active ? 1.05 : 1);
      if (active && c.unlocked) c.sprite.play(`${CHARACTERS[CHARACTER_ORDER[i]].texture}_walk`, true);
      else c.sprite.anims.stop();
    });
    const def = CHARACTERS[CHARACTER_ORDER[this.index]];
    this.descTitle.setText(def.name.toUpperCase());
    this.descText.setText(def.desc.toUpperCase());
    this.abilityText.setText(`ABILITY: ${def.ability.name.toUpperCase()} - ${def.ability.desc.toUpperCase()}`);
    this.weaponText.setText(`STARTING WEAPON: ${WEAPONS[def.weapon].name.toUpperCase()}`);
  }

  update() {
    const k = this.keys;
    const J = Phaser.Input.Keyboard.JustDown;
    if (J(k.A) || J(k.LEFT)) {
      this.index = (this.index + 2) % 3;
      sfx.play('ui');
      this.refresh();
    } else if (J(k.D) || J(k.RIGHT)) {
      this.index = (this.index + 1) % 3;
      sfx.play('ui');
      this.refresh();
    } else if (J(k.ENTER) || J(k.SPACE)) {
      const id = CHARACTER_ORDER[this.index];
      if (!this.available(id)) {
        sfx.play('deny');
        return;
      }
      sfx.play('select');
      save.data.lastCharacter = id;
      save.save();
      this.cameras.main.fadeOut(250, 0, 0, 0);
      this.time.delayedCall(260, () => this.scene.start('Game', { run: newRun(id) }));
    } else if (J(k.ESC)) {
      this.scene.start('Title');
    }
  }
}

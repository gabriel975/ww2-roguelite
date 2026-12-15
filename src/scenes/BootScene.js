import Phaser from 'phaser';
import { bakeAllTextures } from '../gen/textures.js';
import { bakeFont } from '../gen/font.js';
import { save } from '../systems/save.js';
import { sfx } from '../systems/sfx.js';

// Generates every texture and the bitmap font at startup, then hands off to the title.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    bakeFont(this);
    bakeAllTextures(this);
    sfx.setEnabled(save.data.settings.sound);
    this.scene.start('Title');
  }
}

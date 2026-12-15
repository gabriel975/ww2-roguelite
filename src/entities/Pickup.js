import Phaser from 'phaser';
import { DEPTH } from '../config.js';
import { itemFrame } from '../data/items.js';
import { weaponFrame } from '../data/weapons.js';

const TEXTURES = {
  heart: 'pk_heart',
  coin: 'pk_coin',
  armor: 'pk_armor',
  supply: 'pk_supply',
  hatch: 'hatch',
};

// Anything the player can walk over: consumables, item pedestals, shop goods, the exit hatch.
export default class Pickup extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, opts = {}) {
    const tex = kind === 'item' ? 'items' : kind === 'weapon' ? 'weapons' : TEXTURES[kind];
    const frame = kind === 'item' ? itemFrame(opts.id) : kind === 'weapon' ? weaponFrame(opts.id) : 0;
    super(scene, x, y, tex, frame);
    this.kind = kind;
    this.id = opts.id || null;
    this.price = opts.price || 0;
    this.value = opts.value || 1;
    this.pedestal = null;
    this.label = null;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.pickup);
    this.body.setAllowGravity(false);

    if (kind === 'item' || kind === 'weapon') {
      this.pedestal = scene.add.image(x, y + 10, 'pedestal').setDepth(DEPTH.pickup - 0.5);
      this.setScale(kind === 'item' ? 2 : 1.6);
      this.setY(y - 6);
      this.body.setSize(24, 24);
      scene.tweens.add({ targets: this, y: y - 12, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    } else if (kind === 'hatch') {
      this.body.setSize(28, 28);
      this.setDepth(DEPTH.decal);
    } else {
      this.body.setCircle(8);
      scene.tweens.add({ targets: this, y: y - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      if (this.price) {
        this.setScale(1.5);
      }
    }
    if (this.price) this.pedestal = this.pedestal || scene.add.image(x, y + 10, 'pedestal').setDepth(DEPTH.pickup - 0.5);
  }

  setLabel(textObj) {
    this.label = textObj;
  }

  destroy(fromScene) {
    this.pedestal?.destroy();
    this.label?.destroy();
    super.destroy(fromScene);
  }
}

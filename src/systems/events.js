import Phaser from 'phaser';

// Scene-independent event bus, mainly for GameScene -> UIScene HUD updates.
export const bus = new Phaser.Events.EventEmitter();

export const EV = {
  HUD: 'hud', // payload: full HUD snapshot
  ROOM: 'room', // payload: floor map snapshot for minimap
  BOSS: 'boss', // payload: { name, hp, maxHp } or null
  TOAST: 'toast', // payload: string
  SHAKE: 'shake',
  PAUSE: 'pause',
};

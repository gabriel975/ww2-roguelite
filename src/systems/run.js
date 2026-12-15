import Phaser from 'phaser';
import { CHARACTERS } from '../data/characters.js';
import { ITEM_POOL } from '../data/items.js';
import { save } from './save.js';

// Creates the mutable state for one run. Everything that must survive room and
// floor transitions lives here; the scene re-reads it when it rebuilds.
export function newRun(characterId) {
  const def = CHARACTERS[characterId];
  const run = {
    characterId,
    floor: 0,
    hp: null, // filled by Player from max HP on first spawn
    armor: save.rank('armorer') ? 1 : 0,
    supplies: 3 + 6 * save.rank('logistics'),
    weaponId: def.weapon,
    items: [],
    kills: 0,
    bossKills: [],
    roomsCleared: 0,
    seed: Date.now() ^ Math.floor(Math.random() * 1e9),
    startedAt: Date.now(),
  };
  if (save.rank('quartermaster')) run.items.push(Phaser.Utils.Array.GetRandom(ITEM_POOL));
  return run;
}

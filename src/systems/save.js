import { SAVE_KEY } from '../config.js';
import { UNLOCKS } from '../data/meta.js';

function defaults() {
  return {
    medals: 0,
    upgrades: {},
    unlocked: [],
    seenUnlocks: [],
    stats: {
      runs: 0,
      wins: 0,
      kills: 0,
      bestFloor: 0,
      medalsEarned: 0,
      bossKills: {},
      winsBy: {},
    },
    settings: { sound: true },
    lastCharacter: 'infantry',
  };
}

const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

// Fills the default shape with saved values. Fixed-shape objects are merged key by key so
// new fields get defaults; dictionary-style objects (empty defaults) are copied wholesale.
function merge(base, data) {
  if (!isPlainObject(data)) return base;
  for (const k of Object.keys(base)) {
    if (!(k in data)) continue;
    if (isPlainObject(base[k])) {
      if (Object.keys(base[k]).length === 0) base[k] = isPlainObject(data[k]) ? { ...data[k] } : base[k];
      else base[k] = merge(base[k], data[k]);
    } else base[k] = data[k];
  }
  return base;
}

class SaveManager {
  constructor() {
    this.data = defaults();
    this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) this.data = merge(defaults(), JSON.parse(raw));
    } catch (e) {
      this.data = defaults();
    }
    return this.data;
  }

  save() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch (e) {
      // Storage may be unavailable (private mode); the run still works, just without persistence.
    }
  }

  reset() {
    this.data = defaults();
    this.save();
  }

  rank(id) {
    return this.data.upgrades[id] || 0;
  }

  isUnlocked(id) {
    return this.data.unlocked.includes(id);
  }

  // Returns newly unlocked entries so the UI can announce them.
  evaluateUnlocks() {
    const fresh = [];
    for (const u of UNLOCKS) {
      if (!this.isUnlocked(u.id) && u.check(this.data.stats)) {
        this.data.unlocked.push(u.id);
        fresh.push(u);
      }
    }
    if (fresh.length) this.save();
    return fresh;
  }

  // Record end-of-run outcomes and award medals.
  recordRun({ won, floorReached, kills, characterId, bossKills }) {
    const s = this.data.stats;
    s.runs += 1;
    s.kills += kills;
    s.bestFloor = Math.max(s.bestFloor, floorReached);
    for (const b of bossKills) s.bossKills[b] = (s.bossKills[b] || 0) + 1;
    if (won) {
      s.wins += 1;
      s.winsBy[characterId] = (s.winsBy[characterId] || 0) + 1;
    }
    const medals = Math.floor(kills / 4) + bossKills.length * 5 + floorReached * 2 + (won ? 15 : 0);
    this.data.medals += medals;
    s.medalsEarned += medals;
    this.data.lastCharacter = characterId;
    this.save();
    return { medals, unlocks: this.evaluateUnlocks() };
  }
}

export const save = new SaveManager();

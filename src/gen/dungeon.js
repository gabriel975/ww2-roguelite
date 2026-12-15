import Phaser from 'phaser';
import { FLOOR_GRID } from '../config.js';
import { ENEMY_STATS } from '../data/enemies.js';
import { LAYOUTS, BOSS_LAYOUT, TREASURE_LAYOUT } from './layouts.js';

const DIRS = {
  n: { dx: 0, dy: -1, opp: 's' },
  s: { dx: 0, dy: 1, opp: 'n' },
  e: { dx: 1, dy: 0, opp: 'w' },
  w: { dx: -1, dy: 0, opp: 'e' },
};

export const ROOM_TYPES = {
  START: 'start',
  COMBAT: 'combat',
  TREASURE: 'treasure',
  SHOP: 'shop',
  BOSS: 'boss',
};

const key = (x, y) => `${x},${y}`;

function pickWeighted(rng, pool) {
  const total = pool.reduce((a, [, w]) => a + w, 0);
  let r = rng.frac() * total;
  for (const [id, w] of pool) {
    r -= w;
    if (r <= 0) return id;
  }
  return pool[pool.length - 1][0];
}

function rollEnemies(rng, floorDef, budgetScale) {
  const [lo, hi] = floorDef.budget;
  let budget = Math.round(rng.between(lo, hi) * budgetScale);
  const list = [];
  let guard = 0;
  while (budget > 0 && guard++ < 40) {
    const id = pickWeighted(rng, floorDef.pool);
    const cost = ENEMY_STATS[id].cost;
    if (cost > budget && list.length > 0) continue;
    // Limit static nests so rooms stay fun to clear.
    if (id === 'mg' && list.filter((e) => e === 'mg').length >= 2) continue;
    list.push(id);
    budget -= cost;
  }
  return list;
}

function layoutFor(type, rng) {
  if (type === ROOM_TYPES.BOSS) return BOSS_LAYOUT;
  if (type === ROOM_TYPES.TREASURE || type === ROOM_TYPES.SHOP || type === ROOM_TYPES.START) return TREASURE_LAYOUT;
  return LAYOUTS[rng.between(0, LAYOUTS.length - 1)];
}

function attempt(rng, floorDef) {
  const target = floorDef.rooms;
  const rooms = new Map();
  const c = Math.floor(FLOOR_GRID / 2);
  const start = { gx: c, gy: c };
  rooms.set(key(c, c), start);

  let tries = 0;
  while (rooms.size < target && tries++ < 500) {
    const arr = [...rooms.values()];
    const from = arr[rng.between(0, arr.length - 1)];
    const d = DIRS[['n', 's', 'e', 'w'][rng.between(0, 3)]];
    const nx = from.gx + d.dx;
    const ny = from.gy + d.dy;
    if (nx < 0 || ny < 0 || nx >= FLOOR_GRID || ny >= FLOOR_GRID) continue;
    if (rooms.has(key(nx, ny))) continue;
    // Keep the floor tree-shaped: the new cell may touch only its parent.
    let touching = 0;
    for (const dd of Object.values(DIRS)) if (rooms.has(key(nx + dd.dx, ny + dd.dy))) touching++;
    if (touching > 1) continue;
    rooms.set(key(nx, ny), { gx: nx, gy: ny });
  }
  if (rooms.size < target) return null;

  // Neighbours and BFS distances from start.
  for (const r of rooms.values()) {
    r.doors = {};
    for (const [name, d] of Object.entries(DIRS)) {
      if (rooms.has(key(r.gx + d.dx, r.gy + d.dy))) r.doors[name] = true;
    }
    r.dist = Infinity;
  }
  start.dist = 0;
  const q = [start];
  while (q.length) {
    const r = q.shift();
    for (const [name, d] of Object.entries(DIRS)) {
      if (!r.doors[name]) continue;
      const n = rooms.get(key(r.gx + d.dx, r.gy + d.dy));
      if (n.dist === Infinity) {
        n.dist = r.dist + 1;
        q.push(n);
      }
    }
  }

  const deadEnds = [...rooms.values()].filter((r) => r !== start && Object.keys(r.doors).length === 1).sort((a, b) => b.dist - a.dist);
  if (deadEnds.length < 3) return null;

  const boss = deadEnds[0];
  if (boss.dist < 2) return null;
  const treasure = deadEnds[deadEnds.length - 1];
  const shop = deadEnds[1] === treasure ? deadEnds[2] : deadEnds[1];

  return { rooms, start, boss, treasure, shop };
}

// Generates a floor: a tree of rooms with start, combat, treasure, shop and boss rooms.
export function generateFloor(floorDef, seed, budgetScale = 1) {
  const rng = new Phaser.Math.RandomDataGenerator([String(seed)]);
  let result = null;
  for (let i = 0; i < 60 && !result; i++) result = attempt(rng, floorDef);
  if (!result) throw new Error('Floor generation failed');

  const { rooms, start, boss, treasure, shop } = result;
  let id = 0;
  for (const r of rooms.values()) {
    r.id = id++;
    if (r === start) r.type = ROOM_TYPES.START;
    else if (r === boss) r.type = ROOM_TYPES.BOSS;
    else if (r === treasure) r.type = ROOM_TYPES.TREASURE;
    else if (r === shop) r.type = ROOM_TYPES.SHOP;
    else r.type = ROOM_TYPES.COMBAT;
    r.visited = false;
    r.cleared = r.type !== ROOM_TYPES.COMBAT && r.type !== ROOM_TYPES.BOSS;
    r.layout = layoutFor(r.type, rng);
    r.enemies = r.type === ROOM_TYPES.COMBAT ? rollEnemies(rng, floorDef, budgetScale) : [];
    r.pickups = [];
    r.items = null; // filled on first visit for treasure/shop
    r.consumed = false;
  }

  return {
    def: floorDef,
    rooms,
    start,
    boss,
    get(gx, gy) {
      return rooms.get(key(gx, gy));
    },
    neighbour(room, dir) {
      const d = DIRS[dir];
      return rooms.get(key(room.gx + d.dx, room.gy + d.dy));
    },
  };
}

export { DIRS };

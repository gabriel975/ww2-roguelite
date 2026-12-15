// Permanent upgrades bought with medals at HQ between runs.
export const META_UPGRADES = [
  { id: 'vitality', name: 'Vitality', desc: '+1 heart per rank', max: 3, cost: [6, 12, 20] },
  { id: 'marksman', name: 'Marksmanship', desc: '+10% damage per rank', max: 3, cost: [6, 12, 20] },
  { id: 'fitness', name: 'Fitness', desc: '+6% speed per rank', max: 2, cost: [5, 10] },
  { id: 'logistics', name: 'Logistics', desc: 'Start with +6 supplies per rank', max: 3, cost: [4, 8, 12] },
  { id: 'drill', name: 'Rapid Drill', desc: '-12% ability cooldown per rank', max: 2, cost: [5, 10] },
  { id: 'scavenger', name: 'Scavenger', desc: 'More pickups drop per rank', max: 2, cost: [5, 10] },
  { id: 'quartermaster', name: 'Quartermaster', desc: 'Begin each run with a random item', max: 1, cost: [25] },
  { id: 'armorer', name: 'Armorer', desc: 'Begin each run with 1 armor plate', max: 1, cost: [10] },
];

// Unlockable content. `check(stats, event)` is evaluated whenever stats change.
export const UNLOCKS = [
  { id: 'shotgun', name: 'Trench Gun', desc: 'Clear The Trenches once', kind: 'weapon', check: (s) => s.bossKills.tank > 0 },
  { id: 'commando', name: 'Lt. Varga (Commando)', desc: 'Defeat the Thunder Bunker', kind: 'character', check: (s) => s.bossKills.bunker > 0 },
  { id: 'flamer', name: 'Flamethrower', desc: 'Defeat 150 enemies in total', kind: 'weapon', check: (s) => s.kills >= 150 },
  { id: 'bazooka', name: 'Rocket Launcher', desc: 'Win a run', kind: 'weapon', check: (s) => s.wins > 0 },
  { id: 'veteran', name: 'Veteran Insignia', desc: 'Win a run with every soldier', kind: 'badge', check: (s) => s.winsBy.infantry > 0 && s.winsBy.medic > 0 && s.winsBy.commando > 0 },
];

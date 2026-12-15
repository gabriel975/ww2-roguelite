// Base stats per enemy type. HP in half-hearts of damage absorbed; `cost` is the
// spawn-budget cost used by the floor generator.
export const ENEMY_STATS = {
  rifle: { hp: 4, speed: 55, cost: 1, contact: 1, texture: 'e_rifle', name: 'Rifleman' },
  charger: { hp: 5, speed: 125, cost: 1, contact: 1, texture: 'e_charger', name: 'Bayonet Charger' },
  hound: { hp: 3, speed: 165, cost: 1, contact: 1, texture: 'e_hound', name: 'War Hound' },
  grenadier: { hp: 5, speed: 45, cost: 2, contact: 1, texture: 'e_grenadier', name: 'Grenadier' },
  mg: { hp: 10, speed: 0, cost: 2, contact: 1, texture: 'e_mg', name: 'MG Nest' },
  flamer: { hp: 8, speed: 60, cost: 2, contact: 1, texture: 'e_flamer', name: 'Flame Trooper' },
  sniper: { hp: 4, speed: 50, cost: 2, contact: 1, texture: 'e_sniper', name: 'Marksman' },
  officer: { hp: 9, speed: 70, cost: 3, contact: 2, texture: 'e_officer', name: 'Officer' },
};

export const BOSS_STATS = {
  tank: { hp: 110, texture: 'b_tank', name: 'Steel Boar' },
  bunker: { hp: 110, texture: 'b_bunker', name: 'Thunder Bunker' },
  general: { hp: 120, texture: 'b_general', name: 'General Vulture' },
};

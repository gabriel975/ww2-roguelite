// Passive items. `apply(stats)` mutates the player's derived stats; `flags` toggle behaviours.
export const ITEMS = {
  helmet: { id: 'helmet', name: 'Steel Helmet', desc: '+1 heart', apply: (s) => { s.maxHp += 2; s.heal = (s.heal || 0) + 2; } },
  boots: { id: 'boots', name: 'Combat Boots', desc: '+Speed', apply: (s) => { s.speed *= 1.18; } },
  scope: { id: 'scope', name: 'Rifle Scope', desc: '+Range +Bullet speed', apply: (s) => { s.range *= 1.4; s.bulletSpeed *= 1.3; } },
  hollow: { id: 'hollow', name: 'Hollow Points', desc: '+Damage', apply: (s) => { s.damage *= 1.35; } },
  bandolier: { id: 'bandolier', name: 'Bandolier', desc: '+Fire rate', apply: (s) => { s.fireRate *= 0.78; } },
  bayonet: { id: 'bayonet', name: 'Bayonet', desc: 'Touching enemies hurts them', apply: (s) => { s.flags.bayonet = true; } },
  twin: { id: 'twin', name: 'Twin Barrels', desc: 'Fire two bullets', apply: (s) => { s.extraShots += 1; } },
  vest: { id: 'vest', name: 'Flak Vest', desc: 'Armor plate each room', apply: (s) => { s.flags.vest = true; s.armor = Math.max(s.armor, 1); } },
  charm: { id: 'charm', name: 'Lucky Clover', desc: 'Better drops', apply: (s) => { s.luck += 1; } },
  rations: { id: 'rations', name: 'Field Rations', desc: 'Heal and +1 heart', apply: (s) => { s.maxHp += 2; s.heal = (s.heal || 0) + 4; } },
  tracer: { id: 'tracer', name: 'Tracer Rounds', desc: 'Bullets pierce', apply: (s) => { s.flags.pierce = true; } },
  incendiary: { id: 'incendiary', name: 'Incendiary Rounds', desc: 'Bullets set enemies ablaze', apply: (s) => { s.flags.burn = true; } },
  radio: { id: 'radio', name: 'Field Radio', desc: 'Faster ability recharge', apply: (s) => { s.cooldownMul *= 0.65; } },
  map: { id: 'map', name: 'Trench Map', desc: 'Reveals each floor', apply: (s) => { s.flags.map = true; } },
  valor: { id: 'valor', name: 'Medal of Valor', desc: '+Damage +1 heart', apply: (s) => { s.damage *= 1.2; s.maxHp += 2; s.heal = (s.heal || 0) + 2; } },
  ricochet: { id: 'ricochet', name: 'Ricochet Rounds', desc: 'Bullets bounce off walls', apply: (s) => { s.flags.ricochet = true; } },
  triple: { id: 'triple', name: 'Triple Burst', desc: 'Fire a 3-way spread', apply: (s) => { s.spreadShots += 2; s.damage *= 0.8; } },
  canteen: { id: 'canteen', name: 'Canteen', desc: 'Heal 1 heart per cleared floor', apply: (s) => { s.flags.canteen = true; } },
  binoculars: { id: 'binoculars', name: 'Binoculars', desc: 'See room contents on minimap', apply: (s) => { s.flags.binoculars = true; } },
  stim: { id: 'stim', name: 'Stim Kit', desc: '+Fire rate +Speed, -1 heart', apply: (s) => { s.fireRate *= 0.85; s.speed *= 1.1; s.maxHp = Math.max(2, s.maxHp - 2); } },
};

export const ITEM_ICON_ORDER = Object.keys(ITEMS);

export function itemFrame(id) {
  return Math.max(0, ITEM_ICON_ORDER.indexOf(id));
}

// Items offered in treasure rooms and shops (weighted equally for now).
export const ITEM_POOL = ITEM_ICON_ORDER.slice();

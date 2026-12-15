import { PALETTE } from './palette.js';
import { PIXEL } from '../config.js';
import * as S from './sprites.js';
import { ITEM_ICON_ORDER } from '../data/items.js';
import { WEAPON_ORDER } from '../data/weapons.js';

function normalize(rows, w, h) {
  const width = w || Math.max(...rows.map((r) => r.length));
  const height = h || rows.length;
  const out = [];
  for (let y = 0; y < height; y++) {
    const r = rows[y] || '';
    out.push(r.length >= width ? r.slice(0, width) : r.padEnd(width, '.'));
  }
  return out;
}

function paint(ctx, rows, ox, oy) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const col = PALETTE[row[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + x * PIXEL, oy + y * PIXEL, PIXEL, PIXEL);
    }
  }
}

export function bakeSprite(scene, key, rows) {
  const n = normalize(rows);
  const w = n[0].length;
  const h = n.length;
  const tex = scene.textures.createCanvas(key, w * PIXEL, h * PIXEL);
  paint(tex.getContext(), n, 0, 0);
  tex.refresh();
  return tex;
}

// Bakes an array of frames into one horizontal strip; frames are addressable by index.
export function bakeSheet(scene, key, frames, fw, fh) {
  const normalized = frames.map((f) => normalize(f, fw, fh));
  const w = fw * PIXEL;
  const h = fh * PIXEL;
  const tex = scene.textures.createCanvas(key, w * frames.length, h);
  const ctx = tex.getContext();
  normalized.forEach((rows, i) => paint(ctx, rows, i * w, 0));
  tex.refresh();
  normalized.forEach((_, i) => tex.add(i, 0, i * w, 0, w, h));
  return tex;
}

function bob(rows) {
  // Walk frame: lift the whole body one pixel and widen the stance.
  const n = normalize(rows);
  const w = n[0].length;
  const shifted = n.slice(1).concat(['.'.repeat(w)]);
  const last = shifted.length - 2;
  shifted[last] = shifted[last].replace(/0(.)0\.\.0(.)0/, '0$10....0$20');
  return shifted;
}

function walkSheet(scene, key, rows) {
  const n = normalize(rows);
  bakeSheet(scene, key, [n, bob(n)], n[0].length, n.length);
  scene.anims.create({ key: `${key}_walk`, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: 1 }), frameRate: 8, repeat: -1 });
  scene.anims.create({ key: `${key}_idle`, frames: [{ key, frame: 0 }], frameRate: 1 });
}

function solid(scene, key, w, h, color) {
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  tex.refresh();
}

function ellipse(scene, key, w, h, color) {
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  tex.refresh();
}

export function bakeAllTextures(scene) {
  // Characters
  walkSheet(scene, 'p_infantry', S.P_INFANTRY);
  walkSheet(scene, 'p_medic', S.P_MEDIC);
  walkSheet(scene, 'p_commando', S.P_COMMANDO);

  // Enemies
  walkSheet(scene, 'e_rifle', S.E_RIFLE);
  walkSheet(scene, 'e_charger', S.E_CHARGER);
  walkSheet(scene, 'e_grenadier', S.E_GRENADIER);
  walkSheet(scene, 'e_flamer', S.E_FLAMER);
  walkSheet(scene, 'e_sniper', S.E_SNIPER);
  walkSheet(scene, 'e_officer', S.E_OFFICER);
  walkSheet(scene, 'e_hound', S.E_HOUND);
  bakeSprite(scene, 'e_mg', S.E_MG);

  // Bosses
  bakeSprite(scene, 'b_tank', S.B_TANK);
  bakeSprite(scene, 'b_bunker', S.B_BUNKER);
  walkSheet(scene, 'b_general', S.B_GENERAL);
  bakeSprite(scene, 'b_turret', S.B_TURRET);

  // Projectiles
  bakeSprite(scene, 'bul_p', S.BUL_P);
  bakeSprite(scene, 'bul_e', S.BUL_E);
  bakeSprite(scene, 'bul_sniper', S.BUL_SNIPER);
  bakeSprite(scene, 'shell', S.SHELL);
  bakeSprite(scene, 'grenade', S.GRENADE);
  bakeSprite(scene, 'rocket', S.ROCKET);
  bakeSheet(scene, 'flame', S.FLAME_FRAMES, 6, 6);
  scene.anims.create({ key: 'flame_burn', frames: scene.anims.generateFrameNumbers('flame', { start: 0, end: 2 }), frameRate: 14, repeat: -1 });

  // Pickups
  bakeSprite(scene, 'pk_heart', S.PK_HEART);
  bakeSprite(scene, 'pk_coin', S.PK_COIN);
  bakeSprite(scene, 'pk_armor', S.PK_ARMOR);
  bakeSprite(scene, 'pk_medal', S.PK_MEDAL);
  bakeSprite(scene, 'pk_supply', S.PK_SUPPLY);
  bakeSprite(scene, 'pedestal', S.PEDESTAL);
  bakeSprite(scene, 'shop_table', S.SHOP_TABLE);

  // Item and weapon icon sheets
  bakeSheet(scene, 'items', ITEM_ICON_ORDER.map((id) => S.ITEM_ICONS[id]), 8, 8);
  bakeSheet(scene, 'weapons', WEAPON_ORDER.map((id) => S.WEAPON_ICONS[id]), 12, 8);

  // Tiles
  for (const theme of Object.keys(S.FLOOR_TILES)) {
    bakeSheet(scene, `floor_${theme}`, S.FLOOR_TILES[theme], 16, 16);
    bakeSprite(scene, `wall_${theme}`, S.WALL_TILES[theme]);
  }
  bakeSheet(scene, 'door', [S.DOOR_OPEN, S.DOOR_CLOSED, S.DOOR_BOSS], 16, 16);
  bakeSprite(scene, 'sandbag', S.SANDBAG);
  bakeSprite(scene, 'crate', S.CRATE);
  bakeSprite(scene, 'barrel', S.BARREL);
  bakeSprite(scene, 'wire', S.WIRE);
  bakeSprite(scene, 'crater', S.CRATER);
  bakeSprite(scene, 'hatch', S.HATCH);

  // Effects
  bakeSheet(scene, 'explosion', S.EXPLOSION_FRAMES, 16, 16);
  scene.anims.create({ key: 'explode', frames: scene.anims.generateFrameNumbers('explosion', { start: 0, end: 4 }), frameRate: 18, repeat: 0 });
  bakeSprite(scene, 'muzzle', S.MUZZLE);
  bakeSheet(scene, 'smoke', S.SMOKE_FRAMES, 8, 8);
  scene.anims.create({ key: 'smoke_puff', frames: scene.anims.generateFrameNumbers('smoke', { start: 0, end: 2 }), frameRate: 10, repeat: 0 });
  bakeSprite(scene, 'target_ring', S.TARGET_RING);
  solid(scene, 'px', 2, 2, '#ffffff');
  solid(scene, 'px1', 1, 1, '#ffffff');
  ellipse(scene, 'shadow', 24, 10, 'rgba(0,0,0,0.35)');

  // UI
  bakeSheet(scene, 'hearts', [S.UI_HEART_FULL, S.UI_HEART_HALF, S.UI_HEART_EMPTY], 8, 8);
  bakeSprite(scene, 'ui_shield', S.UI_SHIELD);
  bakeSprite(scene, 'ui_star', S.UI_STAR);
  bakeSprite(scene, 'ui_chevron', S.UI_CHEVRON);
  bakeSprite(scene, 'ui_arrow', S.UI_ARROW);
  bakeSprite(scene, 'ui_lock', S.UI_LOCK);
  bakeSprite(scene, 'ui_skull', S.UI_SKULL);
}

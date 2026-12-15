import Phaser from 'phaser';
import { PALETTE } from './palette.js';

// A 3x5 pixel font. Lowercase letters reuse the uppercase glyphs so text can be
// written naturally in code.
const GLYPHS = {
  ' ': ['...', '...', '...', '...', '...'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '.#.', '..#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
  '.': ['...', '...', '...', '...', '.#.'],
  ',': ['...', '...', '...', '.#.', '#..'],
  ':': ['...', '.#.', '...', '.#.', '...'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  '?': ['##.', '..#', '.#.', '...', '.#.'],
  '-': ['...', '...', '###', '...', '...'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '/': ['..#', '..#', '.#.', '#..', '#..'],
  "'": ['.#.', '.#.', '...', '...', '...'],
  '(': ['.#.', '#..', '#..', '#..', '.#.'],
  ')': ['.#.', '..#', '..#', '..#', '.#.'],
  '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  '<': ['..#', '.#.', '#..', '.#.', '..#'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'],
  '[': ['##.', '#..', '#..', '#..', '##.'],
  ']': ['.##', '..#', '..#', '..#', '.##'],
  _: ['...', '...', '...', '...', '###'],
  '*': ['#.#', '.#.', '###', '.#.', '#.#'],
  '=': ['...', '###', '...', '###', '...'],
  '"': ['#.#', '#.#', '...', '...', '...'],
  '#': ['#.#', '###', '#.#', '###', '#.#'],
  '&': ['.#.', '#.#', '.#.', '#.#', '.##'],
};

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const FONT_CHARS = ' ' + UPPER + UPPER.toLowerCase() + '0123456789.,:!?-+/\'()%<>[]_*=\"#&';

export const FONT_KEY = 'pixfont';
export const FONT_H = 5;
const CELL_W = 4;
const CELL_H = 6;

export function bakeFont(scene) {
  const chars = FONT_CHARS;
  const perRow = 16;
  const rows = Math.ceil(chars.length / perRow);
  const tex = scene.textures.createCanvas(FONT_KEY, perRow * CELL_W, rows * CELL_H);
  const ctx = tex.getContext();
  ctx.fillStyle = PALETTE.f;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const glyph = GLYPHS[ch.toUpperCase()] || GLYPHS[ch] || GLYPHS['?'];
    const cx = (i % perRow) * CELL_W;
    const cy = Math.floor(i / perRow) * CELL_H;
    for (let y = 0; y < FONT_H; y++) {
      for (let x = 0; x < 3; x++) {
        if (glyph[y][x] === '#') ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  tex.refresh();

  const config = {
    image: FONT_KEY,
    width: 3,
    height: FONT_H,
    chars,
    charsPerRow: perRow,
    spacing: { x: 1, y: 1 },
    offset: { x: 0, y: 0 },
    lineSpacing: 2,
  };
  const data = Phaser.GameObjects.RetroFont.Parse(scene, config);
  scene.cache.bitmapFont.add(FONT_KEY, data);
}

// RetroFont reports its "size" as the glyph width, so a font size of FONT_W * scale
// renders each 3x5 glyph at exactly `scale` screen pixels per art pixel.
export const FONT_W = 3;
export function fontSize(scale) {
  return FONT_W * scale;
}

// Helper so scenes can draw crisp pixel text at integer multiples of the glyph size.
export function text(scene, x, y, str, scale = 2, color = 0xf5f1e6) {
  const t = scene.add.bitmapText(x, y, FONT_KEY, str, fontSize(scale));
  t.setTint(color);
  t.setLetterSpacing(1);
  return t;
}

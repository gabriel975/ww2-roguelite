// Global layout constants. All sprite art is authored at 1x and baked at PIXEL scale,
// so a 16x16 sprite definition becomes a 32x32 texture.
export const PIXEL = 2;
export const TILE = 16 * PIXEL; // 32 px on screen

// Odd counts keep a single door tile centered on every wall.
export const ROOM_COLS = 19;
export const ROOM_ROWS = 11;
export const HUD_HEIGHT = 48;

export const GAME_WIDTH = ROOM_COLS * TILE; // 608
export const GAME_HEIGHT = ROOM_ROWS * TILE + HUD_HEIGHT; // 400

export const INNER_COLS = ROOM_COLS - 2; // 17
export const INNER_ROWS = ROOM_ROWS - 2; // 9

export const ROOM_X = 0;
export const ROOM_Y = HUD_HEIGHT;
export const ROOM_W = ROOM_COLS * TILE;
export const ROOM_H = ROOM_ROWS * TILE;

// Playable interior (inside the one-tile wall border).
export const INNER_LEFT = ROOM_X + TILE;
export const INNER_TOP = ROOM_Y + TILE;
export const INNER_RIGHT = ROOM_X + ROOM_W - TILE;
export const INNER_BOTTOM = ROOM_Y + ROOM_H - TILE;
export const CENTER_X = ROOM_X + ROOM_W / 2;
export const CENTER_Y = ROOM_Y + ROOM_H / 2;

export const FLOOR_GRID = 9; // rooms are placed on a 9x9 grid per floor

export const DEPTH = {
  floor: 0,
  decal: 1,
  pickup: 2,
  obstacle: 3,
  shadow: 4,
  entity: 5,
  bullet: 6,
  fx: 7,
  wall: 8,
  overlay: 9,
  ui: 10,
};

export const SAVE_KEY = 'ironfront.save.v1';

export const DEBUG = typeof window !== 'undefined' && /[?&]debug=1/.test(window.location.search);

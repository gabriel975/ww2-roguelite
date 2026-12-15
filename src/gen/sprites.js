// Original pixel art for Iron Front, authored as character maps (see palette.js).
// Rows shorter than the widest row are padded with transparency when baked.

// ---------- Player characters (16x16) ----------

export const P_INFANTRY = [
  '.....000000.....',
  '....02333320....',
  '...0233333320...',
  '...0322222230...',
  '...0011111100...',
  '....05555550....',
  '....05055050....',
  '....05555550....',
  '.....066660.....',
  '....02222220....',
  '...0222222220...',
  '...0a224422a0...',
  '...0a022220a0...',
  '....0011110.....',
  '....0a0..0a0....',
  '....000..000....',
];

export const P_MEDIC = [
  '.....000000.....',
  '....02333320....',
  '...0233333320...',
  '...03ffggff30...',
  '...0011111100...',
  '....05555550....',
  '....05055050....',
  '....05555550....',
  '.....066660.....',
  '....02222220....',
  '...0f22222220...',
  '...0g224422a0...',
  '...0f022220a0...',
  '....0011110.....',
  '....0a0..0a0....',
  '....000..000....',
];

export const P_COMMANDO = [
  '................',
  '....0000000.....',
  '...0999999990...',
  '...0999999900...',
  '....00000000....',
  '....05555550....',
  '....05055050....',
  '....09555590....',
  '.....066660.....',
  '....01111110....',
  '...0111111110...',
  '...0s119911s0...',
  '...0s011111s0...',
  '....0099990.....',
  '....0s0..0s0....',
  '....000..000....',
];

// ---------- Enemies (16x16 unless noted) ----------

export const E_RIFLE = [
  '.....000000.....',
  '....0pppppp0....',
  '...0pppppppp0...',
  '...0qqqqqqqq0...',
  '...0000000000...',
  '....05555550....',
  '....05055050....',
  '....05555550....',
  '.....066660.....',
  '....0pppppp0....',
  '...0ppcppppp0...',
  '...0qppppppq0...',
  '...0q0pppp0q0...',
  '....00qqqq0.....',
  '....0q0..0q0....',
  '....000..000....',
];

export const E_CHARGER = [
  '.....000000.....',
  '....0pppppp0....',
  '...0ppppppppp0..',
  '...0qqqqqqqq0...',
  '...0000000000...',
  '....05555550....',
  '....05c55c50....',
  '....05555550....',
  '.....066660.....',
  '....0qpppppq8...',
  '...0qpppppq088..',
  '...0qpppppq0.8..',
  '...0q0pppp0q0...',
  '....00qqqq0.....',
  '....0q0..0q0....',
  '....000..000....',
];

export const E_GRENADIER = [
  '.....000000.....',
  '....0qqqqqq0....',
  '...0qqqqqqqq0...',
  '...0qpppppppq0..',
  '...0000000000...',
  '....05555550....',
  '....05055050....',
  '....05555550....',
  '.....066660.....',
  '....0pppppp0....',
  '...0ppppppppp0..',
  '...0ppaaaappp0..',
  '...0p0aaaa0p0...',
  '....00qqqq0.....',
  '....0q0..0q0....',
  '....000..000....',
];

export const E_FLAMER = [
  '.....000000.....',
  '....09999990....',
  '...0999999990...',
  '...0988888890...',
  '...0000000000...',
  '....09t55t90....',
  '....09055090....',
  '....09999990....',
  '.....000000.....',
  '....0pp7777d....',
  '...0ppp7777dy...',
  '...0qpp7777d....',
  '...0q0pppp0q0...',
  '....00qqqq0.....',
  '....0q0..0q0....',
  '....000..000....',
];

export const E_SNIPER = [
  '.....000000.....',
  '....02222220....',
  '...0233322320...',
  '...0211112220...',
  '...0000000000...',
  '....05555550....',
  '....05055090....',
  '....05555550....',
  '.....066660.....',
  '....0pp22220....',
  '...0ppp2222200..',
  '...0qpp22220.0..',
  '...0q0pppp0q0...',
  '....00qqqq0.....',
  '....0q0..0q0....',
  '....000..000....',
];

export const E_OFFICER = [
  '....00000000....',
  '...0qqqqqqqq0...',
  '...0qeqqqqeq0...',
  '....0qqqqqq0....',
  '...0000000000...',
  '....05555550....',
  '....05055050....',
  '....05556650....',
  '.....066660.....',
  '....0qqqqqq0....',
  '...0qqeqqeqq0...',
  '...0qqqqqqqq0...',
  '...0q0qqqq0q0...',
  '....00999900....',
  '....090..090....',
  '....000..000....',
];

export const E_HOUND = [
  '................',
  '................',
  '................',
  '...........00...',
  '.....000000a00..',
  '....0aaaaaaa0a0.',
  '...0aaaaaaaa000.',
  '..0aaaaaaaaa0c0.',
  '..0aaaaaaaaaa0..',
  '..0a0aaaaa0a0...',
  '..0a00aaa00a0...',
  '...00.000.00....',
  '................',
  '................',
  '................',
  '................',
];

// Machine-gun nest: sandbag ring with a gun.
export const E_MG = [
  '................',
  '....00000000....',
  '...0oooooooo0...',
  '..0oo0oooo0oo0..',
  '..0o0999999o0...',
  '..0o09777790o0..',
  '..0o0977779o0...',
  '.0o0097777900o0.',
  '.0oo0977779o0o0.',
  '.0ooo09779o0oo0.',
  '..0oooo000oooo0.',
  '..0oooooooooo0..',
  '...0oooooooo0...',
  '....00000000....',
  '................',
  '................',
];

// ---------- Bosses ----------

// Large sprites are composed from primitives to keep them readable and typo-free.
function canvas(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('.'));
  const rect = (x, y, rw, rh, ch) => {
    for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) if (g[yy] && xx >= 0 && xx < w) g[yy][xx] = ch;
  };
  const box = (x, y, rw, rh, fill, line = '0') => {
    rect(x, y, rw, rh, line);
    rect(x + 1, y + 1, rw - 2, rh - 2, fill);
  };
  const disc = (cx, cy, r, ch) => {
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + r * 0.5) rect(cx + xx, cy + yy, 1, 1, ch);
  };
  const set = (x, y, ch) => rect(x, y, 1, 1, ch);
  return { g, rect, box, disc, set, rows: () => g.map((r) => r.join('')) };
}

// Floor 1 boss: "Steel Boar" heavy tank seen from above, 40x30, barrel facing down.
export const B_TANK = (() => {
  const c = canvas(40, 30);
  // Tracks
  for (const x of [0, 33]) {
    c.box(x, 1, 7, 26, '9');
    for (let y = 2; y < 26; y += 2) c.rect(x + 1, y, 5, 1, '0');
    for (let y = 3; y < 26; y += 2) c.rect(x + 2, y, 3, 1, '7');
  }
  // Hull
  c.box(6, 3, 28, 22, '7');
  c.rect(7, 4, 26, 1, '8');
  c.rect(7, 4, 1, 20, '8');
  c.rect(7, 23, 26, 1, '9');
  c.rect(8, 6, 3, 2, '9');
  c.rect(29, 6, 3, 2, '9');
  c.rect(8, 20, 3, 2, '9');
  c.rect(29, 20, 3, 2, '9');
  // Exhausts
  c.rect(9, 1, 2, 2, '0');
  c.rect(29, 1, 2, 2, '0');
  // Turret
  c.disc(20, 13, 7, '0');
  c.disc(20, 13, 6, '7');
  c.disc(19, 12, 3, '8');
  c.rect(17, 11, 1, 1, 'f');
  c.rect(19, 17, 3, 2, '9');
  // Insignia: fictional chevron
  c.set(24, 12, 'c');
  c.set(23, 13, 'c');
  c.set(25, 13, 'c');
  // Barrel pointing down
  c.box(18, 18, 5, 12, '9');
  c.rect(19, 19, 1, 10, '8');
  c.box(17, 26, 7, 4, '9');
  return c.rows();
})();

// Floor 2 boss: "Thunder Bunker" fortified gun emplacement, 48x36.
export const B_BUNKER = (() => {
  const c = canvas(48, 36);
  // Earth berm behind
  c.rect(2, 0, 44, 4, 'k');
  c.rect(0, 2, 48, 3, 'l');
  // Main concrete block with sloped front
  c.box(1, 4, 46, 24, 'm');
  c.rect(2, 5, 44, 1, 'u');
  c.rect(2, 5, 1, 22, 'u');
  c.rect(2, 26, 44, 1, 'n');
  c.rect(45, 5, 1, 22, 'n');
  // Weathering
  for (const [x, y] of [[5, 9], [12, 20], [38, 8], [30, 22], [20, 7], [41, 18]]) c.rect(x, y, 2, 1, 'n');
  // Rivet line
  for (let x = 4; x < 46; x += 4) c.set(x, 25, '9');
  // Firing slit
  c.box(6, 12, 36, 6, '0');
  c.rect(7, 13, 34, 1, '9');
  c.rect(7, 16, 34, 1, '9');
  // Main gun port and barrel
  c.disc(24, 15, 4, '0');
  c.disc(24, 15, 3, '9');
  c.box(21, 18, 7, 18, '9');
  c.rect(22, 19, 1, 16, '8');
  c.rect(26, 19, 1, 16, '0');
  c.box(20, 31, 9, 5, '9');
  // Side doorways
  c.box(5, 20, 6, 8, '0');
  c.rect(6, 21, 4, 6, 's');
  c.box(37, 20, 6, 8, '0');
  c.rect(38, 21, 4, 6, 's');
  // Fictional insignia plate
  c.box(29, 6, 9, 5, 'u');
  c.set(33, 7, 'j');
  c.set(32, 8, 'j');
  c.set(34, 8, 'j');
  c.rect(31, 9, 5, 1, 'j');
  return c.rows();
})();

// Floor 3 boss: "General Vulture", 16x20.
export const B_GENERAL = [
  '....00000000....',
  '...0qqqqqqqq0...',
  '...0qeeqqeeq0...',
  '...0qqqqqqqq0...',
  '....0qqqqqq0....',
  '...0000000000...',
  '....05555550....',
  '....05055050....',
  '....05566550....',
  '....05555550....',
  '.....066660.....',
  '....0jjjjjj0....',
  '...0jjeejeejj0..',
  '...0jjjjjjjj0...',
  '...0jjeejjeej0..',
  '...0j0jjjj0j0...',
  '....00999900....',
  '....090..090....',
  '....090..090....',
  '....000..000....',
];

// Bunker MG turret pod, 12x12.
export const B_TURRET = [
  '....0000....',
  '...099990...',
  '..09977990..',
  '.0997777990.',
  '.0977777790.',
  '0997777c7990',
  '0997777777990',
  '.0977777790.',
  '.0997777990.',
  '..09977990..',
  '...099990...',
  '....0000....',
];

// ---------- Projectiles ----------

export const BUL_P = ['.ee.', 'efee', 'eefe', '.ee.'];
export const BUL_E = ['.dd.', 'dydd', 'ddyd', '.dd.'];
export const BUL_SNIPER = ['.rr.', 'rfrr', 'rrfr', '.rr.'];
export const SHELL = ['..0000..', '.099990.', '09977990', '09777790', '09777790', '09977990', '.099990.', '..0000..'];
export const GRENADE = ['.0000.', '011110', '011210', '012210', '011110', '.0000.'];
export const ROCKET = ['0000000.', '0ccc8880', '0cccff80', '0ccc8880', '0000000.'];
export const FLAME_FRAMES = [
  ['..yy..', '.yyyy.', 'yyeeyy', 'yyeeyy', '.yyyy.', '..dd..'],
  ['.dddd.', 'ddyydd', 'dyeeyd', 'dyeeyd', 'ddyydd', '.dddd.'],
  ['..dd..', '.dydd.', 'dyyyyd', 'ddyydd', '.dddd.', '..d...'],
];

// ---------- Pickups (8x8) ----------

export const PK_HEART = ['.cc.cc..', 'cccccccc', 'cfcccccc', 'cccccccc', '.cccccc.', '..cccc..', '...cc...', '........'];
export const PK_COIN = ['..0000..', '.0eeee0.', '0eeffee0', '0eefeee0', '0eeeeee0', '0eeeeee0', '.0eeee0.', '..0000..'];
export const PK_ARMOR = ['.000000.', '08888880', '08877880', '08877880', '.088880.', '.088880.', '..0880..', '...00...'];
export const PK_MEDAL = ['..0000..', '.0cccc0.', '.0chhc0.', '..0cc0..', '.0eeee0.', '0eeffee0', '0eeeeee0', '.000000.'];
export const PK_SUPPLY = ['00000000', '0xxxxxx0', '0xaxxax0', '0xxxxxx0', '0xxaaxx0', '0xxxxxx0', '0xaxxax0', '00000000'];
export const PK_BOMB = ['..0e....', '.0a0....', '.0110...', '0111100.', '0112110.', '0111110.', '.01110..', '..000...'];

// Item pedestal (16x16)
export const PEDESTAL = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....00000000....',
  '...0mmmmmmmm0...',
  '..0mmmmmmmmmm0..',
  '..0nnnnnnnnnn0..',
  '...0nmmmmmmn0...',
  '...0nmmmmmmn0...',
  '..0nnnnnnnnnn0..',
  '..0mmmmmmmmmm0..',
  '..000000000000..',
  '................',
];

// ---------- Item icons (8x8), order must match ITEM_ICON_ORDER in data/items.js ----------

export const ITEM_ICONS = {
  helmet: ['..0000..', '.022220.', '02223220', '02222220', '00000000', '.011110.', '..0..0..', '........'],
  boots: ['........', '0ss0....', '0ss0....', '0ss0.0ss', '0sss0ss0', '0sssss0.', '000000..', '........'],
  scope: ['........', '00000000', '09999990', '0r9t99r0', '09999990', '00000000', '...00...', '........'],
  hollow: ['...00...', '..0ee0..', '..0ee0..', '..0ee0..', '..0ee0..', '.0eeee0.', '.0eeee0.', '.000000.'],
  bandolier: ['0.......', '0e0.....', '00e0....', '.00e0...', '..00e0..', '...00e0.', '....00e0', '.....000'],
  bayonet: ['......00', '.....088', '....0880', '...0880.', '..0880..', '.0a80...', '0aa0....', '000.....'],
  twin: ['00....00', '0e0..0e0', '0e0..0e0', '0e0..0e0', '0e0..0e0', '090..090', '090..090', '00....00'],
  vest: ['.000000.', '08822880', '08822880', '08822880', '.088880.', '.088880.', '..0880..', '...00...'],
  charm: ['...00...', '..0gg0..', '.0gggg0.', '0gggggg0', '0ggfggg0', '.0gggg0.', '..0gg0..', '...00...'],
  rations: ['.000000.', '0xxxxxx0', '0xaaaax0', '0xaccax0', '0xaaaax0', '0xxxxxx0', '.000000.', '........'],
  tracer: ['0.......', 'r0......', '.r0.....', '..r0....', '...r0...', '....r0..', '.....r0.', '......r0'],
  incendiary: ['...dd...', '..dyyd..', '.dyyyyd.', '.dyeeyd.', 'dyeeeeyd', 'dyeeeeyd', '.dyyyyd.', '..dddd..'],
  radio: ['......0.', '.....0..', '0000000.', '0999990.', '09e9990.', '0999990.', '0999990.', '0000000.'],
  map: ['00000000', '0uuuuuu0', '0u0uu0u0', '0uucuuu0', '0u0uu0u0', '0uuuuuu0', '0uuuuuu0', '00000000'],
  valor: ['..0000..', '.0hhhh0.', '.0hhhh0.', '..0hh0..', '.0eeee0.', '0eeffee0', '0eeeeee0', '.000000.'],
  ricochet: ['0......0', '.0....0.', '..0..0..', '...00...', '...00...', '..0..0..', '.0....0.', '0......0'],
  triple: ['..0e0...', '.0eee0..', '0e0e0e0.', '0e0e0e0.', '0e0e0e0.', '0e0e0e0.', '0909090.', '0000000.'],
  canteen: ['...00...', '..0880..', '.077770.', '07777770', '07777770', '07777770', '.077770.', '..0000..'],
  binoculars: ['........', '00....00', '0990.099', '09900990', '09999990', '0990.099', '00....00', '........'],
  stim: ['.0......', '0f0.....', '0ff0....', '.0ff0...', '..0ff0..', '...0ff0.', '....0c0.', '.....0..'],
};

// ---------- Weapon icons (12x8) ----------

export const WEAPON_ICONS = {
  rifle: ['............', '..........0.', '00000000000.', '0aaaaa99990.', '0aa0a00.....', '.0a0........', '............', '............'],
  smg: ['............', '00000000....', '0999999990..', '09990000000.', '000090......', '..0990......', '..090.......', '..00........'],
  shotgun: ['............', '000000000000', '0aaaaa999990', '0aa0aa000000', '00a0........', '.00.........', '............', '............'],
  bar: ['..........0.', '0000000000..', '0aaa9999990.', '0a0a900.....', '000090......', '....090.....', '....00......', '............'],
  flamer: ['............', '.0000000....', '0777777770..', '077777700d0.', '0770000.dy..', '00a0....0...', '.00.........', '............'],
  bazooka: ['............', '000000000000', '0199999999c0', '0199999999c0', '000000000000', '....0a0.....', '....00......', '............'],
};

// ---------- Tiles (16x16) ----------

export const FLOOR_TILES = {
  // Floor 1: mud and trench boards
  trench: [
    [
      'kkkkkkkkkkkkkkkk', 'kkkkkkkklkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkklkkkkkkkkkkkk',
      'kkkkkkkkkkkkklkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkskkkkkkkk', 'kkkkkkkkkkkkkkkk',
      'kklkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkklkkk', 'kkkkkkkkkkkkkkkk',
      'kkkkkskkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkklkkkkkk',
    ],
    [
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
    ],
    [
      'kkkkkkkkkkkkkkkk', 'kkkkssssssskkkkk', 'kkkskkkkkkkskkkk', 'kkskkkklkkkkskkk',
      'kkskkkkkkkkkskkk', 'kkskkkkkkkkkskkk', 'kkkskkkkkkkskkkk', 'kkkkssssssskkkkk',
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk',
    ],
  ],
  // Floor 2: concrete bunker floor
  bunker: [
    [
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
    ],
    [
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
    ],
    [
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmnmmmmnmmmmmmm', 'nmmmnmmmnmmmmnmm',
      'nmmmmnmmnmmmnmmm', 'nmmmmmmmnmmnmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nnnnnnnnnnnnnnnn', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
      'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm', 'nmmmmmmmnmmmmmmm',
    ],
  ],
  // Floor 3: ruined fortress stone floor
  fortress: [
    [
      '9999999999999999', '9777777779777777', '9777777779777777', '9777777779777777',
      '9777777779777777', '9999999999999999', '9777779777777779', '9777779777777779',
      '9777779777777779', '9777779777777779', '9999999999999999', '9777777779777777',
      '9777777779777777', '9777777779777777', '9777777779777777', '9999999999999999',
    ],
    [
      '9999999999999999', '9777777779777777', '9777777779777777', '9777777779777777',
      '9777777779777777', '9999999999999999', '9777779777777779', '9777779777777779',
      '9777779777777779', '9777779777777779', '9999999999999999', '9777777779777777',
      '9777777779777777', '9777777779777777', '9777777779777777', '9999999999999999',
    ],
    [
      '9999999999999999', '9777777779777777', '9779777779777777', '9777977779777j77',
      '9777779779777777', '9999999999999999', '9777779777777779', '9777779777j77779',
      '9777779777777779', '9777779777777779', '9999999999999999', '9777777779777777',
      '9777777779777777', '9777777779779777', '9777777779777777', '9999999999999999',
    ],
  ],
};

export const WALL_TILES = {
  trench: [
    'ssssssssssssssss', 'sxxxxxxxxxxxxxxs', 'saaaaaaaaaaaaaas', 'ssssssssssssssss',
    'xxxxxxsxxxxxxxxs', 'aaaaaasaaaaaaaas', 'ssssssssssssssss', 'sxxxxxxxxxxxxxxs',
    'saaaaaaaaaaaaaas', 'ssssssssssssssss', 'xxxxxxxxxxsxxxxx', 'aaaaaaaaaasaaaaa',
    'ssssssssssssssss', 'sxxxxxxxxxxxxxxs', 'saaaaaaaaaaaaaas', 'ssssssssssssssss',
  ],
  bunker: [
    'nnnnnnnnnnnnnnnn', 'nmmmmmmmmmmmmmmn', 'nmmmmmmmmmmmmmmn', 'nmmmmmmmmmmmmmmn',
    'nnnnnnnnnnnnnnnn', 'mmmmmmmnmmmmmmmm', 'mmmmmmmnmmmmmmmm', 'mmmmmmmnmmmmmmmm',
    'nnnnnnnnnnnnnnnn', 'nmmmmmmmmmmmmmmn', 'nmmmmmmmmmmmmmmn', 'nmmmmmmmmmmmmmmn',
    'nnnnnnnnnnnnnnnn', 'mmmmmmmnmmmmmmmm', 'mmmmmmmnmmmmmmmm', 'nnnnnnnnnnnnnnnn',
  ],
  fortress: [
    '0000000000000000', '0999999909999990', '0988888909888890', '0988888909888890',
    '0000000000000000', '9999099999999099', '8888098888888098', '8888098888888098',
    '0000000000000000', '0999999909999990', '0988888909888890', '0988888909888890',
    '0000000000000000', '9999099999999099', '8888098888888098', '0000000000000000',
  ],
};

// Door frame overlay, 16x16. Frame 0 = open, frame 1 = closed, frame 2 = boss door.
export const DOOR_OPEN = [
  '0xxxxxxxxxxxxxx0', '0xbbbbbbbbbbbbx0', '0xb0........0bx0', '0xb0........0bx0',
  '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0',
  '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0',
  '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0', '0xb0........0bx0',
];
export const DOOR_CLOSED = [
  '0xxxxxxxxxxxxxx0', '0xbbbbbbbbbbbbx0', '0xb0aaaaaaaa0bx0', '0xb0a8a99a8a0bx0',
  '0xb0aaaaaaaa0bx0', '0xb0aaaaaaaa0bx0', '0xb0aaaaaaaa0bx0', '0xb0aaa88aaa0bx0',
  '0xb0aaa88aaa0bx0', '0xb0aaa88aaa0bx0', '0xb0aaaaaaaa0bx0', '0xb0aaaaaaaa0bx0',
  '0xb0aaaaaaaa0bx0', '0xb0a8a99a8a0bx0', '0xb0aaaaaaaa0bx0', '0xb0aaaaaaaa0bx0',
];
export const DOOR_BOSS = [
  '0jjjjjjjjjjjjjj0', '0jccccccccccccj0', '0jc0........0cj0', '0jc0........0cj0',
  '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0',
  '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0',
  '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0', '0jc0........0cj0',
];

export const SANDBAG = [
  '................', '................', '....00000000....', '..00oooooooo00..',
  '.0oooo0oooo0ooo0', '.0oooo0oooo0ooo0', '.00000000000000.', '0oooo0oooooo0oo0',
  '0oooo0oooooo0oo0', '00000000000000.0', '.0ooo0oooo0ooo0.', '.0ooo0oooo0ooo0.',
  '..00000000000...', '................', '................', '................',
];

export const CRATE = [
  '................', '.00000000000000.', '.0xxxxxxxxxxxx0.', '.0xaxxxxxxxxax0.',
  '.0xxaxxxxxxaxx0.', '.0xxxaxxxxaxxx0.', '.0xxxxaxxaxxxx0.', '.0xxxxxaaxxxxx0.',
  '.0xxxxxaaxxxxx0.', '.0xxxxaxxaxxxx0.', '.0xxxaxxxxaxxx0.', '.0xxaxxxxxxaxx0.',
  '.0xaxxxxxxxxax0.', '.0xxxxxxxxxxxx0.', '.00000000000000.', '................',
];

export const BARREL = [
  '................', '....00000000....', '...0cccccccc0...', '..0cccccccccc0..',
  '..0c9999999cc0..', '..0cccccccccc0..', '..0cccccccccc0..', '..0cccjjjcccc0..',
  '..0cccjjjcccc0..', '..0cccccccccc0..', '..0cccccccccc0..', '..0c9999999cc0..',
  '..0cccccccccc0..', '...0cccccccc0...', '....00000000....', '................',
];

export const WIRE = [
  '................', '................', '...0........0...', '..090......090..',
  '..0.9.0..0.9.0..', '.0..9.9..9.9..0.', '0...99.0.99...0.', '0...9900.99...0.',
  '0...99.0.99...0.', '.0..9.9..9.9..0.', '..0.9.0..0.9.0..', '..090......090..',
  '...0........0...', '................', '................', '................',
];

export const CRATER = [
  '................', '................', '.....ssssss.....', '...ssskkkksss...',
  '..sskkkkkkkkss..', '..skkkkkkkkkks..', '.sskkkkkkkkkkss.', '.skkkkkkkkkkkks.',
  '.skkkkkkkkkkkks.', '.sskkkkkkkkkkss.', '..skkkkkkkkkks..', '..sskkkkkkkkss..',
  '...ssskkkksss...', '.....ssssss.....', '................', '................',
];

export const HATCH = [
  '0000000000000000', '0aaaaaaaaaaaaaa0', '0a000000000000a0', '0a0ssssssssss0a0',
  '0a0s99999999s0a0', '0a0s9ssssss9s0a0', '0a0s9s0000s9s0a0', '0a0s9s0ee0s9s0a0',
  '0a0s9s0ee0s9s0a0', '0a0s9s0000s9s0a0', '0a0s9ssssss9s0a0', '0a0s99999999s0a0',
  '0a0ssssssssss0a0', '0a000000000000a0', '0aaaaaaaaaaaaaa0', '0000000000000000',
];

export const SHOP_TABLE = [
  '................', '................', '................', '.00000000000000.',
  '0xxxxxxxxxxxxxx0', '0xxxxxxxxxxxxxx0', '0aaaaaaaaaaaaaa0', '.0a0........0a0.',
  '.0a0........0a0.', '.0a0........0a0.', '.0a0........0a0.', '.0a0........0a0.',
  '.000........000.', '................', '................', '................',
];

// ---------- Effects ----------

export const EXPLOSION_FRAMES = [
  ['......', '..ff..', '.fyyf.', '.fyyf.', '..ff..', '......'].map((r) => r.padStart(11, '.').padEnd(16, '.')),
  [
    '................', '................', '......dddd......', '....ddyyyydd....',
    '...ddyyffyydd...', '...dyyffffyyd...', '..ddyfffffffdd..', '..dyyfffffffyd..',
    '..dyyfffffffyd..', '..ddyfffffffdd..', '...dyyffffyyd...', '...ddyyffyydd...',
    '....ddyyyydd....', '......dddd......', '................', '................',
  ],
  [
    '......99........', '....99dd99......', '...9ddyyyyd9....', '..9dyyyyyyyd9...',
    '..9dyyfffyyyd9..', '.9dyyffffffyyd9.', '.9dyfffffffffd9.', '.9dyyffffffyyd9.',
    '.9dyyfffffyyyd9.', '..9dyyyyyyyyd9..', '..9ddyyyyyydd9..', '...99ddyydd99...',
    '.....99dd99.....', '.......99.......', '................', '................',
  ],
  [
    '................', '.....777777.....', '...7778888777...', '..77888dd888877.',
    '..7888dd..dd887.', '.7888d......d887', '.788d........d87', '.788d........d87',
    '.788d........d87', '.7888d......d887', '..7888dd..dd887.', '..77888dd888877.',
    '...7778888777...', '.....777777.....', '................', '................',
  ],
  [
    '................', '................', '....77....77....', '...7..7..7..7...',
    '..7....77....7..', '..7..........7..', '.7............7.', '.7............7.',
    '.7............7.', '..7..........7..', '..7....77....7..', '...7..7..7..7...',
    '....77....77....', '................', '................', '................',
  ],
];

export const MUZZLE = ['..ee..', '.efe..', 'effee.', '.efe..', '..ee..', '......'];
export const SMOKE_FRAMES = [
  ['..888...', '.88888..', '8888888.', '.88888..', '..888...', '........'],
  ['.88888..', '8888888.', '88888888', '8888888.', '.88888..', '..888...'],
  ['8.8.8.8.', '.8.8.8.8', '8.8.8.8.', '.8.8.8.8', '8.8.8.8.', '........'],
];
// Drawn in white so it can be tinted per use.
export const TARGET_RING = [
  '.....ffffff.....', '...ff......ff...', '..f....ff....f..', '.f.....ff.....f.',
  '.f....f..f....f.', 'f....f....f....f', 'f.fff..ff..fff.f', 'f.fff..ff..fff.f',
  'f....f....f....f', 'f.....f..f.....f', '.f.....ff.....f.', '.f.....ff.....f.',
  '..f..........f..', '...ff......ff...', '.....ffffff.....', '................',
];

// ---------- UI (8x8) ----------

export const UI_HEART_FULL = ['.cc..cc.', 'cccccccc', 'cfcccccc', 'cccccccc', '.cccccc.', '..cccc..', '...cc...', '........'];
export const UI_HEART_HALF = ['.cc..99.', 'cccc9999', 'cfcc9999', 'cccc9999', '.ccc999.', '..cc99..', '...c9...', '........'];
export const UI_HEART_EMPTY = ['.99..99.', '99999999', '99999999', '99999999', '.999999.', '..9999..', '...99...', '........'];
export const UI_SHIELD = ['.000000.', '08888880', '08777780', '08777780', '.087780.', '.087780.', '..0880..', '...00...'];
export const UI_STAR = ['...ee...', '...ee...', 'eeeeeeee', '.eeeeee.', '..eeee..', '.eee.ee.', 'ee....ee', '........'];
export const UI_CHEVRON = ['........', 'f......f', 'ff....ff', '.ff..ff.', '..ffff..', '...ff...', '........', '........'];
export const UI_ARROW = ['0.......', '00......', '0e0.....', '0ee0....', '0eee0...', '0ee00...', '0e0.....', '00......'];
export const UI_LOCK = ['..0000..', '.0....0.', '.0....0.', '00000000', '0eeeeee0', '0ee00ee0', '0eeeeee0', '00000000'];
export const UI_SKULL = ['.000000.', '0ffffff0', '0f0ff0f0', '0ffffff0', '.0f00f0.', '..0ff0..', '..0000..', '........'];

# Iron Front — a WWII top-down roguelite

A real-time action roguelite for the browser in the spirit of *The Binding of Isaac* and *Hades*, set on a fictional
WWII-era front. Fight room by room through procedurally generated floors, die, spend your medals on permanent
upgrades at HQ, and deploy again.

Built with JavaScript, [Phaser 3](https://phaser.io) and [Vite](https://vitejs.dev). Everything you see and hear —
pixel art, bitmap font and sound effects — is generated at startup from code in this repo; there are no binary assets.

**Play it:** https://gabriel975.github.io/ww2-roguelite/ (deployed from `main` by GitHub Actions)

## Features

- **Three floors**, each a procedurally generated tree of connected rooms (start, combat, supply drop, quartermaster
  shop, boss): *The Trenches*, *The Bunker Line* and *The Iron Fortress*.
- **Three bosses**: the *Steel Boar* heavy tank, the *Thunder Bunker* gun emplacement with its turrets, and
  *General Vulture*, commander of the Grey Legion.
- **Eight enemy types** with distinct behaviours: riflemen, bayonet chargers, war hounds, grenadiers, MG nests,
  flame troopers, marksmen with telegraphed shots, and officers that call reinforcements.
- **Three soldiers** (two available from the start, one unlockable), each with their own stats, starting weapon and
  ability: frag grenade, field dressing, combat roll.
- **Six weapons**, **twenty passive items** (piercing, ricochet, incendiary rounds, twin barrels, triple burst, flak
  vest, trench map, ...), and consumable pickups (rations, supplies, armor plates). Supply drops let you choose one of
  two items; the quartermaster sells goods for the supplies you loot.
- **Meta progression**: medals earned every run buy permanent upgrades at HQ (hearts, damage, speed, starting
  supplies, ability cooldown, drop rate, a starting item, starting armor). Unlockable content (a character, three
  weapons and a badge) is tied to achievements. Everything persists in `localStorage`.
- Title screen with controls, HUD with hearts, armor, supplies, weapon, ability cooldown, item bar, floor and a
  minimap; boss health bars; pause, game-over and victory screens; procedural sound effects.

## Controls

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` | Move |
| Arrow keys | Shoot (hold; diagonals allowed) |
| `Space` | Use ability |
| `P` / `Esc` | Pause / resume |
| `R` | Restart run (press twice) |
| `M` | Toggle sound |
| `Enter`, `W`/`S` or arrows | Navigate menus |
| `Q` (while paused) | Abandon run and return to HQ |

The player keeps full control with the keyboard only; no mouse is required.

## Running locally

Requires Node.js 18+ (22 is used in CI).

```bash
npm install
npm run dev        # http://localhost:5173/ww2-roguelite/
npm run build      # production build in dist/ (asset paths use /ww2-roguelite/)
npm run preview    # serve the production build locally
```

Append `?debug=1` to the URL for development helpers: `G` toggles god mode, `K` kills everything in the room,
`N` skips to the next floor, and the running scene is exposed as `window.__game`.

## Deployment

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes `dist/` with
`actions/upload-pages-artifact` and `actions/deploy-pages`. The repository's Pages source must be set to
**GitHub Actions** (Settings → Pages → Build and deployment → Source).

## Project layout

```
index.html              Entry page
vite.config.js          Base path for GitHub Pages, chunking
src/main.js             Phaser game config and scene list
src/config.js           Layout constants (room size, depths, save key)
src/gen/                Procedural content: pixel art definitions, texture baker, bitmap font, floor generator, room layouts
src/data/               Game data: characters, weapons, items, enemies, floors, meta upgrades and unlocks
src/entities/           Player, bullets, pickups, enemy base class, enemy behaviours, bosses
src/systems/            Save manager (localStorage), run state, event bus, WebAudio sound effects
src/scenes/             Boot, Title, Select, HQ, Game, UI (HUD), GameOver/Victory
```

Adding content is mostly data: a new passive item is an entry in `src/data/items.js` plus an 8x8 icon in
`src/gen/sprites.js`; a new enemy is a stats entry in `src/data/enemies.js`, a sprite, and a small class in
`src/entities/enemies.js` registered in `ENEMY_CLASSES` and in a floor's spawn pool.

## Content note

The setting is a fictional WWII-era conflict between the Allied Expeditionary Corps and the "Grey Legion". It uses
generic uniforms, invented insignia and made-up names; it contains no real-world regime symbols and does not depict or
glorify any historical regime.

## Credits

- Game design, code, pixel art, bitmap font and sound synthesis: original work for this repository.
- [Phaser 3](https://github.com/phaserjs/phaser) — MIT License.
- [Vite](https://github.com/vitejs/vite) — MIT License.

No third-party art, font or audio assets are used.

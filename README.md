# makefun-lantern-cove-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/satrijo/makefun-lantern-cove-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/satrijo/makefun-lantern-cove-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Lantern Cove — Spot the Difference

An original, offline HTML5 Canvas spot-the-difference game set across three hand-crafted coastal and alpine scenes. Built with zero external libraries, zero network requests, and procedural 2D Canvas illustration + WebAudio sound effects.

## Scenes & Levels

1. **Level 1 — Harbor Market at Dusk (Easy · 7 differences)**  
   Twilight settles over Lantern Cove quay with a glowing lighthouse beam, fish stall, harbor bakery, boathouse clock tower, moored sailboat and rowboat, fisherman, baker, seagull, and harbor cat.
2. **Level 2 — Alpine Weather Station (Medium · 8 differences)**  
   A crisp morning at High Ridge lookout featuring snow-capped peaks, domed weather observatory, radar turret, windsock mast, weather balloon, timber chalet, alpine stream and stone bridge, station jeep, meteorologist, and mountain goat.
3. **Level 3 — Lantern Pier Festival (Hard · 9 differences)**  
   A starlit harbor celebration with a full harvest moon, drifting sky lanterns, wooden pavilion with violinist, clockwork tide-gauge tower, tea & bao cart, sleeping fox, pier owl, festival junk boat, and floating lotus water lanterns.

Each level blends varied difference types—missing objects, color changes, moved characters/animals (clickable at either position), and fine architectural or prop details.

## Controls

| Input | Action |
| --- | --- |
| **Click** either panel | Mark a difference (marker ring appears on both panels) |
| **Arrow keys** / **WASD** | Move synchronized twin-panel cursor ring (`Shift` for fine aim) |
| **Enter** / **Space** | Mark spot under cursor (or advance / resume on overlays) |
| **H** or **Hint** button | Pulse a golden hint region around an unfound difference (3 per level) |
| **P** / **Esc** or **Pause** | Pause and conceal both panels |
| **R** or **Restart** | Restart the current level |
| **1** / **2** / **3** or HUD tabs | Switch directly between levels |
| **M** or **SFX** button | Toggle synthesized WebAudio sound effects |

Wrong clicks incur a **+5s** time penalty with panel shake and visual feedback; clicking an already-found difference never penalizes you.

## Demo & Screenshot Query Parameters

Open `game/index.html` with URL query flags for deterministic mid-game or summary states:

- `?demo=1` — Level 1 mid-game with 3 differences pre-marked and 4 remaining
- `?demo=1&level=2&found=3&hint=1` — Level 2 mid-game with active golden hint pulse
- `?demo=1&level=3&found=4&cursor=1` — Level 3 mid-game with keyboard cursor reticle
- `?demo=1&level=1&win=1` — Level 1 completion summary overlay

## Running Locally & Handing In

```bash
# Serve game/ locally on http://localhost:8080
node serve.ts

# Build dossier.json and copy game/ + screenshots/ to a test output directory
rm -rf /tmp/spot-out && MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

## Project Layout

- `game/index.html` — Offline static entry page (no external assets or network requests)
- `game/favicon.svg` — Local lantern SVG icon
- `game/src/levels.js` — Level metadata and difference coordinates/types
- `game/src/draw-helpers.js` — Deterministic PRNG and reusable Canvas art primitives
- `game/src/scene-harbor.js` — Level 1 scene renderer (Harbor Market at Dusk)
- `game/src/scene-station.js` — Level 2 scene renderer (Alpine Weather Station)
- `game/src/scene-festival.js` — Level 3 scene renderer (Lantern Pier Festival)
- `game/src/state.js` — Rules, hit detection, timer, penalties, hints, and demo state
- `game/src/audio.js` — Synthesized WebAudio chime, miss, hint, and victory effects
- `game/src/input.js` — Mouse, touch, and keyboard input handler
- `game/src/render.js` — 2x offscreen scene caching, responsive layout, HUD, markers, and overlays
- `game/src/main.js` — High-DPI canvas bootstrap and animation loop
- `screenshots/` — 4 desktop renders (`1280×720`, JPEG, each under 256 KiB; cover first by name)
- `main.ts` — Hand-in script calling `buildDossier` from `vendor/makefun-game.ts`

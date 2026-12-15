[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/satrijo/makefun-lantern-cove-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/satrijo/makefun-lantern-cove-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Lantern Cove: Spot the Difference

**Lantern Cove** is an offline, zero-dependency HTML5 Canvas spot-the-difference puzzle game featuring three hand-crafted procedural storybook illustrations rendered side by side at crisp 2× HiDPI resolution.

## Scenes & Progression

Each level presents a twin-panel coastal or alpine diorama (`Panel A` and `Panel B`) with carefully placed differences spanning missing props, color swaps, swapped details, and relocated characters:

1. **Harbor Market at Dusk** *(Easy — 7 differences, 75s par)*
   Twilight settles over the cobblestone quay, fish stall, timber bakery, slate boathouse, stone clock tower, and moored sailboat.
2. **Alpine Weather Station** *(Medium — 8 differences, 95s par)*
   A crisp morning lookout high above the cove with a domed observatory, lattice windsock mast, timber chalet, trail signpost, shaggy mountain goat, and expedition 4×4 jeep.
3. **Lantern Pier Festival** *(Hard — 9 differences, 120s par)*
   A starlit bay celebration lined with drifting sky lanterns, a tiered pagoda pavilion, tea cart, tide-gauge tower, festival sailboat, pier owl, and floating lotus candles.

## Features

- **Twin-Panel Mirroring**: Click or tap on either panel — emerald marker rings and twin dashed bridges (for moved items) appear synchronously on both sides.
- **Full Keyboard & Pointer Controls**: Use mouse/touch directly, or steer the mirrored keyboard reticle with `Arrow Keys` / `WASD` (`Shift` for precision movement) and inspect with `Enter` or `Space`.
- **Combo Streak Shield**: Spotting consecutive differences within 8 seconds builds a combo streak that shaves seconds off wrong-click time penalties (down from +5s to as low as +2s).
- **Quadrant Hints**: Press `H` or click **Hint** to display a brief HUD quadrant cue and a pulsing golden highlight ring on both panels (3 hints per level).
- **Procedural Audio & Ambient Life**: Synthesized Web Audio sound effects (with mute toggle `M`) paired with gentle drifting firefly/snow particles across both panels.
- **Persistent Best Times & 3-Star Ratings**: Earn up to 3 stars per level based on completion time and accuracy, saved locally in `localStorage`.

## Controls

| Action | Input |
| --- | --- |
| Inspect a spot | Click / Tap either panel, or `Enter` / `Space` |
| Move keyboard reticle | `Arrow Keys` or `WASD` (`Shift` for fine precision) |
| Trigger hint | `H` or HUD **Hint** button |
| Pause / Resume | `P` or `Escape` |
| Restart level | `R` |
| Switch level | `1`, `2`, `3` or HUD level tabs |
| Toggle sound | `M` or HUD **SFX** button |

## Running Locally & Packaging

Play locally by serving the `game/` directory with any static HTTP server (or `node serve.ts`), then opening `index.html` in a desktop browser.

To assemble the make.fun hand-in bundle (`game/`, `screenshots/`, and `dossier.json`):

```bash
MAKEFUN_OUTPUT_DIR=/tmp/lantern-cove-out node main.ts
```

## Project Layout

- `game/index.html` — Entry page and canvas host
- `game/src/levels.js` — Scene dimensions and exact difference coordinates
- `game/src/draw-helpers.js` — Deterministic PRNG and reusable vector art primitives
- `game/src/scene-harbor.js`, `scene-station.js`, `scene-festival.js` — Three illustrated level renderers
- `game/src/state.js` — Game state, hit detection, combo streaks, hints, and demo query states
- `game/src/render.js` — HiDPI offscreen caching, HUD, twin-panel layout, markers, and overlays
- `game/src/input.js` & `game/src/audio.js` — Unified pointer/keyboard input and Web Audio synthesizer
- `main.ts` — Node 22+ hand-in script using `vendor/makefun-game.ts`

# Twin Pictures — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/shim76688/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/shim76688/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures sit side by side. They look identical — they are not. Somewhere
in the right-hand picture a boat changed colour, a cat vanished, a kite
drifted, a window lit up. Ring every difference before the clock runs out.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

…or open `game/index.html` in any desktop browser. No build step, no
network, no assets: every scene is painted procedurally on a canvas.

## How it works

- **Five scenes**, each hiding more changes than the last: Harbour at Dawn
  (5), The Old Garden (7), Market Morning (8), Cosy Kitchen (10), and Deep
  Space (12).
- **Six kinds of change**, seeded so every run reshuffles: an object can
  vanish, appear from nowhere, change colour, move, grow or shrink, or flip
  to its other state (lit window, raised flag, apples on the tree, a ringed
  planet…).
- **Click either picture** to ring a difference on both. A wrong click
  costs 5 seconds and 25 points; quick consecutive finds build a streak
  bonus. The big red pill always shows how many differences remain.
- **Hints** (3 per scene) pulse a dashed ring around one hiding place for
  50 points. Finishing with time to spare banks 5 points per second left.
- **Keys**: `H` hint, `R` restart scene, `P` pause, `M` mute, arrow keys
  move a crosshair and `Enter` rings where it sits, `1`–`3` pick a
  difficulty on the title screen.
- Sound is synthesised live with WebAudio oscillators — chimes, buzzes and
  a little win arpeggio, no audio files.

## Layout

- `game/index.html` — the page and letterboxed 1280×480 stage.
- `game/src/art.js` — ~30 procedural object painters (boats, lighthouses,
  astronauts, market stalls…) built from canvas primitives.
- `game/src/scenes.js` — five themed slot layouts, backgrounds, and the
  seeded mutation engine that builds each pair of pictures.
- `game/src/main.js` — game loop, HUD, input, sound, particles, and the
  deterministic `?shot=…&seed=…` states used for screenshots.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via the vendored make.fun library.
- `shots.json` — the four screenshot states (cover first).

MIT licensed; see `LICENSE`.

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/martin-nicholast/best-point-and-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/martin-nicholast/best-point-and-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Starlight Bakery — Pippa's Missing Recipe

A cozy, watercolor-painted 2D point-and-click adventure, made for the
make.fun bounty **"Make the best point and click game"**. All art is drawn
procedurally on canvas, all sounds are procedural WebAudio chimes — no
external assets, no libraries, no network requests. It runs offline in any
desktop browser from static files.

## The story

Dusk is falling over the rooftops, and the town festival is tonight — but
Pippa the baker has lost her grandmother's recipe for the **Starlight Loaf**.
The pantry is locked, the oven is cold, and the ingredients are hidden.
With her orange cat Miso supervising from the counter, Pippa must:

1. Find the **brass key** hidden behind the recipe board.
2. Unlock the **pantry door** and gather **moonmint** and **starlight flour**.
3. Light the **oven** with the matchbox from the drawer.
4. Bake the **Starlight Loaf** before the festival begins.

Miso remembers what you do: pet him early and he will lead you to the
pantry later. Every puzzle follows from the story — nothing is solved by
combining everything with everything.

## How to play

Serve the `game/` folder with any static server (for example
`node serve.ts`, then open http://localhost:8080) and click to begin.

- **Mouse** — hover a hotspot to see its label, click to use it. Click an
  inventory item to pick it up, then click a hotspot to use it there.
  Glowing dashed outlines mark everything usable.
- **Tab / Shift+Tab** — cycle through the hotspots.
- **Enter / Space** — use the focused hotspot, or start the game.
- **I** — cycle the inventory selection.
- **Esc** — pause menu. **M** — mute the chimes.

Score comes from each step of the puzzle chain, plus a bonus for baking
quickly. The win screen shows your score, time and moves.

## Screenshots

Deterministic scenes, staged by playing the real rules forward
(`?shot=start|play|pantry|end&seed=7`):

- `1-start.jpg` — title over the bakery kitchen at dusk.
- `2-play.jpg` — mid-puzzle: dialogue, glowing hotspots, key and matchbox
  in the inventory.
- `3-pantry.jpg` — inside the pantry: moonmint gathered, starlight flour
  glowing ahead.
- `4-end.jpg` — the Starlight Loaf, baked, with score and time.

## Files

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (tuning, palette, hotspots), `random.js` (seeded RNG),
  `world.js` (rules, puzzle chain, score), `dialogue.js` (every spoken
  line), `audio.js` (procedural chimes), `input.js` (mouse + keyboard),
  `render.js` (all procedural painting), `shots.js` (screenshot scenes),
  `main.js` (boot and game loop).
- `screenshots/` — the four real renders above.
- `main.ts` — the make.fun hand-in program; `vendor/makefun-game.ts` is
  the kit's library, unchanged. MIT licensed (see `LICENSE`).

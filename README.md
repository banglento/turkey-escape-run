# Gobble Dash — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/banglento/turkey-escape-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/banglento/turkey-escape-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for [make.fun](https://make.fun/bounty/turkey-run-game-01)'s `turkey-run-game-01` bounty ($250).

Farmer Bram wants you for dinner. Run 1200 metres from the farmyard,
through the barn and into the kitchen, and reach the woods — jump the
fences and hay bales, slide under the swinging carving knife, and dodge
the oven's flames. Every stumble brings the farmer closer; three
stumbles and dinner is served.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts` and visit
http://localhost:8080). No network, no build step — every sprite is
drawn in code and every sound is synthesized with WebAudio.

- **Space / ↑ / click** — jump (press again mid-air for a flap)
- **↓ / tap low** — slide under the carving knife
- **P** — pause, **M** — mute, **R** — restart

Corn is +25, a golden feather is +100 and a life back. Reaching 1200m
is worth +500 and your freedom.

## Layout

- `game/` — the game: `index.html` plus `src/` (one file per job:
  `config`, `audio`, `input`, `turkey`, `farmer`, `obstacles`,
  `pickups`, `particles`, `scenery`, `render`, `game`, `shots`, `main`)
- `screenshots/` — four real renders of the game (title, farmyard run,
  kitchen run, caught)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

The shots are staged with `game/src/shots.js` via `?shot=`:
`title`, `play`, `kitchen`, `caught` — real renders of the game's own
code, never edited.

MIT licensed. An original game — art, music, sounds and names are all
its own.

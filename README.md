[![make.fun](https://make.fun/c/turkey-run-game-01/badge.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/c/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![prize $250](https://make.fun/c/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Gobble Run — The Great Turkey Escape

A turkey escape game for make.fun's **turkey-run-game-01** bounty
("Make the best turkey escape game", $250).

Thanksgiving is coming, and the farmer has the carving knife. Run the
farmyard, the barn and the kitchen — dodge fences, hay bales and the
flaming oven, jump the farmer's thrown knives, hide in haystacks when he
gets too close — and reach the forest gate. Get caught and you are dinner.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, no libraries.

- **← → or A D** — run (hold → to sprint)
- **SPACE / ↑ / W** — jump; press again mid-air for a double jump
- **↓ / S** — hide in a haystack (only inside one)
- **P** — pause, **M** — mute

Collect corn for points, reach the forest gate at 900 m to escape.
Three lives — a knife or an oven costs one, and every stumble lets the
farmer close in.

## What is in here

- `game/` — the game itself, plain static files:
  - `index.html` — the page, one canvas
  - `src/main.js` — the loop, the state machine, the wiring
  - `src/config.js` — tuning, stages, palette
  - `src/turkey.js` — the player: run, jump, double jump, hide
  - `src/farmer.js` — the chaser: closes in, throws knives, searches hay
  - `src/world.js` — farmyard → barn → kitchen → forest gate, parallax art
  - `src/obstacles.js` — fences, hay bales, ovens, thrown knives
  - `src/hud.js` — score / distance / lives HUD, title and end screens
  - `src/audio.js` — synthesised WebAudio sounds (gobble, fanfare, …)
  - `src/input.js` — keyboard + mouse
  - `src/random.js` — seeded RNG for deterministic shots
  - `src/shots.js` — deterministic `?shot=1..4` poses and the `?playtest=` autopilot
- `screenshots/` — four 1280×720 renders of the game itself:
  1. mid-run in the kitchen, jumping the oven with the farmer behind
  2. title screen
  3. hiding in a haystack while the farmer searches
  4. the ESCAPED! end screen
- `main.ts` — the make.fun hand-in program (copies `game/` +
  `screenshots/` to `/output` and writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

Deterministic poses, re-rendered with headless Chromium:

```sh
python3 -m http.server 8123 --directory game &
# cover / title / hide / escaped
chromium --headless=new --screenshot=screenshots/1-cover.png \
  --window-size=1280,720 "http://localhost:8123/index.html?shot=1"
```

Playtest both endings headlessly (the autopilot plays the game itself):

```sh
# ?playtest=escape  — autopilot escapes (score 2575, 900 m, 3 lives kept)
# ?playtest=caught  — autopilot dawdles and gets caught for dinner
```

## License

MIT — see [LICENSE](LICENSE).

# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Kamprett92/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Kamprett92/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Keeper's Last Shift** — a complete one-room escape game. You are the
lighthouse keeper, locked in your own stone watch room at night: arched
window over black water, a stopped clock, a three-panel seascape, a sleeping
cat named Biscuit, and one iron-banded door. Three chained locks stand
between you and the dawn:

1. **The desk drawer** — its small brass key is buried where keepers water.
   Inside: a screwdriver and a folded tide note.
2. **The keypad safe** — dead until you find the emergency fuse behind the
   screwed vent grille, then hungry for a three-digit code hidden in plain
   sight on the stopped clock (7:42).
3. **The symbol dials** — moon, wave, star, in the order the painting shows
   them; then the heavy iron key from the safe turns in the door.

Everything is in a single frame: the whole room, a three-lock tracker, an
objective line, a message toast, and an inventory bar that visibly fills
(matches, brass key, screwdriver, tide note, fuse, iron key). Click to
search, hover for labels, `H` for a contextual hint, `Esc` to step back from
panels, digits on the keypad, `1`–`3` to turn dials. A timer, move counter
and a star-rated dawn escape close the loop. All art is canvas paths and all
sound is synthesized WebAudio — no images, no network requests, no libraries.
Wrong keypad codes buzz and shake; the dials only draw the bolt in the
painting's order; hints are contextual and counted against your star rating.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Or open `game/index.html` directly in a desktop browser. Screenshot states:
`?shot=start`, `?shot=play`, `?shot=keypad`, `?shot=end`.

## Source outline

- `game/src/main.js` — state, hotspots, the three-lock puzzle chain, input,
  keypad/dial logic, hints, timer, screenshot poses.
- `game/src/art.js` — the whole room drawn in canvas paths (stone wall,
  window and sea, desk, shelf, clock, painting, vent, safe, door, cat),
  HUD, inventory, and the title/keypad/dial/escape overlays.
- `game/src/audio.js` — synthesized blips, clunks, chimes and a fanfare.
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — the make.fun hand-in.

---

<sub>Entered on [make.fun](https://make.fun/?ref=t1yg6scf&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>

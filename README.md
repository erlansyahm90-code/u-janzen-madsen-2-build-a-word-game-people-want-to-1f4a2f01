# DWINDLE — The Shrinking Word Game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/erlansyahm90-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/erlansyahm90-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A letterpress print-shop word game for the make.fun bounty
*u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01*.

**The twist:** the press sets one long starter word in type. Each move, drop
**exactly one letter** and rearrange the rest into a real English word. Chain
from 9 letters down to 3. Score = letters × step, +30 FULL SHRINK bonus for
reaching a 3-letter word, NUDGE from the press costs −25, BANK ends a round
voluntarily. Three rounds, no clock, dead ends detected automatically. Every
attempt gets sentence feedback that says exactly what was wrong.

- 1,061-word verified dictionary, chains proven at build time
  (STARTLING and TRIANGLES shrink 7 steps, TRAINERS 6).
- Plain static files under `game/` — no build step, no network.
- Play it: serve `game/` with any static server and open `index.html`
  (or `node serve.ts` from this repo's root).

Layout: `game/` the app (one job per source file), `screenshots/` the four
judge screenshots, `main.ts` the hand-in program, `vendor/` the make.fun
dossier library (unchanged).

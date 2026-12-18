# Pasar Malam Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/chipuystar/best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/chipuystar/best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original night-bazaar card duel built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).

Out-sell **Madame Sinta**, queen of the night bazaar, across three neon
stalls — Spice Row, Coffee Corner and Batik Alley. She plays first, face
up, so her intent can be read and countered. Answer with chili, coffee,
batik and jasmine cards: a card at its home stall fights at +2 power,
same-suit neighbours resonate, and every round the stronger stall deals
the difference to the loser's life total. First to zero loses the market.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.
Click a card, then a stall; or use keys 1–8 to pick a card, Q / W / E to
choose a stall, Enter to settle the round, M to mute. Three difficulties:
Santai, Pasar and Sultan.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` split into
  `cards.js`, `engine.js`, `render.js`, `audio.js`, `main.js`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit library, unchanged
- `screenshots/` — real renders of the game

Sound is synthesized with WebAudio (gamelan-ish plucks); fonts are Bungee
and Chakra Petch, vendored under `game/fonts/`.

MIT licensed — see `LICENSE`.

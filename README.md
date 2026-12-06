# LETTERFALL v3 — Motion Edition

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**LETTERFALL** — letter tiles rain from the sky. Catch them, spell English words, and clear them before the pile reaches the top line.

## How to play

1. Press **PLAY**. Letter tiles start falling and stacking at the bottom of the board.
2. **Tap** tiles (or **drag** across them) to pick letters in order and spell an English word — minimum 3 letters.
3. Press **SUBMIT WORD**. A valid word flies into your score and the tiles vanish; the tiles above drop down with a bounce.
4. An invalid word shakes the tiles off and breaks your combo.
5. Longer words pay more (`length² × 10 × combo`). Consecutive valid words build a **combo multiplier**.
6. Every 5 words the level rises and tiles fall faster. If any column's stack reaches the **DANGER LINE** at the top, it's game over.

## Controls

| Input | Action |
|---|---|
| Click / tap a tile | Select / deselect a letter |
| Drag a tile across others | Select letters in one sweep (tile springs back on release) |
| Hover a tile | Tile pops up slightly |
| `Enter` | Submit word |
| `Esc` / `Backspace` | Clear selection |
| `P` | Pause / resume |

## What makes v3 different (Motion)

This rebuild is built around the **Motion** animation library (v15.0.1, vendored locally in `game/vendor/motion.js` — no CDN, the game loads fully offline):

- **Spring-physics falls** — tiles drop with a spring and land with a squash-and-settle bounce, instead of stiff linear falling.
- **Motion drag** — tiles can be dragged to select letters, constrained to the board, and spring back to their slot on release.
- **Hover pop** — tiles grow and tilt slightly on hover.
- **Staggered fly-to-score** — a submitted word's tiles fly into the score counter one after another.
- **Spring score pop** — the score counter pulses with a spring every time it changes.
- **Spring game-over card** — the game-over panel springs into view.

## Tech

- Pure HTML/CSS/vanilla JS (ES modules), zero build step, zero network requests at runtime.
- Word validation against an embedded list of ~700 common English words (`game/src/words.js`).
- Sound effects are tiny WebAudio bleeps — no audio files.
- Open `game/index.html` in any modern browser (or serve the `game/` folder with any static server). `?shot=title|play|bonus|finish` stages scenes for screenshots; `?selftest=1` runs the in-page automated checks.

## Files

- `game/index.html` — page, layout, CSS, overlays
- `game/src/main.js` — orchestration / game loop
- `game/src/config.js` — tuning, scoring, board geometry
- `game/src/world.js` — pure game state and rules
- `game/src/render.js` — DOM + all Motion animation
- `game/src/input.js` — tap / drag / keyboard input
- `game/src/random.js` — seeded RNG helpers
- `game/src/words.js` — embedded word list
- `game/src/audio.js` — WebAudio bleeps
- `game/src/shots.js` — screenshot staging + self-test
- `game/vendor/motion.js` — Motion 15.0.1 UMD (library, not authored content)

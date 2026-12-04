[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LETTERFALL — a word game people want to play

Letters rain from the night sky. Catch them — with the keyboard or the
mouse — and spell real words before they hit the ground. A 120-second round,
3 lives, 6 levels, and a rotating bonus word worth +150.

## How to play

- **Catch:** press **A–Z** to grab the lowest falling tile of that letter, or
  click a falling tile. Caught letters land in your tray (8 slots).
- **Spell:** press **ENTER** (or the SUBMIT button) to submit the tray as a
  word. Real words of 3+ letters score 10 points a letter.
- **Combo:** every valid word in a row raises the multiplier (x1 → x5). An
  invalid word, or a letter hitting the ground, resets it.
- **Bonus word:** the gold panel names a word — spell it for **+150**. Gold
  tiles are its letters, and they rain more often.
- **Lives:** a letter that hits the ground costs 1 life. You have 3. The
  round ends when the 120-second clock runs out or the lives do.
- **Levels:** every 20 seconds the rain falls faster and thicker, up to
  level 6.

Other keys: **BACKSPACE** takes one letter back, **C** clears the tray,
**P** pauses, **M** mutes the (synthesized, in-code) sound effects.

## The twist

You do not choose the letters — the rain does. Word games usually hand you
a rack and ask what you can make of it; LETTERFALL hands you the sky and
asks what you can catch in time. Every word is a race between your eyes,
the falling tiles and the ground. The bonus word turns the whole round into
a hunt: its gold letters are everywhere, but only if you catch them in the
right order do they pay.

## Files

- `game/index.html` — the page; everything else loads from `game/`.
- `game/src/config.js` — all tuning numbers and colours.
- `game/src/words.js` — the dictionary (~700 common English words, 3–8
  letters) and the rotating bonus words.
- `game/src/random.js` — the seeded random source behind the rain.
- `game/src/world.js` — the rules and state: rain, tray, scoring, combo,
  lives, levels, bonus word. No drawing, no browser — testable in Node.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/audio.js` — WebAudio sound effects, synthesized in code.
- `game/src/shots.js` — the deterministic screenshot scenes and their
  autopilot, which plays the real rules forward from a fresh seeded world.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the game running in a browser:
  `1-title.jpg` (how to play), `2-play.jpg` (a round in progress),
  `3-bonus.jpg` (the bonus word one letter short), `4-finish.jpg` (the end
  of a round with final stats).

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network, no build step. For example, from this
directory: `python3 -m http.server --directory game 8080`, then open
http://localhost:8080.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=gtfg5ct9&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

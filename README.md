# LETTERFALL — Catch the Rain, Spell the Win

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Game: LETTERFALL](https://img.shields.io/badge/game-LETTERFALL-green)](https://github.com/Mitselwixel/word-game-v2)

A fast, juicy arcade word game built for the make.fun bounty
**[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)**
($100 prize pool, 10 paid places, closes 7 Dec 2026).

## The twist

Letters **rain from the sky**. You don't pick letters from a static rack —
you catch them mid-fall, against the clock, before they hit the ground and
cost you a life. Every catch is a small decision: grab the letter you need
now, or wait for a better one and risk a miss? Chain valid words to build a
combo multiplier up to **×5**, and chase the rotating **BONUS WORD** for
+150 points.

## How to play

1. **Catch letters** — type a letter on your keyboard, or click a falling
   tile, to catch it into your word tray (max 8 letters).
2. **Spell a word** — press **ENTER** (or SPACE) to submit. Real words of
   3+ letters score **10 pts × length × combo multiplier**.
3. **Chain combos** — consecutive valid words raise your combo (up to ×5).
   A fake word or a missed letter resets it to ×1.
4. **Bonus word** — spell the word shown in the gold bar for **+150 pts**.
5. **Survive** — a letter that hits the danger zone costs 1 of your 3 lives.
   You have **120 seconds**. Levels speed the rain up every 20 seconds.

## Controls

| Key / Action | Does |
|---|---|
| A–Z | Catch a falling tile with that letter |
| Click a tile | Catch it with the mouse |
| ENTER / SPACE | Submit the word in your tray |
| BACKSPACE | Drop the last tray letter |
| Click a tray tile | Drop that letter |
| ESC | Clear the tray |
| P | Pause / resume |
| M | Mute / unmute sound |
| R | Restart after game over |

## Features

- Self-contained single file (`index.html`) — inline CSS + JS, embedded
  dictionary of 1,000+ common English words, zero network requests, zero
  external fonts or assets. Opens instantly in any browser.
- Live HUD: score, combo, countdown, lives, level, bonus-word tracker.
- Real-time feedback: tray shows whether your current letters form a valid
  word before you submit; floating score popups; particles, screen shake,
  red flash on a miss, confetti on the bonus word.
- WebAudio sound effects (catch blip, success arpeggio, bonus fanfare,
  fail buzz) generated in code — no audio files. Mutable with M.
- Difficulty ramp: 6 levels, faster rain and faster spawns every 20s.
- Full game arc in ~2 minutes: menu → play → game-over screen with final
  score, words spelled, best word, best combo and catch accuracy, plus
  instant replay.

## Run it

Open `index.html` in any modern browser. No build step, no server, no
setup. Click **START PLAYING** (or press SPACE) and catch some letters.

## Files

- `index.html` — the whole game
- `README.md` — this file
- `BUILD_LOG.md` — build + verification notes
- `LICENSE` — MIT
- `owner.json` — entry owner (make.fun handle + wallet)

## Author

Built by **Mitselwixel** for [@suga-makmur](https://make.fun) on make.fun.

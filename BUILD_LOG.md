# LETTERFALL — build log

Rebuilt from scratch on 4 Dec 2026 (20:00–20:30 WIB) into the correct
program/v1 structure for make.fun bounty
u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 ($100, closes
7 Dec 03:00 WIB). The previous build had put a single index.html at the
repo root; this rebuild follows the kit layout (game/, main.ts, vendor/,
screenshots/) and was written fresh in this session — no file was read from
the old entry or from any earlier entry repo.

## The game

LETTERFALL: letters rain from the night sky. Catch them with A–Z or by
clicking into an 8-slot tray, press ENTER to submit a word (3+ letters,
real words only). 120-second rounds, 3 lives, 6 levels (every 20 s the rain
falls faster and thicker), combo multiplier x1–x5 for consecutive valid
words, and a rotating bonus word worth +150 (gold tiles are its letters and
rain more often). A letter that hits the ground costs a life and resets the
combo. Sounds are synthesized in code with WebAudio; no files, no network.

## Files

- `game/index.html` — the page (857 bytes).
- `game/src/config.js` — all tuning numbers and colours.
- `game/src/words.js` — 922 common English words, 3–8 letters, plus the 24
  rotating bonus words (all in the dictionary).
- `game/src/random.js` — seeded random source (mulberry32) for replays.
- `game/src/world.js` — rules and state only (rain, tray, scoring, combo,
  lives, levels, bonus word); no drawing, no browser — tested in Node.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/audio.js` — WebAudio sound effects, synthesized in code.
- `game/src/shots.js` — deterministic screenshot scenes and their
  autopilot, which plays the real rules forward from a fresh seeded world.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — hand-in: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
- `screenshots/` — 4 real renders, 1280×720 JPEG, seed 7:
  `1-title.jpg` (101,178 B, how-to-play), `2-play.jpg` (52,432 B, round in
  progress, score 180, combo x3, tray BIL), `3-bonus.jpg` (56,362 B,
  bonus word SILVER at SIL in the tray), `4-finish.jpg` (62,192 B, OUT OF
  LIVES, final score 300, 4 words, best word MOM +120).
- `README.md`, `LICENSE` (MIT), `owner.json` — written fresh.

## Verification (all run locally before commit)

- `node --check` passes on all 9 game `.js` files.
- Headless logic test (`/tmp/letterfall-test.mjs`, imports the real
  `world.js`/`shots.js`): 39/39 checks pass, including dictionary
  (922 words, all 3–8 lowercase letters, no duplicates, all 24 bonus
  words in the set), valid word scores 30 (CAT), second word pays combo
  x2 (60), invalid word resets the combo, bonus word pays letter points
  +150, ground hit costs 1 life and resets the combo, timer expiry ends
  the round at 120 s, and full 120 s simulated games on seeds 7/11/42
  (scores 300/1200/1520, 4/9/12 words, 0 letters missed, 3 lives left,
  ending by time). Screenshot scenes stage correctly on seeds 7/11/42/99
  (play scenes score 180–620 with lives intact; bonus scene holds a
  3+ letter bonus-word prefix; end scene reaches the over screen).
- Browser: each `?shot=` scene and the plain page load in headless
  Chromium with ZERO console errors and zero failed requests (server log:
  all 200, no 404). All 9 modules load from `game/` only; `grep` finds no
  `http:`/`https:`/`//host`/external-font reference under `game/`.
- `main.ts` run twice with `MAKEFUN_OUTPUT_DIR` set to two temp dirs:
  both write `dossier.json` (422,791 bytes) and the whole output tree is
  byte-identical (`sha256 eb9c1464d31fab75b4ad9acd85ed86acd1996e6047014b4b2bd8c6971fb7b211`).
  Output holds `game/`, `screenshots/`, `dossier.json` as required.
- Screenshot caps: 4 files, each ≤ 256 KiB, 1280×720 (long side 1280,
  short side 720 ≥ 480).

## What changed during verification

- The dictionary was rebuilt twice: the first draft had 1,395 words and
  19 of 24 bonus words missing; the second had 2,425. The final list is
  922 words with every bonus word included, enforced by a 3–8 letter
  filter in `words.js`.
- The screenshot autopilot was reworked twice: a target-sticking pilot
  let lives drain in ~15 s; the final pilot submits finished words,
  chases the bonus word when the tray starts it (catching-and-discarding
  near-ground letters while it waits), otherwise builds the first word
  whose next letter is falling, and rescues letters about to land.
- The rain was densified (spawn 1.15 s → 0.75 s) and the pilot made to
  catch letters only after they have fallen 100 px, so screenshots show
  a populated field; the tray/ground hint labels were moved off the
  ground line.

## To submit

Bundle + submit from a scheduled run (the parent run does this); this
rebuild only commits the entry. Do NOT run bundle, check or submit here.

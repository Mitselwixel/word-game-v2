# LETTERFALL v3 — Build Log

Rebuild from scratch (6 Dec 2026, ~17:45 WIB) from a prose-only brief. No old entry files were read; every file below was authored fresh for this version.

## What changed from v2

- **Complete rewrite** — new module split (`config`, `world`, `render`, `input`, `random`, `words`, `audio`, `shots`, `main`), new layout, new HUD (score / level / combo / words / best).
- **Motion is the core difference** (see below) — v2's stiff linear fall is replaced by spring physics everywhere.
- **Drag-to-select** — drag a tile across others to select letters in one sweep; the tile springs back to its slot on release.
- **Combo system** — consecutive valid words multiply points (`length² × 10 × combo`); an invalid word breaks the combo.
- **Levels** — every 5 cleared words the level rises and the spawn interval shrinks (1500 ms → 480 ms floor).
- **Danger line** at the top of the board, pause (`P` / button), title screen, game-over screen with final score / words / best (best kept in `localStorage`).
- **Embedded word list** — ~700 common English words (3–8 letters) for validation, weighted letter bag so real words are formable.
- **WebAudio bleeps** (select / valid / invalid / land / level / game over) — no audio files.
- **Self-test + screenshot staging** built in: `?selftest=1` runs automated in-page checks; `?shot=title|play|bonus|finish` stages scenes.

## Motion integration

- Motion **15.0.1 UMD vendored** to `game/vendor/motion.js` — exactly **205036 bytes**, verified against the known size; sets `globalThis.Motion`. Loaded with a relative `<script>` tag before the game module. **No CDN anywhere**; the game makes zero network requests at runtime (verified: no `http(s)://` references in any file under `game/`).
- `window.Motion.animate` — spring falls (`stiffness 110, damping 14`) with a squash-and-settle bounce on landing; bouncy drops after tiles below clear; staggered fly-to-score (per-tile delay, i.e. the stagger effect); score-counter spring pop; shake for invalid words; spring entrance for the game-over card.
- `window.Motion.drag` — per-tile drag constrained to the board, `dragElastic 0.15`, `dragSnapToOrigin` so the tile springs home; dragging across tiles selects them (via `elementFromPoint`); tap-to-select still works alongside it.
- `motion-plus` is **not** used (paid). Hover pop is CSS on the tile face (no transform conflict with Motion's wrapper transform).

## Verification (headless Chromium 131, local static server)

- **Self-test `?selftest=1`: 12/12 PASS** — game starts; C-A-T spawn/select; valid word scores (`score` increases, `wordsCleared` 1, the 3 tiles removed); invalid word XQZ rejected with score unchanged and selection cleared; full stack triggers game over with the panel visible; restart resets score/state.
- **Console: no errors.** No `Uncaught`, no failed loads. Only `AudioContext was not allowed to start` warnings — expected in headless with no user gesture; audio is best-effort and guarded.
- **Screenshots (fresh, 500×1060):** `screenshots/1-title.jpg` (title screen), `2-play.jpg` (mid-game, tiles stacked), `3-bonus.jpg` (CAT selected, order badges 1-2-3, score 120, combo x2, "Kata valid" hint), `4-finish.jpg` (game-over card over a full board). All four visually inspected and correct.
- **Offline:** game files reference only relative paths (`vendor/motion.js`, `src/main.js`); no external URLs in `game/`.

## Fixes found during verification

1. First self-test run was 10/12: the "clears tiles" check counted total tiles while the spawner was still adding tiles (test artifact — fixed to check the three submitted tile IDs are gone), and the short-word submit path shook tiles but never cleared the selection (real bug — now clears selection after the shake, same as the invalid-word path).
2. Added a `setTimeout` safety net behind Motion's `onComplete` in `flyTilesToScore` / `shakeTiles` so the completion callback can never be left un-fired.
3. Re-ran: **12/12 PASS**.

## Honest assessment

Yes — this version is **clearly more alive** than a plain linear-fall game: tiles visibly bounce when they land, the board is colourful, dragging a tile across letters to build a word feels tactile, a valid word's tiles stream into the score counter one by one while the score pops, and the game-over card springs in. The Motion work is visible in the first seconds of play, not buried in a setting.

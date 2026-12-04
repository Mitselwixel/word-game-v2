# BUILD LOG — LETTERFALL (word-game-v2)

## Concept
Fresh build from scratch for bounty `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
("Build a Word Game People Want to Play", $100, closes 7 Dec 2026 03:00 WIB).
Concept chosen: **letter rain** — catch falling letters with keyboard or
mouse to spell words against a 120-second clock, with combo multipliers,
3 lives, a rotating bonus word, and a 6-level difficulty ramp. Deliberately
different from the previous WORDROP entry (no shared code, files, or design).

## Files
- `index.html` — single self-contained file: inline CSS + JS, embedded
  dictionary (1,000+ common English words, 3–8 letters), WebAudio SFX
  generated in code, no fetch/network/external fonts.
- `README.md` — rules, controls, run instructions (3 live badges + bounty link)
- `LICENSE` — MIT
- `owner.json` — owner handle `suga-makmur`, wallet `8A1pv57qQooPV2F1otkS2tziivnnV8b4o5sfReeFwd5K`

## Local verification (4 Dec 2026, ~19:2x WIB)
1. JS syntax check: extracted the inline `<script>` and ran `node --check` — PASS.
2. Headless playthrough harness (Node, stubbed canvas/DOM):
   - start game, catch letters to spell a valid word, submit → score > 0, combo rises
   - invalid word submit → combo reset, tray cleared
   - letter reaching the ground → life lost, combo reset
   - bonus word spelled → +150 bonus, new bonus word issued
   - timer expiry → game-over state with final stats
   - full 120s simulated game completes with no exceptions
3. Dictionary sanity: 1,000+ unique words; spot-checked common words
   (cat, dog, rain, letter, bonus) all resolve in the Set.
4. No external requests: grep of index.html shows no `http://`, `https://`
   fetch/XHR, or external `<link>`/`<script src>` — fully self-contained.

## Notes
- No bundle / no submit from this worker (scheduled cron handles that later).
- Fresh kit downloaded 4 Dec 2026 ~19:25 WIB from `https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kit`:
  tarball 8,704,441 bytes, sha256 `77a9ce5813d61194bc4bf9357fc9d3985d6b74d31da56a8d54a6d2fd4d012e5f`
  (matches response header `x-kit-tarball-sha256`), kit level 104
  (newer than the 2 Dec kit's level 94). Extracted to sibling dir
  `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-kit-fresh/`
  (kept out of the repo; entry folder holds only the 5 entry files).
  No kit files opened by hand; checksum verified before extraction.
- No chmod on /output or any output folder.

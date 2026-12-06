// LETTERFALL v3 — tuning constants and scoring rules.
export const CONFIG = {
  COLS: 8,
  ROWS: 12,
  TILE: 54,          // tile size in px
  GAP: 5,            // gap between tiles in px
  SPAWN_START_MS: 1500, // spawn interval at level 1
  SPAWN_MIN_MS: 480,    // fastest spawn interval
  SPAWN_STEP_MS: 130,   // ms shaved off per level
  LEVEL_EVERY_WORDS: 5, // words cleared per level-up
  MIN_WORD_LEN: 3,
};

// Board geometry helpers (px).
export function boardWidth() { return CONFIG.COLS * CONFIG.TILE + (CONFIG.COLS - 1) * CONFIG.GAP; }
export function boardHeight() { return CONFIG.ROWS * CONFIG.TILE + (CONFIG.ROWS - 1) * CONFIG.GAP; }

// Letter bag weighted like English usage, so vowels and common
// consonants show up often enough that real words are formable.
export const LETTER_BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

// Points: longer words pay quadratically, multiplied by the current combo.
export function pointsForWord(len, combo) {
  return len * len * 10 * Math.max(1, combo);
}

// Spawn interval shrinks as the level rises.
export function spawnIntervalMs(level) {
  return Math.max(CONFIG.SPAWN_MIN_MS, CONFIG.SPAWN_START_MS - (level - 1) * CONFIG.SPAWN_STEP_MS);
}

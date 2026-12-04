// LETTERFALL tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600, hudHeight: 64 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A round lasts two minutes; the clock, not the lives alone, ends most games. */
export const GAME_SECONDS = 120;

export const LIVES = 3;

/** The tray holds at most eight caught letters; a word needs at least three. */
export const TRAY_MAX = 8;
export const MIN_WORD = 3;

/** A falling letter tile: 46 px square, drifting down with a gentle sideways sway. */
export const LETTER = {
  size: 46,
  speed: 78,
  speedPerLevel: 16,
  speedJitter: 26,
  spawnInterval: 0.75,
  intervalScale: 0.9,
  minInterval: 0.35,
  spawnJitter: 0.45,
};

/** Six levels, one every twenty seconds; speeds and spawn rates stop growing at level 6. */
export const LEVEL = { seconds: 20, max: 6 };

/** A new bonus word every twenty seconds; spelling it pays a flat bonus. */
export const BONUS = { seconds: 20, points: 150 };

/** Scoring: a word pays 10 points a letter, times a combo multiplier that grows
 *  with each valid word in a row (x1, x2, ... up to x5) and resets on a miss. */
export const SCORE = { perLetter: 10, maxMultiplier: 5 };

/** How many falling letters can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 40;

/** English letter frequency, as a bag to draw spawn letters from. */
export const LETTER_BAG =
  'eeeeeeeeeeeeaaaaaaaaaaiiiiiiiiioooooooonnnnnnrrrrrrttttttllllssssuuuuddddgggbbccmmppffhhvvwwyykjxqz';

export const PALETTE = {
  skyTop: '#1c1440',
  skyBottom: '#33206b',
  ground: '#ffb347',
  groundGlow: 'rgba(255, 179, 71, 0.35)',
  tile: '#f7ead0',
  tileEdge: '#c9a86a',
  tileText: '#2a1f45',
  bonusTile: '#ffd34d',
  bonusEdge: '#ff9d2e',
  bonusText: '#4a2c00',
  dangerTile: '#ff8f7a',
  traySlot: 'rgba(255, 255, 255, 0.08)',
  trayEdge: 'rgba(255, 255, 255, 0.28)',
  panel: 'rgba(16, 10, 38, 0.82)',
  panelEdge: '#6d5bd0',
  text: '#f4efff',
  muted: '#b7aede',
  accent: '#57e6d9',
  pink: '#ff5d8f',
  gold: '#ffd34d',
  good: '#7dff9e',
  bad: '#ff6b5e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterfall.best';

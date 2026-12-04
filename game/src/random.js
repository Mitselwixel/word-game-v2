// A small seeded random source (mulberry32) so a screenshot seed replays the
// same rain every time, and a few helpers the world and the pilot share.

/** A deterministic generator: the same seed always yields the same sequence. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max). */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min));
}

/** A number in [min, max). */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/** One element of `items`, chosen uniformly. */
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}

/** True with probability `p` (0 to 1). */
export function randomChance(random, p) {
  return random() < p;
}

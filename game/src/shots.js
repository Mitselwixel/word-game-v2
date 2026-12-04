// The screenshot scenes behind ?shot=title|play|bonus|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot (pick a target word and stick to it, catch its next
// letter when it falls, rescue a letter about to hit the ground, submit a
// finished word — and chase the bonus word whenever the tray starts it), so
// the frame is what a real game looks like and the same seed always gives
// the same frame.
import { FIELD, GAME_SECONDS, STEP, TRAY_MAX } from './config.js';
import { EVENT_OVER } from './world.js';
import { WORDS, WORD_SET } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 5;
const PLAY_SECONDS = 45;
const BONUS_LIMIT_SECONDS = 90;
const END_PLAY_SECONDS = 115;
const END_LIMIT_SECONDS = 130;
/** A letter this close to the ground is rescued before it costs a life. */
const RESCUE_DISTANCE = 150;
/** The pilot only catches a letter once it has fallen this far: a human
 *  watches the rain before grabbing, so the field stays populated. */
const CATCH_MIN_Y = 100;

/** The lowest falling letter of `ch`, or null. */
function fallingLetter(state, ch) {
  let found = null;
  for (const letter of state.letters) {
    if (!letter.active || letter.ch !== ch) continue;
    if (found === null || letter.y > found.y) found = letter;
  }
  return found;
}

/** The lowest falling letter of `ch` that has fallen far enough to catch. */
function catchableLetter(state, ch) {
  const letter = fallingLetter(state, ch);
  return letter !== null && letter.y > CATCH_MIN_Y ? letter : null;
}

/** The lowest falling letter nearest the ground, or null. */
function lowestFalling(state) {
  let found = null;
  for (const letter of state.letters) {
    if (!letter.active) continue;
    if (found === null || letter.y > found.y) found = letter;
  }
  return found;
}

/**
 * One autopilot decision for the world. It plays the way a sharp player
 * would: submit a finished word, throw away a tray that can grow into
 * nothing, chase the bonus word whenever the tray starts it, otherwise catch
 * the next letter of the first word the tray can grow into, and rescue any
 * letter about to hit the ground — a life is worth more than a prefix.
 * Returns true when it did something; false means it waited for the rain.
 */
export function pilotStep(world, mode, ctx = {}) {
  const state = world.state;
  if (state.over) return false;
  const tray = world.trayWord();

  // A finished word is submitted at once.
  if (tray.length >= 3 && WORD_SET.has(tray)) {
    world.submitWord();
    return true;
  }
  if (tray.length >= TRAY_MAX || (tray.length > 0 && !world.trayIsPrefix())) {
    world.clearTray();
    return true;
  }

  // Chase the bonus word whenever the tray has started it: catch its next
  // letter when it falls, and while waiting, save letters about to land by
  // catching them and taking them straight back out of the tray.
  if (tray.length > 0 && state.bonusWord.startsWith(tray)) {
    const needed = state.bonusWord[tray.length];
    if (catchableLetter(state, needed) !== null) {
      world.catchLetter(needed);
      return true;
    }
    const lowest = lowestFalling(state);
    if (lowest !== null && lowest.y > FIELD.groundY - RESCUE_DISTANCE && state.tray.length < TRAY_MAX) {
      world.catchLetter(lowest.ch);
      world.backspaceTray();
      return true;
    }
    return false;
  }
  if (mode === 'bonus' && !state.bonusWord.startsWith(tray)) {
    world.clearTray();
    return true;
  }

  // Otherwise, the first word the tray can grow into whose next letter is
  // falling right now (never in bonus mode: there the tray builds the bonus
  // word and nothing else).
  if (mode !== 'bonus') {
    for (const candidate of WORDS) {
      if (candidate.length <= tray.length || !candidate.startsWith(tray)) continue;
      const needed = candidate[tray.length];
      if (catchableLetter(state, needed) !== null) {
        world.catchLetter(needed);
        return true;
      }
    }
  }

  // Nothing to build toward: rescue a letter about to land, or start fresh
  // with the lowest falling letter when the tray is empty.
  const lowest = lowestFalling(state);
  if (lowest !== null) {
    if (lowest.y > FIELD.groundY - RESCUE_DISTANCE && state.tray.length < TRAY_MAX) {
      world.catchLetter(lowest.ch);
      return true;
    }
    if (tray.length === 0 && lowest.y > CATCH_MIN_Y) {
      world.catchLetter(lowest.ch);
      return true;
    }
  }
  return false;
}

/** Advance the world `seconds` of game time under the pilot. */
function playForward(world, seconds, mode, ctx = {}) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    pilotStep(world, mode, ctx);
    if (world.step(STEP) & EVENT_OVER) break;
  }
}

/**
 * Set `world` to the named scene (title, play, bonus or end; any other name
 * is title) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.reset(false);
    playForward(world, PLAY_SECONDS, 'play');
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'bonus') {
    // Play the real game until the tray holds the first three letters of the
    // bonus word: the shot shows the bonus panel's progress, the tray and
    // the gold tiles falling. The pilot chases the bonus word whenever the
    // tray starts it, so this state is reached, not posed.
    world.reset(false);
    const ctx = {};
    const limit = Math.floor(BONUS_LIMIT_SECONDS / STEP);
    for (let index = 0; index < limit; index += 1) {
      const tray = world.trayWord();
      const bonus = world.state.bonusWord;
      if (tray.length >= 3 && bonus.startsWith(tray)) break;
      pilotStep(world, 'play', ctx);
      if (world.step(STEP) & EVENT_OVER) break;
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    world.reset(false);
    playForward(world, END_PLAY_SECONDS, 'play');
    // Then stop catching and let the clock run out, as a real round ends.
    const limit = Math.floor((END_LIMIT_SECONDS - END_PLAY_SECONDS) / STEP);
    for (let index = 0; index < limit; index += 1) {
      if (world.step(STEP) & EVENT_OVER) break;
      if (world.state.elapsed >= GAME_SECONDS) break;
    }
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  world.reset(true);
  for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) world.step(STEP);
  return { screen: SCREEN_TITLE, best: 0 };
}

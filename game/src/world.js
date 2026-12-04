// The game's rules and state, with no drawing and no browser in it: the rain of
// falling letters, the tray, word scoring, the combo, lives, levels and the
// rotating bonus word. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing
// about screens or sound. Nothing here allocates after createWorld returns.
import {
  BONUS,
  FIELD,
  GAME_SECONDS,
  LETTER,
  LETTER_BAG,
  LEVEL,
  LIVES,
  MIN_WORD,
  POOL_SIZE,
  SCORE,
  TRAY_MAX,
} from './config.js';
import { BONUS_WORDS, WORD_SET } from './words.js';
import { randomChance, randomPick, randomRange } from './random.js';

export const EVENT_CAUGHT = 1;
export const EVENT_SCORED = 2;
export const EVENT_INVALID = 4;
export const EVENT_HIT = 8;
export const EVENT_OVER = 16;
export const EVENT_BONUS = 32;
export const EVENT_LEVEL = 64;

const FEEDBACK_SECONDS = 1.6;

/** The lowest falling letter of `ch`, or null when none is falling. */
function lowestLetterOf(letters, ch) {
  let found = null;
  for (const letter of letters) {
    if (!letter.active || letter.ch !== ch) continue;
    if (found === null || letter.y > found.y) found = letter;
  }
  return found;
}

export function createWorld(random) {
  const letters = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    letters.push({ active: false, ch: 'a', x: 0, y: 0, speed: 0, phase: 0, bonus: false });
  }
  const tray = [];
  const wordsFound = [];
  const state = {
    letters,
    tray,
    wordsFound,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: LIVES,
    level: 1,
    elapsed: 0,
    timeLeft: GAME_SECONDS,
    spawnTimer: 0.6,
    bonusWord: BONUS_WORDS[0],
    bonusIndex: 0,
    bonusTimer: 0,
    validWords: 0,
    invalidWords: 0,
    lettersCaught: 0,
    lettersMissed: 0,
    bestWord: '',
    bestWordPoints: 0,
    feedback: { text: '', kind: '', until: 0 },
    over: false,
    overReason: '',
    attract: false,
  };

  function setFeedback(text, kind) {
    state.feedback.text = text;
    state.feedback.kind = kind;
    state.feedback.until = state.elapsed + FEEDBACK_SECONDS;
  }

  function reset(attract) {
    for (const letter of letters) letter.active = false;
    tray.length = 0;
    wordsFound.length = 0;
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.lives = LIVES;
    state.level = 1;
    state.elapsed = 0;
    state.timeLeft = GAME_SECONDS;
    state.spawnTimer = 0.6;
    state.bonusWord = BONUS_WORDS[0];
    state.bonusIndex = 0;
    state.bonusTimer = 0;
    state.validWords = 0;
    state.invalidWords = 0;
    state.lettersCaught = 0;
    state.lettersMissed = 0;
    state.bestWord = '';
    state.bestWordPoints = 0;
    state.feedback.text = '';
    state.feedback.kind = '';
    state.feedback.until = 0;
    state.over = false;
    state.overReason = '';
    state.attract = attract === true;
  }

  function freeLetter() {
    for (const letter of letters) if (!letter.active) return letter;
    return null;
  }

  /** Pick the next falling letter: bonus-word letters rain more often, so the
   *  bonus word is always in reach; the rest follow English frequency. */
  function pickLetterChar() {
    if (randomChance(random, 0.3)) return randomPick(random, state.bonusWord.split(''));
    return LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
  }

  function spawnLetter() {
    const letter = freeLetter();
    if (letter === null) return;
    const speed =
      LETTER.speed +
      LETTER.speedPerLevel * (state.level - 1) +
      randomRange(random, -LETTER.speedJitter / 2, LETTER.speedJitter / 2);
    letter.active = true;
    letter.ch = pickLetterChar();
    letter.x = randomRange(random, 40, FIELD.width - 40);
    letter.y = -LETTER.size;
    letter.speed = Math.max(40, speed);
    letter.phase = randomRange(random, 0, Math.PI * 2);
    letter.bonus = state.bonusWord.includes(letter.ch);
  }

  function spawnInterval() {
    const scaled = LETTER.spawnInterval * Math.pow(LETTER.intervalScale, state.level - 1);
    return Math.max(LETTER.minInterval, scaled) + randomRange(random, -LETTER.spawnJitter / 2, LETTER.spawnJitter / 2);
  }

  /** Catch the lowest falling letter of `ch` into the tray. */
  function catchLetter(ch) {
    if (state.over) return 0;
    const letter = lowestLetterOf(letters, ch);
    if (letter === null) return 0;
    if (tray.length >= TRAY_MAX) {
      setFeedback('Tray is full — press ENTER to submit or C to clear', 'bad');
      return 0;
    }
    letter.active = false;
    tray.push(ch);
    state.lettersCaught += 1;
    return EVENT_CAUGHT;
  }

  /** Catch the falling letter whose tile holds the point (logical coords). */
  function catchAt(x, y) {
    if (state.over) return 0;
    let found = null;
    for (const letter of letters) {
      if (!letter.active) continue;
      const half = LETTER.size / 2;
      if (x >= letter.x - half && x <= letter.x + half && y >= letter.y - half && y <= letter.y + half) {
        if (found === null || letter.y > found.y) found = letter;
      }
    }
    if (found === null) return 0;
    return catchLetter(found.ch);
  }

  /** Take the last caught letter back out of the tray. */
  function backspaceTray() {
    if (tray.length > 0) tray.pop();
  }

  /** Empty the tray without scoring. */
  function clearTray() {
    tray.length = 0;
  }

  /** The word the tray spells right now. */
  function trayWord() {
    return tray.join('');
  }

  /** Is the tray a prefix of any dictionary word? Used by the pilot. */
  function trayIsPrefix() {
    const word = trayWord();
    if (word.length === 0) return true;
    for (const candidate of WORD_SET) {
      if (candidate.startsWith(word)) return true;
    }
    return false;
  }

  /** Submit the tray as a word: score it, or lose the combo. */
  function submitWord() {
    if (state.over) return 0;
    const word = trayWord();
    if (word.length < MIN_WORD) {
      setFeedback(`"${word || '…'}" is too short — words need ${MIN_WORD}+ letters`, 'bad');
      return EVENT_INVALID;
    }
    if (!WORD_SET.has(word)) {
      state.invalidWords += 1;
      state.combo = 0;
      setFeedback(`"${word.toUpperCase()}" is not a word — combo lost`, 'bad');
      tray.length = 0;
      return EVENT_INVALID;
    }
    const multiplier = Math.min(state.combo + 1, SCORE.maxMultiplier);
    let points = word.length * SCORE.perLetter * multiplier;
    let events = EVENT_SCORED;
    if (word === state.bonusWord) {
      points += BONUS.points;
      events |= EVENT_BONUS;
    }
    state.score += points;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.validWords += 1;
    wordsFound.push({ word, points });
    if (points > state.bestWordPoints) {
      state.bestWord = word;
      state.bestWordPoints = points;
    }
    setFeedback(
      word === state.bonusWord
        ? `BONUS WORD! ${word.toUpperCase()} +${points}`
        : `${word.toUpperCase()} +${points}${multiplier > 1 ? `  (combo x${multiplier})` : ''}`,
      'good',
    );
    tray.length = 0;
    return events;
  }

  function endGame(reason) {
    state.over = true;
    state.overReason = reason;
    return EVENT_OVER;
  }

  function step(dt) {
    if (state.over) return 0;
    state.elapsed += dt;
    let events = 0;

    if (state.attract) {
      // Title-screen rain: letters fall and vanish at the ground, no lives lost.
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnLetter();
        state.spawnTimer = spawnInterval();
      }
      for (const letter of letters) {
        if (!letter.active) continue;
        letter.y += letter.speed * dt;
        if (letter.y > FIELD.groundY + LETTER.size) letter.active = false;
      }
      return 0;
    }

    const timeLeft = GAME_SECONDS - state.elapsed;
    state.timeLeft = Math.max(0, timeLeft);
    if (timeLeft <= 0) return endGame('time');

    const level = Math.min(LEVEL.max, Math.floor(state.elapsed / LEVEL.seconds) + 1);
    if (level !== state.level) {
      state.level = level;
      setFeedback(`Level ${level} — the rain falls faster!`, 'good');
      events |= EVENT_LEVEL;
    }

    state.bonusTimer += dt;
    if (state.bonusTimer >= BONUS.seconds) {
      state.bonusTimer = 0;
      state.bonusIndex = (state.bonusIndex + 1) % BONUS_WORDS.length;
      state.bonusWord = BONUS_WORDS[state.bonusIndex];
      setFeedback(`New bonus word: ${state.bonusWord.toUpperCase()} — spell it for +${BONUS.points}`, 'good');
    }

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnLetter();
      state.spawnTimer = spawnInterval();
    }

    for (const letter of letters) {
      if (!letter.active) continue;
      letter.y += letter.speed * dt;
      if (letter.y > FIELD.groundY) {
        letter.active = false;
        state.lettersMissed += 1;
        state.combo = 0;
        state.lives -= 1;
        setFeedback('A letter hit the ground — 1 life lost', 'bad');
        events |= EVENT_HIT;
        if (state.lives <= 0) return events | endGame('lives');
      }
    }

    if (state.feedback.text !== '' && state.elapsed > state.feedback.until) {
      state.feedback.text = '';
      state.feedback.kind = '';
    }
    return events;
  }

  return {
    state,
    reset,
    catchLetter,
    catchAt,
    backspaceTray,
    clearTray,
    trayWord,
    trayIsPrefix,
    submitWord,
    step,
  };
}

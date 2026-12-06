// LETTERFALL v3 — DOM rendering + all Motion animation.
// Every visible motion effect (spring falls, drag, stagger fly-to-score,
// score pops, shake, panel entrances) lives here. Falls back to instant
// placement when window.Motion is unavailable.
import { CONFIG, boardWidth } from './config.js';
import { tileSlotLeft, tileSlotTop } from './world.js';

function M() { return window.Motion || null; }

function hueFor(letter) {
  return (letter.charCodeAt(0) * 47) % 360;
}

export function createTileElement(tile) {
  const el = document.createElement('div');
  el.className = 'tile falling';
  el.dataset.id = String(tile.id);
  el.style.left = tileSlotLeft(tile.col) + 'px';
  el.style.top = tileSlotTop(tile.rowIndex) + 'px';
  const face = document.createElement('div');
  face.className = 'tile-face';
  const hue = hueFor(tile.letter);
  face.style.background = 'linear-gradient(160deg, hsl(' + hue + ' 85% 62%), hsl(' + hue + ' 80% 46%))';
  const letter = document.createElement('span');
  letter.className = 'letter';
  letter.textContent = tile.letter;
  const badge = document.createElement('span');
  badge.className = 'order';
  face.appendChild(letter);
  face.appendChild(badge);
  el.appendChild(face);
  return el;
}

// Spring fall from above the board into the tile's slot. On landing the
// face does a small squash-and-settle bounce.
export function animateFall(el, fromY, onLand) {
  const m = M();
  if (!m) { el.style.transform = ''; if (onLand) onLand(); return; }
  m.animate(el, { y: [fromY, 0] }, {
    type: 'spring', stiffness: 110, damping: 14,
    onComplete: () => {
      const face = el.querySelector('.tile-face');
      if (face) {
        m.animate(face,
          { scaleY: [1, 0.8, 1], scaleX: [1, 1.1, 1] },
          { duration: 0.28, ease: 'easeOut' });
      }
      if (onLand) onLand();
    },
  });
}

// Bouncy drop after the tiles below were cleared.
export function animateDrop(el, dy) {
  const m = M();
  if (!m) return;
  m.animate(el, { y: [dy, 0] }, { type: 'spring', stiffness: 130, damping: 13 });
}

// Valid word: tiles fly one after another (stagger) into the score counter.
export function flyTilesToScore(els, scoreEl, onDone) {
  const m = M();
  if (!m || !els.length) { if (onDone) onDone(); return; }
  const boardEl = document.getElementById('board');
  const scale = boardEl ? boardEl.getBoundingClientRect().width / boardWidth() : 1;
  const sRect = scoreEl.getBoundingClientRect();
  const sX = sRect.left + sRect.width / 2;
  const sY = sRect.top + sRect.height / 2;
  let done = 0;
  let fired = false;
  const finish = () => { if (!fired) { fired = true; if (onDone) onDone(); } };
  els.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const dx = (sX - (r.left + r.width / 2)) / scale;
    const dy = (sY - (r.top + r.height / 2)) / scale;
    m.animate(el,
      { x: dx, y: dy, scale: 0.25, opacity: [1, 1, 0] },
      {
        duration: 0.55, delay: i * 0.07, ease: 'easeIn',
        onComplete: () => { done += 1; if (done === els.length) finish(); },
      });
  });
  // Safety net: never leave the completion callback un-fired.
  setTimeout(finish, 550 + els.length * 70 + 250);
}

// Invalid word: tiles shake side to side, staggered.
export function shakeTiles(els, onDone) {
  const m = M();
  if (!m || !els.length) { if (onDone) onDone(); return; }
  let done = 0;
  let fired = false;
  const finish = () => { if (!fired) { fired = true; if (onDone) onDone(); } };
  els.forEach((el, i) => {
    m.animate(el, { x: [0, -9, 9, -6, 6, 0] }, {
      duration: 0.45, delay: i * 0.04,
      onComplete: () => { done += 1; if (done === els.length) finish(); },
    });
  });
  // Safety net: never leave the completion callback un-fired.
  setTimeout(finish, 450 + els.length * 40 + 250);
}

// Score counter pops with a spring whenever it changes.
export function popScore(scoreEl) {
  const m = M();
  if (!m) return;
  m.animate(scoreEl, { scale: [1, 1.45, 1] }, { type: 'spring', stiffness: 320, damping: 12 });
}

// Game-over card springs in.
export function springInPanel(el) {
  const m = M();
  if (!m) return;
  m.animate(el,
    { scale: [0.85, 1], y: [26, 0], opacity: [0, 1] },
    { type: 'spring', stiffness: 220, damping: 17 });
}

export function setTileSelected(el, selected, orderIndex) {
  el.classList.toggle('selected', selected);
  const badge = el.querySelector('.order');
  if (badge) badge.textContent = selected ? String(orderIndex + 1) : '';
}

export function updateHud(els, world) {
  if (els.score) els.score.textContent = String(world.score);
  if (els.level) els.level.textContent = String(world.level);
  if (els.combo) els.combo.textContent = world.combo >= 2 ? 'x' + world.combo : '–';
  if (els.words) els.words.textContent = String(world.wordsCleared);
  if (els.best) els.best.textContent = String(Math.max(world.best || 0, world.score));
}

export function showWordBar(wordTextEl, wordHintEl, submitBtn, word, valid) {
  if (wordTextEl) wordTextEl.textContent = word || '— PILIH HURUF —';
  if (wordHintEl) {
    if (valid === true) {
      wordHintEl.textContent = '✓ Kata valid — submit untuk poin!';
      wordHintEl.className = 'hint good';
    } else if (valid === false) {
      wordHintEl.textContent = '✗ Bukan kata yang dikenal — coba susun lain.';
      wordHintEl.className = 'hint bad';
    } else {
      wordHintEl.textContent = 'Ketuk / seret huruf, bentuk kata (min. 3 huruf).';
      wordHintEl.className = 'hint';
    }
  }
  if (submitBtn) submitBtn.disabled = word.length < 3;
}

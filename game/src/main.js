// LETTERFALL v3 — Motion edition.
// Orchestrator: wires world state, rendering, input, audio and shot staging.
// All game content is authored fresh for this rebuild; see README.md / BUILD_LOG.md.
import { CONFIG, spawnIntervalMs } from './config.js';
import { makeRng } from './random.js';
import { isValidWord } from './words.js';
import {
  createWorld, spawnTile, spawnTileWithLetter, tileSlotTop,
  selectTile, deselectTile, clearSelection, selectedWord, submitWord,
  isGameOver,
} from './world.js';
import {
  createTileElement, animateFall, animateDrop, flyTilesToScore, shakeTiles,
  popScore, springInPanel, setTileSelected, updateHud, showWordBar,
} from './render.js';
import { attachInput, attachTileDrag } from './input.js';
import { sfx } from './audio.js';
import { getShot, getParam, stageShot, runSelfTest } from './shots.js';

const $ = (s) => document.querySelector(s);
const boardEl = $('#board');
const boardWrap = $('#board-wrap');
const scoreEl = $('#score');
const levelEl = $('#level');
const comboEl = $('#combo');
const wordsEl = $('#words-cleared');
const bestEl = $('#best');
const wordTextEl = $('#word-text');
const wordHintEl = $('#word-hint');
const submitBtn = $('#submit-btn');
const clearBtn = $('#clear-btn');
const pauseBtn = $('#pause-btn');
const startBtn = $('#start-btn');
const restartBtn = $('#restart-btn');
const againBtn = $('#again-btn');
const titleScreen = $('#title-screen');
const overScreen = $('#gameover-screen');
const pauseScreen = $('#pause-screen');
const overCard = $('#gameover-card');
const finalScoreEl = $('#final-score');
const finalWordsEl = $('#final-words');
const finalBestEl = $('#final-best');
const speedEl = $('#speed-label');

const hudEls = { score: scoreEl, level: levelEl, combo: comboEl, words: wordsEl, best: bestEl };

let world = createWorld();
let rng = makeRng();
let spawnTimer = null;

function readBest() {
  try { return Number(localStorage.getItem('letterfall-best') || 0) || 0; } catch (e) { return 0; }
}
function saveBest(n) {
  try { localStorage.setItem('letterfall-best', String(n)); } catch (e) { /* storage unavailable */ }
}
world.best = readBest();

function refreshHud() {
  updateHud(hudEls, world);
  if (speedEl) speedEl.textContent = 'Lv ' + world.level + ' · ' + spawnIntervalMs(world.level) + ' ms';
}

function refreshWordBar() {
  const word = selectedWord(world);
  const valid = word.length >= CONFIG.MIN_WORD_LEN ? isValidWord(word) : null;
  showWordBar(wordTextEl, wordHintEl, submitBtn, word, valid);
}

function stopSpawner() {
  if (spawnTimer !== null) { clearInterval(spawnTimer); spawnTimer = null; }
}
function startSpawner() {
  stopSpawner();
  spawnTimer = setInterval(spawnOne, spawnIntervalMs(world.level));
}

function startGame() {
  world = createWorld();
  world.best = readBest();
  rng = makeRng();
  boardEl.innerHTML = '';
  titleScreen.classList.add('hidden');
  overScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  world.started = true;
  world.over = false;
  world.paused = false;
  pauseBtn.textContent = 'Jeda';
  refreshHud();
  refreshWordBar();
  // Seed the board with a few tiles so the game is playable immediately.
  for (let i = 0; i < 5; i++) setTimeout(() => spawnOne(), i * 260);
  startSpawner();
  sfx.level();
}

function tileByEl(el) {
  if (!el) return null;
  const id = Number(el.dataset ? el.dataset.id : NaN);
  if (!id) return null;
  return world.tiles.find((t) => t.id === id) || null;
}

function dragHandlers() {
  return {
    onSelectTile: (t) => onTileTap(t),
    tileByEl,
  };
}

function spawnOne() {
  if (!world.started || world.over || world.paused) return;
  const tile = spawnTile(world, rng);
  if (!tile) { endGame(); return; }
  const el = createTileElement(tile);
  tile.el = el;
  boardEl.appendChild(el);
  const fromY = -(tileSlotTop(tile.rowIndex) + 180);
  animateFall(el, fromY, () => {
    tile.state = 'landed';
    el.classList.remove('falling');
    attachTileDrag(el, boardWrap, dragHandlers());
    sfx.land();
    if (isGameOver(world)) endGame();
  });
}

// Instantly-placed tile (used by screenshot staging and the self-test).
function spawnSettled(letter, col) {
  const tile = spawnTileWithLetter(world, col == null ? null : col, letter);
  if (!tile) return null;
  const el = createTileElement(tile);
  tile.el = el;
  tile.state = 'landed';
  el.classList.remove('falling');
  boardEl.appendChild(el);
  attachTileDrag(el, boardWrap, dragHandlers());
  return tile;
}

function onTileTap(tile) {
  if (!world.started || world.over || world.paused) return;
  if (!tile || tile.state !== 'landed') return;
  if (world.selectedIds.includes(tile.id)) {
    deselectTile(world, tile);
  } else {
    selectTile(world, tile);
  }
  world.selectedIds.forEach((id, i) => {
    const t = world.tiles.find((x) => x.id === id);
    if (t && t.el) setTileSelected(t.el, true, i);
  });
  if (tile.el && !world.selectedIds.includes(tile.id)) setTileSelected(tile.el, false, -1);
  sfx.select();
  refreshWordBar();
}

function onClearSelection() {
  if (!world.started || world.over) return;
  const prev = world.selectedIds.map((id) => world.tiles.find((t) => t.id === id)).filter(Boolean);
  clearSelection(world);
  prev.forEach((t) => { if (t.el) setTileSelected(t.el, false, -1); });
  refreshWordBar();
}

function onSubmit() {
  if (!world.started || world.over || world.paused) return;
  const word = selectedWord(world);
  if (word.length < CONFIG.MIN_WORD_LEN) {
    const shortTiles = world.selectedIds
      .map((id) => world.tiles.find((t) => t.id === id))
      .filter(Boolean);
    const els = shortTiles.map((t) => t.el).filter(Boolean);
    shakeTiles(els, () => {
      clearSelection(world);
      shortTiles.forEach((t) => { if (t.el) setTileSelected(t.el, false, -1); });
      refreshWordBar();
    });
    sfx.invalid();
    return;
  }
  const selectedTiles = world.selectedIds
    .map((id) => world.tiles.find((t) => t.id === id))
    .filter(Boolean);
  const res = submitWord(world);
  if (!res.ok) {
    world.combo = 0;
    const els = selectedTiles.map((t) => t.el).filter(Boolean);
    shakeTiles(els, () => {
      clearSelection(world);
      selectedTiles.forEach((t) => { if (t.el) setTileSelected(t.el, false, -1); });
      refreshWordBar();
    });
    sfx.invalid();
    refreshHud();
    return;
  }
  const els = selectedTiles.map((t) => t.el).filter(Boolean);
  flyTilesToScore(els, scoreEl, () => { els.forEach((el) => el.remove()); });
  res.moved.forEach(({ tile, dy }) => { if (tile.el) animateDrop(tile.el, dy); });
  popScore(scoreEl);
  sfx.valid();
  refreshHud();
  refreshWordBar();
  if (res.leveledUp) {
    sfx.level();
    startSpawner();
  }
}

function endGame() {
  if (world.over) return;
  world.over = true;
  stopSpawner();
  const best = Math.max(readBest(), world.score);
  saveBest(best);
  world.best = best;
  finalScoreEl.textContent = String(world.score);
  finalWordsEl.textContent = String(world.wordsCleared);
  finalBestEl.textContent = String(best);
  overScreen.classList.remove('hidden');
  springInPanel(overCard);
  sfx.over();
  refreshHud();
}

function checkOver() {
  if (isGameOver(world)) endGame();
}

function togglePause() {
  if (!world.started || world.over) return;
  world.paused = !world.paused;
  pauseBtn.textContent = world.paused ? 'Lanjut' : 'Jeda';
  pauseScreen.classList.toggle('hidden', !world.paused);
  if (world.paused) stopSpawner(); else startSpawner();
}

const game = {
  get world() { return world; },
  start: startGame,
  restart: startGame,
  spawnOne,
  spawnSettled,
  spawnLetter(letter) { return spawnSettled(letter, null); },
  selectTile: onTileTap,
  submit: onSubmit,
  clearSelection: onClearSelection,
  checkOver,
  endGame,
  refreshHud,
  tileByEl,
  tileById(id) { return world.tiles.find((t) => t.id === id) || null; },
};
window.__game = game;

attachInput({
  boardEl,
  tileByEl,
  onTap: onTileTap,
  onSubmit,
  onClear: onClearSelection,
  onPause: togglePause,
  onStart: startGame,
  onRestart: startGame,
  buttons: { submitBtn, clearBtn, pauseBtn, startBtn, restartBtn, againBtn },
});

refreshHud();
refreshWordBar();

const shot = getShot();
if (getParam('selftest')) {
  runSelfTest(game);
} else if (shot) {
  stageShot(game, shot);
}

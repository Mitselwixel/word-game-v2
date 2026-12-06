// LETTERFALL v3 — pure game state and rules (no DOM here).
import { CONFIG, LETTER_BAG, pointsForWord } from './config.js';
import { pickLetter } from './random.js';
import { isValidWord } from './words.js';

export function createWorld() {
  return {
    tiles: [],            // {id, letter, col, rowIndex, state:'falling'|'landed', el}
    selectedIds: [],      // tile ids in selection order
    score: 0,
    combo: 0,
    bestCombo: 0,
    best: 0,
    level: 1,
    wordsCleared: 0,
    lettersCleared: 0,
    over: false,
    paused: false,
    started: false,
    nextId: 1,
    stacks: new Array(CONFIG.COLS).fill(0), // tiles per column
  };
}

export function tileSlotLeft(col) {
  return col * (CONFIG.TILE + CONFIG.GAP);
}
export function tileSlotTop(rowIndex) {
  // rowIndex 0 = bottom row.
  return (CONFIG.ROWS - 1 - rowIndex) * (CONFIG.TILE + CONFIG.GAP);
}

function lowestColumns(world) {
  const minH = Math.min.apply(null, world.stacks);
  return world.stacks
    .map((h, i) => ({ h, i }))
    .filter((c) => c.h < CONFIG.ROWS)
    .sort((a, b) => a.h - b.h);
}

// Spawn a tile in one of the emptiest columns. Returns null when the
// board is completely full (caller treats that as game over).
export function spawnTile(world, rng) {
  const cols = lowestColumns(world);
  if (!cols.length) return null;
  const minH = cols[0].h;
  const candidates = cols.filter((c) => c.h <= minH + 1).map((c) => c.i);
  const col = candidates[Math.floor(rng() * candidates.length)];
  return spawnTileWithLetter(world, col, pickLetter(rng, LETTER_BAG));
}

// Spawn a tile with a forced letter/column (screenshot staging, self-test).
export function spawnTileWithLetter(world, col, letter) {
  let target = col;
  if (target == null) {
    const cols = lowestColumns(world);
    if (!cols.length) return null;
    target = cols[0].i;
  }
  if (world.stacks[target] >= CONFIG.ROWS) return null;
  const rowIndex = world.stacks[target];
  world.stacks[target] += 1;
  const tile = {
    id: world.nextId++,
    letter: String(letter || 'A').toUpperCase(),
    col: target,
    rowIndex,
    state: 'falling',
    el: null,
  };
  world.tiles.push(tile);
  return tile;
}

export function selectTile(world, tile) {
  if (!tile || world.selectedIds.includes(tile.id)) return false;
  world.selectedIds.push(tile.id);
  return true;
}
export function deselectTile(world, tile) {
  if (!tile) return;
  world.selectedIds = world.selectedIds.filter((id) => id !== tile.id);
}
export function clearSelection(world) {
  world.selectedIds = [];
}
export function selectedWord(world) {
  return world.selectedIds
    .map((id) => {
      const t = world.tiles.find((x) => x.id === id);
      return t ? t.letter : '';
    })
    .join('');
}

function compactStacks(world) {
  // Re-assign rowIndex per column from the bottom up; report tiles that move.
  const moved = [];
  for (let c = 0; c < CONFIG.COLS; c++) {
    const columnTiles = world.tiles
      .filter((t) => t.col === c)
      .sort((a, b) => a.rowIndex - b.rowIndex);
    world.stacks[c] = columnTiles.length;
    columnTiles.forEach((t, i) => {
      if (t.rowIndex !== i) {
        const dy = tileSlotTop(t.rowIndex) - tileSlotTop(i);
        moved.push({ tile: t, dy });
        t.rowIndex = i;
      }
    });
  }
  return moved;
}

export function submitWord(world) {
  const word = selectedWord(world);
  if (word.length < CONFIG.MIN_WORD_LEN) {
    return { ok: false, reason: 'short', word, attemptedIds: world.selectedIds.slice() };
  }
  if (!isValidWord(word)) {
    return { ok: false, reason: 'invalid', word, attemptedIds: world.selectedIds.slice() };
  }
  const removedIds = world.selectedIds.slice();
  const combo = world.combo + 1;
  const points = pointsForWord(word.length, combo);
  world.score += points;
  world.combo = combo;
  world.bestCombo = Math.max(world.bestCombo, combo);
  world.wordsCleared += 1;
  world.lettersCleared += word.length;
  world.tiles = world.tiles.filter((t) => !removedIds.includes(t.id));
  const moved = compactStacks(world);
  world.selectedIds = [];
  const newLevel = 1 + Math.floor(world.wordsCleared / CONFIG.LEVEL_EVERY_WORDS);
  const leveledUp = newLevel > world.level;
  world.level = newLevel;
  return { ok: true, word, points, combo, removedIds, moved, leveledUp, newLevel };
}

export function isGameOver(world) {
  return world.stacks.some((h) => h >= CONFIG.ROWS);
}

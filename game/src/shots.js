// LETTERFALL v3 — screenshot staging (?shot=...) and in-page self-test (?selftest=1).
import { CONFIG, LETTER_BAG } from './config.js';
import { makeRng, pickLetter } from './random.js';

export function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
export function getShot() {
  return getParam('shot');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Stage a fixed scene for screenshots. Deterministic-ish, no network.
export function stageShot(game, shot) {
  const rng = makeRng(20261206);
  const letters = () => pickLetter(rng, LETTER_BAG);
  if (shot === 'title') {
    // Default title screen — nothing to start.
    return;
  }
  if (shot === 'play') {
    game.start();
    const cols = [0, 1, 2, 3, 4, 5, 6, 7, 1, 3, 5, 2, 4, 6];
    cols.forEach((c) => game.spawnSettled(letters(), c));
    return;
  }
  if (shot === 'bonus') {
    game.start();
    // A forming word: C-A-T selected, plus filler tiles around it.
    const tC = game.spawnSettled('C', 1);
    const tA = game.spawnSettled('A', 2);
    const tT = game.spawnSettled('T', 3);
    ['R', 'S', 'E', 'N', 'L', 'O', 'P', 'I', 'D', 'G'].forEach((l, i) => {
      game.spawnSettled(l, [0, 4, 5, 6, 7, 0, 4, 5, 6, 7][i]);
    });
    game.world.score = 120;
    game.world.combo = 2;
    game.world.wordsCleared = 1;
    game.refreshHud();
    [tC, tA, tT].forEach((t) => { if (t) game.selectTile(t); });
    return;
  }
  if (shot === 'finish') {
    game.start();
    // Fill every column to the top line, then one more tile ends the game.
    for (let c = 0; c < CONFIG.COLS; c++) {
      let guard = 0;
      while (game.world.stacks[c] < CONFIG.ROWS - 1 && guard < 20) {
        game.spawnSettled(letters(), c);
        guard += 1;
      }
    }
    game.spawnSettled('X', 0);
    game.checkOver();
    return;
  }
}

// Automated in-page checks: valid submit scores + clears tiles, invalid
// submit is rejected, a full stack ends the game, restart resets.
// Results land in #selftest as JSON and in document.title.
export async function runSelfTest(game) {
  const steps = [];
  const check = (label, ok) => {
    steps.push({ label, ok: !!ok });
    return !!ok;
  };
  const out = document.getElementById('selftest');
  const finish = () => {
    const pass = steps.every((s) => s.ok);
    const result = { pass, steps };
    if (out) out.textContent = JSON.stringify(result);
    document.title = pass ? 'SELFTEST PASS' : 'SELFTEST FAIL';
    if (window.console) console.log('SELFTEST', JSON.stringify(result));
    return pass;
  };
  try {
    game.start();
    await wait(300);
    check('game starts', game.world.started && !game.world.over);

    const tC = game.spawnLetter('C');
    const tA = game.spawnLetter('A');
    const tT = game.spawnLetter('T');
    check('spawn C-A-T tiles', !!(tC && tA && tT));

    game.selectTile(tC);
    game.selectTile(tA);
    game.selectTile(tT);
    check('select 3 tiles', game.world.selectedIds.length === 3);

    const scoreBefore = game.world.score;
    const catIds = [tC.id, tA.id, tT.id];
    game.submit();
    await wait(1000);
    check('valid word CAT scores', game.world.score > scoreBefore);
    check('valid word clears tiles',
      catIds.every((id) => !game.tileById(id)));
    check('wordsCleared increments', game.world.wordsCleared === 1);

    const tX = game.spawnLetter('X');
    const tQ = game.spawnLetter('Q');
    const tZ = game.spawnLetter('Z');
    game.selectTile(tX);
    game.selectTile(tQ);
    game.selectTile(tZ);
    check('select XQZ tiles', game.world.selectedIds.length === 3);
    const word6 = game.world.selectedIds.map((id) => game.tileById(id).letter).join('');
    check('selected word is XQZ', word6 === 'XQZ');
    const scoreMid = game.world.score;
    game.submit();
    await wait(1200);
    check('invalid word XQZ rejected', game.world.score === scoreMid && game.world.wordsCleared === 1);
    check('selection cleared after reject', game.world.selectedIds.length === 0);

    for (let c = 0; c < CONFIG.COLS; c++) {
      let guard = 0;
      while (game.world.stacks[c] < CONFIG.ROWS && guard < 20) {
        if (!game.spawnSettled('E', c)) break;
        guard += 1;
      }
    }
    game.checkOver();
    await wait(400);
    const overVisible = !document.getElementById('gameover-screen').classList.contains('hidden');
    check('full stack triggers game over', game.world.over && overVisible);

    game.restart();
    await wait(400);
    check('restart resets score and state',
      game.world.score === 0 && !game.world.over && game.world.started);
  } catch (err) {
    steps.push({ label: 'exception: ' + (err && err.message), ok: false });
  }
  return finish();
}

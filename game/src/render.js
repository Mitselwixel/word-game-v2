// Everything LETTERFALL paints: the night-sky field, the rain of letter tiles,
// the HUD, the tray, the how-to-play title screen and the end-of-round stats.
// The module itself touches no DOM; createRenderer(canvas) does the sizing.
import { FIELD, FONT, LETTER, PALETTE, TRAY_MAX } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const TRAY_Y = 622;
const SLOT = 48;
const SLOT_GAP = 8;
const TRAY_X = (FIELD.width - (TRAY_MAX * SLOT + (TRAY_MAX - 1) * SLOT_GAP)) / 2;
const CLEAR_BUTTON = { x: 900, y: TRAY_Y, width: 110, height: 56 };
const SUBMIT_BUTTON = { x: 1026, y: TRAY_Y, width: 204, height: 56 };

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  const starRandom = createRandom(20261204);
  for (let index = 0; index < 80; index += 1) {
    stars.push({
      x: starRandom() * FIELD.width,
      y: starRandom() * (FIELD.groundY - 40),
      radius: 0.6 + starRandom() * 1.6,
      phase: starRandom() * Math.PI * 2,
    });
  }

  function fitCanvas() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(FIELD.width * dpr);
    canvas.height = Math.floor(FIELD.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  /** Window (client) coordinates to logical field coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * FIELD.width,
      y: ((clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  /** Which tray button, if any, holds the logical point. */
  function hitButton(x, y) {
    if (x >= SUBMIT_BUTTON.x && x <= SUBMIT_BUTTON.x + SUBMIT_BUTTON.width && y >= SUBMIT_BUTTON.y && y <= SUBMIT_BUTTON.y + SUBMIT_BUTTON.height) return 'submit';
    if (x >= CLEAR_BUTTON.x && x <= CLEAR_BUTTON.x + CLEAR_BUTTON.width && y >= CLEAR_BUTTON.y && y <= CLEAR_BUTTON.y + CLEAR_BUTTON.height) return 'clear';
    return null;
  }

  function drawSky(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of stars) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(state.elapsed * 0.8 + star.phase));
      ctx.globalAlpha = twinkle * 0.8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon, for depth behind the rain.
    ctx.fillStyle = '#f4e9c8';
    ctx.beginPath();
    ctx.arc(1140, 92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.beginPath();
    ctx.arc(1152, 84, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGround() {
    ctx.save();
    ctx.shadowColor = PALETTE.groundGlow;
    ctx.shadowBlur = 18;
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 4);
    ctx.restore();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('GROUND — a letter landing here costs a life', FIELD.width - 16, FIELD.groundY - 8);
  }

  function drawLetterTile(letter, elapsed) {
    const sway = Math.sin(elapsed * 1.6 + letter.phase) * 9;
    const x = letter.x + sway;
    const y = letter.y;
    const half = LETTER.size / 2;
    const nearGround = y > FIELD.groundY - 130;
    ctx.save();
    if (nearGround) {
      const pulse = 0.55 + 0.45 * Math.sin(elapsed * 10);
      ctx.shadowColor = 'rgba(255, 90, 70, 0.9)';
      ctx.shadowBlur = 14 * pulse;
    }
    ctx.fillStyle = letter.bonus ? PALETTE.bonusTile : nearGround ? PALETTE.dangerTile : PALETTE.tile;
    roundRect(ctx, x - half, y - half, LETTER.size, LETTER.size, 9);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = letter.bonus ? PALETTE.bonusEdge : PALETTE.tileEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x - half, y - half, LETTER.size, LETTER.size, 9);
    ctx.stroke();
    ctx.fillStyle = letter.bonus ? PALETTE.bonusText : PALETTE.tileText;
    ctx.font = `800 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter.ch.toUpperCase(), x, y + 1);
    ctx.textBaseline = 'alphabetic';
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(10, 6, 28, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.hudHeight);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}`, 20, 42);
    if (state.combo > 1) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `800 22px ${FONT}`;
      ctx.fillText(`COMBO x${Math.min(state.combo, 5)}`, 230, 40);
    }
    // Timer, centre.
    ctx.fillStyle = state.timeLeft <= 15 ? PALETTE.bad : PALETTE.text;
    ctx.font = `800 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(formatTime(state.timeLeft), FIELD.width / 2, 42);
    const barWidth = 220;
    const barX = FIELD.width / 2 - barWidth / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, barX, 52, barWidth, 6, 3);
    ctx.fill();
    ctx.fillStyle = state.timeLeft <= 15 ? PALETTE.bad : PALETTE.accent;
    roundRect(ctx, barX, 52, barWidth * (state.timeLeft / 120), 6, 3);
    ctx.fill();
    // Lives, right.
    ctx.textAlign = 'right';
    ctx.font = `800 26px ${FONT}`;
    ctx.fillStyle = PALETTE.pink;
    ctx.fillText('♥'.repeat(state.lives) + '♡'.repeat(3 - state.lives), FIELD.width - 20, 42);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText(`LEVEL ${state.level}   BEST ${Math.max(best, state.score).toLocaleString('en-US')}`, FIELD.width - 20, 62);
    ctx.textAlign = 'left';
  }

  function drawBonusStrip(state) {
    const y = 76;
    ctx.fillStyle = 'rgba(10, 6, 28, 0.45)';
    roundRect(ctx, 20, y, FIELD.width - 40, 40, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `800 17px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('BONUS WORD', 36, y + 26);
    // Progress: letters the tray already holds, in bonus-word order.
    const tray = state.tray.join('');
    let matched = 0;
    while (matched < state.bonusWord.length && matched < tray.length && tray[matched] === state.bonusWord[matched]) matched += 1;
    const startX = 190;
    for (let index = 0; index < state.bonusWord.length; index += 1) {
      const x = startX + index * 34;
      ctx.fillStyle = index < matched ? PALETTE.gold : 'rgba(255,255,255,0.16)';
      roundRect(ctx, x, y + 6, 28, 28, 6);
      ctx.fill();
      ctx.fillStyle = index < matched ? '#4a2c00' : PALETTE.muted;
      ctx.font = `800 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.bonusWord[index].toUpperCase(), x + 14, y + 27);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 17px ${FONT}`;
    const labelX = startX + state.bonusWord.length * 34 + 16;
    ctx.fillText(`— spell it for +150`, labelX, y + 26);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('gold tiles are bonus letters', FIELD.width - 36, y + 26);
    ctx.textAlign = 'left';
  }

  function drawTray(state) {
    ctx.fillStyle = 'rgba(10, 6, 28, 0.55)';
    ctx.fillRect(0, FIELD.height - 104, FIELD.width, 104);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('YOUR TRAY — ENTER submits · BACKSPACE takes one back · C clears', 20, FIELD.height - 18);
    for (let index = 0; index < TRAY_MAX; index += 1) {
      const x = TRAY_X + index * (SLOT + SLOT_GAP);
      ctx.fillStyle = PALETTE.traySlot;
      roundRect(ctx, x, TRAY_Y, SLOT, SLOT, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.trayEdge;
      ctx.lineWidth = 1.5;
      roundRect(ctx, x, TRAY_Y, SLOT, SLOT, 8);
      ctx.stroke();
      if (index < state.tray.length) {
        ctx.fillStyle = PALETTE.tile;
        roundRect(ctx, x + 2, TRAY_Y + 2, SLOT - 4, SLOT - 4, 7);
        ctx.fill();
        ctx.fillStyle = PALETTE.tileText;
        ctx.font = `800 28px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(state.tray[index].toUpperCase(), x + SLOT / 2, TRAY_Y + 36);
      }
    }
    // Buttons.
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(ctx, CLEAR_BUTTON.x, CLEAR_BUTTON.y, CLEAR_BUTTON.width, CLEAR_BUTTON.height, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('CLEAR (C)', CLEAR_BUTTON.x + CLEAR_BUTTON.width / 2, CLEAR_BUTTON.y + 36);
    ctx.fillStyle = '#1f7a4d';
    roundRect(ctx, SUBMIT_BUTTON.x, SUBMIT_BUTTON.y, SUBMIT_BUTTON.width, SUBMIT_BUTTON.height, 10);
    ctx.fill();
    ctx.fillStyle = '#eafff2';
    ctx.fillText('SUBMIT ⏎', SUBMIT_BUTTON.x + SUBMIT_BUTTON.width / 2, SUBMIT_BUTTON.y + 36);
    ctx.textAlign = 'left';
  }

  function drawFeedback(state) {
    if (state.feedback.text === '') return;
    const remaining = state.feedback.until - state.elapsed;
    if (remaining <= 0) return;
    const alpha = Math.min(1, remaining / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = state.feedback.kind === 'good' ? PALETTE.good : PALETTE.bad;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 12;
    ctx.fillText(state.feedback.text, FIELD.width / 2, 330);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(12, 7, 32, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `900 96px ${FONT}`;
    ctx.shadowColor = 'rgba(255, 211, 77, 0.45)';
    ctx.shadowBlur = 32;
    ctx.fillText('LETTERFALL', FIELD.width / 2, 150);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText('Catch the rain. Spell the words. Beat the clock.', FIELD.width / 2, 196);
    // How-to-play panel.
    const panel = { x: 190, y: 228, width: 900, height: 330 };
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `800 24px ${FONT}`;
    ctx.fillText('HOW TO PLAY', FIELD.width / 2, panel.y + 40);
    const rules = [
      'Letters rain from the sky — press A–Z or click a letter to catch it.',
      'Caught letters land in your tray. ENTER submits your word (3+ letters).',
      'Real words score 10 points a letter; every word in a row raises the combo.',
      'Gold tiles spell the BONUS WORD — finish it for +150.',
      'A letter that hits the ground costs a life. You have 3. The round is 120 seconds.',
      'The twist: you do not choose the letters — the rain does. Catch fast, spell smart.',
    ];
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 21px ${FONT}`;
    rules.forEach((rule, index) => {
      ctx.fillText(rule, FIELD.width / 2, panel.y + 82 + index * 36);
    });
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText('A–Z catch  ·  ENTER submit  ·  BACKSPACE undo  ·  C clear  ·  P pause  ·  M mute', FIELD.width / 2, panel.y + 82 + rules.length * 36 + 8);
    // Start prompt, blinking.
    const blink = Math.sin(state.elapsed * 4) > -0.2;
    if (blink) {
      ctx.fillStyle = PALETTE.good;
      ctx.font = `800 30px ${FONT}`;
      ctx.fillText('PRESS SPACE OR CLICK TO PLAY', FIELD.width / 2, 636);
    }
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `700 20px ${FONT}`;
      ctx.fillText(`Best score: ${best.toLocaleString('en-US')}`, FIELD.width / 2, 672);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(12, 7, 32, 0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 64px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 340);
    ctx.font = `600 24px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P or click to keep playing', FIELD.width / 2, 388);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(12, 7, 32, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const panel = { x: 290, y: 96, width: 700, height: 500 };
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = state.overReason === 'time' ? PALETTE.gold : PALETTE.bad;
    ctx.font = `900 58px ${FONT}`;
    ctx.fillText(state.overReason === 'time' ? "TIME'S UP!" : 'OUT OF LIVES!', FIELD.width / 2, panel.y + 78);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(`Final score: ${state.score.toLocaleString('en-US')}`, FIELD.width / 2, panel.y + 132);
    const attempts = state.validWords + state.invalidWords;
    const accuracy = attempts === 0 ? 100 : Math.round((state.validWords / attempts) * 100);
    const rows = [
      ['Words found', `${state.validWords}`],
      ['Best word', state.bestWord === '' ? '—' : `${state.bestWord.toUpperCase()} (+${state.bestWordPoints})`],
      ['Best combo', `x${Math.min(state.bestCombo, 5)}`],
      ['Word accuracy', `${accuracy}%`],
      ['Letters caught / lost', `${state.lettersCaught} / ${state.lettersMissed}`],
      ['Best score', `${Math.max(best, state.score).toLocaleString('en-US')}`],
    ];
    ctx.font = `600 23px ${FONT}`;
    rows.forEach((row, index) => {
      const y = panel.y + 182 + index * 40;
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'left';
      ctx.fillText(row[0], panel.x + 60, y);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'right';
      ctx.fillText(row[1], panel.x + panel.width - 60, y);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.good;
    ctx.font = `800 26px ${FONT}`;
    const blink = Math.sin(state.elapsed * 4) > -0.2;
    if (blink) ctx.fillText('PRESS SPACE TO PLAY AGAIN', FIELD.width / 2, panel.y + 452);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    drawSky(state);
    if (screen === SCREEN_TITLE) {
      for (const letter of state.letters) if (letter.active) drawLetterTile(letter, state.elapsed);
      drawGround();
      drawTitle(state, best);
      return;
    }
    for (const letter of state.letters) if (letter.active) drawLetterTile(letter, state.elapsed);
    drawGround();
    drawHud(state, best);
    drawBonusStrip(state);
    drawTray(state);
    drawFeedback(state);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, toLogical, hitButton };
}

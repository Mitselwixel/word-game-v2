// Keyboard and pointer input. Letter keys and clicks are queued as catches and
// taken once by the loop, so a press between two frames is never lost and
// never counted twice. One-shot presses (start, pause, submit, clear, mute)
// are queued as bit flags the same way.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SUBMIT = 4;
export const ACTION_CLEAR = 8;
export const ACTION_BACKSPACE = 16;
export const ACTION_MUTE = 32;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const SUBMIT = new Set(['Enter', 'NumpadEnter']);
const CLEAR = new Set(['KeyC', 'Delete']);
const BACKSPACE = new Set(['Backspace']);
const MUTE = new Set(['KeyM']);

/** `toLogical` maps a pointer event's client coords onto the field. */
export function createInput(canvas, toLogical, onButton) {
  let actions = 0;
  const catches = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (event.code.startsWith('Key') && event.code.length === 4) {
      const letter = event.code.slice(3).toLowerCase();
      if (!event.repeat) catches.push(letter);
      event.preventDefault();
      return;
    }
    if (SUBMIT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SUBMIT;
    } else if (CLEAR.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CLEAR;
    } else if (BACKSPACE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else {
      return;
    }
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    const button = onButton(point.x, point.y);
    if (button === 'submit') actions |= ACTION_SUBMIT;
    else if (button === 'clear') actions |= ACTION_CLEAR;
    else clicks.push(point);
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Letters queued to catch, oldest first; drains the queue. */
    takeCatches() {
      return catches.splice(0, catches.length);
    },
    /** Click points (logical coords) that hit no button; drains the queue. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}

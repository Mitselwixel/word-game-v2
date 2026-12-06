// LETTERFALL v3 — input: tap-to-select, Motion drag-to-select, buttons, keys.
export function attachInput(opts) {
  const { boardEl, tileByEl, onTap, onSubmit, onClear, onPause, onStart, onRestart, buttons } = opts;

  // Tap detection (pointerdown/up with a small movement threshold) so a
  // drag does not also count as a tap.
  let downX = 0, downY = 0, downT = 0, downTileEl = null;
  boardEl.addEventListener('pointerdown', (e) => {
    const tEl = e.target && e.target.closest ? e.target.closest('.tile') : null;
    downTileEl = tEl;
    downX = e.clientX; downY = e.clientY; downT = Date.now();
  });
  boardEl.addEventListener('pointerup', (e) => {
    if (!downTileEl) return;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    const dt = Date.now() - downT;
    const tEl = downTileEl;
    downTileEl = null;
    if (moved < 12 && dt < 600) {
      const tile = tileByEl(tEl);
      if (tile) onTap(tile);
    }
  });
  boardEl.addEventListener('pointercancel', () => { downTileEl = null; });

  const b = buttons || {};
  if (b.submitBtn) b.submitBtn.addEventListener('click', onSubmit);
  if (b.clearBtn) b.clearBtn.addEventListener('click', onClear);
  if (b.pauseBtn) b.pauseBtn.addEventListener('click', onPause);
  if (b.startBtn) b.startBtn.addEventListener('click', onStart);
  if (b.restartBtn) b.restartBtn.addEventListener('click', onRestart);
  if (b.againBtn) b.againBtn.addEventListener('click', onRestart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { onSubmit(); }
    else if (e.key === 'Escape' || e.key === 'Backspace') { onClear(); }
    else if (e.key === 'p' || e.key === 'P') { onPause(); }
  });
}

// Motion drag on a landed tile: dragging selects the tile, dragging across
// other tiles selects them too, and the tile springs back to its slot on
// release (dragSnapToOrigin). Click selection keeps working via attachInput.
export function attachTileDrag(tileEl, constraintEl, handlers) {
  const M = window.Motion;
  if (!M || typeof M.drag !== 'function') return;
  try {
    M.drag(tileEl, {
      dragConstraints: constraintEl || undefined,
      dragElastic: 0.15,
      dragSnapToOrigin: true,
      onDragStart: () => {
        const t = handlers.tileByEl(tileEl);
        if (t) handlers.onSelectTile(t);
      },
      onDrag: (e, info) => {
        const pt = info && info.point
          ? info.point
          : (e && e.clientX != null ? { x: e.clientX, y: e.clientY } : null);
        if (!pt) return;
        const under = document.elementFromPoint(pt.x, pt.y);
        const tEl = under && under.closest ? under.closest('.tile') : null;
        if (tEl && tEl !== tileEl) {
          const t = handlers.tileByEl(tEl);
          if (t) handlers.onSelectTile(t);
        }
      },
      onDragEnd: () => {
        // dragSnapToOrigin animates the tile back; make sure it settles.
        if (typeof M.animate === 'function') {
          M.animate(tileEl, { x: 0, y: 0 }, { type: 'spring', stiffness: 350, damping: 22 });
        }
      },
    });
  } catch (err) {
    // Drag unavailable (older Motion build, etc.) — tap-to-select still works.
    if (window.console) console.warn('tile drag unavailable:', err && err.message);
  }
}

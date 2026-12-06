// LETTERFALL v3 — tiny WebAudio bleeps. No audio files, no network.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when) {
  try {
    const a = ac();
    if (!a) return;
    const t0 = a.currentTime + (when || 0);
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch (e) { /* audio is best-effort */ }
}

export const sfx = {
  select() { tone(660, 0.06, 'triangle', 0.1); },
  land() { tone(220, 0.04, 'sine', 0.04); },
  valid() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.13, i * 0.07)); },
  invalid() { tone(170, 0.18, 'sawtooth', 0.07); },
  level() { [523, 784].forEach((f, i) => tone(f, 0.1, 'sine', 0.11, i * 0.06)); },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, i * 0.12)); },
};

// Tiny WebAudio sound effects, synthesized in code — no sound files, no
// network. The AudioContext is created lazily on the first user gesture, so
// the game stays silent until the player interacts, and M toggles mute.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context === null) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass === undefined) return null;
      context = new AudioContextClass();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(frequency, duration, type, gainValue, delay) {
    if (muted) return;
    const audio = ensureContext();
    if (audio === null) return;
    const start = audio.currentTime + (delay || 0);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** Unlock audio on a gesture; safe to call on every start. */
    unlock() {
      ensureContext();
    },
    catchLetter() {
      tone(660, 0.09, 'sine', 0.12, 0);
    },
    invalid() {
      tone(150, 0.22, 'sawtooth', 0.08, 0);
      tone(110, 0.25, 'sawtooth', 0.07, 0.05);
    },
    scoreWord() {
      tone(523, 0.1, 'triangle', 0.14, 0);
      tone(659, 0.1, 'triangle', 0.14, 0.07);
      tone(784, 0.16, 'triangle', 0.14, 0.14);
    },
    bonusWord() {
      tone(523, 0.12, 'triangle', 0.15, 0);
      tone(659, 0.12, 'triangle', 0.15, 0.09);
      tone(784, 0.12, 'triangle', 0.15, 0.18);
      tone(1047, 0.24, 'triangle', 0.15, 0.27);
    },
    lifeLost() {
      tone(220, 0.18, 'sine', 0.14, 0);
      tone(98, 0.3, 'sine', 0.16, 0.1);
    },
    levelUp() {
      tone(440, 0.1, 'square', 0.06, 0);
      tone(587, 0.14, 'square', 0.06, 0.08);
    },
    gameOver() {
      tone(392, 0.2, 'triangle', 0.13, 0);
      tone(330, 0.2, 'triangle', 0.13, 0.18);
      tone(262, 0.4, 'triangle', 0.13, 0.36);
    },
  };
}

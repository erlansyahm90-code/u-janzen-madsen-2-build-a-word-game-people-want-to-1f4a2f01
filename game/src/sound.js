// sound.js — the press's little noises, synthesized with WebAudio.
// No audio files: a type-block clack for keypresses, a low thunk for a
// rejected word, a rising chime for an accepted shrink and a short
// fanfare when a chain is banked. The context wakes on first touch,
// as browsers require, and stays silent if audio is unavailable.

let ctx = null;

function wake() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, at, dur, type = 'triangle', gain = 0.08) {
  const ac = wake();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sound = {
  unlock() {
    wake();
  },
  clack() {
    tone(660 + Math.random() * 120, 0, 0.05, 'square', 0.03);
  },
  thunk() {
    tone(140, 0, 0.16, 'sawtooth', 0.06);
    tone(90, 0.02, 0.18, 'sine', 0.08);
  },
  chime(step = 1) {
    const base = 420 + Math.min(step, 8) * 40;
    tone(base, 0, 0.12, 'triangle', 0.07);
    tone(base * 1.25, 0.07, 0.14, 'triangle', 0.07);
    tone(base * 1.5, 0.14, 0.2, 'triangle', 0.06);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.07));
  },
};

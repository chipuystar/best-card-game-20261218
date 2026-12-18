// audio.js — tiny WebAudio synth: gamelan-ish plucks, coin chimes and
// battle thumps, all generated. No audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One plucked note: triangle wave with a fast decay, plus a soft
// octave shimmer — close enough to a bonang kettle for a night market.
function pluck(freq, when, length = 0.35, gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  for (const [mult, level] of [[1, gain], [2, gain * 0.35], [3.01, gain * 0.12]]) {
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq * mult;
    env.gain.setValueAtTime(level, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(env).connect(ac.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }
}

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export const sfx = {
  select() { pluck(SCALE[4], 0, 0.18, 0.08); },
  play(suitIndex = 0) { pluck(SCALE[suitIndex % SCALE.length], 0, 0.4, 0.18); pluck(SCALE[(suitIndex + 2) % SCALE.length], 0.07, 0.4, 0.12); },
  coin() { pluck(1318.5, 0, 0.22, 0.1); pluck(1760, 0.08, 0.3, 0.1); },
  draw() { pluck(SCALE[2], 0, 0.2, 0.08); },
  battle(win) {
    pluck(win ? SCALE[5] : SCALE[1], 0, 0.5, 0.2);
    pluck(win ? SCALE[7] : SCALE[0], 0.12, 0.6, 0.18);
  },
  hurt() { pluck(130.81, 0, 0.55, 0.22); },
  fanfare() { [0, 2, 4, 5, 7].forEach((n, i) => pluck(SCALE[n], i * 0.13, 0.7, 0.18)); },
  dirge() { [4, 3, 2, 0].forEach((n, i) => pluck(SCALE[n] / 2, i * 0.22, 0.8, 0.16)); },
};

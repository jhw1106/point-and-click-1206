// audio.js — tiny WebAudio synth for Emberwick Light.
// Wind, fire crackle, clicks and a small win arpeggio, all generated:
// no audio files, so the game stays offline and self-contained.

let ctx = null;
let windGain = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // wind: looped noise through a low-pass filter, breathing slowly
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filt = ctx.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.value = 320;
  windGain = ctx.createGain();
  windGain.gain.value = 0.05;
  src.connect(filt).connect(windGain).connect(ctx.destination);
  src.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(windGain.gain);
  lfo.start();
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function setMuted(m) {
  muted = m;
  if (windGain) windGain.gain.value = m ? 0 : 0.05;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, vol, when = 0) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export function clickSound() {
  blip(660, 0.07, 'triangle', 0.12);
}

export function pickupSound() {
  blip(880, 0.09, 'sine', 0.14);
  blip(1320, 0.12, 'sine', 0.1, 0.07);
}

export function errorSound() {
  blip(180, 0.14, 'sawtooth', 0.06);
}

export function winSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => blip(f, 0.5, 'sine', 0.12, i * 0.12));
}

// Occasional fire crackle while in the cottage.
export function crackle() {
  if (muted || !ctx || Math.random() > 0.12) return;
  const t0 = ctx.currentTime;
  const len = ctx.sampleRate * 0.05;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  g.gain.value = 0.05 + Math.random() * 0.06;
  src.connect(g).connect(ctx.destination);
  src.start(t0);
}

// audio.js — tiny WebAudio synth for Emberwick Light.
// Wind, rain, distant thunder, fire crackle, clicks and a small win
// arpeggio, all generated: no audio files, so the game stays offline
// and self-contained.

let ctx = null;
let windGain = null;
let rainGain = null;
let muted = false;

function noiseBuffer(seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // wind: looped noise through a low-pass filter, breathing slowly
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(2);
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
  // rain: looped noise through a band-pass, pattering softly
  const rain = ctx.createBufferSource();
  rain.buffer = noiseBuffer(2);
  rain.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 1600;
  band.Q.value = 0.6;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.018;
  rain.connect(band).connect(rainGain).connect(ctx.destination);
  rain.start();
  const rainLfo = ctx.createOscillator();
  rainLfo.frequency.value = 0.11;
  const rainLfoGain = ctx.createGain();
  rainLfoGain.gain.value = 0.007;
  rainLfo.connect(rainLfoGain).connect(rainGain.gain);
  rainLfo.start();
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function setMuted(m) {
  muted = m;
  if (windGain) windGain.gain.value = m ? 0 : 0.05;
  if (rainGain) rainGain.gain.value = m ? 0 : 0.018;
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

// Soft two-note chime when a puzzle step completes.
export function stepChime() {
  blip(1046.5, 0.9, 'sine', 0.07);
  blip(1567.98, 1.1, 'sine', 0.05, 0.12);
}

// Distant thunder: a low rumble that swells and fades, twice.
export function thunder() {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime;
  for (const [when, vol] of [[0, 0.22], [0.7, 0.12]]) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(2.5);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 100;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0 + when);
    g.gain.exponentialRampToValueAtTime(vol, t0 + when + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + when + 2.2);
    src.connect(filt).connect(g).connect(ctx.destination);
    src.start(t0 + when);
    src.stop(t0 + when + 2.5);
  }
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

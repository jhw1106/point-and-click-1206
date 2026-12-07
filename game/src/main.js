// main.js — Emberwick Light: boot, loop, input and the win screen.
// A small point-and-click adventure: Mara the lighthouse keeper must
// light the great lamp before a storm-tossed ship reaches the rocks.

import { drawDialogue, dialogueHit } from './dialogue.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { paintCottage, paintCliff, paintHotspots, paintLampRoom, paintTitle } from './scenes.js';
import { applyShot } from './shots.js';
import { clickSound, crackle, errorSound, isMuted, pickupSound, setMuted, stepChime, thunder, unlockAudio, winSound } from './audio.js';
import { advanceDlg, allShells, freshState, hotspotsFor, say, takeItem, useItemOn, WIN_LINES } from './world.js';
import { roundRect } from './paint.js';

const W = 1280;
const H = 720;
const FLOOR_Y = 500;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let S = freshState();
let shotMode = null;

function refreshHotspots() {
  S.hotspots = hotspotsFor(S);
}

// ---- walking: Mara walks to a hotspot, then its action fires ----

function walkTo(x, pending) {
  S.mara.tx = Math.max(60, Math.min(W - 60, x));
  S.mara.pending = pending;
}

function updateWalk(dt) {
  const m = S.mara;
  const dx = m.tx - m.x;
  if (Math.abs(dx) > 4) {
    const step = Math.sign(dx) * 300 * dt;
    m.x += Math.abs(step) > Math.abs(dx) ? dx : step;
    m.facing = Math.sign(dx);
    m.walkPhase += dt * 12;
  } else if (m.pending) {
    const p = m.pending;
    m.pending = null;
    m.walkPhase = 0;
    if (p.type === 'hotspot') p.h.action(S);
    else if (p.type === 'use') useItemOn(S, p.item, p.hotId);
    refreshHotspots();
  }
}

// ---- input ----

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

function hotspotAt(x, y) {
  for (const h of S.hotspots) {
    if (!h.enabled(S)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function winButtonRect() {
  return { x: W / 2 - 130, y: 560, w: 260, h: 56 };
}

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toGameCoords(e);
  if (S.screen !== 'play') {
    canvas.style.cursor = 'pointer';
    return;
  }
  const h = hotspotAt(x, y);
  S.hover = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const { x, y } = toGameCoords(e);
  if (S.screen === 'title') {
    S.screen = 'play';
    refreshHotspots();
    say(S, 'Mara', 'Evening already, the storm coming in fast, and that ship out there running for the harbour with our lamp dark as a cellar. Tobin will know where to start — he always does.');
    clickSound();
    return;
  }
  if (S.screen === 'win') {
    const b = winButtonRect();
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      S = freshState();
      S.screen = 'play';
      refreshHotspots();
      say(S, 'Mara', 'Another evening, another storm. The lamp is dark again — but now I know the way.');
    }
    return;
  }
  // dialogue open: any click advances it
  if (S.dlg) {
    advanceDlg(S);
    clickSound();
    return;
  }
  // inventory: null = outside the strip (fall through to the world),
  // undefined = inside the strip but not on a slot (swallow the click)
  const hit = inventoryHit(S, x, y);
  if (hit !== null) {
    if (hit) {
      S.selected = S.selected === hit ? null : hit;
      clickSound();
    }
    return;
  }
  // hotspot
  const h = hotspotAt(x, y);
  if (h) {
    if (S.selected) {
      const item = S.selected;
      walkTo(h.x + h.w / 2, { type: 'use', item, hotId: h.id });
    } else {
      walkTo(h.x + h.w / 2, { type: 'hotspot', h });
    }
    return;
  }
  // empty floor: just walk there
  if (y < 640) walkTo(x, null);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    setMuted(!isMuted());
    S.muted = isMuted();
  }
  if (e.key === 'Escape') S.selected = null;
});

// ---- rendering ----

function drawWinOverlay(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,18,0.55)';
  ctx.fillRect(0, 0, W, 320);
  // Painted title treatment: the game's name in letterspaced gold
  // capitals, flanked by thin rules, above the headline.
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px Georgia, serif';
  const title = 'E M B E R W I C K   L I G H T';
  const tw = ctx.measureText(title).width;
  ctx.fillStyle = '#c9a25e';
  ctx.fillText(title, W / 2, 46);
  ctx.strokeStyle = 'rgba(201,162,94,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - tw / 2 - 96, 40);
  ctx.lineTo(W / 2 - tw / 2 - 18, 40);
  ctx.moveTo(W / 2 + tw / 2 + 18, 40);
  ctx.lineTo(W / 2 + tw / 2 + 96, 40);
  ctx.stroke();
  ctx.fillStyle = '#f2e8c8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The light holds.', W / 2, 84);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#d9c9a3';
  WIN_LINES.forEach((ln, i) => ctx.fillText(ln, W / 2, 132 + i * 32));
  if (allShells(S)) {
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('All three storm shells found — the lighthouse keeps its luck.', W / 2, 228);
  }
  const b = winButtonRect();
  ctx.fillStyle = '#a63a2e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#f2e8c8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again', W / 2, b.y + 35);
  ctx.restore();
}

function render(t) {
  ctx.clearRect(0, 0, W, H);
  if (S.screen === 'title') {
    paintTitle(ctx, t);
    return;
  }
  if (S.scene === 'cottage') paintCottage(ctx, S, t);
  else if (S.scene === 'cliff') paintCliff(ctx, S, t);
  else paintLampRoom(ctx, S, t);
  paintHotspots(ctx, S, t);
  drawDialogue(ctx, S);
  drawInventory(ctx, S);
  if (S.screen === 'win') drawWinOverlay(t);
}

// ---- boot ----

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  S.time += dt;
  if (S.screen === 'play') {
    updateWalk(dt);
    if (S.scene === 'cottage') crackle();
    // distant thunder, now and then, out in the storm
    if ((S.scene === 'cottage' || S.scene === 'cliff') && Math.random() < dt * 0.02) thunder();
  }
  render(S.time);
  requestAnimationFrame(frame);
}

function boot() {
  const params = new URLSearchParams(location.search);
  shotMode = params.get('shot');
  S.muted = isMuted();
  refreshHotspots();
  if (shotMode) {
    // deterministic single frame for screenshots
    applyShot(S, shotMode);
    refreshHotspots();
    render(S.time);
    document.title = `Emberwick Light — shot ${shotMode}`;
  } else {
    requestAnimationFrame(frame);
  }
}

// Sounds that depend on state changes (pickup chime, win fanfare):
// main.js watches the flags each frame instead of wiring every action.
let lastInvCount = 0;
let lastLit = false;
let lastSteps = { chestOpen: false, shutterOiled: false, lensClean: false, oilFilled: false, shellCottage: false, shellCliff: false, shellLamp: false };
setInterval(() => {
  if (shotMode) return;
  if (S.inv.length > lastInvCount) pickupSound();
  lastInvCount = S.inv.length;
  // a soft chime when a puzzle step completes (the lamp itself gets the win fanfare)
  for (const k of Object.keys(lastSteps)) {
    if (S.flags[k] && !lastSteps[k]) stepChime();
    lastSteps[k] = S.flags[k];
  }
  if (S.flags.lampLit && !lastLit) winSound();
  lastLit = S.flags.lampLit;
}, 200);

boot();

// Exposed for headless play-testing: window.EMBERWICK.state etc.
window.EMBERWICK = {
  get state() {
    return S;
  },
  version: '1.5.0',
};

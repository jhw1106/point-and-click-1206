// inventory.js — the inventory strip at the bottom of the screen.
// Items are painted icons; click one to select it, then click the world
// to use it. The strip is always visible, so the player can see at a
// glance what Mara carries.

import { drawShell, roundRect } from './paint.js';
import { ITEMS, shellCount } from './world.js';

const W = 1280;
const STRIP = { x: 0, y: 648, w: 1280, h: 72 };
const SLOT = 56;

export function drawIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  if (id === 'key') {
    ctx.strokeStyle = '#c9a25e';
    ctx.fillStyle = '#c9a25e';
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1206';
    ctx.fill();
    ctx.lineWidth = s * 0.12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.16);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.16);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#2c4a5a';
    roundRect(ctx, -s * 0.3, -s * 0.2, s * 0.6, s * 0.42, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#c9a25e';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.2);
    ctx.lineTo(-s * 0.02, -s * 0.38);
    ctx.lineTo(s * 0.06, -s * 0.38);
    ctx.lineTo(s * 0.14, -s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a25e';
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.1);
    ctx.lineTo(s * 0.44, -s * 0.3);
    ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#b8c4c9';
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, s * 0.18);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.34, s * 0.3, -s * 0.2);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.05, s * 0.3, s * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,110,120,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.05);
    ctx.quadraticCurveTo(0, -s * 0.2, s * 0.24, -s * 0.08);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#b3372a';
    roundRect(ctx, -s * 0.36, -s * 0.26, s * 0.72, s * 0.52, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#f2e8c8';
    ctx.fillRect(-s * 0.36, -s * 0.26, s * 0.72, s * 0.14);
    ctx.fillStyle = '#f2e8c8';
    ctx.fillRect(-s * 0.3, -s * 0.08, s * 0.1, s * 0.3);
    ctx.fillRect(-s * 0.1, -s * 0.08, s * 0.1, s * 0.3);
    ctx.fillRect(s * 0.1, -s * 0.08, s * 0.1, s * 0.3);
    ctx.fillStyle = '#8a2f24';
    ctx.fillRect(-s * 0.3, -s * 0.1, s * 0.1, s * 0.06);
    ctx.fillRect(-s * 0.1, -s * 0.1, s * 0.1, s * 0.06);
    ctx.fillRect(s * 0.1, -s * 0.1, s * 0.1, s * 0.06);
  }
  ctx.restore();
}

export function slotRect(i) {
  return { x: 24 + i * (SLOT + 10), y: STRIP.y + 8, w: SLOT, h: SLOT };
}

export function drawInventory(ctx, S) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,8,3,0.92)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STRIP.y);
  ctx.lineTo(W, STRIP.y);
  ctx.stroke();
  ctx.restore();
  // slots: empty slots are a dashed whisper, filled ones a solid
  // warm frame, the selected one bright gold
  ctx.save();
  for (let i = 0; i < Math.max(4, S.inv.length); i++) {
    const r = slotRect(i);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (!S.inv[i]) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(201,162,94,0.3)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = S.selected === S.inv[i] ? '#ffd98a' : 'rgba(201,162,94,0.5)';
      ctx.lineWidth = S.selected === S.inv[i] ? 3 : 1.5;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
      drawIcon(ctx, S.inv[i], r.x + r.w / 2, r.y + r.h / 2, 44);
    }
  }
  // item name / hint
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#e8ddba';
  const hintX = 24 + 4 * (SLOT + 10) + 16;
  if (S.selected) {
    const item = ITEMS[S.selected];
    ctx.fillText(`${item.name} — ${item.blurb}  Click something in the world to use it.`, hintX, STRIP.y + 42);
  } else if (S.inv.length === 0) {
    ctx.fillText('Nothing carried yet. Click things in the room to pick them up.', hintX, STRIP.y + 42);
  } else {
    ctx.fillText('Click an item to select it, then click the world to use it.', hintX, STRIP.y + 42);
  }
  // storm-shell counter (right side of the strip): an optional side-quest,
  // three shells hidden around the lighthouse, one in each place.
  // It sits in its own pill, so the count reads at a glance.
  const shells = shellCount(S);
  ctx.fillStyle = shells === 3 ? 'rgba(255,217,138,0.22)' : 'rgba(255,217,138,0.08)';
  roundRect(ctx, 944, STRIP.y + 10, 144, 52, 10);
  ctx.fill();
  ctx.strokeStyle = shells === 3 ? '#ffd98a' : '#c9a25e';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 944, STRIP.y + 10, 144, 52, 10);
  ctx.stroke();
  drawShell(ctx, 968, STRIP.y + 36, 18, S.time);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = shells === 3 ? '#ffd98a' : '#e8ddba';
  ctx.fillText(`Shells ${shells}/3`, 992, STRIP.y + 42);
  // sound toggle (top-right of the strip)
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c9b98a';
  ctx.fillText(S.muted ? 'sound: off (M)' : 'sound: on (M)', 1150, STRIP.y + 42);
  ctx.restore();
}

export function inventoryHit(S, x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.h) return null;
  for (let i = 0; i < S.inv.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return S.inv[i];
  }
  return undefined; // inside strip but not on a slot
}

// dialogue.js — the dialogue bar: speaker, wrapped lines, typewriter.
// Drawn on the canvas so screenshots capture the words.

import { roundRect } from './paint.js';

const BAR = { x: 90, y: 508, w: 1100, h: 128 };

// Wrap text to fit the bar, at most 3 lines.
function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export function drawDialogue(ctx, S) {
  if (!S.dlg) return;
  const { speaker, text } = S.dlg;
  ctx.save();
  // panel
  ctx.fillStyle = 'rgba(16,10,4,0.88)';
  roundRect(ctx, BAR.x, BAR.y, BAR.w, BAR.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 2;
  roundRect(ctx, BAR.x, BAR.y, BAR.w, BAR.h, 12);
  ctx.stroke();
  // speaker tag
  ctx.font = 'bold 17px Georgia, serif';
  const tw = ctx.measureText(speaker).width;
  ctx.fillStyle = '#a63a2e';
  roundRect(ctx, BAR.x + 18, BAR.y - 14, tw + 24, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f2e8c8';
  ctx.fillText(speaker, BAR.x + 30, BAR.y + 5);
  // text
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2e8c8';
  const lines = wrap(ctx, text, BAR.w - 60);
  lines.forEach((ln, i) => ctx.fillText(ln, BAR.x + 30, BAR.y + 44 + i * 26));
  // continue hint
  if (S.dlg.queue.length > 0) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#c9b98a';
    ctx.fillText('click to continue ▼', BAR.x + BAR.w - 170, BAR.y + BAR.h - 14);
  }
  ctx.restore();
}

export function dialogueHit(S, x, y) {
  return !!S.dlg && x >= BAR.x && x <= BAR.x + BAR.w && y >= BAR.y && y <= BAR.y + BAR.h;
}

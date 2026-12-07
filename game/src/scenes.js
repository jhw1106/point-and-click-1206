// scenes.js — the two painted rooms of Emberwick Light.
// Each scene is drawn fresh every frame from the game state, so the
// screenshots are real renders of the game's own code.

import { drawCat, drawLens, drawMara, drawShell, drawTobin, flame, glint, glow, roundRect, rgrad, shadow, vgrad } from './paint.js';

const W = 1280;
const H = 720;
const FLOOR = 500;

// Deterministic pseudo-random from an index (stable across frames).
function prand(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ---- shared bits ----

function rain(ctx, x0, y0, w, h, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180,200,220,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const rx = x0 + prand(i) * w;
    const ry = y0 + ((prand(i + 50) * h + t * 260) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 14);
    ctx.stroke();
  }
  ctx.restore();
}

// Stormy sea with the lighthouse and the ship, seen through a window.
// `lit` true: the ship has turned away from the rocks, sails full.
function seaView(ctx, x, y, w, h, t, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  // dusk sky
  vgrad(ctx, x, y, w, h * 0.55, [[0, '#1d2b45'], [1, '#4a5a74']]);
  // storm clouds drifting slowly across the sky
  ctx.fillStyle = 'rgba(14,20,32,0.55)';
  for (let i = 0; i < 3; i++) {
    const cw = w * 0.55;
    const cx = x - cw / 2 + ((prand(i + 40) * (w + cw) + t * 7) % (w + cw));
    const cy = y + h * (0.06 + prand(i + 60) * 0.16);
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw * 0.5, h * 0.07, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cw * 0.24, cy + h * 0.03, cw * 0.32, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon glow
  glow(ctx, x + w * 0.78, y + h * 0.2, 46, 'rgba(220,225,200,0.5)', 0.8);
  ctx.fillStyle = '#e8e6cf';
  ctx.beginPath();
  ctx.arc(x + w * 0.78, y + h * 0.2, 16, 0, Math.PI * 2);
  ctx.fill();
  // sea
  vgrad(ctx, x, y + h * 0.55, w, h * 0.45, [[0, '#2c4258'], [1, '#16222f']]);
  ctx.strokeStyle = 'rgba(200,220,235,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const wy = y + h * 0.58 + i * h * 0.055 + Math.sin(t * 1.3 + i * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, wy);
    ctx.bezierCurveTo(x + w * 0.3, wy - 4, x + w * 0.6, wy + 4, x + w - 8, wy);
    ctx.stroke();
  }
  // rocks + lighthouse on the left
  ctx.fillStyle = '#10161f';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.04, y + h);
  ctx.lineTo(x + w * 0.04, y + h * 0.72);
  ctx.lineTo(x + w * 0.1, y + h * 0.6);
  ctx.lineTo(x + w * 0.16, y + h * 0.72);
  ctx.lineTo(x + w * 0.2, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8d2c0';
  ctx.fillRect(x + w * 0.085, y + h * 0.34, w * 0.03, h * 0.28);
  ctx.fillStyle = '#8a2f24';
  ctx.fillRect(x + w * 0.08, y + h * 0.3, w * 0.04, h * 0.05);
  if (lit) glow(ctx, x + w * 0.1, y + h * 0.32, 40, 'rgba(255,220,120,0.8)', 0.9);
  // the ship: heading for the rocks, or turning away when lit.
  // She rides the swell, rolling gently with each wave.
  const sx = lit ? x + w * 0.62 : x + w * 0.42;
  const sy = y + h * 0.66 + Math.sin(t * 1.8) * 2;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.sin(t * 0.9) * 0.035);
  ctx.fillStyle = '#0d141c';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 12);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -34, 3, 34);
  ctx.fillStyle = lit ? '#e8dcc0' : '#5a5148';
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.lineTo(lit ? 26 : 20, -6);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  rain(ctx, x, y, w, h, t);
  ctx.restore();
}

function woodFloor(ctx, t, warm) {
  vgrad(ctx, 0, FLOOR, W, H - FLOOR, [[0, '#6b4a2c'], [1, '#4a3018']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR + 26; y < H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 173 + 40) % W);
    ctx.beginPath();
    ctx.moveTo(x, FLOOR);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // plank grain: faint knots and streaks, deterministic per plank
  ctx.strokeStyle = 'rgba(40,22,8,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const gx = 30 + prand(i + 700) * (W - 60);
    const gy = FLOOR + 14 + prand(i + 800) * (H - FLOOR - 30);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 30, gy + 3, gx + 64, gy - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(gx + 90, gy + 8, 7, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // warm firelight pool spilling across the floor (cottage only),
  // flickering with the fire
  if (warm) {
    const flick = 0.85 + 0.25 * Math.sin(t * 7) + 0.12 * Math.sin(t * 13.7);
    const g = ctx.createRadialGradient(150, FLOOR + 40, 10, 150, FLOOR + 40, 260);
    g.addColorStop(0, `rgba(255,150,50,${(0.14 * flick).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, FLOOR, 420, H - FLOOR);
  }
}

function vignette(ctx) {
  ctx.save();
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,2,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---- the cottage ----

export function paintCottage(ctx, S, t) {
  const F = S.flags;
  // plaster wall
  vgrad(ctx, 0, 0, W, FLOOR, [[0, '#8a6a48'], [0.7, '#77572f'], [1, '#5d4122']]);
  // beams
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(0, 52, W, 16);
  for (const bx of [300, 640, 980]) ctx.fillRect(bx, 0, 16, FLOOR);
  // framed chart on the wall
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(330, 92, 96, 70);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(336, 98, 84, 58);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(340, 150);
  ctx.bezierCurveTo(360, 120, 390, 140, 414, 108);
  ctx.stroke();
  ctx.fillStyle = '#7a6a4a';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('EMBERWICK', 348, 132);
  // wainscot strip along the wall's base
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(0, FLOOR - 26, W, 10);
  ctx.fillStyle = 'rgba(201,162,94,0.35)';
  ctx.fillRect(0, FLOOR - 28, W, 2);
  woodFloor(ctx, t, true);

  // window with the storm outside
  ctx.fillStyle = '#2e1f10';
  roundRect(ctx, 716, 66, 298, 318, 18);
  ctx.fill();
  seaView(ctx, 728, 78, 274, 294, t, F.lampLit);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(865, 78);
  ctx.lineTo(865, 372);
  ctx.moveTo(728, 225);
  ctx.lineTo(1002, 225);
  ctx.stroke();
  // rain streaks running down the glass, falling as the storm drives on
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const rx = 740 + prand(i + 200) * 250;
    const ry = 90 + ((prand(i + 300) * 260 + t * 55) % 260);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 40);
    ctx.stroke();
  }

  // fireplace with varied brick tones and mortar
  ctx.fillStyle = '#5d5648';
  roundRect(ctx, 36, 170, 232, 330, 10);
  ctx.fill();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const shade = 0.85 + prand(r * 3 + c + 900) * 0.3;
      ctx.fillStyle = `rgb(${Math.round(110 * shade)},${Math.round(103 * shade)},${Math.round(90 * shade)})`;
      ctx.fillRect(48 + c * 72, 182 + r * 62, 62, 52);
    }
  }
  // firelight washing up the wall above the mantel
  glow(ctx, 152, 240, 150, 'rgba(255,140,40,0.28)', 0.5 + 0.08 * Math.sin(t * 7));
  // firebox
  ctx.fillStyle = '#171008';
  roundRect(ctx, 78, 330, 148, 150, 8);
  ctx.fill();
  glow(ctx, 152, 420, 110, 'rgba(255,140,40,0.5)', 0.55 + 0.1 * Math.sin(t * 7));
  flame(ctx, 132, 470, 62, t, 1);
  flame(ctx, 168, 470, 74, t, 5);
  flame(ctx, 196, 470, 54, t, 9);
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(92, 462, 120, 12);
  // mantel shelf with matches, candle and a ship model
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(28, 156, 248, 16);
  if (!F.matchesTaken) {
    ctx.fillStyle = '#b3372a';
    roundRect(ctx, 192, 128, 54, 26, 3);
    ctx.fill();
    ctx.fillStyle = '#f2e8c8';
    ctx.fillRect(192, 128, 54, 8);
    ctx.fillStyle = '#2c1c14';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.fillText('MATCHES', 196, 147);
  }
  // candle
  ctx.fillStyle = '#e8ddba';
  ctx.fillRect(88, 132, 10, 24);
  glow(ctx, 93, 126, 26, 'rgba(255,220,130,0.6)', 0.8);
  // little ship model
  ctx.fillStyle = '#4a3018';
  ctx.beginPath();
  ctx.moveTo(130, 156);
  ctx.lineTo(172, 156);
  ctx.lineTo(164, 146);
  ctx.lineTo(138, 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(150, 118, 2, 30);
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.moveTo(152, 120);
  ctx.lineTo(168, 140);
  ctx.lineTo(152, 140);
  ctx.closePath();
  ctx.fill();

  // rug with woven rings and tassels
  ctx.fillStyle = '#7e2f26';
  ctx.beginPath();
  ctx.ellipse(620, 492, 168, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(620, 492, 140, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,94,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(620, 492, 108, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const tx = 620 - 150 + i * 50;
    ctx.beginPath();
    ctx.moveTo(tx, 488);
    ctx.lineTo(tx - 4, 478);
    ctx.moveTo(tx, 496);
    ctx.lineTo(tx - 4, 506);
    ctx.stroke();
  }

  // a storm shell, washed up on the rug — one of three in the lighthouse
  if (!F.shellCottage) drawShell(ctx, 762, 492, 26, t);

  // Tobin by the fire
  shadow(ctx, 400, 500, 66);
  drawTobin(ctx, 400, 500, 150, t);

  // Brine the cat on the rug
  shadow(ctx, 600, 496, 46);
  drawCat(ctx, 600, 496, 78, F.catAwake, t);

  // sea chest under the window's right side
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, 1024, 420, 150, 80, 8);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(1024, 420, 150, 26);
  if (F.chestOpen) {
    // lid hinged at the chest's back-left corner, thrown open
    ctx.save();
    ctx.translate(1024, 420);
    ctx.rotate(-1.05);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(0, -26, 150, 26);
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(0, -26, 150, 6);
    ctx.restore();
    glow(ctx, 1099, 430, 60, 'rgba(255,210,120,0.5)', 0.7);
    if (!F.oilTaken) {
      ctx.fillStyle = '#2c4a5a';
      roundRect(ctx, 1062, 428, 34, 40, 6);
      ctx.fill();
      ctx.fillStyle = '#c9a25e';
      ctx.fillRect(1090, 424, 8, 12);
    }
    if (!F.clothTaken) {
      ctx.fillStyle = '#b8c4c9';
      ctx.beginPath();
      ctx.moveTo(1128, 466);
      ctx.quadraticCurveTo(1140, 436, 1158, 448);
      ctx.lineTo(1150, 466);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#c9a25e';
    ctx.beginPath();
    ctx.arc(1099, 448, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1c14';
    ctx.beginPath();
    ctx.arc(1099, 448, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // stair door, far right, warm light from above
  ctx.fillStyle = '#33200f';
  roundRect(ctx, 1186, 140, 86, 360, 10);
  ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.fillRect(1196, 150, 66, 340);
  ctx.fillStyle = '#8a6a3a';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1196, 440 - i * 34, 66 - i * 10, 12);
  }
  glow(ctx, 1229, 170, 60, 'rgba(255,200,110,0.45)', 0.6);
  ctx.fillStyle = '#c9a25e';
  ctx.beginPath();
  ctx.arc(1258, 330, 5, 0, Math.PI * 2);
  ctx.fill();

  // hanging lantern by the door
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1096, 60,);
  ctx.lineTo(1096, 92);
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, 1080, 92, 32, 44, 6);
  ctx.fill();
  glow(ctx, 1096, 114, 34, 'rgba(255,200,110,0.55)', 0.6 + 0.15 * Math.sin(t * 2.3));
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1096, 114, 8, 0, Math.PI * 2);
  ctx.fill();

  // Mara, walking the floor
  shadow(ctx, S.mara.x, FLOOR, 52);
  drawMara(ctx, S.mara.x, FLOOR, 150, S.mara.walkPhase, S.mara.facing, t);

  vignette(ctx);
}

// ---- the cliff path ----

export function paintCliff(ctx, S, t) {
  const F = S.flags;
  // open sky and sea above the cliff (the same storm, seen wide)
  seaView(ctx, 0, 0, W, 380, t, F.lampLit);
  // rocky cliff ground
  vgrad(ctx, 0, 380, W, H - 380, [[0, '#4a4034'], [0.5, '#3a3226'], [1, '#2a241a']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const sx = 40 + prand(i + 500) * (W - 80);
    const sy = 400 + prand(i + 600) * 220;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 14 + prand(i + 550) * 22, 6 + prand(i + 650) * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // worn dirt path across the ground
  ctx.fillStyle = 'rgba(120,96,64,0.35)';
  ctx.beginPath();
  ctx.ellipse(640, 470, 560, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // a storm shell tucked between the rocks on the path
  if (!F.shellCliff) drawShell(ctx, 652, 472, 26, t);

  // boathouse, left: timber hut with a slanted roof, open front
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath();
  ctx.moveTo(90, 300);
  ctx.lineTo(240, 240);
  ctx.lineTo(400, 300);
  ctx.lineTo(400, 320);
  ctx.lineTo(90, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4426';
  ctx.fillRect(100, 320, 12, 180);
  ctx.fillRect(378, 320, 12, 180);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(100, 320, 290, 14);
  // planks on the back wall
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 140; x < 380; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 334);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  // rowboat inside, with Brine aboard
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(150, 470);
  ctx.lineTo(340, 470);
  ctx.lineTo(320, 496);
  ctx.lineTo(170, 496);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5f30';
  ctx.fillRect(210, 452, 70, 10);
  shadow(ctx, 245, 470, 34);
  drawCat(ctx, 245, 470, 62, true, t);
  // gull on the roof, bobbing against the wind
  ctx.save();
  ctx.translate(0, Math.sin(t * 1.1) * 2);
  ctx.fillStyle = '#e8ecf0';
  ctx.beginPath();
  ctx.ellipse(240, 230, 32, 14, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(266, 219, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f1e';
  ctx.beginPath();
  ctx.moveTo(274, 217);
  ctx.lineTo(287, 221);
  ctx.lineTo(274, 223);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a949e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(226, 226);
  ctx.quadraticCurveTo(240, 210, 256, 224);
  ctx.stroke();
  ctx.restore();

  // storm shutter door to the lamp room, right: stone arch, wooden shutter
  ctx.fillStyle = '#6a6a62';
  roundRect(ctx, 1010, 150, 200, 350, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1010, 240);
  ctx.lineTo(1210, 240);
  ctx.moveTo(1010, 330);
  ctx.lineTo(1210, 330);
  ctx.moveTo(1010, 420);
  ctx.lineTo(1210, 420);
  ctx.stroke();
  // the shutter itself: salt-swollen planks, or swung open when oiled
  if (F.shutterOiled) {
    ctx.save();
    ctx.translate(1030, 170);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(0, 0, 120, 300);
    ctx.strokeStyle = '#4a3018';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 120, 300);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(120, 300);
    ctx.stroke();
    ctx.restore();
    glow(ctx, 1100, 320, 90, 'rgba(255,200,110,0.5)', 0.7);
  } else {
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(1030, 170, 160, 310);
    ctx.fillStyle = '#5d4426';
    for (let x = 1060; x < 1190; x += 30) ctx.fillRect(x, 170, 6, 310);
    ctx.strokeStyle = '#4a3018';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1030, 170);
    ctx.lineTo(1190, 480);
    ctx.moveTo(1190, 170);
    ctx.lineTo(1030, 480);
    ctx.stroke();
    // salt crust on the hinges
    ctx.fillStyle = 'rgba(220,220,200,0.6)';
    ctx.fillRect(1034, 200, 10, 26);
    ctx.fillRect(1034, 430, 10, 26);
  }
  // hanging storm lantern by the door
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(990, 120);
  ctx.lineTo(990, 160);
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, 974, 160, 32, 44, 6);
  ctx.fill();
  glow(ctx, 990, 182, 36, 'rgba(255,200,110,0.55)', 0.6 + 0.15 * Math.sin(t * 2.3 + 1.4));
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(990, 182, 8, 0, Math.PI * 2);
  ctx.fill();

  // signpost: steps down to the cottage
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(826, 410, 12, 90);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(780, 410);
  ctx.lineTo(880, 410);
  ctx.lineTo(868, 434);
  ctx.lineTo(780, 434);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e8c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('COTTAGE', 790, 428);

  // rain, heavier out here
  rain(ctx, 0, 0, W, 500, t);

  // Mara, walking the path
  shadow(ctx, S.mara.x, FLOOR, 52);
  drawMara(ctx, S.mara.x, FLOOR, 150, S.mara.walkPhase, S.mara.facing, t);

  vignette(ctx);
}

// ---- the lamp room ----

export function paintLampRoom(ctx, S, t) {
  const F = S.flags;
  // round room walls with riveted steel panels
  vgrad(ctx, 0, 0, W, FLOOR, [[0, '#46586e'], [0.5, '#33414f'], [0.7, '#2e3a48'], [1, '#232c38']]);
  ctx.fillStyle = '#1d2632';
  ctx.fillRect(0, 52, W, 14);
  ctx.fillStyle = 'rgba(201,162,94,0.5)';
  for (const rx of [120, 420, 720, 1020, 1180]) {
    ctx.beginPath();
    ctx.arc(rx, 59, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // faint panel seams
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  for (const px of [320, 640, 960]) {
    ctx.beginPath();
    ctx.moveTo(px, 66);
    ctx.lineTo(px, FLOOR);
    ctx.stroke();
  }
  woodFloor(ctx, t, false);
  // a storm shell on the lamp-room floor, blown up here by the wind
  if (!F.shellLamp) drawShell(ctx, 332, 482, 26, t);
  // side windows with the sea
  for (const [wx, ww] of [[180, 240], [860, 240]]) {
    ctx.fillStyle = '#141c26';
    roundRect(ctx, wx, 90, ww, 260, 14);
    ctx.fill();
    seaView(ctx, wx + 10, 100, ww - 20, 240, t, F.lampLit);
    ctx.strokeStyle = '#141c26';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, 100);
    ctx.lineTo(wx + ww / 2, 340);
    ctx.stroke();
  }
  // big central window behind the lens
  ctx.fillStyle = '#141c26';
  roundRect(ctx, 480, 60, 320, 200, 16);
  ctx.fill();
  seaView(ctx, 490, 70, 300, 180, t, F.lampLit);

  // stairs down, left
  ctx.fillStyle = '#1a1410';
  roundRect(ctx, 56, 200, 108, 300, 10);
  ctx.fill();
  ctx.fillStyle = '#0f0b06';
  ctx.fillRect(66, 210, 88, 280);
  ctx.fillStyle = '#6b4a2c';
  for (let i = 0; i < 5; i++) ctx.fillRect(66, 440 - i * 34, 88 - i * 12, 12);
  glow(ctx, 110, 230, 46, 'rgba(255,200,110,0.4)', 0.6);

  // pedestal + Fresnel lens, brass catching the light
  ctx.fillStyle = '#3a3a40';
  roundRect(ctx, 560, 380, 160, 120, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(201,162,94,0.35)';
  ctx.fillRect(560, 380, 160, 6);
  ctx.fillStyle = '#2c2c32';
  ctx.fillRect(576, 360, 128, 26);
  ctx.fillStyle = 'rgba(255,220,150,0.25)';
  ctx.fillRect(576, 360, 128, 4);
  drawLens(ctx, 640, 268, 108, F.lensClean, F.lampLit, t);

  // rotating beam once the lamp burns
  if (F.lampLit) {
    const ang = 0.5 + Math.sin(t * 0.45) * 0.55;
    ctx.save();
    ctx.translate(640, 268);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 560, 0);
    g.addColorStop(0, 'rgba(255,230,150,0.5)');
    g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // lamplight shimmer washing the walls once the lamp burns
  if (F.lampLit) {
    const sh = 0.05 + 0.025 * Math.sin(t * 3.1);
    const g = ctx.createRadialGradient(640, 268, 20, 640, 268, 560);
    g.addColorStop(0, `rgba(255,214,120,${sh.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // oil reservoir + crank at the base
  ctx.fillStyle = '#2c4a5a';
  roundRect(ctx, 790, 420, 74, 60, 8);
  ctx.fill();
  ctx.fillStyle = F.oilFilled ? '#3d6a80' : '#1d2f3a';
  ctx.fillRect(798, 428, 58, 18);
  ctx.fillStyle = '#c9a25e';
  ctx.fillRect(820, 406, 12, 16);
  // crank
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(910, 450, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(910, 450);
  ctx.lineTo(910 + 22 * Math.cos(t * 0.4), 450 + 22 * Math.sin(t * 0.4));
  ctx.stroke();

  // Mara
  shadow(ctx, S.mara.x, FLOOR, 52);
  drawMara(ctx, S.mara.x, FLOOR, 150, S.mara.walkPhase, S.mara.facing, t);

  vignette(ctx);
}

// ---- title screen ----

export function paintTitle(ctx, t) {
  vgrad(ctx, 0, 0, W, H, [[0, '#101c2e'], [0.6, '#1d2b45'], [1, '#0c1420']]);
  // lighthouse silhouette
  ctx.fillStyle = '#05080e';
  ctx.beginPath();
  ctx.moveTo(880, 720);
  ctx.lineTo(880, 300);
  ctx.lineTo(940, 220);
  ctx.lineTo(1000, 300);
  ctx.lineTo(1000, 720);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 940, 240, 130, 'rgba(255,220,120,0.5)', 0.6 + 0.2 * Math.sin(t * 2));
  // beam sweeping
  ctx.save();
  ctx.translate(940, 240);
  ctx.rotate(-0.5 + Math.sin(t * 0.3) * 0.35);
  const g = ctx.createLinearGradient(0, 0, -700, 0);
  g.addColorStop(0, 'rgba(255,230,150,0.35)');
  g.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(-700, -70);
  ctx.lineTo(-700, 70);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // sea
  ctx.fillStyle = '#0a1622';
  ctx.fillRect(0, 560, W, 160);
  ctx.strokeStyle = 'rgba(200,220,235,0.2)';
  for (let i = 0; i < 6; i++) {
    const wy = 580 + i * 22;
    ctx.beginPath();
    ctx.moveTo(0, wy);
    ctx.bezierCurveTo(300, wy - 5, 900, wy + 5, W, wy);
    ctx.stroke();
  }
  // title text
  ctx.fillStyle = '#f2e8c8';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Emberwick Light', 90, 260);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#c9b98a';
  ctx.fillText('A lighthouse keeper’s evening — one lamp, one storm, one ship.', 92, 312);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#e8ddba';
  const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillText('— click anywhere to begin —', 92, 400);
  ctx.globalAlpha = 1;
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#8a9ab0';
  ctx.fillText('Click things to look, talk and use. Pick up objects, then click them in your inventory to use them on the world.', 92, 660);
}

// Two label rectangles overlap when they share any area.
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

// Hotspot sparkles for the current scene.
// v2: big glints with halo rings, so each usable spot reads clearly.
// v6: labels are laid out in a pass — no label ever covers another
// hotspot's glint, another label, or the dialogue bar, and on the win
// screen no label sits on the win text (this is what hid "Great lens"
// behind the overlay in v1–v5).
export function paintHotspots(ctx, S, t) {
  const visible = S.hotspots.filter((h) => h.enabled(S));
  for (const h of visible) {
    glint(ctx, h.x + h.w / 2, h.y + h.h / 2, t, true);
  }
  const labelled = visible.filter((h) => S.showHotspotLabels || S.hover === h.id);
  if (labelled.length === 0) return;
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  // On the win screen the win text owns the middle of the overlay:
  // the centred lines run about x 425–855, so only labels inside
  // that band are skipped (the "Lamp-room window" label at x 910+
  // stays, as it should).
  const winText = S.screen === 'win' ? { x: 400, y: 40, w: 480, h: 215 } : null;
  const placed = [];
  for (const h of labelled) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const tw = ctx.measureText(h.label).width;
    let rect = {
      x: Math.max(8, Math.min(W - tw - 20, cx - tw / 2 - 8)),
      y: Math.max(8, cy - h.h / 2 - 34),
      w: tw + 16,
      h: 27,
    };
    // Keep the label off another hotspot's glint: nudge up first
    // (above the glint), else down (below it).
    for (let tries = 0; tries < 3; tries++) {
      const hit = visible.find((o) => o !== h
        && rect.x <= o.x + o.w / 2 && o.x + o.w / 2 <= rect.x + rect.w
        && rect.y <= o.y + o.h / 2 && o.y + o.h / 2 <= rect.y + rect.h);
      if (!hit) break;
      const gy = hit.y + hit.h / 2;
      const up = gy - rect.h - 10;
      const upRect = { ...rect, y: up };
      const upClear = up >= 8 && !placed.some((r) => rectsOverlap(upRect, r));
      rect.y = upClear ? up : gy + 10;
    }
    // Keep labels off each other: slide down below the clash, or up
    // above it when the dialogue bar leaves no room below.
    for (let tries = 0; tries < 3; tries++) {
      const clash = placed.find((r) => rectsOverlap(rect, r));
      if (!clash) break;
      const down = clash.y + clash.h + 4;
      rect.y = down + rect.h <= 500 ? down : clash.y - rect.h - 4;
    }
    // Never let a label dip into the dialogue bar (top edge y 508).
    rect.y = Math.max(8, Math.min(473, rect.y));
    // Win screen: skip any label that would sit on the win text.
    if (winText && rectsOverlap(rect, winText)) continue;
    placed.push(rect);
    ctx.fillStyle = 'rgba(20,14,6,0.9)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a25e';
    ctx.lineWidth = 1.5;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(h.label, rect.x + 8, rect.y + 19);
  }
  ctx.restore();
}

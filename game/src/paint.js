// paint.js — small canvas helpers for Emberwick Light's painted look.
// Everything is drawn with plain Canvas 2D gradients and shapes: no images,
// no network, so the game plays offline from its own files.

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function rgrad(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

// Soft ellipse shadow under a character or object.
export function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,6,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A little golden sparkle that marks a usable hotspot.
// v2: bigger, brighter, with a pulsing halo ring so a hotspot reads
// as usable at a glance, even in a still screenshot.
export function glint(ctx, x, y, t, big) {
  const s = big ? 10 : 7;
  const a = 0.55 + 0.35 * Math.sin(t * 2.4 + x);
  ctx.save();
  // halo ring
  ctx.globalAlpha = 0.28 + 0.18 * Math.sin(t * 2.4 + x);
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#ffbe4d';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, s + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#ffd98a';
  ctx.shadowColor = '#ffbe4d';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
  ctx.restore();
}

// Flickering fire flame, drawn as layered teardrops.
export function flame(ctx, x, y, h, t, seed) {
  const f = 1 + 0.12 * Math.sin(t * 9 + seed) + 0.07 * Math.sin(t * 17 + seed * 2);
  const layers = [
    ['rgba(255,122,26,0.85)', h * f],
    ['rgba(255,190,60,0.9)', h * 0.72 * f],
    ['rgba(255,236,160,0.95)', h * 0.42 * f],
  ];
  for (const [color, hh] of layers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - hh);
    ctx.bezierCurveTo(x + h * 0.28, y - hh * 0.55, x + h * 0.22, y - h * 0.08, x, y);
    ctx.bezierCurveTo(x - h * 0.22, y - h * 0.08, x - h * 0.28, y - hh * 0.55, x, y - hh);
    ctx.fill();
  }
}

// Warm glow around a light source.
export function glow(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = rgrad(ctx, x, y, r, [[0, color], [1, 'rgba(0,0,0,0)']]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A small storm shell: a pink-cream scallop fan with ribs, glinting faintly.
// Drawn where a shell waits to be found; the hotspot's glint marks it too.
export function drawShell(ctx, cx, cy, s, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.42, s * 0.52, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35 + Math.sin(t * 0.8) * 0.03);
  ctx.fillStyle = '#e8b4a0';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, s * 0.55, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2d3c2';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, s * 0.38, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b97a63';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * s * 0.12, Math.sin(a) * s * 0.12);
    ctx.lineTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A blink: eyes close for a short beat every few seconds.
// t is the scene clock, seed staggers each character's rhythm.
export function blink(t, seed) {
  return ((t + seed) % 3.6) < 0.12;
}

// ---- Characters (painted, silhouette-readable) ----

// Mara, the lighthouse keeper: red shawl, dark hair in a bun, long skirt.
export function drawMara(ctx, x, y, s, phase, facing, t) {
  // y = floor (feet). s = height in px (~150).
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = Math.sin(phase) * s * 0.012;
  // skirt with folds and a hem trim
  ctx.fillStyle = '#5d2f33';
  ctx.beginPath();
  ctx.moveTo(-s * 0.16, -s * 0.42);
  ctx.quadraticCurveTo(-s * 0.24, -s * 0.05, -s * 0.2, 0);
  ctx.lineTo(s * 0.2, 0);
  ctx.quadraticCurveTo(s * 0.24, -s * 0.05, s * 0.16, -s * 0.42);
  ctx.closePath();
  ctx.fill();
  // skirt fold shadows
  ctx.strokeStyle = 'rgba(30,10,12,0.5)';
  ctx.lineWidth = s * 0.012;
  for (const fx of [-0.08, 0.02, 0.1]) {
    ctx.beginPath();
    ctx.moveTo(fx * s, -s * 0.4);
    ctx.quadraticCurveTo((fx + 0.02) * s, -s * 0.2, fx * s, -s * 0.02);
    ctx.stroke();
  }
  // hem trim
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = s * 0.014;
  ctx.beginPath();
  ctx.moveTo(-s * 0.19, -s * 0.03);
  ctx.quadraticCurveTo(0, s * 0.01, s * 0.19, -s * 0.03);
  ctx.stroke();
  // shawl / torso
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.moveTo(-s * 0.15, -s * 0.78);
  ctx.quadraticCurveTo(0, -s * 0.86, s * 0.15, -s * 0.78);
  ctx.lineTo(s * 0.13, -s * 0.42);
  ctx.lineTo(-s * 0.13, -s * 0.42);
  ctx.closePath();
  ctx.fill();
  // shawl drape
  ctx.strokeStyle = '#7e2a22';
  ctx.lineWidth = s * 0.02;
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, -s * 0.74);
  ctx.quadraticCurveTo(0, -s * 0.6, s * 0.1, -s * 0.74);
  ctx.stroke();
  // shawl border dots
  ctx.fillStyle = '#c9a25e';
  for (const dx of [-0.09, -0.03, 0.03, 0.09]) {
    ctx.beginPath();
    ctx.arc(dx * s, -s * 0.47, s * 0.012, 0, Math.PI * 2);
    ctx.fill();
  }
  // arm reaching slightly forward
  ctx.strokeStyle = '#a63a2e';
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.08, -s * 0.72);
  ctx.quadraticCurveTo(s * 0.2, -s * 0.6, s * 0.17, -s * 0.48 + bob);
  ctx.stroke();
  // head
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(0, -s * 0.88 + bob, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
  // face: eyes, brows, a small determined smile, a blush from the cold
  ctx.fillStyle = '#2c1c14';
  if (blink(t, 0.7)) {
    // blinking: the eye is a short closed line
    ctx.strokeStyle = '#2c1c14';
    ctx.lineWidth = s * 0.008;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.018, -s * 0.89 + bob);
    ctx.lineTo(s * 0.046, -s * 0.89 + bob);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(s * 0.032, -s * 0.89 + bob, s * 0.011, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2c1c14';
  ctx.lineWidth = s * 0.008;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.02, -s * 0.915 + bob);
  ctx.lineTo(s * 0.045, -s * 0.912 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#a63a2e';
  ctx.lineWidth = s * 0.01;
  ctx.beginPath();
  ctx.arc(s * 0.03, -s * 0.855 + bob, s * 0.02, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(200,80,60,0.35)';
  ctx.beginPath();
  ctx.arc(s * 0.055, -s * 0.865 + bob, s * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // hair: dark bun with a red ribbon
  ctx.fillStyle = '#2c1c14';
  ctx.beginPath();
  ctx.arc(0, -s * 0.92 + bob, s * 0.095, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -s * 0.99 + bob, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.arc(0, -s * 0.99 + bob, s * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // hair down the back
  ctx.beginPath();
  ctx.moveTo(-s * 0.09, -s * 0.92 + bob);
  ctx.quadraticCurveTo(-s * 0.13, -s * 0.78, -s * 0.1, -s * 0.7);
  ctx.lineTo(-s * 0.05, -s * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Old Tobin, seated by the fire: white beard, navy peacoat, flat cap.
export function drawTobin(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  // armchair
  ctx.fillStyle = '#4a3226';
  roundRect(ctx, -s * 0.34, -s * 0.62, s * 0.68, s * 0.62, s * 0.08);
  ctx.fill();
  ctx.fillStyle = '#5d4030';
  roundRect(ctx, -s * 0.3, -s * 0.58, s * 0.6, s * 0.2, s * 0.06);
  ctx.fill();
  // body with brass buttons
  ctx.fillStyle = '#24344d';
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.55);
  ctx.quadraticCurveTo(0, -s * 0.62, s * 0.2, -s * 0.55);
  ctx.lineTo(s * 0.16, -s * 0.2);
  ctx.lineTo(-s * 0.16, -s * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a25e';
  for (const by of [-0.48, -0.38, -0.28]) {
    ctx.beginPath();
    ctx.arc(0, by * s, s * 0.014, 0, Math.PI * 2);
    ctx.fill();
  }
  // beard
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, -s * 0.62);
  ctx.quadraticCurveTo(0, -s * 0.34, s * 0.1, -s * 0.62);
  ctx.quadraticCurveTo(0, -s * 0.5, -s * 0.1, -s * 0.62);
  ctx.fill();
  // beard wisp strands
  ctx.strokeStyle = 'rgba(150,140,120,0.6)';
  ctx.lineWidth = s * 0.008;
  for (const bx of [-0.04, 0, 0.04]) {
    ctx.beginPath();
    ctx.moveTo(bx * s, -s * 0.52);
    ctx.lineTo(bx * s, -s * 0.4);
    ctx.stroke();
  }
  // head
  ctx.fillStyle = '#e5b98d';
  ctx.beginPath();
  ctx.arc(0, -s * 0.68, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  // bushy brows, warm eyes, a smile hidden in the beard
  ctx.strokeStyle = '#e8e2d4';
  ctx.lineWidth = s * 0.02;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.07, -s * 0.72);
  ctx.lineTo(-s * 0.02, -s * 0.725);
  ctx.moveTo(s * 0.02, -s * 0.725);
  ctx.lineTo(s * 0.07, -s * 0.72);
  ctx.stroke();
  ctx.fillStyle = '#2c1c14';
  if (blink(t, 1.9)) {
    // blinking: both eyes close to short lines
    ctx.strokeStyle = '#2c1c14';
    ctx.lineWidth = s * 0.009;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.058, -s * 0.69);
    ctx.lineTo(-s * 0.032, -s * 0.69);
    ctx.moveTo(s * 0.032, -s * 0.69);
    ctx.lineTo(s * 0.058, -s * 0.69);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-s * 0.045, -s * 0.69, s * 0.012, 0, Math.PI * 2);
    ctx.arc(s * 0.045, -s * 0.69, s * 0.012, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = s * 0.012;
  ctx.beginPath();
  ctx.arc(0, -s * 0.63, s * 0.03, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // cap
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.75, s * 0.12, s * 0.05, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-s * 0.12, -s * 0.78, s * 0.24, s * 0.03);
  // pipe with smoke curling up, drifting with the air
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = s * 0.025;
  ctx.beginPath();
  ctx.moveTo(s * 0.07, -s * 0.6);
  ctx.lineTo(s * 0.16, -s * 0.58);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,220,210,0.45)';
  ctx.lineWidth = s * 0.014;
  ctx.beginPath();
  ctx.moveTo(s * 0.16, -s * 0.6);
  for (let i = 1; i <= 8; i++) {
    const yy = -s * 0.6 - (i / 8) * s * 0.28;
    const xx = s * 0.16 + Math.sin(t * 1.6 + i * 0.9) * s * 0.03;
    ctx.lineTo(xx, yy);
  }
  ctx.stroke();
  // a second wisp that rises and fades, over and over
  const rise = (t * 0.22 + 0.4) % 1;
  ctx.save();
  ctx.globalAlpha = 0.3 * (1 - rise);
  ctx.strokeStyle = 'rgba(220,220,210,0.6)';
  ctx.lineWidth = s * 0.011;
  ctx.beginPath();
  ctx.moveTo(s * 0.18, -s * (0.62 + rise * 0.3));
  ctx.quadraticCurveTo(
    s * (0.22 + Math.sin(t * 1.3) * 0.03), -s * (0.72 + rise * 0.3),
    s * 0.16, -s * (0.82 + rise * 0.3));
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Brine, the ginger cat, curled on the rug (awake: sitting up).
export function drawCat(ctx, x, y, s, awake, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c97b2e';
  if (awake) {
    // sitting cat
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.2, s * 0.28, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.48, s * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, -s * 0.6);
    ctx.lineTo(-s * 0.08, -s * 0.76);
    ctx.lineTo(-s * 0.02, -s * 0.62);
    ctx.moveTo(s * 0.12, -s * 0.6);
    ctx.lineTo(s * 0.08, -s * 0.76);
    ctx.lineTo(s * 0.02, -s * 0.62);
    ctx.fill();
    // tail curled around, flicking with the storm's mood
    const flick = Math.sin(t * 2.2) * 0.22;
    ctx.strokeStyle = '#c97b2e';
    ctx.lineWidth = s * 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(s * 0.2, -s * 0.1, s * 0.22, -Math.PI * 0.4 + flick, Math.PI * 0.6 + flick);
    ctx.stroke();
    // pink inner ears
    ctx.fillStyle = '#e8a0a0';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.62);
    ctx.lineTo(-s * 0.08, -s * 0.7);
    ctx.lineTo(-s * 0.05, -s * 0.62);
    ctx.moveTo(s * 0.1, -s * 0.62);
    ctx.lineTo(s * 0.08, -s * 0.7);
    ctx.lineTo(s * 0.05, -s * 0.62);
    ctx.fill();
    // whiskers
    ctx.strokeStyle = 'rgba(240,230,210,0.8)';
    ctx.lineWidth = s * 0.012;
    for (const wy of [-0.46, -0.42]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, wy * s);
      ctx.lineTo(-s * 0.3, (wy - 0.04) * s);
      ctx.moveTo(s * 0.14, wy * s);
      ctx.lineTo(s * 0.3, (wy - 0.04) * s);
      ctx.stroke();
    }
    // eyes with a glint, pink nose — blinking now and then
    if (blink(t, 2.6)) {
      ctx.strokeStyle = '#2c1c14';
      ctx.lineWidth = s * 0.012;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.075, -s * 0.5);
      ctx.lineTo(-s * 0.045, -s * 0.5);
      ctx.moveTo(s * 0.045, -s * 0.5);
      ctx.lineTo(s * 0.075, -s * 0.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2c1c14';
      ctx.beginPath();
      ctx.arc(-s * 0.06, -s * 0.5, s * 0.025, 0, Math.PI * 2);
      ctx.arc(s * 0.06, -s * 0.5, s * 0.025, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-s * 0.052, -s * 0.508, s * 0.008, 0, Math.PI * 2);
      ctx.arc(s * 0.068, -s * 0.508, s * 0.008, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c96a7a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.03, -s * 0.44);
    ctx.lineTo(s * 0.03, -s * 0.44);
    ctx.lineTo(0, -s * 0.41);
    ctx.closePath();
    ctx.fill();
  } else {
    // curled asleep, breathing slowly
    const breath = 1 + 0.03 * Math.sin(t * 1.4);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.12, s * 0.42 * breath, s * 0.16 * breath, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-s * 0.3, -s * 0.16, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.26);
    ctx.lineTo(-s * 0.36, -s * 0.38);
    ctx.lineTo(-s * 0.28, -s * 0.28);
    ctx.fill();
    // tail tip
    ctx.strokeStyle = '#a8641f';
    ctx.lineWidth = s * 0.06;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(s * 0.32, -s * 0.1, s * 0.14, 0, Math.PI * 1.2);
    ctx.stroke();
  }
  // stripes
  ctx.strokeStyle = 'rgba(120,60,10,0.55)';
  ctx.lineWidth = s * 0.03;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.1 + i * s * 0.1, -s * 0.3);
    ctx.lineTo(-s * 0.08 + i * s * 0.1, -s * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

// Fresnel lens: concentric rings around a glowing core.
export function drawLens(ctx, x, y, r, clean, lit, t) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) glow(ctx, 0, 0, r * 2.2, 'rgba(255,214,120,0.55)', 0.5 + 0.15 * Math.sin(t * 3));
  // brass frame
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d5222';
  ctx.beginPath();
  ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
  ctx.fill();
  // glass
  const g = rgrad(ctx, 0, 0, r, lit
    ? [[0, '#fff6cf'], [0.6, '#ffd76a'], [1, '#c98f1e']]
    : [[0, '#bcd6de'], [0.6, '#7fa3b0'], [1, '#4d6d78']]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  // rings
  ctx.strokeStyle = clean ? 'rgba(255,255,255,0.75)' : 'rgba(90,90,80,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, (r * i) / 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // grime when unclean
  if (!clean) {
    ctx.fillStyle = 'rgba(70,66,50,0.28)';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.25, r * 0.45, 0, Math.PI * 2);
    ctx.arc(r * 0.35, r * 0.3, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // highlight
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.16, r * 0.08, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

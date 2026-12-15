// Reusable procedural 2D Canvas illustration helpers and deterministic PRNG.
// Both left and right panels call these with identical seeds so only explicit differences vary.

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fill a rounded rectangle path. */
export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/** Vertical multi-stop gradient fill over a rectangle. */
export function fillSkyGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Soft radial glow (for lanterns, moons, windows, lamps). */
export function drawGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(255,220,140,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Soft layered cloud puff. */
export function drawCloud(ctx, x, y, scale, fill, shadow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const puffs = [
    [-26, 4, 15],
    [-10, -4, 19],
    [10, -2, 17],
    [26, 5, 13],
    [0, 6, 16],
  ];
  ctx.fillStyle = shadow;
  ctx.beginPath();
  for (const [px, py, r] of puffs) {
    ctx.moveTo(px + r, py + 3);
    ctx.arc(px, py + 3, r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [px, py, r] of puffs) {
    ctx.moveTo(px + r, py);
    ctx.arc(px, py, r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

/** Deterministic starfield with subtle cross sparkles. */
export function drawStarfield(ctx, x, y, w, h, count, seed, maxAlpha = 0.9) {
  const rng = makeRng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = x + rng() * w;
    const sy = y + rng() * h;
    const r = 0.6 + rng() * 1.4;
    const alpha = (0.3 + rng() * 0.7) * maxAlpha;
    ctx.fillStyle = i % 7 === 0 ? `rgba(255,235,190,${alpha.toFixed(2)})` : `rgba(235,244,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.65) {
      ctx.strokeStyle = `rgba(255,248,225,${(alpha * 0.65).toFixed(2)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx + 4, sy);
      ctx.moveTo(sx, sy - 4);
      ctx.lineTo(sx, sy + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Crisp distant silhouette hills/mountains from control points. */
export function drawRidge(ctx, points, baseY, fill, highlight = null) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [px, py] of points) ctx.lineTo(px, py);
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (highlight) {
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
  }
  ctx.restore();
}

/** Layered conifer pine tree with shaded foliage tiers. */
export function drawPineTree(ctx, x, baseY, height, width, darkColor, midColor, lightColor, snowCap = false) {
  ctx.save();
  // Trunk
  ctx.fillStyle = '#4e3428';
  ctx.fillRect(x - width * 0.1, baseY - height * 0.22, width * 0.2, height * 0.24);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const ty = baseY - height * (0.2 + t * 0.66);
    const topY = ty - height * (0.32 - t * 0.04);
    const tw = width * (0.56 - t * 0.11);
    // Dark back layer
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + tw, ty + 3);
    ctx.lineTo(x - tw, ty + 3);
    ctx.closePath();
    ctx.fill();
    // Lit side
    ctx.fillStyle = i % 2 === 0 ? midColor : lightColor;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + tw * 0.88, ty);
    ctx.lineTo(x - tw * 0.15, ty + 1);
    ctx.closePath();
    ctx.fill();
    if (snowCap) {
      ctx.fillStyle = 'rgba(242, 249, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x + tw * 0.45, topY + (ty - topY) * 0.42);
      ctx.lineTo(x, topY + (ty - topY) * 0.32);
      ctx.lineTo(x - tw * 0.42, topY + (ty - topY) * 0.42);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Paned window with optional warm interior light glow. */
export function drawWindow(ctx, x, y, w, h, { frame = '#f2eadc', glass = '#ffd984', lit = true, arched = false } = {}) {
  ctx.save();
  if (lit) {
    drawGlow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.15, 'rgba(255, 208, 118, 0.26)', 'rgba(255, 190, 90, 0)');
  }
  ctx.fillStyle = frame;
  if (arched) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + w / 2, w / 2 + 2, Math.PI, 0);
    ctx.lineTo(x + w + 2, y + h + 2);
    ctx.lineTo(x - 2, y + h + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = glass;
    ctx.fillRect(x, y, w, h);
  }
  // Subtle diagonal glass highlight
  ctx.fillStyle = lit ? 'rgba(255,252,230,0.45)' : 'rgba(220,240,255,0.28)';
  ctx.fillRect(x + 2, y + 2, w * 0.32, h - 4);
  // Muntins
  ctx.strokeStyle = frame;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.52);
  ctx.lineTo(x + w, y + h * 0.52);
  ctx.stroke();
  // Sill
  ctx.fillStyle = '#d4c6b0';
  ctx.fillRect(x - 4, y + h + 1, w + 8, 3.5);
  ctx.restore();
}

/** Striped market awning with scalloped valance. */
export function drawAwning(ctx, x, y, w, h, stripes, colorA, colorB) {
  ctx.save();
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = x + i * sw;
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + sw + 0.4, y);
    ctx.lineTo(sx + sw + 0.4, y + h - 5);
    ctx.arc(sx + sw / 2, y + h - 5, sw / 2, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
  }
  // Top shadow and highlight
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x, y, w, 3);
  ctx.strokeStyle = 'rgba(30,22,28,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h - 5);
  ctx.restore();
}

/** Wooden hanging shop signboard with crisp painted text. */
export function drawSignboard(ctx, cx, cy, w, h, bg, border, textColor, label) {
  ctx.save();
  roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 3);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = `700 ${Math.round(h * 0.62)}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 0.5);
  ctx.restore();
}

/** Glowing warm paper or brass lantern. */
export function drawLantern(ctx, x, y, radius, bodyColor, glowColor) {
  ctx.save();
  drawGlow(ctx, x, y, radius * 3.8, glowColor, 'rgba(255,190,90,0)');
  ctx.fillStyle = '#2d242c';
  ctx.fillRect(x - radius * 0.45, y - radius * 1.15, radius * 0.9, 2.2);
  ctx.fillRect(x - radius * 0.4, y + radius * 0.92, radius * 0.8, 2);
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.88, radius * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,225,0.72)';
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.16, y - radius * 0.14, radius * 0.34, radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Shimmering water ripples using deterministic PRNG. */
export function drawWaterRipples(ctx, x, y, w, h, count, seed, colorA, colorB) {
  const rng = makeRng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const ry = y + 4 + rng() * (h - 8);
    const depth = (ry - y) / h;
    const rw = (10 + rng() * 34) * (0.65 + depth * 0.9);
    const rx = x + rng() * (w - rw);
    ctx.strokeStyle = i % 3 === 0 ? colorA : colorB;
    ctx.lineWidth = 1 + depth * 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + rw, ry);
    ctx.stroke();
  }
  ctx.restore();
}

/** Clock dial with clear Roman/tick marks and customizable hour/minute angles. */
export function drawClockFace(ctx, cx, cy, r, hourAngle, minAngle, {
  rim = '#d9b56c',
  face = '#fbf6e8',
  hand = '#1f293d',
  glow = false,
} = {}) {
  ctx.save();
  if (glow) {
    drawGlow(ctx, cx, cy, r * 2.1, 'rgba(255, 224, 145, 0.34)', 'rgba(255, 210, 110, 0)');
  }
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Ticks
  ctx.strokeStyle = '#534c44';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? r * 0.68 : r * 0.8;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5));
    ctx.stroke();
  }
  // Hour hand
  ctx.strokeStyle = hand;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * r * 0.54, cy + Math.sin(hourAngle) * r * 0.54);
  ctx.stroke();
  // Minute hand
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAngle) * r * 0.78, cy + Math.sin(minAngle) * r * 0.78);
  ctx.stroke();
  // Center pin
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Wooden barrel with iron hoops. */
export function drawBarrel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#8b5734';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.52, h * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a36940';
  ctx.fillRect(x - w * 0.36, y - h * 0.45, w * 0.28, h * 0.9);
  ctx.strokeStyle = '#3b373c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.48, y - h * 0.22);
  ctx.lineTo(x + w * 0.48, y - h * 0.22);
  ctx.moveTo(x - w * 0.48, y + h * 0.22);
  ctx.lineTo(x + w * 0.48, y + h * 0.22);
  ctx.stroke();
  ctx.fillStyle = '#6c4024';
  ctx.beginPath();
  ctx.ellipse(x, y - h * 0.45, w * 0.38, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Wooden shipping crate with diagonal brace. */
export function drawCrate(ctx, x, y, w, h, color = '#b5804b') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#6f4824';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h / 2);
  ctx.lineTo(x + w - 2, y + h / 2);
  ctx.moveTo(x + 3, y + 3);
  ctx.lineTo(x + w - 3, y + h - 3);
  ctx.stroke();
  ctx.restore();
}

/** Charming stylized perched seagull. */
export function drawSeagull(ctx, x, y, scale = 1, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  // Legs
  ctx.strokeStyle = '#e89d38';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.lineTo(-3, 13);
  ctx.moveTo(3, 6);
  ctx.lineTo(4, 13);
  ctx.stroke();
  // Body
  ctx.fillStyle = '#f8f9fc';
  ctx.beginPath();
  ctx.ellipse(0, 1, 10, 6.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Folded grey wing
  ctx.fillStyle = '#8b99ab';
  ctx.beginPath();
  ctx.ellipse(-2, 1, 8, 4, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Wingtip
  ctx.fillStyle = '#262d38';
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(-14, 4);
  ctx.lineTo(-9, 5);
  ctx.closePath();
  ctx.fill();
  // Head
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8, -5, 4.8, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#f2a428';
  ctx.beginPath();
  ctx.moveTo(12, -5.5);
  ctx.lineTo(18, -3.5);
  ctx.lineTo(12, -2.5);
  ctx.closePath();
  ctx.fill();
  // Eye
  ctx.fillStyle = '#181c24';
  ctx.beginPath();
  ctx.arc(9.5, -5.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Sitting cozy tabby cat with curled tail. */
export function drawCat(ctx, x, y, fur = '#e5863d', stripe = '#b4581e') {
  ctx.save();
  ctx.translate(x, y);
  // Curled tail
  ctx.strokeStyle = fur;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5, 7);
  ctx.quadraticCurveTo(14, 6, 13, -1);
  ctx.stroke();
  // Body
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 2, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly patch
  ctx.fillStyle = '#fde6c8';
  ctx.beginPath();
  ctx.ellipse(-1, 4, 3.8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(-1, -7, 5.8, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.lineTo(-5, -16);
  ctx.lineTo(-1, -12);
  ctx.moveTo(4, -10);
  ctx.lineTo(4, -16);
  ctx.lineTo(0, -12);
  ctx.fill();
  // Stripes
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3, -11);
  ctx.lineTo(-3, -9);
  ctx.moveTo(-1, -11.5);
  ctx.lineTo(-1, -9);
  ctx.moveTo(1, -11);
  ctx.lineTo(1, -9);
  ctx.stroke();
  // Eyes & nose
  ctx.fillStyle = '#1b2024';
  ctx.beginPath();
  ctx.arc(-3.2, -7.2, 1.0, 0, Math.PI * 2);
  ctx.arc(1.2, -7.2, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f28b92';
  ctx.beginPath();
  ctx.arc(-1, -5.2, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Stylized human figure in coat/hat for lively harbor & alpine scenes. */
export function drawPerson(ctx, x, y, {
  coat = '#e8b931',
  pants = '#2e4057',
  hat = '#e8b931',
  scarf = null,
  scale = 1,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Boots & legs
  ctx.fillStyle = pants;
  ctx.fillRect(-5, 8, 4, 12);
  ctx.fillRect(1, 8, 4, 12);
  ctx.fillStyle = '#241e1d';
  ctx.fillRect(-6, 18, 6, 3);
  ctx.fillRect(1, 18, 6, 3);
  // Coat
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-7, -7);
  ctx.lineTo(7, -7);
  ctx.lineTo(9, 10);
  ctx.lineTo(-9, 10);
  ctx.closePath();
  ctx.fill();
  // Scarf
  if (scarf) {
    ctx.fillStyle = scarf;
    ctx.fillRect(-6, -8, 12, 3.5);
    ctx.fillRect(2, -6, 3.5, 8);
  }
  // Head
  ctx.fillStyle = '#f5ccb0';
  ctx.beginPath();
  ctx.arc(0, -13, 5.2, 0, Math.PI * 2);
  ctx.fill();
  // Hat
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.arc(0, -15, 5.6, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-7.5, -15.5, 15, 2.2);
  }
  ctx.restore();
}

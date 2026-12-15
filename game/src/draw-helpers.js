// Shared deterministic drawing primitives for Lantern Cove illustrated scenes.

/** Deterministic Mulberry32 PRNG returning values in [0, 1). */
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Trace a rounded rectangle path ready to fill, stroke, or clip. */
export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

/** Fill a vertical multi-stop gradient sky backdrop. */
export function fillSkyGradient(ctx, w, h, stops) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/** Draw a soft radial atmospheric bloom. */
export function drawGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(255,255,255,0)') {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.55, innerColor.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.36).toFixed(3)})`));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a layered stylized cloud with soft underside shading. */
export function drawCloud(ctx, x, y, scale = 1, topColor = 'rgba(255,255,255,0.9)', shadeColor = 'rgba(208,224,242,0.55)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const puffs = [
    [-26, 4, 15],
    [-10, -4, 19],
    [11, -6, 21],
    [29, 2, 16],
    [4, 7, 17],
  ];

  // Underside shadow pass
  ctx.fillStyle = shadeColor;
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py + 3);
    ctx.arc(px, py + 3, pr, 0, Math.PI * 2);
  }
  ctx.fill();

  // Lit upper cloud puffs (single path avoids double-alpha seams)
  ctx.fillStyle = topColor;
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr * 0.94, py);
    ctx.arc(px, py, pr * 0.94, 0, Math.PI * 2);
  }
  ctx.rect(-28, 4, 58, 11);
  ctx.fill();
  ctx.restore();
}

/** Scatter crisp stars and occasional 4-point glints across a sky region. */
export function drawStarfield(ctx, w, maxY, count, seed, palette = ['#fff9e6', '#dbeeff', '#ffdca8']) {
  const rng = makeRng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = 8 + rng() * (w - 16);
    const sy = 6 + rng() * (maxY - 12);
    const r = 0.6 + rng() * 1.45;
    const alpha = 0.35 + rng() * 0.65;
    const color = palette[Math.floor(rng() * palette.length)];

    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    if (r > 1.55) {
      const arm = r * 2.6;
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sx - arm, sy);
      ctx.lineTo(sx + arm, sy);
      ctx.moveTo(sx, sy - arm);
      ctx.lineTo(sx, sy + arm);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draw a distant mountain/hill ridge silhouette with optional top snow/rim highlight. */
export function drawRidge(ctx, points, baseY, fillColor, rimColor = null) {
  if (!points.length) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [px, py] of points) {
    ctx.lineTo(px, py);
  }
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();

  if (rimColor) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a tiered evergreen pine tree with optional snow frosting. */
export function drawPineTree(ctx, x, baseY, height, colors = ['#1e463a', '#295d4c', '#36755f'], snowy = false) {
  ctx.save();
  const trunkW = Math.max(4, height * 0.11);
  const trunkH = height * 0.22;

  // Trunk
  ctx.fillStyle = '#4a3022';
  ctx.fillRect(x - trunkW / 2, baseY - trunkH, trunkW, trunkH);
  ctx.fillStyle = '#63412e';
  ctx.fillRect(x - trunkW / 2, baseY - trunkH, trunkW * 0.4, trunkH);

  // 4 layered bough tiers from bottom to crown
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const tierY = baseY - trunkH * 0.7 - t * (height * 0.58);
    const tierH = height * (0.36 - t * 0.055);
    const halfW = height * (0.33 - t * 0.065);

    ctx.beginPath();
    ctx.moveTo(x, tierY - tierH);
    ctx.quadraticCurveTo(x + halfW * 0.55, tierY - tierH * 0.35, x + halfW, tierY);
    ctx.lineTo(x + halfW * 0.28, tierY - tierH * 0.14);
    ctx.lineTo(x, tierY + 2);
    ctx.lineTo(x - halfW * 0.28, tierY - tierH * 0.14);
    ctx.lineTo(x - halfW, tierY);
    ctx.quadraticCurveTo(x - halfW * 0.55, tierY - tierH * 0.35, x, tierY - tierH);
    ctx.closePath();

    ctx.fillStyle = colors[Math.min(colors.length - 1, i % colors.length)];
    ctx.fill();

    // Lit left slope accent
    ctx.beginPath();
    ctx.moveTo(x, tierY - tierH);
    ctx.lineTo(x - halfW, tierY);
    ctx.lineTo(x - halfW * 0.2, tierY - tierH * 0.14);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();

    if (snowy) {
      ctx.beginPath();
      ctx.moveTo(x, tierY - tierH);
      ctx.lineTo(x + halfW * 0.66, tierY - tierH * 0.28);
      ctx.quadraticCurveTo(x + halfW * 0.25, tierY - tierH * 0.18, x, tierY - tierH * 0.36);
      ctx.quadraticCurveTo(x - halfW * 0.25, tierY - tierH * 0.18, x - halfW * 0.66, tierY - tierH * 0.28);
      ctx.closePath();
      ctx.fillStyle = '#edf6ff';
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Draw a framed window with optional warm glow, muntins, arch top, and shutters. */
export function drawWindow(ctx, x, y, w, h, opts = {}) {
  const {
    glassTop = '#ffe596',
    glassBottom = '#f5a94e',
    frameColor = '#3a2920',
    sillColor = '#5b4335',
    panesX = 2,
    panesY = 2,
    arched = false,
    glow = true,
    shutterColor = null,
  } = opts;

  ctx.save();
  if (glow) {
    drawGlow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.15, 'rgba(255, 212, 118, 0.34)');
  }

  // Optional open side shutters
  if (shutterColor) {
    const sw = Math.max(5, w * 0.3);
    ctx.fillStyle = shutterColor;
    ctx.fillRect(x - sw - 2, y + 1, sw, h - 2);
    ctx.fillRect(x + w + 2, y + 1, sw, h - 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(x - sw - 2, y + 1, sw, h - 2);
    ctx.strokeRect(x + w + 2, y + 1, sw, h - 2);
  }

  // Outer frame
  ctx.fillStyle = frameColor;
  if (arched) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + w / 2, w / 2 + 2.5, Math.PI, 0);
    ctx.lineTo(x + w + 2.5, y + h + 2);
    ctx.lineTo(x - 2.5, y + h + 2);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x - 2.5, y - 2.5, w + 5, h + 5);
  }

  // Glass fill
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, glassTop);
  grad.addColorStop(1, glassBottom);
  ctx.fillStyle = grad;
  if (arched) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }

  // Subtle diagonal glass highlight
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h * 0.35);
  ctx.lineTo(x + w * 0.55, y + 2);
  ctx.lineTo(x + w * 0.78, y + 2);
  ctx.lineTo(x + 2, y + h * 0.62);
  ctx.closePath();
  ctx.fill();

  // Muntin bars
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 1; i < panesX; i++) {
    const mx = x + (w * i) / panesX;
    ctx.moveTo(mx, y);
    ctx.lineTo(mx, y + h);
  }
  for (let j = 1; j < panesY; j++) {
    const my = y + (h * j) / panesY;
    ctx.moveTo(x, my);
    ctx.lineTo(x + w, my);
  }
  ctx.stroke();

  // Bottom sill ledge
  ctx.fillStyle = sillColor;
  ctx.fillRect(x - 4, y + h + 1, w + 8, 4);
  ctx.restore();
}

/** Draw a sloped striped market awning with scalloped valance. */
export function drawAwning(ctx, x, y, w, h, colorA, colorB, stripes = 7) {
  ctx.save();
  // Soft drop shadow beneath awning
  ctx.fillStyle = 'rgba(12, 18, 30, 0.34)';
  ctx.fillRect(x + 3, y + h - 1, w - 6, 8);

  const sw = w / stripes;
  const slopeH = h * 0.76;
  const scallopR = sw / 2;

  for (let i = 0; i < stripes; i++) {
    const sx = x + i * sw;
    const isA = i % 2 === 0;
    ctx.fillStyle = isA ? colorA : colorB;

    // Sloped top trapezoid
    const insetTopL = (i / stripes - 0.5) * -8;
    const insetTopR = ((i + 1) / stripes - 0.5) * -8;
    ctx.beginPath();
    ctx.moveTo(sx + insetTopL + 3, y);
    ctx.lineTo(sx + sw + insetTopR - 3, y);
    ctx.lineTo(sx + sw, y + slopeH);
    ctx.lineTo(sx, y + slopeH);
    ctx.closePath();
    ctx.fill();

    // Scalloped front valance tab
    ctx.beginPath();
    ctx.moveTo(sx, y + slopeH);
    ctx.lineTo(sx + sw, y + slopeH);
    ctx.lineTo(sx + sw, y + h - scallopR * 0.65);
    ctx.arc(sx + sw / 2, y + h - scallopR * 0.65, scallopR, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // Shade on vertical valance for crisp 3D fold
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(sx, y + slopeH, sw, h - slopeH - scallopR * 0.4);
  }

  // Subtle top bar & ridge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 1);
  ctx.lineTo(x + w - 4, y + 1);
  ctx.stroke();
  ctx.restore();
}

/** Draw a framed wooden signboard with crisp lettering. */
export function drawSignboard(ctx, x, y, w, h, label, bgColor = '#2a3a4d', borderColor = '#d9a45b', textColor = '#fdf4de') {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRectPath(ctx, x + 2, y + 2, w, h, 3);
  ctx.fill();

  roundRectPath(ctx, x, y, w, h, 3);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Corner brass rivets
  ctx.fillStyle = borderColor;
  const inset = 3.5;
  for (const [rx, ry] of [
    [x + inset, y + inset],
    [x + w - inset, y + inset],
    [x + inset, y + h - inset],
    [x + w - inset, y + h - inset],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = textColor;
  ctx.font = `700 ${Math.max(8, Math.min(11, h * 0.56))}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

/** Draw a glowing hanging lantern (round, oval, or star-ribbed) with warm radial halo. */
export function drawLantern(ctx, x, y, radius = 8, bodyColor = '#ff9f43', glowColor = 'rgba(255, 200, 96, 0.55)', style = 'oval') {
  ctx.save();
  drawGlow(ctx, x, y, radius * 3.8, glowColor);

  // Hanging wire
  ctx.strokeStyle = '#242b38';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x, y - radius * 1.45);
  ctx.lineTo(x, y - radius * 0.9);
  ctx.stroke();

  if (style === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? radius * 1.25 : radius * 0.54;
      const px = x + Math.cos(ang) * rr;
      const py = y + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = bodyColor;
    ctx.fill();
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const rx = style === 'round' ? radius : radius * 0.84;
    const ry = style === 'round' ? radius : radius * 1.12;

    // Lantern shell
    const grad = ctx.createRadialGradient(x - rx * 0.2, y - ry * 0.2, 1, x, y, ry * 1.1);
    grad.addColorStop(0, '#fff7d6');
    grad.addColorStop(0.45, bodyColor);
    grad.addColorStop(1, '#7c2818');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rib curves
    ctx.strokeStyle = 'rgba(42, 18, 12, 0.32)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(x, y, rx * 0.48, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Caps and tassel
    ctx.fillStyle = '#2b2420';
    ctx.fillRect(x - rx * 0.45, y - ry - 1.5, rx * 0.9, 2.6);
    ctx.fillRect(x - rx * 0.38, y + ry - 1, rx * 0.76, 2.4);
    ctx.strokeStyle = '#e5a93c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y + ry + 1.4);
    ctx.lineTo(x, y + ry + 5.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw shimmering horizontal water ripples across a water surface band. */
export function drawWaterRipples(ctx, x, y, w, h, count, seed, colors = ['rgba(255,220,150,0.28)', 'rgba(180,220,255,0.2)']) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const depth = rng();
    const ry = y + depth * h;
    const rw = (12 + rng() * 34) * (0.55 + depth * 0.85);
    const rx = x + rng() * (w - rw);
    ctx.strokeStyle = colors[Math.floor(rng() * colors.length)];
    ctx.lineWidth = 1 + depth * 1.4;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + rw * 0.5, ry - 1.2, rx + rw, ry);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw an ornate clock or dial face with tick marks and configurable hand angles (radians). */
export function drawClockFace(ctx, cx, cy, r, hourAngle, minAngle = null, opts = {}) {
  const {
    rimColor = '#c89b4b',
    faceColor = '#fdf5df',
    tickColor = '#2b3344',
    handColor = '#1e2534',
    accentHand = '#c93b2b',
    glow = true,
  } = opts;

  ctx.save();
  if (glow) {
    drawGlow(ctx, cx, cy, r * 2.1, 'rgba(255, 232, 166, 0.35)');
  }

  // Outer brass bezel
  ctx.fillStyle = rimColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Dial face
  ctx.fillStyle = faceColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle inner ring
  ctx.strokeStyle = 'rgba(40,48,65,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // 12 dial ticks
  ctx.strokeStyle = tickColor;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 3 === 0;
    const r0 = r * (isMajor ? 0.68 : 0.78);
    const r1 = r * 0.92;
    ctx.lineWidth = isMajor ? 2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Hour / primary hand
  ctx.strokeStyle = minAngle === null ? accentHand : handColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(hourAngle) * r * 0.16, cy - Math.sin(hourAngle) * r * 0.16);
  ctx.lineTo(cx + Math.cos(hourAngle) * r * (minAngle === null ? 0.72 : 0.54), cy + Math.sin(hourAngle) * r * (minAngle === null ? 0.72 : 0.54));
  ctx.stroke();

  // Optional minute hand
  if (minAngle !== null) {
    ctx.strokeStyle = handColor;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(minAngle) * r * 0.14, cy - Math.sin(minAngle) * r * 0.14);
    ctx.lineTo(cx + Math.cos(minAngle) * r * 0.76, cy + Math.sin(minAngle) * r * 0.76);
    ctx.stroke();
  }

  // Center pin
  ctx.fillStyle = rimColor;
  ctx.beginPath();
  ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a coopered wooden barrel with iron hoops. */
export function drawBarrel(ctx, x, y, w = 20, h = 26, woodColor = '#7d4d2c') {
  ctx.save();
  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h, w * 0.56, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bulging stave silhouette
  ctx.beginPath();
  ctx.moveTo(x + 2, y);
  ctx.quadraticCurveTo(x - 2.5, y + h / 2, x + 2, y + h);
  ctx.lineTo(x + w - 2, y + h);
  ctx.quadraticCurveTo(x + w + 2.5, y + h / 2, x + w - 2, y);
  ctx.closePath();
  ctx.fillStyle = woodColor;
  ctx.fill();
  ctx.strokeStyle = '#3b2213';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Vertical stave seams
  ctx.strokeStyle = 'rgba(38, 20, 10, 0.35)';
  ctx.lineWidth = 0.9;
  for (const frac of [0.3, 0.52, 0.74]) {
    ctx.beginPath();
    ctx.moveTo(x + w * frac, y + 1);
    ctx.lineTo(x + w * frac, y + h - 1);
    ctx.stroke();
  }

  // Iron hoops
  ctx.fillStyle = '#3b424c';
  ctx.fillRect(x, y + h * 0.2, w, 2.6);
  ctx.fillRect(x, y + h * 0.72, w, 2.6);

  // Top rim
  ctx.fillStyle = '#5e371f';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 1, w * 0.42, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a slatted wooden cargo crate with diagonal bracing. */
export function drawCrate(ctx, x, y, w = 26, h = 22, baseColor = '#b7834c', trimColor = '#8a5d2e') {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(x + 2, y + h - 1, w, 3.5);

  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, w, h);

  // Plank gaps
  ctx.strokeStyle = 'rgba(65, 39, 18, 0.42)';
  ctx.lineWidth = 1;
  for (let py = y + 6; py < y + h - 3; py += 6) {
    ctx.beginPath();
    ctx.moveTo(x + 2, py);
    ctx.lineTo(x + w - 2, py);
    ctx.stroke();
  }

  // Diagonal brace
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h - 3);
  ctx.lineTo(x + w - 3, y + 3);
  ctx.stroke();

  // Outer frame
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.restore();
}

/** Draw a crisp perched or flying seagull. */
export function drawSeagull(ctx, x, y, scale = 1, mode = 'perched', facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  if (mode === 'flying') {
    ctx.strokeStyle = '#f5f8fc';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 2);
    ctx.quadraticCurveTo(-6, -7, 0, 0);
    ctx.quadraticCurveTo(6, -7, 12, 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Perched gull legs
  ctx.strokeStyle = '#e09f3e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.lineTo(-2, 13);
  ctx.moveTo(3, 6);
  ctx.lineTo(3, 13);
  ctx.stroke();

  // Plump white body
  ctx.fillStyle = '#f7f9fc';
  ctx.beginPath();
  ctx.ellipse(0, 1, 11, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Slate-grey folded wing & dark wingtip
  ctx.fillStyle = '#8b9eb3';
  ctx.beginPath();
  ctx.ellipse(-2, 1, 9.5, 4.6, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f3d4c';
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(-15, 5);
  ctx.lineTo(-8, 5.5);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8, -6.5, 5.4, 0, Math.PI * 2);
  ctx.fill();

  // Yellow beak with red spot
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.moveTo(12.5, -7.2);
  ctx.lineTo(19, -5.2);
  ctx.lineTo(12.5, -4);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#18212d';
  ctx.beginPath();
  ctx.arc(9.8, -7.2, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a seated harbor cat with curled tail and perked ears. */
export function drawCat(ctx, x, y, scale = 1, furColor = '#df8642', accentColor = '#f7d6b0') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 11, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curled tail
  ctx.strokeStyle = furColor;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, 7);
  ctx.bezierCurveTo(15, 6, 16, -4, 11, -6);
  ctx.stroke();

  // Seated body
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(0, 2.5, 7.6, 8.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chest bib
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.ellipse(-1.5, 4, 3.6, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.arc(-1, -7.5, 5.8, 0, Math.PI * 2);
  ctx.fill();

  // Pointed ears
  ctx.beginPath();
  ctx.moveTo(-6, -10.5);
  ctx.lineTo(-5.5, -16.5);
  ctx.lineTo(-1.2, -12.5);
  ctx.moveTo(4, -10.5);
  ctx.lineTo(3.8, -16.5);
  ctx.lineTo(-0.5, -12.5);
  ctx.fill();

  // Eyes & pink nose
  ctx.fillStyle = '#1b2430';
  ctx.beginPath();
  ctx.arc(-3.2, -8, 1.05, 0, Math.PI * 2);
  ctx.arc(1.2, -8, 1.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f29cb0';
  ctx.beginPath();
  ctx.arc(-1, -6, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Paws
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.ellipse(-3.2, 9.5, 2.6, 1.6, 0, 0, Math.PI * 2);
  ctx.ellipse(1.6, 9.5, 2.6, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a stylized illustrated townsfolk / visitor figure. */
export function drawPerson(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    coatColor = '#2e597a',
    pantsColor = '#232c3d',
    skinColor = '#f2c5a0',
    hairColor = '#3a271d',
    hatColor = null,
    scarfColor = null,
    facing = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 9, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.6, -12);
  ctx.lineTo(-3.2, -1);
  ctx.moveTo(2.6, -12);
  ctx.lineTo(3.2, -1);
  ctx.stroke();

  // Coat torso
  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.moveTo(-6.5, -11);
  ctx.lineTo(-5.2, -26);
  ctx.quadraticCurveTo(0, -28.5, 5.2, -26);
  ctx.lineTo(6.5, -11);
  ctx.closePath();
  ctx.fill();

  // Scarf accent
  if (scarfColor) {
    ctx.fillStyle = scarfColor;
    ctx.fillRect(-4.6, -26.8, 9.2, 3.2);
    ctx.fillRect(facing > 0 ? 1.5 : -4, -24, 2.6, 6);
  }

  // Head
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(0, -32, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(0, -33.2, 5.3, Math.PI * 0.95, Math.PI * 2.08);
  ctx.fill();

  // Optional hat
  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.ellipse(0, -35.8, 7.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -36, 4.6, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

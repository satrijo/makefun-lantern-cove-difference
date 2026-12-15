// Level 3 Scene Renderer: Lantern Pier Festival (600 x 450).
// Draws both left (original) and right (altered) variants with 9 explicit differences.

import {
  drawClockFace,
  drawCrate,
  drawGlow,
  drawLantern,
  drawPerson,
  drawRidge,
  drawSignboard,
  drawStarfield,
  drawWaterRipples,
  drawWindow,
  fillSkyGradient,
  roundRectPath,
} from './draw-helpers.js';

function drawSkyLantern(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawGlow(ctx, 0, 2, 28, 'rgba(255, 194, 96, 0.42)', 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = '#ffab52';
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.quadraticCurveTo(0, -14, 7, -10);
  ctx.lineTo(5.5, 8);
  ctx.lineTo(-5.5, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff0b2';
  ctx.beginPath();
  ctx.ellipse(0, 3, 4.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#995424';
  ctx.lineWidth = 1;
  ctx.strokeRect(-5, 7, 10, 2);
  ctx.restore();
}

function drawOwl(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Body
  ctx.fillStyle = '#8b6852';
  ctx.beginPath();
  ctx.ellipse(0, 2, 7.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cream belly feathers
  ctx.fillStyle = '#e5d4be';
  ctx.beginPath();
  ctx.ellipse(0, 4, 4.8, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts
  ctx.fillStyle = '#6f503c';
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.lineTo(-8, -12);
  ctx.lineTo(-2, -7);
  ctx.moveTo(6, -5);
  ctx.lineTo(8, -12);
  ctx.lineTo(2, -7);
  ctx.fill();
  // Head
  ctx.fillStyle = '#8b6852';
  ctx.beginPath();
  ctx.arc(0, -5, 6.2, 0, Math.PI * 2);
  ctx.fill();
  // Big golden eyes
  ctx.fillStyle = '#ffd55a';
  ctx.beginPath();
  ctx.arc(-2.5, -5.2, 2.3, 0, Math.PI * 2);
  ctx.arc(2.5, -5.2, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18141c';
  ctx.beginPath();
  ctx.arc(-2.5, -5.2, 1.1, 0, Math.PI * 2);
  ctx.arc(2.5, -5.2, 1.1, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#f2a438';
  ctx.beginPath();
  ctx.moveTo(-1.5, -3.5);
  ctx.lineTo(1.5, -3.5);
  ctx.lineTo(0, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLotusLantern(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  drawGlow(ctx, 0, -2, 24, 'rgba(255, 175, 130, 0.45)', 'rgba(255, 150, 110, 0)');
  // Water reflection
  ctx.fillStyle = 'rgba(255, 190, 120, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 13, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lily pad
  ctx.fillStyle = '#24594c';
  ctx.beginPath();
  ctx.ellipse(0, 3, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pink petals
  ctx.fillStyle = '#f58ca8';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 3.4, -1 - (2 - Math.abs(i)) * 1.1, 3.6, 6, i * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  // Inner flame
  ctx.fillStyle = '#fff2a8';
  ctx.beginPath();
  ctx.ellipse(0, -4, 2.6, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSleepingFox(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Curled reddish body
  ctx.fillStyle = '#d96934';
  ctx.beginPath();
  ctx.ellipse(0, 2, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fluffy tail with white tip
  ctx.beginPath();
  ctx.ellipse(6, 5, 8, 4.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6efe4';
  ctx.beginPath();
  ctx.ellipse(12, 4, 4, 2.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Head & ears
  ctx.fillStyle = '#e0723b';
  ctx.beginPath();
  ctx.arc(-6, -1, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-10, -10);
  ctx.lineTo(-6, -6);
  ctx.moveTo(-3, -4);
  ctx.lineTo(-2, -10);
  ctx.lineTo(-6, -6);
  ctx.fill();
  // Closed eyes
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-8.5, -1);
  ctx.lineTo(-6, -1);
  ctx.stroke();
  ctx.restore();
}

export function drawFestivalScene(ctx, w, h, isRight) {
  // 1. Deep starlit festival night sky
  fillSkyGradient(ctx, 0, 0, w, 250, [
    [0.0, '#090e24'],
    [0.42, '#16214a'],
    [0.78, '#2b3669'],
    [1.0, '#4f406b'],
  ]);
  drawStarfield(ctx, 0, 0, w, 190, 95, 909, 0.92);

  // Full harvest moon (top-left)
  ctx.save();
  drawGlow(ctx, 108, 72, 78, 'rgba(255, 236, 175, 0.34)', 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = '#fff1c7';
  ctx.beginPath();
  ctx.arc(108, 72, 30, 0, Math.PI * 2);
  ctx.fill();
  // Subtle moon craters
  ctx.fillStyle = 'rgba(218, 192, 138, 0.45)';
  ctx.beginPath();
  ctx.arc(98, 66, 6, 0, Math.PI * 2);
  ctx.arc(116, 78, 8, 0, Math.PI * 2);
  ctx.arc(112, 58, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Drifting glowing sky lanterns
  drawSkyLantern(ctx, 258, 56, 0.85);
  drawSkyLantern(ctx, 434, 62, 0.95);
  drawSkyLantern(ctx, 514, 92, 0.72);
  drawSkyLantern(ctx, 176, 94, 0.68);
  // DIFF f1: Upper-center drifting sky lantern (present on Left, missing on Right)
  if (!isRight) {
    drawSkyLantern(ctx, 342, 78, 1.05);
  }

  // 2. Distant bay silhouettes & pagoda horizon
  drawRidge(
    ctx,
    [[0, 222], [85, 198], [190, 214], [310, 196], [420, 214], [520, 194], [600, 210]],
    265,
    '#1b2345',
  );
  // Subtle distant island shoreline lights
  for (const [lx, ly] of [[42, 226], [62, 228], [308, 222], [326, 225], [344, 224]]) {
    drawGlow(ctx, lx, ly, 8, 'rgba(255, 210, 120, 0.55)', 'rgba(255, 200, 100, 0)');
  }

  // 3. Dark reflective night bay water
  fillSkyGradient(ctx, 0, 240, w, h - 240, [
    [0.0, '#162040'],
    [0.38, '#101b38'],
    [0.75, '#0b142c'],
    [1.0, '#080f22'],
  ]);

  // 4. Ornate Waterfront Festival Pavilion / Bandstand (center-left)
  ctx.save();
  // Warm illuminated interior glow
  drawGlow(ctx, 201, 244, 78, 'rgba(255, 196, 108, 0.32)', 'rgba(255, 170, 80, 0)');
  // Stone platform base
  ctx.fillStyle = '#484a5e';
  ctx.fillRect(130, 282, 142, 14);
  // Back lattice screen
  ctx.fillStyle = '#2d243b';
  ctx.fillRect(142, 206, 118, 76);
  ctx.fillStyle = 'rgba(255, 208, 126, 0.25)';
  ctx.fillRect(150, 212, 102, 58);
  // Red lacquer pillars
  ctx.fillStyle = '#b6393c';
  for (const px of [140, 176, 222, 256]) {
    ctx.fillRect(px, 198, 7, 86);
  }
  // Curved upturned pavilion roof (two-tier)
  ctx.fillStyle = '#23304d';
  ctx.beginPath();
  ctx.moveTo(114, 204);
  ctx.quadraticCurveTo(156, 194, 201, 148);
  ctx.quadraticCurveTo(246, 194, 288, 204);
  ctx.lineTo(274, 212);
  ctx.lineTo(128, 212);
  ctx.closePath();
  ctx.fill();
  // Gold roof ridge trim
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(116, 204);
  ctx.quadraticCurveTo(158, 192, 201, 148);
  ctx.quadraticCurveTo(244, 192, 286, 204);
  ctx.stroke();

  // DIFF f2: Pavilion roof finial (golden orb on Left vs crescent moon on Right)
  ctx.fillStyle = '#f5ca5c';
  if (!isRight) {
    ctx.fillRect(199, 138, 4, 12);
    ctx.beginPath();
    ctx.arc(201, 134, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff4c2';
    ctx.beginPath();
    ctx.arc(199, 132, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(199, 140, 4, 10);
    ctx.beginPath();
    ctx.arc(201, 133, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b2754';
    ctx.beginPath();
    ctx.arc(205, 130, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging red lanterns under pavilion eaves
  for (const lx of [136, 168, 201, 234, 266]) {
    drawLantern(ctx, lx, 218, 4.8, '#eb544d', 'rgba(255, 120, 80, 0.45)');
  }
  // Violinist performing inside pavilion
  drawPerson(ctx, 201, 264, { coat: '#364b75', pants: '#1f2842', hat: '#263454', scarf: '#f2c252', scale: 0.92 });
  // Violin & bow
  ctx.fillStyle = '#b45c2a';
  ctx.beginPath();
  ctx.ellipse(208, 258, 5, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0dec0';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(204, 254);
  ctx.lineTo(216, 263);
  ctx.stroke();
  ctx.restore();

  // 5. Clockwork Tide-Gauge Tower (right waterfront)
  ctx.save();
  // Tower masonry body
  ctx.fillStyle = '#3c4563';
  ctx.fillRect(472, 134, 76, 164);
  // Warm stone corner quoins
  ctx.fillStyle = '#535e82';
  for (let qy = 140; qy < 292; qy += 16) {
    ctx.fillRect(472, qy, 8, 9);
    ctx.fillRect(540, qy, 8, 9);
  }
  // Pointed copper dome roof
  ctx.fillStyle = '#2d6368';
  ctx.beginPath();
  ctx.moveTo(464, 136);
  ctx.quadraticCurveTo(510, 86, 556, 136);
  ctx.closePath();
  ctx.fill();
  // Finial spire
  ctx.strokeStyle = '#e5be62';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(510, 108);
  ctx.lineTo(510, 88);
  ctx.stroke();
  // Illuminated Tide-Gauge Clock Dial
  // DIFF f3: Tide clock hands (2:00 on Left vs 7:30 on Right)
  if (!isRight) {
    drawClockFace(ctx, 510, 172, 22, -Math.PI / 6, -Math.PI / 2, {
      rim: '#e2b659',
      face: '#fff4d4',
      hand: '#1a2340',
      glow: true,
    });
  } else {
    drawClockFace(ctx, 510, 172, 22, (Math.PI * 3) / 4, Math.PI / 2, {
      rim: '#e2b659',
      face: '#fff4d4',
      hand: '#1a2340',
      glow: true,
    });
  }
  // Warm arched tower window below clock
  drawWindow(ctx, 495, 220, 30, 38, { arched: true, glass: '#ffce6e', lit: true });
  ctx.restore();

  // 6. Festival Tea & Bao Cart (center-right)
  ctx.save();
  // Cart canopy posts
  ctx.fillStyle = '#5e3b2c';
  ctx.fillRect(334, 232, 5, 64);
  ctx.fillRect(422, 232, 5, 64);
  // Curved striped canopy
  ctx.fillStyle = '#9c363e';
  ctx.beginPath();
  ctx.moveTo(324, 236);
  ctx.quadraticCurveTo(380, 214, 436, 236);
  ctx.lineTo(432, 244);
  ctx.lineTo(328, 244);
  ctx.closePath();
  ctx.fill();
  // Cart wooden body
  ctx.fillStyle = '#8b5739';
  ctx.fillRect(332, 264, 96, 32);
  ctx.fillStyle = '#a86e48';
  ctx.fillRect(328, 260, 104, 6);
  // Steaming bamboo baskets on counter
  ctx.fillStyle = '#d6b072';
  ctx.fillRect(374, 248, 22, 12);
  ctx.fillRect(400, 251, 18, 9);
  ctx.strokeStyle = 'rgba(240, 245, 255, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(382, 246);
  ctx.quadraticCurveTo(379, 238, 385, 234);
  ctx.moveTo(390, 246);
  ctx.quadraticCurveTo(393, 238, 388, 233);
  ctx.stroke();
  // Signboard "TEA"
  drawSignboard(ctx, 380, 279, 44, 15, '#262033', '#e8be66', '#fcecc9', 'TEA');
  // Cart wheels
  ctx.strokeStyle = '#472c1e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(350, 294, 11, 0, Math.PI * 2);
  ctx.arc(412, 294, 11, 0, Math.PI * 2);
  ctx.stroke();

  // DIFF f4: Tea cart hanging lantern color (crimson-amber on Left vs glowing jade-teal on Right)
  if (!isRight) {
    drawLantern(ctx, 342, 248, 6.2, '#f26a44', 'rgba(255, 140, 82, 0.55)');
  } else {
    drawLantern(ctx, 342, 248, 6.2, '#35d0a8', 'rgba(65, 232, 185, 0.55)');
  }
  ctx.restore();

  // 7. Waterfront Timber Boardwalk, Railing & Characters
  ctx.save();
  // Boardwalk deck
  ctx.fillStyle = '#533b32';
  ctx.fillRect(0, 294, w, 34);
  ctx.strokeStyle = '#382620';
  ctx.lineWidth = 1.3;
  for (let bx = 8; bx < w; bx += 14) {
    ctx.beginPath();
    ctx.moveTo(bx, 294);
    ctx.lineTo(bx, 328);
    ctx.stroke();
  }
  // Pier edge beam & dark pilings
  ctx.fillStyle = '#3a2720';
  ctx.fillRect(0, 326, w, 8);
  for (const px of [44, 148, 260, 368, 466, 560]) {
    ctx.fillRect(px, 332, 8, 22);
  }
  // Wooden railing & carved lantern posts
  ctx.fillStyle = '#6c493a';
  ctx.fillRect(0, 290, 126, 4);
  ctx.fillRect(286, 290, 36, 4);
  ctx.fillRect(448, 290, 152, 4);
  for (const px of [62, 292, 456, 558]) {
    ctx.fillStyle = '#7b5342';
    ctx.fillRect(px, 282, 8, 24);
    ctx.fillStyle = '#996a54';
    ctx.fillRect(px - 2, 280, 12, 4);
  }

  // Crate beside left pier post
  drawCrate(ctx, 90, 294, 24, 20, '#8d603a');

  // DIFF f6: Perched owl on left pier post (Left) vs hopped onto crate beside it (Right)
  if (!isRight) {
    drawOwl(ctx, 66, 272);
  } else {
    drawOwl(ctx, 102, 286);
  }

  // Sleeping red fox curled beside tea cart
  drawSleepingFox(ctx, 434, 304);

  // Child standing on boardwalk watching the lanterns
  drawPerson(ctx, 270, 304, { coat: '#4986b8', pants: '#273552', hat: '#d65252', scarf: '#f4d35e', scale: 0.78 });

  // DIFF f5: Colorful spinning pinwheel held by child (present on Left, missing on Right)
  if (!isRight) {
    ctx.strokeStyle = '#d9c6a3';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(276, 302);
    ctx.lineTo(284, 274);
    ctx.stroke();
    const blades = ['#ff6b6b', '#ffd93d', '#4ecdc4', '#a685e2'];
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(284, 274);
      ctx.rotate((i * Math.PI) / 2 + 0.35);
      ctx.fillStyle = blades[i];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, -3);
      ctx.lineTo(6, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(284, 274, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // DIFF f9: Glowing crimson star lantern perched atop rightmost pier post (present on Left, missing on Right)
  if (!isRight) {
    ctx.strokeStyle = '#e2be6d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(562, 280);
    ctx.lineTo(562, 266);
    ctx.stroke();
    drawGlow(ctx, 562, 272, 26, 'rgba(255, 110, 95, 0.55)', 'rgba(255, 90, 75, 0)');
    ctx.fillStyle = '#ff6b5c';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 11 : 5;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = 562 + Math.cos(a) * r;
      const py = 272 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe99e';
    ctx.beginPath();
    ctx.arc(562, 272, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. Shimmering night water reflections & ripples
  ctx.save();
  // Moon reflection column
  ctx.fillStyle = 'rgba(255, 238, 180, 0.14)';
  ctx.fillRect(88, 336, 44, 108);
  // Pavilion warm reflection
  ctx.fillStyle = 'rgba(255, 160, 88, 0.14)';
  ctx.fillRect(156, 336, 98, 92);
  // Tower reflection
  ctx.fillStyle = 'rgba(255, 206, 112, 0.15)';
  ctx.fillRect(486, 336, 50, 96);
  drawWaterRipples(ctx, 8, 336, w - 16, h - 344, 62, 912, 'rgba(255, 222, 148, 0.34)', 'rgba(116, 152, 212, 0.22)');
  ctx.restore();

  // 9. Festival Junk Boat moored bottom-left
  ctx.save();
  // Water shadow
  ctx.fillStyle = 'rgba(4, 8, 18, 0.52)';
  ctx.beginPath();
  ctx.ellipse(144, 412, 72, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mast
  ctx.strokeStyle = '#5c3c28';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(148, 388);
  ctx.lineTo(148, 304);
  ctx.stroke();
  // Ribbed fan junk sail
  ctx.fillStyle = '#c84b44';
  ctx.beginPath();
  ctx.moveTo(116, 314);
  ctx.quadraticCurveTo(154, 304, 186, 316);
  ctx.lineTo(182, 376);
  ctx.lineTo(120, 376);
  ctx.closePath();
  ctx.fill();
  // Bamboo battens across sail
  ctx.strokeStyle = '#732420';
  ctx.lineWidth = 1.4;
  for (const by of [328, 344, 360]) {
    ctx.beginPath();
    ctx.moveTo(118, by);
    ctx.lineTo(184, by);
    ctx.stroke();
  }

  // DIFF f7: Golden sail emblem (sun disc on Left vs crescent moon on Right)
  ctx.fillStyle = '#f8d264';
  if (!isRight) {
    ctx.beginPath();
    ctx.arc(152, 344, 10.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(152, 344, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c84b44';
    ctx.beginPath();
    ctx.arc(157, 341, 9.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boat cabin with warm lantern glow
  ctx.fillStyle = '#6c422c';
  ctx.fillRect(166, 372, 32, 16);
  ctx.fillStyle = '#ffd573';
  ctx.fillRect(172, 376, 18, 8);
  // Curved wooden hull
  ctx.fillStyle = '#4e2f23';
  ctx.beginPath();
  ctx.moveTo(74, 384);
  ctx.quadraticCurveTo(144, 392, 214, 382);
  ctx.lineTo(198, 410);
  ctx.lineTo(94, 410);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e5b75a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, 388);
  ctx.quadraticCurveTo(144, 396, 210, 386);
  ctx.stroke();
  // Hanging bow lantern
  drawLantern(ctx, 76, 376, 4.8, '#ffcf6b', 'rgba(255, 200, 100, 0.5)');
  ctx.restore();

  // 10. Floating Lotus Water Lanterns (bottom-right)
  drawLotusLantern(ctx, 356, 382);
  drawLotusLantern(ctx, 514, 378);
  // DIFF f8: Foreground center-right floating lotus lantern (present on Left, missing on Right)
  if (!isRight) {
    drawLotusLantern(ctx, 434, 406);
  }
}

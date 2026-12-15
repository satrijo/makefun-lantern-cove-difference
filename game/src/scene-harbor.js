// Level 1 Scene Renderer: Harbor Market at Dusk (600 x 450).
// Draws both left (original) and right (altered) variants with 7 explicit differences.

import {
  drawAwning,
  drawBarrel,
  drawCat,
  drawClockFace,
  drawCloud,
  drawCrate,
  drawGlow,
  drawLantern,
  drawPerson,
  drawRidge,
  drawSeagull,
  drawSignboard,
  drawStarfield,
  drawWaterRipples,
  drawWindow,
  fillSkyGradient,
  makeRng,
  roundRectPath,
} from './draw-helpers.js';

function drawStarEmblem(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLifeRing(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = '#f5f2eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d64545';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a - 0.28, a + 0.28);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20,24,35,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawHarborScene(ctx, w, h, isRight) {
  // 1. Twilight dusk sky gradient
  fillSkyGradient(ctx, 0, 0, w, 250, [
    [0.0, '#182442'],
    [0.28, '#383862'],
    [0.58, '#8d4c68'],
    [0.82, '#dc7b63'],
    [1.0, '#f9c27a'],
  ]);

  // Subtle upper stars
  drawStarfield(ctx, 0, 0, w, 120, 42, 101, 0.72);

  // Setting sun glow near horizon
  drawGlow(ctx, 130, 224, 155, 'rgba(255, 214, 134, 0.52)', 'rgba(255, 160, 100, 0)');

  // Crescent moon (top-left)
  ctx.save();
  drawGlow(ctx, 165, 58, 34, 'rgba(255, 240, 195, 0.25)', 'rgba(255, 240, 195, 0)');
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(165, 58, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#252d50';
  ctx.beginPath();
  ctx.arc(171, 54, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warm dusk clouds
  drawCloud(ctx, 275, 72, 1.05, 'rgba(246, 173, 143, 0.72)', 'rgba(130, 74, 104, 0.55)');
  drawCloud(ctx, 415, 58, 0.85, 'rgba(240, 166, 142, 0.65)', 'rgba(105, 64, 98, 0.45)');
  drawCloud(ctx, 96, 106, 0.72, 'rgba(252, 192, 144, 0.65)', 'rgba(154, 86, 108, 0.48)');

  // Distant silhouettes of flying gulls in the sky
  ctx.save();
  ctx.strokeStyle = 'rgba(42, 34, 58, 0.65)';
  ctx.lineWidth = 1.5;
  for (const [gx, gy, s] of [[224, 118, 6], [242, 110, 5], [374, 96, 5.5]]) {
    ctx.beginPath();
    ctx.moveTo(gx - s, gy + 2);
    ctx.quadraticCurveTo(gx - s / 2, gy - 3, gx, gy + 1);
    ctx.quadraticCurveTo(gx + s / 2, gy - 3, gx + s, gy + 2);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Distant bay hills & coastal headland
  drawRidge(
    ctx,
    [[0, 214], [75, 186], [150, 206], [235, 188], [330, 212], [440, 192], [535, 202], [600, 188]],
    258,
    '#514366',
  );
  drawRidge(
    ctx,
    [[0, 224], [48, 202], [116, 212], [186, 232], [280, 236], [420, 232], [540, 224], [600, 218]],
    275,
    '#373756',
  );

  // 3. Headland Lighthouse (far left)
  ctx.save();
  // Soft light beam sweeping right
  const beam = ctx.createLinearGradient(68, 126, 238, 104);
  beam.addColorStop(0, 'rgba(255, 240, 175, 0.38)');
  beam.addColorStop(1, 'rgba(255, 240, 175, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(68, 122);
  ctx.lineTo(240, 88);
  ctx.lineTo(240, 134);
  ctx.lineTo(68, 132);
  ctx.closePath();
  ctx.fill();
  // Rock base
  ctx.fillStyle = '#333447';
  ctx.beginPath();
  ctx.moveTo(22, 245);
  ctx.lineTo(44, 206);
  ctx.lineTo(96, 208);
  ctx.lineTo(124, 245);
  ctx.closePath();
  ctx.fill();
  // Tower shaft (white & crimson bands)
  ctx.fillStyle = '#f2ede4';
  ctx.beginPath();
  ctx.moveTo(54, 212);
  ctx.lineTo(60, 134);
  ctx.lineTo(76, 134);
  ctx.lineTo(82, 212);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c84b4b';
  ctx.fillRect(58, 152, 20, 14);
  ctx.fillRect(56, 182, 24, 14);
  // Lantern room
  ctx.fillStyle = '#252936';
  ctx.fillRect(57, 130, 22, 4);
  ctx.fillStyle = '#ffe596';
  ctx.fillRect(60, 118, 16, 12);
  drawGlow(ctx, 68, 124, 24, 'rgba(255, 235, 160, 0.65)', 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = '#c84b4b';
  ctx.beginPath();
  ctx.moveTo(57, 118);
  ctx.lineTo(68, 106);
  ctx.lineTo(79, 118);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Water background (mid-harbor behind pier & foreground harbor)
  fillSkyGradient(ctx, 0, 244, w, h - 244, [
    [0.0, '#444b70'],
    [0.24, '#2c4166'],
    [0.58, '#1e3557'],
    [1.0, '#142540'],
  ]);

  // 5. Harbor Buildings Row along the quay (y base = 290)
  // --- Building A: Fish Market Stall (left-center) ---
  ctx.save();
  // Wall
  ctx.fillStyle = '#e7d5bc';
  ctx.fillRect(128, 182, 140, 108);
  // Timber posts & beams
  ctx.fillStyle = '#6c4932';
  ctx.fillRect(128, 182, 6, 108);
  ctx.fillRect(262, 182, 6, 108);
  ctx.fillRect(128, 212, 140, 5);
  // Slate pitched roof
  ctx.fillStyle = '#3b4a63';
  ctx.beginPath();
  ctx.moveTo(118, 184);
  ctx.lineTo(136, 154);
  ctx.lineTo(260, 154);
  ctx.lineTo(276, 184);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4e607c';
  ctx.fillRect(136, 154, 124, 6);
  // Dark interior opening beneath awning
  ctx.fillStyle = '#2d2934';
  ctx.fillRect(138, 236, 120, 48);
  // Warm stall pendant lamp inside
  drawLantern(ctx, 198, 248, 4.5, '#ffd778', 'rgba(255, 200, 95, 0.45)');
  // Wooden counter + fish & lemon crates
  ctx.fillStyle = '#8b5c38';
  ctx.fillRect(134, 266, 128, 24);
  ctx.fillStyle = '#a97349';
  ctx.fillRect(132, 262, 132, 6);
  // Crate of silver fish (left on counter)
  drawCrate(ctx, 144, 250, 32, 15, '#9d6b3b');
  ctx.fillStyle = '#b9d4e8';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(151 + i * 6, 252, 5, 2.3, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crate of bright lemons (right on counter)
  drawCrate(ctx, 218, 250, 32, 15, '#9d6b3b');
  ctx.fillStyle = '#f5d24c';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(224 + i * 5.2, 251 + (i % 2) * 2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Signboard "FISH"
  drawSignboard(ctx, 198, 198, 62, 18, '#284560', '#e6c27a', '#f7f1e3', 'FISH');
  // DIFF h2: Fish stall awning stripes (coral-red on Left vs teal-blue on Right)
  const awningColor = isRight ? '#2a8c99' : '#d6504a';
  drawAwning(ctx, 122, 216, 152, 27, 10, awningColor, '#f6efe0');
  ctx.restore();

  // --- Building B: Harbor Bakery (center) ---
  ctx.save();
  // Chimney with curling smoke
  ctx.fillStyle = '#7e483c';
  ctx.fillRect(368, 118, 16, 36);
  ctx.fillStyle = '#5a322a';
  ctx.fillRect(365, 115, 22, 5);
  ctx.fillStyle = 'rgba(240, 232, 238, 0.35)';
  for (const [sx, sy, sr] of [[378, 106, 6], [386, 95, 8], [398, 84, 10]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm plaster/terracotta building body
  ctx.fillStyle = '#d99166';
  ctx.fillRect(274, 152, 124, 138);
  // Subtle horizontal brick courses
  ctx.strokeStyle = 'rgba(120, 62, 42, 0.2)';
  ctx.lineWidth = 1;
  for (let by = 164; by < 286; by += 12) {
    ctx.beginPath();
    ctx.moveTo(274, by);
    ctx.lineTo(398, by);
    ctx.stroke();
  }
  // Steep gable terracotta roof
  ctx.fillStyle = '#7d3a34';
  ctx.beginPath();
  ctx.moveTo(266, 156);
  ctx.lineTo(336, 112);
  ctx.lineTo(406, 156);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2dec2';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(268, 156);
  ctx.lineTo(336, 114);
  ctx.lineTo(404, 156);
  ctx.stroke();
  // Round attic vent
  ctx.fillStyle = '#3c2a30';
  ctx.beginPath();
  ctx.arc(336, 137, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2dec2';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Upstairs glowing arched window
  drawWindow(ctx, 320, 174, 32, 34, { arched: true, glass: '#ffe18b', lit: true });

  // DIFF h3: Lush flower box on bakery upstairs windowsill (present on Left, missing on Right)
  if (!isRight) {
    ctx.fillStyle = '#8e452e';
    ctx.fillRect(316, 207, 40, 9);
    ctx.fillStyle = '#2d7a47';
    for (let fx = 320; fx <= 352; fx += 6) {
      ctx.beginPath();
      ctx.arc(fx, 206, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    const blooms = [
      [322, 204, '#ff5c6c'],
      [330, 202, '#ffd94a'],
      [338, 204, '#ff6f91'],
      [346, 202, '#ffd94a'],
      [352, 205, '#ff5c6c'],
    ];
    for (const [bx, by, col] of blooms) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bakery signboard
  drawSignboard(ctx, 336, 229, 82, 17, '#4f2c22', '#e9c882', '#fdf2dc', 'BAKERY');
  // Ground floor bakery display window & door
  drawWindow(ctx, 336, 245, 48, 32, { glass: '#ffd573', lit: true });
  // Bread loaves visible inside display window
  ctx.fillStyle = '#b97134';
  ctx.beginPath();
  ctx.ellipse(350, 272, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(366, 272, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Door
  ctx.fillStyle = '#4e3026';
  roundRectPath(ctx, 286, 245, 34, 45, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd980';
  ctx.fillRect(292, 251, 22, 16);
  ctx.fillStyle = '#e5bd69';
  ctx.beginPath();
  ctx.arc(314, 272, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- Building C: Blue Boathouse & Clock Tower (right) ---
  ctx.save();
  // Clock tower shaft
  ctx.fillStyle = '#426b8c';
  ctx.fillRect(466, 98, 60, 74);
  // Tower clapboard lines
  ctx.strokeStyle = 'rgba(25, 44, 66, 0.35)';
  ctx.lineWidth = 1;
  for (let ty = 106; ty < 170; ty += 8) {
    ctx.beginPath();
    ctx.moveTo(466, ty);
    ctx.lineTo(526, ty);
    ctx.stroke();
  }
  // Tower spire roof & weathervane
  ctx.fillStyle = '#2b3d54';
  ctx.beginPath();
  ctx.moveTo(458, 100);
  ctx.lineTo(496, 62);
  ctx.lineTo(534, 100);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9b56c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(496, 62);
  ctx.lineTo(496, 46);
  ctx.moveTo(488, 52);
  ctx.lineTo(506, 52);
  ctx.stroke();

  // DIFF h5: Clock tower hands (3:00 on Left vs 8:25 on Right)
  if (!isRight) {
    drawClockFace(ctx, 496, 132, 19, 0, -Math.PI / 2, { glow: true });
  } else {
    drawClockFace(ctx, 496, 132, 19, (Math.PI * 5) / 6, Math.PI / 3, { glow: true });
  }

  // Main boathouse body
  ctx.fillStyle = '#3b6588';
  ctx.fillRect(408, 168, 166, 122);
  for (let by = 178; by < 288; by += 9) {
    ctx.strokeStyle = 'rgba(22, 42, 62, 0.32)';
    ctx.beginPath();
    ctx.moveTo(408, by);
    ctx.lineTo(574, by);
    ctx.stroke();
  }
  // White corner trims
  ctx.fillStyle = '#e7edf2';
  ctx.fillRect(408, 168, 5, 122);
  ctx.fillRect(569, 168, 5, 122);
  // Roof overhang
  ctx.fillStyle = '#2a3c52';
  ctx.fillRect(402, 164, 178, 9);
  // Boathouse windows & double boat doors
  drawWindow(ctx, 424, 184, 28, 28, { glass: '#ffd984', lit: true });
  // Double barn boat doors
  ctx.fillStyle = '#284561';
  ctx.fillRect(474, 206, 84, 84);
  ctx.strokeStyle = '#dde7ee';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(474, 206, 42, 84);
  ctx.strokeRect(516, 206, 42, 84);
  // Cross braces on doors
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(476, 208);
  ctx.lineTo(514, 288);
  ctx.moveTo(514, 208);
  ctx.lineTo(476, 288);
  ctx.moveTo(518, 208);
  ctx.lineTo(556, 288);
  ctx.moveTo(556, 208);
  ctx.lineTo(518, 288);
  ctx.stroke();

  // DIFF h6: Life preserver ring on blue boathouse wall (present on Left, missing on Right)
  if (!isRight) {
    drawLifeRing(ctx, 438, 238, 13);
  }
  ctx.restore();

  // 6. Festoon string of hanging warm harbor lanterns across buildings
  ctx.save();
  ctx.strokeStyle = '#25212b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(122, 166);
  ctx.quadraticCurveTo(260, 192, 408, 170);
  ctx.quadraticCurveTo(492, 186, 574, 168);
  ctx.stroke();
  const lanternPts = [
    [154, 175], [202, 180], [250, 182], [298, 180], [348, 176], [392, 172], [446, 176], [500, 178], [548, 173],
  ];
  for (let i = 0; i < lanternPts.length; i++) {
    const [lx, ly] = lanternPts[i];
    drawLantern(ctx, lx, ly + 5, 4.2, i % 2 === 0 ? '#ffcf6b' : '#ff9b6a', 'rgba(255, 195, 95, 0.35)');
  }
  ctx.restore();

  // 7. Cobblestone Quay & Wooden Pier
  ctx.save();
  // Stone quay surface
  ctx.fillStyle = '#736c70';
  ctx.fillRect(0, 288, w, 34);
  // Deterministic cobblestones
  const rng = makeRng(2026);
  for (let row = 0; row < 3; row++) {
    for (let cx = 4; cx < w; cx += 22) {
      const ox = (row % 2) * 10 + (rng() - 0.5) * 3;
      const shade = 104 + Math.floor(rng() * 24);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade + 2})`;
      roundRectPath(ctx, cx + ox, 291 + row * 9, 17, 7, 2);
      ctx.fill();
    }
  }
  // Stone seawall edge
  ctx.fillStyle = '#47434d';
  ctx.fillRect(0, 320, w, 12);
  ctx.fillStyle = '#312f3b';
  ctx.fillRect(0, 330, w, 5);

  // Wooden pier jutting out center-right
  ctx.fillStyle = '#6c4932';
  ctx.fillRect(282, 324, 118, 22);
  ctx.strokeStyle = '#452c1d';
  ctx.lineWidth = 1.4;
  for (let px = 288; px < 398; px += 10) {
    ctx.beginPath();
    ctx.moveTo(px, 324);
    ctx.lineTo(px, 346);
    ctx.stroke();
  }
  // Pier pilings in water
  ctx.fillStyle = '#432c1f';
  for (const px of [288, 338, 390]) {
    ctx.fillRect(px, 345, 7, 22);
  }

  // Mooring bollards
  ctx.fillStyle = '#4e3528';
  roundRectPath(ctx, 76, 300, 16, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#6c4b39';
  ctx.fillRect(73, 299, 22, 5);
  // Rope coil around bollard
  ctx.strokeStyle = '#c8a878';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(76, 313);
  ctx.lineTo(92, 313);
  ctx.moveTo(76, 317);
  ctx.lineTo(92, 317);
  ctx.stroke();

  // DIFF h1: Perched seagull on left wooden bollard (present on Left, missing on Right)
  if (!isRight) {
    drawSeagull(ctx, 84, 288, 1.05, 1);
  }

  // Quay barrel & wooden crate cluster
  drawBarrel(ctx, 248, 302, 22, 28);
  drawCrate(ctx, 272, 296, 24, 22, '#a77242');

  // DIFF h4: Harbor cat sits on barrel (Left) vs moved onto crate beside it (Right)
  if (!isRight) {
    drawCat(ctx, 248, 280);
  } else {
    drawCat(ctx, 284, 288);
  }

  // Baker standing near bakery door
  drawPerson(ctx, 314, 290, { coat: '#f4efe6', pants: '#3e4252', hat: '#ffffff', scale: 0.92 });
  // Fisherman on wooden pier with fishing rod
  drawPerson(ctx, 344, 326, { coat: '#e5b32e', pants: '#273b54', hat: '#d69e1d', scarf: '#b83c3c', scale: 1.02 });
  ctx.strokeStyle = '#5d4230';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(351, 325);
  ctx.lineTo(408, 306);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230, 238, 248, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(408, 306);
  ctx.lineTo(414, 376);
  ctx.stroke();
  // Floating red bobber
  ctx.fillStyle = '#e54848';
  ctx.beginPath();
  ctx.arc(414, 376, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 8. Water reflections & ripples
  ctx.save();
  // Warm building & lantern glow streaks in water
  for (const [rx, rw, col] of [
    [136, 118, 'rgba(245, 165, 98, 0.16)'],
    [295, 96, 'rgba(255, 206, 116, 0.2)'],
    [468, 72, 'rgba(246, 202, 120, 0.16)'],
  ]) {
    ctx.fillStyle = col;
    ctx.fillRect(rx, 336, rw, 84);
  }
  drawWaterRipples(ctx, 8, 336, w - 16, h - 342, 58, 707, 'rgba(255, 214, 146, 0.34)', 'rgba(135, 178, 224, 0.22)');
  ctx.restore();

  // 9. Foreground Boats
  // --- Red-hulled Sailboat (bottom-left) ---
  ctx.save();
  // Water shadow under hull
  ctx.fillStyle = 'rgba(10, 18, 34, 0.45)';
  ctx.beginPath();
  ctx.ellipse(168, 405, 62, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mast & rigging
  ctx.strokeStyle = '#62412c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(166, 384);
  ctx.lineTo(166, 294);
  ctx.stroke();
  // Masthead pennant
  ctx.fillStyle = '#f2be42';
  ctx.beginPath();
  ctx.moveTo(167, 295);
  ctx.lineTo(186, 300);
  ctx.lineTo(167, 305);
  ctx.closePath();
  ctx.fill();
  // Mainsail (right of mast)
  ctx.fillStyle = '#f5eedc';
  ctx.beginPath();
  ctx.moveTo(169, 302);
  ctx.quadraticCurveTo(208, 336, 216, 378);
  ctx.lineTo(169, 378);
  ctx.closePath();
  ctx.fill();
  // Jib sail (left of mast)
  ctx.fillStyle = '#e8dec6';
  ctx.beginPath();
  ctx.moveTo(163, 310);
  ctx.lineTo(126, 376);
  ctx.lineTo(163, 376);
  ctx.closePath();
  ctx.fill();

  // DIFF h7: Golden nautical star emblem on mainsail (present on Left, missing on Right)
  if (!isRight) {
    drawStarEmblem(ctx, 186, 356, 11, 5, '#d98a2b');
  }

  // Hull
  ctx.fillStyle = '#b93f3b';
  ctx.beginPath();
  ctx.moveTo(108, 380);
  ctx.lineTo(228, 380);
  ctx.lineTo(214, 404);
  ctx.lineTo(124, 404);
  ctx.closePath();
  ctx.fill();
  // Hull cream trim stripe
  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(113, 386, 110, 4);
  ctx.fillStyle = '#732422';
  ctx.fillRect(122, 400, 94, 4);
  ctx.restore();

  // --- Wooden Rowboat (bottom-right) ---
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 34, 0.45)';
  ctx.beginPath();
  ctx.ellipse(494, 415, 56, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boat hull
  ctx.fillStyle = '#8b5a37';
  ctx.beginPath();
  ctx.moveTo(438, 392);
  ctx.lineTo(548, 392);
  ctx.lineTo(532, 414);
  ctx.lineTo(454, 414);
  ctx.closePath();
  ctx.fill();
  // Trim & benches
  ctx.fillStyle = '#c9935f';
  ctx.fillRect(438, 390, 110, 4);
  ctx.fillStyle = '#5c3a23';
  ctx.fillRect(468, 394, 14, 4);
  ctx.fillRect(504, 394, 14, 4);
  // Resting oars
  ctx.strokeStyle = '#d4aa74';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(466, 392);
  ctx.lineTo(532, 382);
  ctx.stroke();
  // Bow lantern
  drawLantern(ctx, 444, 383, 4.5, '#ffd46d', 'rgba(255, 200, 95, 0.45)');
  ctx.restore();
}

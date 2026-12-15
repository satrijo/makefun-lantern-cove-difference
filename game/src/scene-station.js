// Level 2: Alpine Weather Station — illustrated side-by-side scene for Lantern Cove.

import {
  drawCloud,
  drawCrate,
  drawGlow,
  drawPerson,
  drawPineTree,
  drawRidge,
  drawSignboard,
  drawWindow,
  fillSkyGradient,
  makeRng,
  roundRectPath,
} from './draw-helpers.js';

function drawAlpineSkyAndPeaks(ctx, w, isRight) {
  fillSkyGradient(ctx, w, 240, [
    [0, '#2e72b8'],
    [0.35, '#5ba3df'],
    [0.72, '#a7d6f5'],
    [1, '#e6f4fc'],
  ]);

  // Crisp morning sun glow in upper-left alpine sky
  drawGlow(ctx, 88, 66, 95, 'rgba(255, 248, 212, 0.72)');
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(88, 66, 17, 0, Math.PI * 2);
  ctx.fill();

  // Bright morning alpine clouds
  drawCloud(ctx, 186, 62, 0.85, 'rgba(255,255,255,0.92)', 'rgba(170,205,235,0.55)');
  drawCloud(ctx, 494, 58, 0.96, 'rgba(255,255,255,0.92)', 'rgba(170,205,235,0.55)');
  drawCloud(ctx, 304, 92, 0.62, 'rgba(255,255,255,0.82)', 'rgba(176,210,238,0.45)');

  // Distant jagged glacier range
  drawRidge(
    ctx,
    [
      [0, 178],
      [48, 126],
      [98, 154],
      [158, 102],
      [216, 148],
      [278, 114],
      [338, 152],
      [412, 92],
      [476, 140],
      [536, 112],
      [600, 162],
    ],
    245,
    '#7c9ec2',
  );

  // Sunlit snow facets on peaks
  const snowPeaks = [
    [48, 126, 26, 150, 56, 146],
    [158, 102, 128, 138, 168, 132],
    [278, 114, 250, 144, 286, 138],
    [412, 92, 378, 134, 424, 128],
    [536, 112, 510, 144, 546, 138],
  ];
  ctx.fillStyle = '#f3f9ff';
  for (const [px, py, lx, ly, rx, ry] of snowPeaks) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(lx, ly);
    ctx.lineTo(px + 2, ly - 6);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fill();
  }

  // Midground slate-pine mountain ridge
  drawRidge(
    ctx,
    [
      [0, 212],
      [92, 184],
      [184, 198],
      [294, 178],
      [398, 196],
      [512, 174],
      [600, 196],
    ],
    270,
    '#51718e',
    'rgba(235, 246, 255, 0.45)',
  );

  // DIFFERENCE s3 (x: 376, y: 84, r: 28): Weather balloon (missing on right panel)
  if (!isRight) {
    const bx = 376;
    const by = 84;
    ctx.save();
    // Balloon shadow tint
    ctx.fillStyle = '#fef6e4';
    ctx.beginPath();
    ctx.arc(bx, by - 4, 14.5, 0, Math.PI * 2);
    ctx.fill();

    // Vivid yellow meteorological stripes clipped inside balloon
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by - 4, 14.5, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#f6b93b';
    ctx.fillRect(bx - 16, by - 11, 32, 6);
    ctx.fillRect(bx - 16, by + 1, 32, 6);
    ctx.restore();

    ctx.strokeStyle = '#d38d22';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(bx, by - 4, 14.5, 0, Math.PI * 2);
    ctx.stroke();

    // Neck collar & cord
    ctx.fillStyle = '#d9534f';
    ctx.fillRect(bx - 2.5, by + 10, 5, 3);
    ctx.strokeStyle = '#334254';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by + 13);
    ctx.lineTo(bx, by + 23);
    ctx.stroke();

    // Dangling radiosonde instrument box
    ctx.fillStyle = '#e04f3d';
    ctx.fillRect(bx - 4.5, by + 22, 9, 6.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 3, by + 23.5, 6, 2);
    ctx.restore();
  }
}

function drawObservatoryAndMast(ctx, isRight) {
  ctx.save();
  // Distant alpine pines behind observatory
  drawPineTree(ctx, 102, 260, 52, ['#244d44', '#2e6054', '#397365'], true);
  drawPineTree(ctx, 232, 258, 46, ['#244d44', '#2e6054', '#397365'], true);
  drawPineTree(ctx, 356, 256, 48, ['#244d44', '#2e6054', '#397365'], true);
  drawPineTree(ctx, 386, 262, 54, ['#1f463e', '#29574c', '#336b5e'], true);
  drawPineTree(ctx, 562, 268, 58, ['#1f463e', '#29574c', '#336b5e'], true);

  // Observatory foundation & concrete drum
  const ox = 114;
  const oy = 186;
  const ow = 98;
  const oh = 78;

  // Hemispherical white observatory dome
  const domeGrad = ctx.createRadialGradient(148, 158, 6, 158, 182, 46);
  domeGrad.addColorStop(0, '#ffffff');
  domeGrad.addColorStop(0.6, '#d9e6f2');
  domeGrad.addColorStop(1, '#9cb4cc');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(158, 186, 38, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6f89a3';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Telescope shutter slit across dome
  ctx.fillStyle = '#33485e';
  ctx.beginPath();
  ctx.moveTo(152, 149);
  ctx.lineTo(164, 149);
  ctx.lineTo(168, 186);
  ctx.lineTo(148, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c0d3e5';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Main observatory walls
  ctx.fillStyle = '#dfe9f2';
  ctx.fillRect(ox, oy, ow, oh);
  ctx.fillStyle = '#b9cadb';
  ctx.fillRect(ox + ow - 22, oy, 22, oh);
  ctx.fillStyle = '#3a5772';
  ctx.fillRect(ox - 4, oy - 3, ow + 8, 7);
  // Teal stripe band
  ctx.fillStyle = '#35959b';
  ctx.fillRect(ox, oy + 12, ow, 7);

  // Observatory door & windows
  ctx.fillStyle = '#33495e';
  ctx.fillRect(ox + 16, oy + 40, 18, 38);
  ctx.fillStyle = '#ffe599';
  ctx.fillRect(ox + 20, oy + 45, 10, 12);

  drawWindow(ctx, ox + 46, oy + 32, 34, 22, {
    glassTop: '#ffeaa7',
    glassBottom: '#f3b75c',
    frameColor: '#2c4154',
    sillColor: '#8ba1b5',
    panesX: 3,
    panesY: 1,
    glow: false,
  });

  drawSignboard(ctx, ox + 8, oy + 20, 82, 12, 'OBSERVATORY', '#233b52', '#7fd4d4', '#eef8ff');

  // Side deck railing & mounting stub at x=204, y=176..186
  ctx.strokeStyle = '#475f78';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(194, 184);
  ctx.lineTo(214, 184);
  ctx.moveTo(196, 177);
  ctx.lineTo(212, 177);
  ctx.moveTo(204, 175);
  ctx.lineTo(204, 184);
  ctx.stroke();

  // DIFFERENCE s2 (x: 204, y: 164, r: 25): Observatory radar dish (missing on right panel)
  if (!isRight) {
    ctx.save();
    ctx.translate(204, 164);
    // Support stalk
    ctx.strokeStyle = '#3a4f66';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 2);
    ctx.stroke();

    // Tilted parabolic dish bowl
    ctx.rotate(-0.55);
    ctx.fillStyle = '#f5f9fc';
    ctx.strokeStyle = '#4c6580';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -1, 14, Math.PI * 0.12, Math.PI * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner dish ring accent
    ctx.strokeStyle = '#5bc0be';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -1, 9, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();

    // Receiver feed horn tripod
    ctx.strokeStyle = '#2d3f52';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.lineTo(0, -11);
    ctx.lineTo(7, 2);
    ctx.stroke();
    ctx.fillStyle = '#e85d3f';
    ctx.beginPath();
    ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tall steel weather mast at x=256 (supports s1 windsock at 278, 144)
  const mastX = 256;
  ctx.strokeStyle = '#4c6075';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(mastX, 268);
  ctx.lineTo(mastX, 122);
  ctx.stroke();

  // Lattice cross-bracing near mast base
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(mastX - 8, 268);
  ctx.lineTo(mastX, 178);
  ctx.lineTo(mastX + 8, 268);
  ctx.moveTo(mastX - 6, 246);
  ctx.lineTo(mastX + 6, 232);
  ctx.moveTo(mastX + 6, 246);
  ctx.lineTo(mastX - 6, 232);
  ctx.stroke();

  // Anemometer cups at mast summit
  ctx.strokeStyle = '#2c3d4f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(mastX - 11, 126);
  ctx.lineTo(mastX + 11, 126);
  ctx.stroke();
  ctx.fillStyle = '#e05a3d';
  ctx.beginPath();
  ctx.arc(mastX - 11, 126, 2.8, 0, Math.PI * 2);
  ctx.arc(mastX + 11, 126, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Windsock mounting arm & hoop
  ctx.strokeStyle = '#334659';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(mastX, 140);
  ctx.lineTo(262, 140);
  ctx.moveTo(mastX, 149);
  ctx.lineTo(262, 149);
  ctx.stroke();

  // DIFFERENCE s1 (x: 278, y: 144, r: 28): Windsock stripe color
  const sockPrimary = isRight ? '#1ea874' : '#f25c2a';
  const segments = 5;
  const x0 = 262;
  const totalLen = 36;
  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const sx0 = x0 + t0 * totalLen;
    const sx1 = x0 + t1 * totalLen;
    const halfH0 = 6.8 * (1 - t0 * 0.48);
    const halfH1 = 6.8 * (1 - t1 * 0.48);
    const drop0 = t0 * 3.5;
    const drop1 = t1 * 3.5;

    ctx.fillStyle = i % 2 === 0 ? sockPrimary : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(sx0, 143 - halfH0 + drop0);
    ctx.lineTo(sx1, 143 - halfH1 + drop1);
    ctx.lineTo(sx1, 143 + halfH1 + drop1);
    ctx.lineTo(sx0, 143 + halfH0 + drop0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,45,0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Small white Stevenson weather instrument shelter beside mast
  ctx.fillStyle = '#4e5d6c';
  ctx.fillRect(274, 248, 3, 22);
  ctx.fillRect(292, 248, 3, 22);
  ctx.fillStyle = '#f4f8fc';
  ctx.fillRect(270, 232, 28, 18);
  ctx.strokeStyle = '#8fa4b8';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(270, 232, 28, 18);
  ctx.fillStyle = '#486078';
  ctx.fillRect(267, 229, 34, 4);
  ctx.restore();
}

function drawAlpineChalet(ctx, isRight) {
  const x = 408;
  const y = 216;
  const w = 124;
  const h = 84;
  const peakX = 470;
  const peakY = 160;

  ctx.save();
  // Stone chimney & curling hearth smoke
  ctx.fillStyle = '#737f8c';
  ctx.fillRect(x + 90, peakY - 4, 15, 36);
  ctx.fillStyle = '#eef5fc';
  ctx.fillRect(x + 88, peakY - 6, 19, 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.arc(x + 99, peakY - 14, 5, 0, Math.PI * 2);
  ctx.arc(x + 106, peakY - 22, 6.5, 0, Math.PI * 2);
  ctx.arc(x + 114, peakY - 30, 8, 0, Math.PI * 2);
  ctx.fill();

  // Timber chalet walls & stone base
  ctx.fillStyle = '#a46a3e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#747f8d';
  ctx.fillRect(x, y + h - 22, w, 22);

  // Horizontal log seams
  ctx.strokeStyle = 'rgba(66, 36, 16, 0.34)';
  ctx.lineWidth = 1.1;
  for (let ly = y + 8; ly < y + h - 22; ly += 8) {
    ctx.beginPath();
    ctx.moveTo(x, ly);
    ctx.lineTo(x + w, ly);
    ctx.stroke();
  }

  // Timber gable triangle
  ctx.fillStyle = '#b97b49';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();

  // Heavy alpine overhanging roof with thick snow blanket
  ctx.fillStyle = '#473127';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 6);
  ctx.lineTo(peakX, peakY - 8);
  ctx.lineTo(x + w + 14, y + 6);
  ctx.lineTo(x + w + 8, y + 12);
  ctx.lineTo(peakX, peakY + 2);
  ctx.lineTo(x - 8, y + 12);
  ctx.closePath();
  ctx.fill();

  // Bright snow cap on roof eaves
  ctx.fillStyle = '#f4faff';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 4);
  ctx.lineTo(peakX, peakY - 11);
  ctx.lineTo(x + w + 15, y + 4);
  ctx.quadraticCurveTo(x + w + 4, y + 8, peakX, peakY - 2);
  ctx.quadraticCurveTo(x - 4, y + 8, x - 15, y + 4);
  ctx.closePath();
  ctx.fill();

  // DIFFERENCE s4 (x: 470, y: 202, r: 24): Chalet attic window
  if (!isRight) {
    // Left panel: warm glowing circular alpine attic window with wooden cross-frame
    const cx = 470;
    const cy = 202;
    drawGlow(ctx, cx, cy, 24, 'rgba(255, 224, 128, 0.45)');
    ctx.fillStyle = '#4a2c1b';
    ctx.beginPath();
    ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(cx, cy, 10.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2c1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy);
    ctx.lineTo(cx + 11, cy);
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx, cy + 11);
    ctx.stroke();
  } else {
    // Right panel: square shuttered attic window with closed crimson shutters
    const wx = 457;
    const wy = 191;
    ctx.fillStyle = '#3d2416';
    ctx.fillRect(wx - 2, wy - 2, 30, 26);
    // Closed crimson louvered shutter leaves
    ctx.fillStyle = '#b93737';
    ctx.fillRect(wx, wy, 12, 22);
    ctx.fillRect(wx + 14, wy, 12, 22);
    ctx.strokeStyle = '#5c1818';
    ctx.lineWidth = 1.1;
    for (let sl = wy + 4; sl < wy + 20; sl += 4) {
      ctx.beginPath();
      ctx.moveTo(wx + 2, sl);
      ctx.lineTo(wx + 10, sl);
      ctx.moveTo(wx + 16, sl);
      ctx.lineTo(wx + 24, sl);
      ctx.stroke();
    }
    ctx.fillStyle = '#f2e8d5';
    ctx.fillRect(wx - 4, wy + 22, 34, 3.5);
  }

  // Wooden balcony rail below gable
  ctx.fillStyle = '#5c3822';
  ctx.fillRect(x + 12, y + 18, w - 24, 3.5);
  for (let bx = x + 16; bx <= x + w - 16; bx += 10) {
    ctx.fillRect(bx, y + 21, 2.5, 11);
  }
  ctx.fillRect(x + 10, y + 31, w - 20, 3);

  // Chalet door & warm glowing windows
  ctx.fillStyle = '#5a3320';
  ctx.fillRect(x + 52, y + 42, 20, 42);
  ctx.fillStyle = '#e5b869';
  ctx.beginPath();
  ctx.arc(x + 68, y + 64, 1.8, 0, Math.PI * 2);
  ctx.fill();

  drawWindow(ctx, x + 16, y + 42, 24, 22, {
    glassTop: '#ffe99c',
    glassBottom: '#f2a94b',
    frameColor: '#482a1a',
    sillColor: '#edf5fc',
    shutterColor: '#2d6359',
    glow: false,
  });
  drawWindow(ctx, x + 84, y + 42, 24, 22, {
    glassTop: '#ffe99c',
    glassBottom: '#f2a94b',
    frameColor: '#482a1a',
    sillColor: '#edf5fc',
    shutterColor: '#2d6359',
    glow: false,
  });

  drawSignboard(ctx, x + 36, y + 3, 52, 13, 'CHALET', '#26453e', '#e7c16c', '#fff7e0');
  ctx.restore();
}

function drawMountainGoat(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(42, 64, 92, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sturdy hooves & legs
  ctx.strokeStyle = '#d8e3ed';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, 3);
  ctx.lineTo(-8, 12);
  ctx.moveTo(-2, 4);
  ctx.lineTo(-1, 12);
  ctx.moveTo(6, 3);
  ctx.lineTo(5, 12);
  ctx.moveTo(10, 3);
  ctx.lineTo(11, 12);
  ctx.stroke();

  // Dark hooves
  ctx.fillStyle = '#252d38';
  for (const hx of [-8, -1, 5, 11]) {
    ctx.fillRect(hx - 1.6, 10.5, 3.2, 2.4);
  }

  // Shaggy white alpine fleece body
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.ellipse(1, 0, 13.5, 8.2, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9cadb';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Short upright tail
  ctx.fillStyle = '#eef4fa';
  ctx.beginPath();
  ctx.ellipse(-12.5, -2, 3, 2, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Neck, beard & head facing right
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(12, -7.5, 6.2, 5.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(14.5, 1);
  ctx.lineTo(16, -4);
  ctx.closePath();
  ctx.fill();

  // Curved dark mountain horns
  ctx.strokeStyle = '#2b3440';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(10, -11.5);
  ctx.quadraticCurveTo(6, -18, 2, -16);
  ctx.moveTo(13, -11.5);
  ctx.quadraticCurveTo(10, -18.5, 6, -16.5);
  ctx.stroke();

  // Eye & muzzle
  ctx.fillStyle = '#1b222c';
  ctx.beginPath();
  ctx.arc(14.6, -8.5, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(17.8, -6.2, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStationJeep(ctx, isRight) {
  ctx.save();
  const x = 428;
  const y = 352;

  // Contact shadow on snow road
  ctx.fillStyle = 'rgba(28, 45, 68, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 56, y + 52, 62, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Roof rack bars right at y = 351 (cargo centered at s8: 482, 342)
  ctx.strokeStyle = '#263340';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 1);
  ctx.lineTo(x + 86, y - 1);
  ctx.moveTo(x + 30, y - 1);
  ctx.lineTo(x + 30, y + 4);
  ctx.moveTo(x + 80, y - 1);
  ctx.lineTo(x + 80, y + 4);
  ctx.stroke();

  // DIFFERENCE s8 (x: 482, y: 342, r: 28): Station jeep roof crate
  if (!isRight) {
    // Left panel: slatted tan wooden expedition supply crate strapped to roof rack
    drawCrate(ctx, 460, 332, 44, 19, '#c89256', '#825627');
    // Tie-down cargo straps
    ctx.strokeStyle = '#2b3440';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(470, 332);
    ctx.lineTo(470, 351);
    ctx.moveTo(494, 332);
    ctx.lineTo(494, 351);
    ctx.stroke();
  } else {
    // Right panel: red expedition fuel drum + rolled teal tarp & crossed alpine skis
    ctx.fillStyle = '#d6403a';
    roundRectPath(ctx, 458, 334, 18, 17, 3);
    ctx.fill();
    ctx.strokeStyle = '#7c1e1a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#f8d264';
    ctx.fillRect(462, 339, 10, 3.5);

    // Rolled teal sleeping tarp
    ctx.fillStyle = '#2a9d8f';
    roundRectPath(ctx, 479, 338, 28, 12, 6);
    ctx.fill();
    ctx.strokeStyle = '#185c54';
    ctx.stroke();

    // Bright yellow ski tips protruding over rack
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(454, 332);
    ctx.lineTo(510, 336);
    ctx.stroke();
  }

  // Cabin upper frame
  ctx.fillStyle = '#2d5d7b';
  roundRectPath(ctx, x + 22, y + 2, 66, 22, 5);
  ctx.fill();

  // Cabin glass windows
  ctx.fillStyle = '#a8d5f0';
  ctx.fillRect(x + 28, y + 6, 22, 14);
  ctx.fillRect(x + 54, y + 6, 28, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 30, y + 7, 8, 12);
  ctx.fillRect(x + 56, y + 7, 9, 12);

  // Rugged lower jeep chassis
  ctx.fillStyle = '#2b6a8a';
  roundRectPath(ctx, x, y + 20, 112, 24, 5);
  ctx.fill();

  // High-visibility white & orange rescue stripe
  ctx.fillStyle = '#f4f8fc';
  ctx.fillRect(x + 4, y + 28, 104, 5);
  ctx.fillStyle = '#f26430';
  ctx.fillRect(x + 4, y + 33, 104, 3);

  // Rear spare tire mounted on back right
  ctx.fillStyle = '#202730';
  roundRectPath(ctx, x + 110, y + 18, 9, 24, 3);
  ctx.fill();

  // Front grille & glowing headlight (facing left)
  ctx.fillStyle = '#232e3b';
  ctx.fillRect(x - 3, y + 36, 12, 6);
  ctx.fillStyle = '#ffe58f';
  ctx.fillRect(x, y + 24, 5, 7);

  // Chunky off-road wheels
  const drawWheel = (wx, wy) => {
    ctx.fillStyle = '#1b222b';
    ctx.beginPath();
    ctx.arc(wx, wy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c7c8c';
    ctx.beginPath();
    ctx.arc(wx, wy, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8d6e5';
    ctx.beginPath();
    ctx.arc(wx, wy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  };
  drawWheel(x + 24, y + 44);
  drawWheel(x + 86, y + 44);
  ctx.restore();
}

function drawTrailSignpost(ctx, isRight) {
  const px = 328;
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(40, 62, 88, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px, 344, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Timber post
  ctx.fillStyle = '#5c3b24';
  ctx.fillRect(px - 3.5, 276, 7, 68);
  ctx.fillStyle = '#7c5234';
  ctx.fillRect(px - 3.5, 276, 2.5, 68);

  // Snow cap on top of post
  ctx.fillStyle = '#f5fbff';
  ctx.beginPath();
  ctx.ellipse(px, 276, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Helper for pointed trail arrow plank
  const drawArrowBoard = (cy, dir, label, accentColor) => {
    const halfW = 24;
    const h = 13;
    ctx.beginPath();
    if (dir > 0) {
      ctx.moveTo(px - halfW + 4, cy - h / 2);
      ctx.lineTo(px + halfW - 6, cy - h / 2);
      ctx.lineTo(px + halfW + 6, cy);
      ctx.lineTo(px + halfW - 6, cy + h / 2);
      ctx.lineTo(px - halfW + 4, cy + h / 2);
    } else {
      ctx.moveTo(px + halfW - 4, cy - h / 2);
      ctx.lineTo(px - halfW + 6, cy - h / 2);
      ctx.lineTo(px - halfW - 6, cy);
      ctx.lineTo(px - halfW + 6, cy + h / 2);
      ctx.lineTo(px + halfW - 4, cy + h / 2);
    }
    ctx.closePath();
    ctx.fillStyle = '#e7cf9d';
    ctx.fill();
    ctx.strokeStyle = '#5a3b22';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Colored directional chevron tip
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    if (dir > 0) {
      ctx.moveTo(px + halfW - 9, cy - h / 2 + 1.2);
      ctx.lineTo(px + halfW - 6, cy - h / 2 + 1.2);
      ctx.lineTo(px + halfW + 4.5, cy);
      ctx.lineTo(px + halfW - 6, cy + h / 2 - 1.2);
      ctx.lineTo(px + halfW - 9, cy + h / 2 - 1.2);
      ctx.lineTo(px + halfW - 1, cy);
    } else {
      ctx.moveTo(px - halfW + 9, cy - h / 2 + 1.2);
      ctx.lineTo(px - halfW + 6, cy - h / 2 + 1.2);
      ctx.lineTo(px - halfW - 4.5, cy);
      ctx.lineTo(px - halfW + 6, cy + h / 2 - 1.2);
      ctx.lineTo(px - halfW + 9, cy + h / 2 - 1.2);
      ctx.lineTo(px - halfW + 1, cy);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2e1e12';
    ctx.font = '700 7.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px - dir * 3, cy + 0.4);
  };

  // DIFFERENCE s6 (x: 328, y: 296, r: 26): Trail signpost arrow direction
  drawArrowBoard(294, isRight ? -1 : 1, 'PEAK', '#e85d3f');
  drawArrowBoard(313, -1, 'COVE', '#2a8f8c');
  ctx.restore();
}

function drawSnowyForeground(ctx, w, h, isRight) {
  ctx.save();
  // Rolling sunlit snow plateau
  const snowGrad = ctx.createLinearGradient(0, 250, 0, h);
  snowGrad.addColorStop(0, '#eef7ff');
  snowGrad.addColorStop(0.5, '#dcebf8');
  snowGrad.addColorStop(1, '#c3daee');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.quadraticCurveTo(150, 248, 300, 260);
  ctx.quadraticCurveTo(460, 272, w, 256);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Shaded glacial snow contour sweep
  ctx.fillStyle = 'rgba(134, 174, 212, 0.34)';
  ctx.beginPath();
  ctx.moveTo(0, 326);
  ctx.quadraticCurveTo(160, 308, 310, 336);
  ctx.quadraticCurveTo(455, 360, w, 330);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Packed gravel & snow station trail winding from buildings to foreground
  ctx.fillStyle = '#b4c2d1';
  ctx.beginPath();
  ctx.moveTo(212, 266);
  ctx.quadraticCurveTo(286, 290, 366, 332);
  ctx.quadraticCurveTo(454, 372, 600, 384);
  ctx.lineTo(600, 442);
  ctx.quadraticCurveTo(410, 412, 294, 352);
  ctx.quadraticCurveTo(234, 316, 176, 274);
  ctx.closePath();
  ctx.fill();

  // Subtle tire tracks & snow flecks
  const rng = makeRng(6311);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  for (let i = 0; i < 42; i++) {
    const fx = rng() * w;
    const fy = 266 + rng() * (h - 274);
    ctx.beginPath();
    ctx.ellipse(fx, fy, 4 + rng() * 10, 1.4 + rng() * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timber split-rail fence along left snowbank
  ctx.strokeStyle = '#6c4930';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(64, 318);
  ctx.lineTo(192, 312);
  ctx.moveTo(64, 328);
  ctx.lineTo(192, 322);
  ctx.stroke();
  ctx.fillStyle = '#563924';
  for (const fx of [72, 112, 152, 188]) {
    ctx.fillRect(fx - 2.5, 310, 5, 26);
  }

  // Alpine granite boulders in lower-left snowbank
  const drawBoulder = (bx, by, rx, ry) => {
    ctx.fillStyle = '#6b7e91';
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#92a5b8';
    ctx.beginPath();
    ctx.ellipse(bx - rx * 0.2, by - ry * 0.25, rx * 0.65, ry * 0.52, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2f9ff';
    ctx.beginPath();
    ctx.ellipse(bx - rx * 0.1, by - ry * 0.55, rx * 0.6, ry * 0.35, 0, Math.PI, 0);
    ctx.fill();
  };
  drawBoulder(58, 412, 26, 15);
  drawBoulder(224, 414, 19, 11);

  // Parka-clad meteorologist inspecting readings near weather shelter
  drawPerson(ctx, 250, 326, {
    scale: 0.94,
    coatColor: '#d9533c',
    pantsColor: '#253545',
    hatColor: '#20384e',
    scarfColor: '#ffd166',
  });

  // Tall snow-laden foreground pine on far left (supports s5 birdhouse at 56, 248)
  drawPineTree(ctx, 36, 356, 186, ['#194238', '#225649', '#2d6e5e'], true);

  // Sturdy horizontal pine bough extending right to hold the birdhouse
  ctx.strokeStyle = '#3f291c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, 236);
  ctx.lineTo(66, 238);
  ctx.stroke();

  // DIFFERENCE s5 (x: 56, y: 248, r: 24): Pine tree birdhouse (missing on right panel)
  if (!isRight) {
    const bx = 56;
    const by = 248;
    // Hanging wire
    ctx.strokeStyle = '#252d36';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bx, 237);
    ctx.lineTo(bx, by - 8);
    ctx.stroke();

    // Cozy wooden birdhouse body
    ctx.fillStyle = '#e8c488';
    ctx.fillRect(bx - 8.5, by - 4, 17, 15);
    ctx.strokeStyle = '#6c4424';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 8.5, by - 4, 17, 15);

    // Vivid crimson pitched roof
    ctx.fillStyle = '#d43f3a';
    ctx.beginPath();
    ctx.moveTo(bx - 12, by - 3);
    ctx.lineTo(bx, by - 13);
    ctx.lineTo(bx + 12, by - 3);
    ctx.closePath();
    ctx.fill();

    // Round dark entrance hole & tiny perch peg
    ctx.fillStyle = '#221712';
    ctx.beginPath();
    ctx.arc(bx, by + 2.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c4424';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx, by + 7.5);
    ctx.lineTo(bx + 5, by + 8.5);
    ctx.stroke();
  }

  // Trail signpost (s6 at 328, 296)
  drawTrailSignpost(ctx, isRight);

  // DIFFERENCE s7 (x: 112, y: 386, altX: 158, altY: 372, r: 26): Moved mountain goat
  const goatX = isRight ? 158 : 112;
  const goatY = isRight ? 372 : 386;
  drawMountainGoat(ctx, goatX, goatY);

  // Station 4x4 expedition jeep (s8 at 482, 342)
  drawStationJeep(ctx, isRight);

  // Foreground corner pine accent on far right edge
  drawPineTree(ctx, 586, 428, 92, ['#1b4238', '#24574a', '#2e6e5e'], true);
  ctx.restore();
}

/** Render Level 2 (Alpine Weather Station) into logical 600x450 canvas space. */
export function drawStationScene(ctx, w, h, isRight) {
  ctx.save();
  drawAlpineSkyAndPeaks(ctx, w, isRight);
  drawObservatoryAndMast(ctx, isRight);
  drawAlpineChalet(ctx, isRight);
  drawSnowyForeground(ctx, w, h, isRight);
  ctx.restore();
}

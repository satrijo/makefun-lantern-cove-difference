// Level 2 Scene Renderer: Alpine Weather Station (600 x 450).
// Draws both left (original) and right (altered) variants with 8 explicit differences.

import {
  drawCloud,
  drawGlow,
  drawPerson,
  drawPineTree,
  drawRidge,
  drawSignboard,
  drawWaterRipples,
  drawWindow,
  fillSkyGradient,
  makeRng,
  roundRectPath,
} from './draw-helpers.js';

function drawMountainGoat(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow
  ctx.fillStyle = 'rgba(32, 60, 42, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 13, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.strokeStyle = '#d7d9dd';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.lineTo(-8, 12);
  ctx.moveTo(-2, 4);
  ctx.lineTo(-2, 12);
  ctx.moveTo(5, 4);
  ctx.lineTo(5, 12);
  ctx.moveTo(9, 4);
  ctx.lineTo(10, 12);
  ctx.stroke();
  // Woolly white body
  ctx.fillStyle = '#f6f7f9';
  ctx.beginPath();
  ctx.ellipse(1, 0, 12, 7.5, -0.05, 0, Math.PI * 2);
  ctx.fill();
  // Tail
  ctx.fillRect(-12, -3, 4, 4);
  // Neck & head
  ctx.beginPath();
  ctx.ellipse(12, -6, 5.5, 4.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beard
  ctx.beginPath();
  ctx.moveTo(14, -3);
  ctx.lineTo(16, 1);
  ctx.lineTo(12, -1);
  ctx.closePath();
  ctx.fill();
  // Curved dark horns
  ctx.strokeStyle = '#363a42';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(10, -9);
  ctx.quadraticCurveTo(8, -16, 4, -15);
  ctx.moveTo(12, -9);
  ctx.quadraticCurveTo(11, -16, 7, -15);
  ctx.stroke();
  // Eye
  ctx.fillStyle = '#1f2329';
  ctx.beginPath();
  ctx.arc(14, -6.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWeatherBalloon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Tether string
  ctx.strokeStyle = 'rgba(235, 245, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(-14, 72);
  ctx.stroke();
  // Instrument sensor box
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(-4, 17, 8, 6);
  ctx.strokeStyle = '#5c4b23';
  ctx.lineWidth = 1;
  ctx.strokeRect(-4, 17, 8, 6);
  // Balloon sphere
  ctx.fillStyle = '#e55249';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  // Cream equatorial stripe
  ctx.fillStyle = '#fbf6eb';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-5, -5, 3.5, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStationScene(ctx, w, h, isRight) {
  // 1. Crisp alpine morning sky
  fillSkyGradient(ctx, 0, 0, w, 235, [
    [0.0, '#2a68a2'],
    [0.45, '#66a8d9'],
    [0.82, '#b9dcf0'],
    [1.0, '#f3ebd0'],
  ]);

  // Morning sun halo (upper-left)
  drawGlow(ctx, 92, 64, 96, 'rgba(255, 248, 212, 0.65)', 'rgba(255, 244, 195, 0)');
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(92, 64, 18, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy daylight clouds
  drawCloud(ctx, 214, 62, 0.95, '#ffffff', '#d8e9f6');
  drawCloud(ctx, 488, 68, 1.1, '#ffffff', '#d3e5f4');
  drawCloud(ctx, 326, 102, 0.72, '#fbfdff', '#d6e7f4');

  // DIFF s3: Tethered weather balloon in upper-right sky (present on Left, missing on Right)
  if (!isRight) {
    drawWeatherBalloon(ctx, 376, 84);
  }

  // 2. Jagged snow-capped Alpine peaks
  const peaks = [
    [0, 210], [64, 138], [126, 174], [198, 114], [268, 168],
    [346, 124], [418, 176], [492, 118], [556, 162], [600, 140],
  ];
  drawRidge(ctx, peaks, 242, '#6a84a3');
  // Snow faces on mountain ridges
  ctx.save();
  ctx.fillStyle = '#eef5fb';
  const snowCaps = [
    [[64, 138], [86, 162], [64, 156], [46, 162]],
    [[198, 114], [228, 152], [202, 142], [174, 150]],
    [[346, 124], [374, 156], [348, 148], [322, 156]],
    [[492, 118], [520, 152], [494, 144], [468, 152]],
  ];
  for (const poly of snowCaps) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Mid-distance forested ridges
  drawRidge(
    ctx,
    [[0, 212], [95, 188], [210, 210], [330, 194], [455, 208], [545, 192], [600, 204]],
    268,
    '#3e6a5c',
  );

  // 3. Sunlit alpine meadow hills
  fillSkyGradient(ctx, 0, 232, w, h - 232, [
    [0.0, '#7eb46a'],
    [0.45, '#5d9854'],
    [1.0, '#447a43'],
  ]);

  // Rolling foreground grassy slopes
  ctx.fillStyle = '#6da65d';
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.quadraticCurveTo(160, 224, 320, 276);
  ctx.quadraticCurveTo(470, 246, 600, 272);
  ctx.lineTo(600, 450);
  ctx.lineTo(0, 450);
  ctx.closePath();
  ctx.fill();

  // Winding turquoise mountain stream
  ctx.save();
  ctx.fillStyle = '#4898b8';
  ctx.beginPath();
  ctx.moveTo(286, 268);
  ctx.quadraticCurveTo(334, 314, 324, 366);
  ctx.quadraticCurveTo(312, 412, 268, 450);
  ctx.lineTo(356, 450);
  ctx.quadraticCurveTo(382, 408, 372, 362);
  ctx.quadraticCurveTo(364, 314, 308, 268);
  ctx.closePath();
  ctx.fill();
  drawWaterRipples(ctx, 278, 306, 94, 138, 26, 303, 'rgba(218, 246, 255, 0.55)', 'rgba(130, 204, 230, 0.35)');
  ctx.restore();

  // Gravel station driveway on the right
  ctx.save();
  ctx.fillStyle = '#c5b89d';
  ctx.beginPath();
  ctx.moveTo(396, 368);
  ctx.quadraticCurveTo(486, 356, 600, 376);
  ctx.lineTo(600, 444);
  ctx.quadraticCurveTo(494, 424, 386, 404);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9c8f76';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(396, 368);
  ctx.quadraticCurveTo(486, 356, 600, 376);
  ctx.stroke();
  ctx.restore();

  // 4. Weather Observatory (left hillock)
  ctx.save();
  // Side instrument turret
  ctx.fillStyle = '#cad2da';
  ctx.fillRect(190, 184, 28, 96);
  ctx.fillStyle = '#8b99a8';
  ctx.fillRect(187, 180, 34, 6);

  // DIFF s2: Observatory parabolic radar dish on side turret (present on Left, missing on Right)
  if (!isRight) {
    ctx.strokeStyle = '#536270';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(204, 180);
    ctx.lineTo(204, 168);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2d4159';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(204, 164, 13, Math.PI * 0.72, Math.PI * 1.92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Receiver needle
    ctx.strokeStyle = '#d94d45';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(204, 164);
    ctx.lineTo(214, 152);
    ctx.stroke();
    ctx.fillStyle = '#d94d45';
    ctx.beginPath();
    ctx.arc(214, 152, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main cylindrical stone observatory base
  ctx.fillStyle = '#dde2e7';
  ctx.fillRect(88, 198, 114, 88);
  // Slate lower foundation
  ctx.fillStyle = '#6c7a89';
  ctx.fillRect(84, 260, 122, 26);
  // White dome roof
  ctx.fillStyle = '#f5f8fb';
  ctx.beginPath();
  ctx.arc(145, 198, 52, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Dome shading & telescope shutter slit
  ctx.fillStyle = '#dce5ee';
  ctx.beginPath();
  ctx.arc(145, 198, 52, -0.55, 0);
  ctx.lineTo(145, 198);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33465b';
  ctx.fillRect(138, 148, 14, 50);
  // Dome base trim ring
  ctx.fillStyle = '#475f78';
  ctx.fillRect(84, 194, 122, 7);
  // Observatory windows & arched entry
  drawWindow(ctx, 102, 214, 24, 24, { glass: '#a8d5ef', lit: false });
  drawWindow(ctx, 164, 214, 24, 24, { glass: '#a8d5ef', lit: false });
  ctx.fillStyle = '#3d4f62';
  roundRectPath(ctx, 134, 244, 22, 42, 8);
  ctx.fill();
  ctx.restore();

  // Solar panel array on slope below observatory
  ctx.save();
  ctx.fillStyle = '#536270';
  ctx.fillRect(72, 316, 4, 14);
  ctx.fillRect(108, 316, 4, 14);
  ctx.fillStyle = '#25446b';
  ctx.beginPath();
  ctx.moveTo(60, 320);
  ctx.lineTo(118, 304);
  ctx.lineTo(126, 318);
  ctx.lineTo(68, 332);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9ec4e8';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(79, 315);
  ctx.lineTo(87, 327);
  ctx.moveTo(98, 310);
  ctx.lineTo(106, 322);
  ctx.stroke();
  ctx.restore();

  // 5. Red-and-White Anemometer Mast & Windsock Pole
  ctx.save();
  // Mast lattice pole
  ctx.strokeStyle = '#d44842';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(248, 286);
  ctx.lineTo(248, 98);
  ctx.stroke();
  // White stripes along mast
  ctx.strokeStyle = '#f8f9fb';
  ctx.lineWidth = 3.2;
  for (let my = 112; my < 276; my += 24) {
    ctx.beginPath();
    ctx.moveTo(248, my);
    ctx.lineTo(248, my + 10);
    ctx.stroke();
  }
  // Anemometer crossbar & spinning cups at top
  ctx.strokeStyle = '#384654';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(232, 102);
  ctx.lineTo(264, 102);
  ctx.stroke();
  ctx.fillStyle = '#384654';
  ctx.beginPath();
  ctx.arc(232, 102, 4, 0, Math.PI * 2);
  ctx.arc(264, 102, 4, 0, Math.PI * 2);
  ctx.fill();

  // DIFF s1: Striped windsock color (orange-red on Left vs emerald-green on Right)
  const sockColor = isRight ? '#239b6e' : '#e86832';
  ctx.strokeStyle = '#384654';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(248, 134);
  ctx.lineTo(256, 136);
  ctx.moveTo(248, 152);
  ctx.lineTo(256, 150);
  ctx.stroke();
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const x0 = 256 + i * 10;
    const x1 = x0 + 10.4;
    const h0 = 15 - i * 1.4;
    const h1 = 15 - (i + 1) * 1.4;
    const y0 = 143 + i * 0.9;
    const y1 = 143 + (i + 1) * 0.9;
    ctx.fillStyle = i % 2 === 0 ? sockColor : '#f7f8fa';
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h0 / 2);
    ctx.lineTo(x1, y1 - h1 / 2);
    ctx.lineTo(x1, y1 + h1 / 2);
    ctx.lineTo(x0, y0 + h0 / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 6. Alpine Timber Chalet (right hillside)
  ctx.save();
  // Chimney + morning smoke
  ctx.fillStyle = '#8b5748';
  ctx.fillRect(510, 148, 14, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [cx, cy, r] of [[522, 138, 6], [534, 128, 8], [548, 118, 9]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timber lower & upper chalet body
  ctx.fillStyle = '#c88c56';
  ctx.fillRect(408, 214, 124, 72);
  ctx.fillStyle = '#e8dcc7';
  ctx.fillRect(408, 250, 124, 36);
  // Log courses
  ctx.strokeStyle = 'rgba(104, 62, 32, 0.35)';
  ctx.lineWidth = 1.2;
  for (let ly = 222; ly < 250; ly += 7) {
    ctx.beginPath();
    ctx.moveTo(408, ly);
    ctx.lineTo(532, ly);
    ctx.stroke();
  }
  // Steep alpine gable roof with snow trim
  ctx.fillStyle = '#5c3c34';
  ctx.beginPath();
  ctx.moveTo(394, 218);
  ctx.lineTo(470, 164);
  ctx.lineTo(546, 218);
  ctx.closePath();
  ctx.fill();
  // Inner timber gable triangle
  ctx.fillStyle = '#b47743';
  ctx.beginPath();
  ctx.moveTo(410, 216);
  ctx.lineTo(470, 174);
  ctx.lineTo(530, 216);
  ctx.closePath();
  ctx.fill();
  // Snow edge on roof eaves
  ctx.strokeStyle = '#f2f8fd';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(395, 217);
  ctx.lineTo(470, 164);
  ctx.lineTo(545, 217);
  ctx.stroke();

  // DIFF s4: Round attic window in chalet gable (present on Left, missing on Right)
  if (!isRight) {
    ctx.fillStyle = '#f4eee2';
    ctx.beginPath();
    ctx.arc(470, 200, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.arc(470, 200, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6d482e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(462, 200);
    ctx.lineTo(478, 200);
    ctx.moveTo(470, 192);
    ctx.lineTo(470, 208);
    ctx.stroke();
  }

  // Chalet windows, wooden balcony & door
  drawWindow(ctx, 422, 224, 26, 20, { glass: '#9fd0ec', lit: false });
  drawWindow(ctx, 492, 224, 26, 20, { glass: '#9fd0ec', lit: false });
  // Balcony rail
  ctx.fillStyle = '#6f4528';
  ctx.fillRect(416, 244, 108, 6);
  // Door & station sign
  ctx.fillStyle = '#5c3a24';
  roundRectPath(ctx, 458, 255, 24, 31, 3);
  ctx.fill();
  drawSignboard(ctx, 470, 248, 66, 13, '#2d4b5e', '#e9d6a7', '#f7f4eb', 'STATION 4');

  // Stacked firewood beside chalet
  ctx.fillStyle = '#7e5232';
  ctx.fillRect(536, 268, 30, 18);
  ctx.fillStyle = '#c89b67';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.beginPath();
      ctx.arc(541 + col * 6.5, 272 + row * 5.2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 7. Pine Trees framing left & right edges
  drawPineTree(ctx, 36, 302, 114, 54, '#244b3c', '#2e634e', '#3d7c60', true);
  drawPineTree(ctx, 566, 262, 92, 46, '#244b3c', '#2e634e', '#3d7c60', true);
  drawPineTree(ctx, 588, 294, 86, 44, '#1f4235', '#2a5a47', '#387057', false);

  // DIFF s5: Cozy yellow birdhouse hanging on left pine tree (present on Left, missing on Right)
  if (!isRight) {
    ctx.save();
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(48, 242, 15, 14);
    ctx.fillStyle = '#b9483a';
    ctx.beginPath();
    ctx.moveTo(45, 243);
    ctx.lineTo(55.5, 234);
    ctx.lineTo(66, 243);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#322620';
    ctx.beginPath();
    ctx.arc(55.5, 249, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f482b';
    ctx.fillRect(53, 253, 5, 2);
    ctx.restore();
  }

  // 8. Trail Signpost (center)
  ctx.save();
  ctx.fillStyle = '#634129';
  ctx.fillRect(325, 276, 6, 56);
  // Top plank pointing RIGHT (identical both panels)
  ctx.fillStyle = '#d9b578';
  ctx.beginPath();
  ctx.moveTo(312, 280);
  ctx.lineTo(346, 280);
  ctx.lineTo(354, 285);
  ctx.lineTo(346, 290);
  ctx.lineTo(312, 290);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // DIFF s6: Lower signpost arrow plank points RIGHT on Left panel, flipped to point LEFT on Right panel
  ctx.fillStyle = '#c99f5c';
  ctx.beginPath();
  if (!isRight) {
    ctx.moveTo(312, 295);
    ctx.lineTo(346, 295);
    ctx.lineTo(354, 300);
    ctx.lineTo(346, 305);
    ctx.lineTo(312, 305);
  } else {
    ctx.moveTo(344, 295);
    ctx.lineTo(310, 295);
    ctx.lineTo(302, 300);
    ctx.lineTo(310, 305);
    ctx.lineTo(344, 305);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 9. Stone Arch Bridge over Mountain Stream
  ctx.save();
  ctx.fillStyle = '#9aa0a8';
  ctx.beginPath();
  ctx.moveTo(286, 366);
  ctx.quadraticCurveTo(334, 344, 384, 366);
  ctx.lineTo(384, 386);
  ctx.lineTo(366, 386);
  ctx.quadraticCurveTo(334, 366, 304, 386);
  ctx.lineTo(286, 386);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#616973';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Parapet stone blocks
  ctx.strokeStyle = '#79818b';
  ctx.lineWidth = 1.5;
  for (let bx = 296; bx <= 372; bx += 14) {
    ctx.beginPath();
    ctx.moveTo(bx, 357);
    ctx.lineTo(bx, 368);
    ctx.stroke();
  }
  ctx.restore();

  // 10. Meteorologist standing near the stream bridge
  drawPerson(ctx, 214, 338, { coat: '#d94d45', pants: '#2f3d4f', hat: '#32485c', scarf: '#f4d35e', scale: 1.04 });
  // Yellow clipboard in hand
  ctx.fillStyle = '#f2cc59';
  ctx.fillRect(222, 334, 8, 11);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(223.5, 336, 5, 7);

  // 11. Foreground boulders, alpine wildflowers & Mountain Goat
  ctx.save();
  ctx.fillStyle = '#7b858e';
  ctx.beginPath();
  ctx.ellipse(76, 396, 22, 13, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#949fa8';
  ctx.beginPath();
  ctx.ellipse(72, 392, 13, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Deterministic meadow wildflowers
  const rng = makeRng(4402);
  const flowerCols = ['#fff4b8', '#f79eb1', '#a6d8ff', '#ffe156'];
  for (let i = 0; i < 34; i++) {
    const fx = 16 + rng() * 238;
    const fy = 342 + rng() * 98;
    ctx.fillStyle = flowerCols[i % flowerCols.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 1.8 + rng() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // DIFF s7: Mountain goat stands near boulder (Left) vs moved up-right on grassy mound (Right)
  if (!isRight) {
    drawMountainGoat(ctx, 112, 386);
  } else {
    drawMountainGoat(ctx, 158, 372);
  }
  ctx.restore();

  // 12. Station Field Jeep parked on gravel driveway (bottom-right)
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(32, 34, 30, 0.3)';
  ctx.beginPath();
  ctx.ellipse(486, 398, 56, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // DIFF s8: Yellow expedition crate strapped on jeep roof rack (present on Left, missing on Right)
  if (!isRight) {
    ctx.fillStyle = '#f2c144';
    roundRectPath(ctx, 466, 332, 32, 15, 2);
    ctx.fill();
    ctx.strokeStyle = '#996d1e';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Straps
    ctx.fillStyle = '#333b42';
    ctx.fillRect(473, 332, 3, 15);
    ctx.fillRect(489, 332, 3, 15);
  }

  // Roof rack rails
  ctx.strokeStyle = '#2d3640';
  ctx.lineWidth = 2;
  ctx.strokeRect(458, 346, 50, 4);
  // Cab top
  ctx.fillStyle = '#2f6a5e';
  roundRectPath(ctx, 452, 350, 62, 22, 4);
  ctx.fill();
  // Windows
  ctx.fillStyle = '#bde0f5';
  ctx.fillRect(458, 354, 18, 13);
  ctx.fillRect(480, 354, 28, 13);
  // Lower body
  ctx.fillStyle = '#295b51';
  roundRectPath(ctx, 434, 369, 102, 24, 4);
  ctx.fill();
  // Cream stripe & grille
  ctx.fillStyle = '#efe7d2';
  ctx.fillRect(436, 378, 98, 4);
  ctx.fillStyle = '#f8e38c';
  ctx.fillRect(433, 372, 5, 7);
  // Spare wheel mounted at rear
  ctx.fillStyle = '#262b30';
  roundRectPath(ctx, 534, 364, 9, 22, 3);
  ctx.fill();
  // Wheels
  for (const wx of [456, 514]) {
    ctx.fillStyle = '#24292e';
    ctx.beginPath();
    ctx.arc(wx, 394, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b9c4ce';
    ctx.beginPath();
    ctx.arc(wx, 394, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Level 1: Harbor Market at Dusk — illustrated side-by-side scene for Lantern Cove.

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
  drawPineTree,
  drawRidge,
  drawSeagull,
  drawSignboard,
  drawStarfield,
  drawWaterRipples,
  drawWindow,
  fillSkyGradient,
  makeRng,
} from './draw-helpers.js';

function drawDuskBackdrop(ctx, w) {
  fillSkyGradient(ctx, w, 282, [
    [0, '#182442'],
    [0.28, '#2f3d66'],
    [0.56, '#6e4e73'],
    [0.8, '#c96f63'],
    [1, '#f3b26d'],
  ]);

  drawStarfield(ctx, w, 108, 34, 4101, ['#fff6db', '#dcebff', '#ffdcb4']);

  // Low sunset radiance near the left-center cove opening
  drawGlow(ctx, 118, 196, 130, 'rgba(255, 198, 118, 0.52)');
  drawGlow(ctx, 118, 196, 46, 'rgba(255, 240, 195, 0.72)');

  // Warm dusk clouds
  drawCloud(ctx, 92, 68, 0.92, 'rgba(248, 198, 168, 0.72)', 'rgba(128, 86, 118, 0.45)');
  drawCloud(ctx, 258, 52, 0.78, 'rgba(242, 188, 164, 0.65)', 'rgba(104, 74, 112, 0.42)');
  drawCloud(ctx, 418, 76, 0.85, 'rgba(226, 174, 164, 0.56)', 'rgba(84, 66, 104, 0.45)');

  // Distant coastal headlands
  drawRidge(
    ctx,
    [
      [0, 175],
      [62, 152],
      [126, 168],
      [182, 186],
      [270, 192],
      [352, 170],
      [440, 184],
      [530, 164],
      [600, 176],
    ],
    240,
    '#433a5e',
    'rgba(244, 176, 128, 0.35)',
  );

  drawRidge(
    ctx,
    [
      [0, 198],
      [54, 178],
      [112, 192],
      [174, 212],
      [600, 214],
    ],
    282,
    '#2a2f4d',
  );

  // Tiny distant headland lighthouse on the far-left promontory
  ctx.save();
  ctx.fillStyle = '#e8dfd1';
  ctx.beginPath();
  ctx.moveTo(46, 180);
  ctx.lineTo(49, 154);
  ctx.lineTo(54, 154);
  ctx.lineTo(57, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c44536';
  ctx.fillRect(48.2, 162, 6.6, 5);
  ctx.fillStyle = '#252c3e';
  ctx.fillRect(47.5, 151, 8, 3);
  drawGlow(ctx, 51.5, 152, 16, 'rgba(255, 232, 148, 0.72)');
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(51.5, 152, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Distant pines on left headland
  drawPineTree(ctx, 20, 204, 38, ['#1d2e3d', '#243a4c', '#2d475c']);
  drawPineTree(ctx, 76, 205, 32, ['#1d2e3d', '#243a4c', '#2d475c']);
  drawPineTree(ctx, 574, 214, 46, ['#1c2d3d', '#253c4e', '#2f4c60']);

  // Distant flying gulls in dusk sky
  drawSeagull(ctx, 182, 86, 0.72, 'flying');
  drawSeagull(ctx, 210, 98, 0.56, 'flying');
  drawSeagull(ctx, 358, 62, 0.62, 'flying');
}

function drawClockTower(ctx, isRight) {
  const x = 464;
  const w = 64;
  const baseY = 282;

  ctx.save();
  // Stone masonry tower shaft
  const stoneGrad = ctx.createLinearGradient(x, 96, x + w, 96);
  stoneGrad.addColorStop(0, '#787e8d');
  stoneGrad.addColorStop(0.55, '#626878');
  stoneGrad.addColorStop(1, '#4b5162');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(x, 102, w, baseY - 102);

  // Subtle horizontal stone courses
  ctx.strokeStyle = 'rgba(30, 36, 50, 0.25)';
  ctx.lineWidth = 1;
  for (let sy = 114; sy < baseY; sy += 12) {
    ctx.beginPath();
    ctx.moveTo(x, sy);
    ctx.lineTo(x + w, sy);
    ctx.stroke();
  }

  // Corner quoins
  ctx.fillStyle = 'rgba(218, 224, 236, 0.14)';
  for (let qy = 106; qy < baseY - 12; qy += 18) {
    ctx.fillRect(x, qy, 7, 8);
    ctx.fillRect(x + w - 7, qy + 8, 7, 8);
  }

  // Stepped cornice beneath roof
  ctx.fillStyle = '#3f4657';
  ctx.fillRect(x - 5, 96, w + 10, 8);
  ctx.fillStyle = '#8b92a3';
  ctx.fillRect(x - 3, 94, w + 6, 3);

  // Verdigris copper spire roof
  const roofGrad = ctx.createLinearGradient(x - 6, 40, x + w + 6, 96);
  roofGrad.addColorStop(0, '#4f8f82');
  roofGrad.addColorStop(0.6, '#366b64');
  roofGrad.addColorStop(1, '#244b48');
  ctx.fillStyle = roofGrad;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, 34);
  ctx.lineTo(x + w + 6, 96);
  ctx.lineTo(x - 6, 96);
  ctx.closePath();
  ctx.fill();

  // Spire finial + golden weathervane
  ctx.strokeStyle = '#e7bd66';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, 35);
  ctx.lineTo(x + w / 2, 18);
  ctx.moveTo(x + w / 2 - 9, 24);
  ctx.lineTo(x + w / 2 + 10, 24);
  ctx.stroke();
  ctx.fillStyle = '#e7bd66';
  ctx.beginPath();
  ctx.arc(x + w / 2, 34, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Arched belfry louver below clock
  drawWindow(ctx, x + 21, 174, 22, 32, {
    glassTop: '#ffd984',
    glassBottom: '#e59244',
    frameColor: '#2d3342',
    sillColor: '#8d93a3',
    arched: true,
    panesX: 2,
    panesY: 2,
  });

  // Ground arched doorway
  ctx.fillStyle = '#2d2320';
  ctx.beginPath();
  ctx.arc(x + w / 2, 248, 12, Math.PI, 0);
  ctx.lineTo(x + w / 2 + 12, baseY);
  ctx.lineTo(x + w / 2 - 12, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b92a3';
  ctx.lineWidth = 2;
  ctx.stroke();

  // DIFFERENCE h5 (x: 496, y: 132, r: 26): Clock tower hands
  const hourAngle = isRight ? Math.PI * 0.22 : -Math.PI * 0.82;
  const minAngle = isRight ? Math.PI * 0.68 : -Math.PI * 0.18;
  drawClockFace(ctx, 496, 132, 20, hourAngle, minAngle, {
    rimColor: '#d4a653',
    faceColor: '#fdf4dc',
    tickColor: '#242c3b',
    handColor: '#1b2230',
  });
  ctx.restore();
}

function drawBoathouse(ctx, isRight) {
  const x = 396;
  const y = 194;
  const w = 70;
  const h = 88;

  ctx.save();
  // Slate-blue wooden clapboard facade
  ctx.fillStyle = '#405a73';
  ctx.fillRect(x, y, w, h);

  // Horizontal timber siding lines
  ctx.strokeStyle = 'rgba(20, 32, 46, 0.34)';
  ctx.lineWidth = 1;
  for (let sy = y + 6; sy < y + h; sy += 7) {
    ctx.beginPath();
    ctx.moveTo(x, sy);
    ctx.lineTo(x + w, sy);
    ctx.stroke();
  }

  // Steep pitched burgundy shingle roof
  ctx.fillStyle = '#6c3438';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 2);
  ctx.lineTo(x + w / 2, y - 34);
  ctx.lineTo(x + w + 6, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b1c20';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gable trim & attic porthole
  ctx.fillStyle = '#e5dcc9';
  ctx.beginPath();
  ctx.arc(x + w / 2, y - 10, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd67d';
  ctx.beginPath();
  ctx.arc(x + w / 2, y - 10, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Double boat doors on lower left
  ctx.fillStyle = '#2d3f52';
  ctx.fillRect(x + 8, y + 40, 26, 48);
  ctx.strokeStyle = '#cad3de';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 8, y + 40, 26, 48);
  ctx.beginPath();
  ctx.moveTo(x + 21, y + 40);
  ctx.lineTo(x + 21, y + 88);
  ctx.stroke();

  // Wooden oar leaning beside door
  ctx.strokeStyle = '#c9935b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 86);
  ctx.lineTo(x + 44, y + 54);
  ctx.stroke();
  ctx.fillStyle = '#d9a46c';
  ctx.beginPath();
  ctx.ellipse(x + 44.5, y + 50, 3.2, 7.5, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Wall peg at (438, 238)
  ctx.fillStyle = '#242c38';
  ctx.beginPath();
  ctx.arc(438, 238, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // DIFFERENCE h6 (x: 438, y: 238, r: 26): Boathouse life ring (missing on right panel)
  if (!isRight) {
    const cx = 438;
    const cy = 238;
    const outerR = 13.5;
    const innerR = 7.2;

    // Shadow behind ring
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.arc(cx + 1.5, cy + 2, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp white ring body
    ctx.strokeStyle = '#f8f9fa';
    ctx.lineWidth = outerR - innerR;
    ctx.beginPath();
    ctx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
    ctx.stroke();

    // 4 vivid safety-orange bands
    ctx.strokeStyle = '#ef5b25';
    ctx.lineWidth = outerR - innerR + 0.4;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) - 0.34;
      ctx.beginPath();
      ctx.arc(cx, cy, (outerR + innerR) / 2, a0, a0 + 0.68);
      ctx.stroke();
    }

    // Grab rope loop around outer edge
    ctx.strokeStyle = '#dec99b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 1.1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBakery(ctx, isRight) {
  const x = 276;
  const y = 166;
  const w = 118;
  const h = 116;

  ctx.save();
  // Warm plaster body
  const wallGrad = ctx.createLinearGradient(x, y, x, y + h);
  wallGrad.addColorStop(0, '#deb98a');
  wallGrad.addColorStop(1, '#c39767');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x, y, w, h);

  // Half-timbered crossbeams
  ctx.strokeStyle = '#5a3d2b';
  ctx.lineWidth = 3.2;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.beginPath();
  ctx.moveTo(x, y + 54);
  ctx.lineTo(x + w, y + 54);
  ctx.moveTo(x + 36, y);
  ctx.lineTo(x + 36, y + 54);
  ctx.moveTo(x + w - 36, y);
  ctx.lineTo(x + w - 36, y + 54);
  ctx.stroke();

  // Brick chimney & gentle smoke curl
  ctx.fillStyle = '#8b463a';
  ctx.fillRect(x + 20, y - 42, 16, 26);
  ctx.fillStyle = '#6b3228';
  ctx.fillRect(x + 18, y - 44, 20, 4);
  ctx.fillStyle = 'rgba(244, 232, 224, 0.25)';
  ctx.beginPath();
  ctx.arc(x + 30, y - 50, 5.5, 0, Math.PI * 2);
  ctx.arc(x + 37, y - 58, 7, 0, Math.PI * 2);
  ctx.arc(x + 45, y - 66, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Pitched warm terracotta tiled roof
  ctx.fillStyle = '#8e4033';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 4);
  ctx.lineTo(x + 16, y - 30);
  ctx.lineTo(x + w - 16, y - 30);
  ctx.lineTo(x + w + 8, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#57241c';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Roof tile ridge lines
  ctx.strokeStyle = 'rgba(255, 210, 175, 0.16)';
  ctx.lineWidth = 1;
  for (let ty = y - 22; ty < y; ty += 7) {
    ctx.beginPath();
    ctx.moveTo(x + 8, ty);
    ctx.lineTo(x + w - 8, ty);
    ctx.stroke();
  }

  // Bakery signboard
  drawSignboard(ctx, x + 28, y + 56, 62, 16, 'BAKERY', '#3d281f', '#eab667', '#fff2d6');

  // Arched bakery doorway on left side
  ctx.fillStyle = '#4c3022';
  ctx.beginPath();
  ctx.arc(x + 25, y + 86, 11, Math.PI, 0);
  ctx.lineTo(x + 36, y + h);
  ctx.lineTo(x + 14, y + h);
  ctx.closePath();
  ctx.fill();
  drawWindow(ctx, x + 19, y + 82, 12, 15, {
    panesX: 2,
    panesY: 2,
    frameColor: '#3a2216',
    sillColor: '#5c3c29',
    glow: false,
  });

  // Glowing lower pastry showcase window
  drawWindow(ctx, x + 48, y + 76, 56, 30, {
    glassTop: '#ffe9a6',
    glassBottom: '#f2a94b',
    frameColor: '#482d1f',
    sillColor: '#6d4732',
    panesX: 3,
    panesY: 2,
  });

  // Golden loaves visible inside lower bakery window
  ctx.fillStyle = '#c8722c';
  ctx.beginPath();
  ctx.ellipse(x + 59, y + 101, 6.5, 4, 0, Math.PI, 0);
  ctx.ellipse(x + 76, y + 101, 7, 4.2, 0, Math.PI, 0);
  ctx.ellipse(x + 93, y + 101, 6.2, 3.8, 0, Math.PI, 0);
  ctx.fill();

  // Upper bakery center window directly above flower box at (336, 212)
  drawWindow(ctx, 319, 174, 34, 30, {
    glassTop: '#ffeba8',
    glassBottom: '#f5ad4e',
    frameColor: '#4a2e20',
    sillColor: '#5d3d2c',
    panesX: 2,
    panesY: 2,
    shutterColor: '#33655b',
  });

  // DIFFERENCE h3 (x: 336, y: 212, r: 26): Bakery window flower box
  // Wooden planter trough sits at x: 315..357, y: 207..219 (center 336, 212)
  ctx.fillStyle = '#6d442b';
  ctx.fillRect(315, 208, 42, 11);
  ctx.strokeStyle = '#3d2415';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(315, 208, 42, 11);
  ctx.fillStyle = '#472a19';
  ctx.fillRect(317, 209.5, 38, 2.5);

  if (!isRight) {
    // Lush overflowing foliage and vibrant blooms on left panel
    const leafSpots = [
      [320, 207, 6.5],
      [328, 204, 7.5],
      [336, 205, 8],
      [344, 204, 7.5],
      [352, 207, 6.5],
      [324, 211, 5.2],
      [348, 211, 5.2],
    ];
    for (const [lx, ly, lr] of leafSpots) {
      ctx.fillStyle = '#2d7a47';
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#43a05d';
      ctx.beginPath();
      ctx.arc(lx - 1, ly - 1.5, lr * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Colorful blossoms (crimson, gold, magenta, ivory)
    const blooms = [
      [321, 205, '#ff4d6d'],
      [327, 201, '#ffd166'],
      [334, 204, '#ff595e'],
      [340, 200, '#fff3b0'],
      [346, 204, '#ff4d8d'],
      [352, 206, '#ffd166'],
      [331, 209, '#ff758f'],
      [343, 209, '#ffe066'],
    ];
    for (const [bx, by, col] of blooms) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(bx, by, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Right panel: bare empty wooden flower box with dark soil mound only
    ctx.fillStyle = '#2f1e14';
    ctx.beginPath();
    ctx.ellipse(336, 208.5, 17, 2.4, 0, Math.PI, 0);
    ctx.fill();
  }

  ctx.restore();
}

function drawFishStall(ctx, isRight) {
  const x = 146;
  const w = 104;
  const counterY = 256;
  const baseY = 284;

  ctx.save();
  // Rear timber canopy posts & dark interior recess
  ctx.fillStyle = '#2a3342';
  ctx.fillRect(x + 8, 224, w - 16, baseY - 224);

  // Stall wooden posts
  ctx.fillStyle = '#5c3c28';
  ctx.fillRect(x + 6, 222, 6, baseY - 222);
  ctx.fillRect(x + w - 12, 222, 6, baseY - 222);

  // Fishmonger standing behind counter
  drawPerson(ctx, x + 70, counterY + 22, {
    scale: 0.78,
    coatColor: '#3a6d8c',
    scarfColor: '#f2e8cf',
    hatColor: '#25394a',
  });

  // Wooden counter front
  ctx.fillStyle = '#8b5d3b';
  ctx.fillRect(x + 4, counterY, w - 8, baseY - counterY);
  ctx.strokeStyle = '#4a2e1c';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 4, counterY, w - 8, baseY - counterY);

  // Slanted ice bed & fresh silver fish on display
  ctx.fillStyle = '#d6eef8';
  ctx.beginPath();
  ctx.moveTo(x + 8, counterY);
  ctx.lineTo(x + w - 8, counterY);
  ctx.lineTo(x + w - 12, counterY - 7);
  ctx.lineTo(x + 12, counterY - 7);
  ctx.closePath();
  ctx.fill();

  for (const fx of [x + 24, x + 40, x + 56, x + 76]) {
    ctx.fillStyle = '#6f8ea6';
    ctx.beginPath();
    ctx.ellipse(fx, counterY - 3.5, 6.2, 2.4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 5, counterY - 4);
    ctx.lineTo(fx + 9.5, counterY - 6.5);
    ctx.lineTo(fx + 9.5, counterY - 1.5);
    ctx.closePath();
    ctx.fill();
  }

  // Stall signboard
  drawSignboard(ctx, x + 22, counterY + 6, 60, 15, 'FRESH FISH', '#1e3a52', '#e2b462', '#f7f1df');

  // Hanging lantern under stall eaves
  drawLantern(ctx, x + 22, 246, 5.5, '#ffb44c', 'rgba(255, 200, 95, 0.55)');

  // DIFFERENCE h2 (x: 198, y: 229, r: 34): Fish stall awning stripes
  const stripePrimary = isRight ? '#2176ae' : '#d6453a';
  drawAwning(ctx, x, 214, w, 30, stripePrimary, '#f6ecd6', 8);

  // Barrels & crates flanking the stall
  drawBarrel(ctx, 118, 258, 20, 26, '#7a4b2a');
  drawCrate(ctx, 134, 268, 20, 16, '#be8b54', '#865b2e');
  ctx.restore();
}

function drawQuayAndWater(ctx, w, h, isRight) {
  const quayTop = 274;
  const waterTop = 316;

  ctx.save();
  // Cobblestone quay promenade
  const quayGrad = ctx.createLinearGradient(0, quayTop, 0, waterTop);
  quayGrad.addColorStop(0, '#5a6173');
  quayGrad.addColorStop(0.7, '#495062');
  quayGrad.addColorStop(1, '#363d4d');
  ctx.fillStyle = quayGrad;
  ctx.fillRect(0, quayTop, w, waterTop - quayTop);

  // Subtle deterministic cobblestone blocks
  const rng = makeRng(8207);
  for (let row = 0; row < 4; row++) {
    const cy = quayTop + 4 + row * 9;
    for (let cx = (row % 2) * 14; cx < w; cx += 28) {
      const shade = 0.04 + rng() * 0.08;
      ctx.fillStyle = `rgba(255,255,255,${shade.toFixed(3)})`;
      ctx.fillRect(cx + 1, cy, 24, 6);
    }
  }

  // Stone harbor retaining wall along water's edge
  ctx.fillStyle = '#313847';
  ctx.fillRect(0, waterTop - 10, w, 14);
  ctx.fillStyle = '#6f778a';
  ctx.fillRect(0, waterTop - 12, w, 4);

  // Stone masonry dividers along quay edge
  ctx.strokeStyle = 'rgba(18, 22, 32, 0.55)';
  ctx.lineWidth = 1.4;
  for (let sx = 0; sx < w; sx += 36) {
    ctx.beginPath();
    ctx.moveTo(sx, waterTop - 10);
    ctx.lineTo(sx, waterTop + 4);
    ctx.stroke();
  }

  // Iron dockside streetlamp on far right quay
  ctx.fillStyle = '#202736';
  ctx.fillRect(548, 224, 4, 68);
  ctx.fillRect(543, 288, 14, 5);
  ctx.beginPath();
  ctx.arc(550, 224, 7, Math.PI, 0);
  ctx.strokeStyle = '#202736';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  drawLantern(ctx, 542, 232, 6, '#ffcb6b', 'rgba(255, 212, 110, 0.62)', 'round');

  // Festoon lantern garland draped across the market quay
  ctx.strokeStyle = 'rgba(30, 35, 48, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(150, 216);
  ctx.quadraticCurveTo(214, 200, 276, 198);
  ctx.quadraticCurveTo(336, 214, 396, 198);
  ctx.quadraticCurveTo(432, 212, 466, 196);
  ctx.stroke();

  const festoon = [
    [182, 209, '#ff9f43'],
    [224, 203, '#ff6b6b'],
    [262, 201, '#ffd166'],
    [308, 206, '#ff9f43'],
    [364, 206, '#ffd166'],
    [432, 205, '#ff7b54'],
  ];
  for (const [lx, ly, col] of festoon) {
    drawLantern(ctx, lx, ly + 4, 4.2, col, 'rgba(255, 206, 110, 0.42)', 'round');
  }

  // Harbor strollers on right side of quay
  drawPerson(ctx, 376, 294, {
    scale: 0.88,
    coatColor: '#9c3d46',
    scarfColor: '#f7d894',
    hairColor: '#2c1e18',
  });
  drawPerson(ctx, 524, 296, {
    scale: 0.85,
    coatColor: '#2e5d6b',
    hatColor: '#3a4659',
    scarfColor: '#e9b86c',
  });

  // Wooden mooring bollards on the quay edge
  const drawBollard = (bx, by) => {
    ctx.fillStyle = '#4e3424';
    ctx.fillRect(bx - 7, by, 14, 22);
    ctx.fillStyle = '#6c4932';
    ctx.fillRect(bx - 7, by, 5, 22);
    ctx.fillStyle = '#382317';
    ctx.fillRect(bx - 9, by - 3, 18, 5);
    // Coiled mooring rope around post
    ctx.strokeStyle = '#c8aa78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + 11);
    ctx.lineTo(bx + 7, by + 13);
    ctx.moveTo(bx - 7, by + 15);
    ctx.lineTo(bx + 7, by + 17);
    ctx.stroke();
  };
  drawBollard(26, 294);
  drawBollard(84, 300); // Bollard supporting h1 seagull
  drawBollard(324, 298);

  // DIFFERENCE h1 (x: 84, y: 290, r: 26): Perched seagull on bollard (missing on right panel)
  if (!isRight) {
    drawSeagull(ctx, 84, 289, 1.05, 'perched', 1);
  }

  // DIFFERENCE h4 (x: 248, y: 280, altX: 284, altY: 288, r: 26): Moved harbor cat
  const catX = isRight ? 284 : 248;
  const catY = isRight ? 288 : 280;
  drawCat(ctx, catX, catY, 0.92, '#df823b', '#fbe2c0');

  // Deep harbor water basin
  const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
  waterGrad.addColorStop(0, '#1f3754');
  waterGrad.addColorStop(0.35, '#192d47');
  waterGrad.addColorStop(0.75, '#132238');
  waterGrad.addColorStop(1, '#0d1829');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterTop, w, h - waterTop);

  // Warm sunset & quay lantern reflections in water
  drawGlow(ctx, 118, waterTop + 26, 92, 'rgba(244, 166, 98, 0.28)');
  drawGlow(ctx, 336, waterTop + 22, 68, 'rgba(255, 200, 108, 0.24)');
  drawGlow(ctx, 542, waterTop + 28, 60, 'rgba(255, 204, 105, 0.28)');

  drawWaterRipples(ctx, 6, waterTop + 6, w - 12, h - waterTop - 12, 58, 9137, [
    'rgba(255, 206, 134, 0.26)',
    'rgba(164, 206, 240, 0.18)',
    'rgba(255, 232, 180, 0.2)',
  ]);

  // Moored foreground sailboat on left-center water (sail spans h7 at 186, 356)
  drawHarborSailboat(ctx, isRight);

  // Small wooden rowboat moored near right quay
  drawRowboat(ctx, 468, 374);

  // Wooden piling & floating harbor buoy on far right foreground
  ctx.fillStyle = '#3b271c';
  ctx.fillRect(566, 332, 14, 72);
  ctx.fillStyle = '#533828';
  ctx.fillRect(566, 332, 5, 72);
  ctx.fillStyle = '#d4523b';
  ctx.beginPath();
  ctx.arc(366, 392, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f4f0e4';
  ctx.fillRect(360, 391, 12, 3);
  ctx.restore();
}

function drawHarborSailboat(ctx, isRight) {
  ctx.save();
  const mastX = 160;
  const hullY = 402;

  // Water reflection under hull
  ctx.fillStyle = 'rgba(10, 18, 32, 0.45)';
  ctx.beginPath();
  ctx.ellipse(174, hullY + 14, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mast and boom
  ctx.strokeStyle = '#4e3524';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(mastX, hullY);
  ctx.lineTo(mastX, 304);
  ctx.stroke();

  // Jib sail (left of mast)
  ctx.fillStyle = '#eadcc2';
  ctx.beginPath();
  ctx.moveTo(mastX - 2, 314);
  ctx.quadraticCurveTo(mastX - 28, 354, mastX - 46, 386);
  ctx.lineTo(mastX - 2, 386);
  ctx.closePath();
  ctx.fill();

  // Main sail (right of mast, centered around 186, 356)
  const sailGrad = ctx.createLinearGradient(mastX, 308, mastX + 68, 392);
  sailGrad.addColorStop(0, '#fcf3df');
  sailGrad.addColorStop(1, '#e8d4b2');
  ctx.fillStyle = sailGrad;
  ctx.beginPath();
  ctx.moveTo(mastX + 2, 308);
  ctx.quadraticCurveTo(mastX + 54, 340, mastX + 68, 388);
  ctx.lineTo(mastX + 2, 388);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92, 72, 52, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Boom spar
  ctx.strokeStyle = '#5c3f2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mastX, 388);
  ctx.lineTo(mastX + 70, 388);
  ctx.stroke();

  // Masthead pennant
  ctx.fillStyle = '#e05a47';
  ctx.beginPath();
  ctx.moveTo(mastX, 304);
  ctx.lineTo(mastX + 18, 308);
  ctx.lineTo(mastX, 313);
  ctx.closePath();
  ctx.fill();

  // DIFFERENCE h7 (x: 186, y: 356, r: 28): Sailboat emblem
  const ex = 186;
  const ey = 356;
  if (!isRight) {
    // Bold crimson maritime anchor emblem
    ctx.strokeStyle = '#c9382b';
    ctx.fillStyle = '#c9382b';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ex, ey - 9, 3.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex, ey - 5.5);
    ctx.lineTo(ex, ey + 11);
    ctx.moveTo(ex - 7.5, ey - 1.5);
    ctx.lineTo(ex + 7.5, ey - 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, ey + 2.5, 9.5, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
  } else {
    // Deep navy 5-point nautical compass star emblem
    ctx.fillStyle = '#1e4273';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 12.5 : 5.2;
      const px = ex + Math.cos(a) * rad;
      const py = ey + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fcf3df';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painted wooden hull
  ctx.fillStyle = '#25425e';
  ctx.beginPath();
  ctx.moveTo(108, 394);
  ctx.lineTo(238, 394);
  ctx.quadraticCurveTo(228, 416, 206, 418);
  ctx.lineTo(132, 418);
  ctx.quadraticCurveTo(116, 414, 108, 394);
  ctx.closePath();
  ctx.fill();

  // Warm cream hull trim stripe & crimson waterline
  ctx.strokeStyle = '#f2e3c6';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(112, 400);
  ctx.lineTo(234, 400);
  ctx.stroke();
  ctx.fillStyle = '#b93f32';
  ctx.fillRect(128, 413, 82, 4);

  // Small cabin & portholes
  ctx.fillStyle = '#f4ead6';
  ctx.fillRect(142, 386, 38, 8);
  ctx.fillStyle = '#ffd06b';
  ctx.beginPath();
  ctx.arc(152, 390, 2.2, 0, Math.PI * 2);
  ctx.arc(168, 390, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Waterline ripple strokes around hull
  ctx.strokeStyle = 'rgba(204, 228, 248, 0.36)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(118, 419);
  ctx.lineTo(222, 419);
  ctx.stroke();
  ctx.restore();
}

function drawRowboat(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 16, 28, 0.38)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 10, 38, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8b4931';
  ctx.beginPath();
  ctx.moveTo(x - 36, y);
  ctx.lineTo(x + 38, y - 2);
  ctx.quadraticCurveTo(x + 30, y + 12, x + 18, y + 13);
  ctx.lineTo(x - 20, y + 13);
  ctx.quadraticCurveTo(x - 32, y + 11, x - 36, y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f2dec0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 2);
  ctx.lineTo(x + 36, y);
  ctx.stroke();

  // Wooden thwarts & resting oar
  ctx.fillStyle = '#5c3422';
  ctx.fillRect(x - 14, y - 1, 28, 3);
  ctx.strokeStyle = '#d4a36a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 1);
  ctx.lineTo(x + 24, y - 6);
  ctx.stroke();
  ctx.restore();
}

/** Render Level 1 (Harbor Market at Dusk) into logical 600x450 canvas space. */
export function drawHarborScene(ctx, w, h, isRight) {
  ctx.save();
  drawDuskBackdrop(ctx, w);
  drawClockTower(ctx, isRight);
  drawBoathouse(ctx, isRight);
  drawBakery(ctx, isRight);
  drawFishStall(ctx, isRight);
  drawQuayAndWater(ctx, w, h, isRight);
  ctx.restore();
}

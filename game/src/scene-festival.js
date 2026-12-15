// Level 3: Lantern Pier Festival — illustrated side-by-side scene for Lantern Cove.

import {
  drawClockFace,
  drawGlow,
  drawLantern,
  drawPerson,
  drawPineTree,
  drawRidge,
  drawSignboard,
  drawStarfield,
  drawWaterRipples,
  drawWindow,
  fillSkyGradient,
  makeRng,
} from './draw-helpers.js';

function drawSkyLantern(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  drawGlow(ctx, 0, 0, 26, 'rgba(255, 196, 86, 0.48)');

  // Tapered paper lantern body
  const grad = ctx.createRadialGradient(0, 2, 1, 0, 0, 12);
  grad.addColorStop(0, '#fffbe0');
  grad.addColorStop(0.55, '#ffb74d');
  grad.addColorStop(1, '#d96828');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.quadraticCurveTo(0, -13, 6, -10);
  ctx.lineTo(8.5, 4);
  ctx.quadraticCurveTo(0, 9, -8.5, 4);
  ctx.closePath();
  ctx.fill();

  // Warm inner flame mouth at bottom
  ctx.fillStyle = '#fff5b8';
  ctx.beginPath();
  ctx.ellipse(0, 5.5, 4.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNightBackdrop(ctx, w, isRight) {
  fillSkyGradient(ctx, w, 265, [
    [0, '#091024'],
    [0.36, '#132044'],
    [0.72, '#1e2f5c'],
    [1, '#2b3e6b'],
  ]);

  drawStarfield(ctx, w, 190, 68, 7703, ['#fff8de', '#cfe6ff', '#ffe0a3']);

  // Luminous crescent moon in upper-left sky
  drawGlow(ctx, 76, 56, 58, 'rgba(224, 238, 255, 0.32)');
  ctx.save();
  ctx.fillStyle = '#fff5d1';
  ctx.beginPath();
  ctx.arc(76, 56, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1734';
  ctx.beginPath();
  ctx.arc(83, 51, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Distant moonlit coastal mountains across the bay
  drawRidge(
    ctx,
    [
      [0, 214],
      [74, 184],
      [154, 206],
      [252, 188],
      [348, 208],
      [432, 182],
      [524, 198],
      [600, 188],
    ],
    275,
    '#142140',
    'rgba(148, 182, 232, 0.22)',
  );

  // Distant pine silhouettes on far cove shore
  drawPineTree(ctx, 26, 236, 44, ['#0d182d', '#11203a', '#162847']);
  drawPineTree(ctx, 56, 240, 36, ['#0d182d', '#11203a', '#162847']);
  drawPineTree(ctx, 456, 234, 40, ['#0d182d', '#11203a', '#162847']);

  // Drifting festival sky lanterns across the night sky (identical on both panels)
  const lanterns = [
    [138, 62, 0.82],
    [262, 48, 0.72],
    [288, 108, 0.65],
    [412, 54, 0.85],
    [452, 102, 0.68],
    [544, 68, 0.78],
    [170, 96, 0.58],
  ];
  for (const [lx, ly, ls] of lanterns) {
    drawSkyLantern(ctx, lx, ly, ls);
  }

  // DIFFERENCE f1 (x: 342, y: 78, r: 24): Drifting sky lantern (missing on right panel)
  if (!isRight) {
    drawSkyLantern(ctx, 342, 78, 1.15);
  }
}

function drawFestivalPavilion(ctx, isRight) {
  const cx = 201;
  const x = 136;
  const w = 130;
  const baseY = 294;

  ctx.save();
  // Warm ambient glow pouring from pavilion interior
  drawGlow(ctx, cx, 244, 88, 'rgba(255, 196, 94, 0.34)');

  // Pavilion wooden walls & shoji lantern panels
  ctx.fillStyle = '#332528';
  ctx.fillRect(x + 12, 206, w - 24, baseY - 206);

  // Glowing golden lattice screens
  drawWindow(ctx, x + 22, 224, 34, 48, {
    glassTop: '#ffeb9e',
    glassBottom: '#f29f42',
    frameColor: '#4a2320',
    sillColor: '#75332a',
    panesX: 3,
    panesY: 3,
    glow: false,
  });
  drawWindow(ctx, x + 74, 224, 34, 48, {
    glassTop: '#ffeb9e',
    glassBottom: '#f29f42',
    frameColor: '#4a2320',
    sillColor: '#75332a',
    panesX: 3,
    panesY: 3,
    glow: false,
  });

  // Crimson lacquer support pillars
  ctx.fillStyle = '#a63232';
  for (const px of [x + 12, x + 62, x + w - 18]) {
    ctx.fillRect(px, 204, 6, baseY - 204);
    ctx.fillStyle = '#d44942';
    ctx.fillRect(px, 204, 2, baseY - 204);
    ctx.fillStyle = '#a63232';
  }

  // Lower curved pavilion eave roof
  ctx.fillStyle = '#24344d';
  ctx.beginPath();
  ctx.moveTo(x - 10, 208);
  ctx.quadraticCurveTo(x + 14, 198, x + 24, 186);
  ctx.lineTo(x + w - 24, 186);
  ctx.quadraticCurveTo(x + w - 14, 198, x + w + 10, 208);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e7b85a';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Upper clerestory tier
  ctx.fillStyle = '#472a28';
  ctx.fillRect(x + 28, 170, w - 56, 18);
  ctx.fillStyle = '#ffd984';
  ctx.fillRect(x + 36, 174, 22, 10);
  ctx.fillRect(x + w - 58, 174, 22, 10);

  // Upper curved pagoda roof peaking at (201, 148)
  ctx.fillStyle = '#1f2d45';
  ctx.beginPath();
  ctx.moveTo(x + 12, 174);
  ctx.quadraticCurveTo(x + 48, 166, cx, 147);
  ctx.quadraticCurveTo(x + w - 48, 166, x + w - 12, 174);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // DIFFERENCE f2 (x: 201, y: 136, r: 24): Pavilion roof finial
  if (!isRight) {
    // Left panel: gilded golden crescent-moon-and-orb finial
    ctx.fillStyle = '#f7c948';
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, 148);
    ctx.lineTo(cx, 138);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 139, 4.2, 0, Math.PI * 2);
    ctx.fill();
    // Upward golden crescent horns
    ctx.beginPath();
    ctx.arc(cx, 130, 8.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#fff5be';
    ctx.beginPath();
    ctx.arc(cx, 129, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Right panel: crimson-and-gold 5-point festival star finial
    ctx.strokeStyle = '#e7b85a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, 148);
    ctx.lineTo(cx, 136);
    ctx.stroke();

    ctx.fillStyle = '#ff4b5c';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 10.5 : 4.6;
      const px = cx + Math.cos(a) * r;
      const py = 133 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Pavilion signboard
  drawSignboard(ctx, cx - 41, 200, 82, 15, 'LANTERN PIER', '#5a1e20', '#f4c75d', '#fff4d4');

  // Hanging lanterns under pavilion eaves
  drawLantern(ctx, x + 6, 222, 6, '#ff6b4a', 'rgba(255, 130, 76, 0.55)');
  drawLantern(ctx, x + w - 6, 222, 6, '#ff6b4a', 'rgba(255, 130, 76, 0.55)');
  ctx.restore();
}

function drawTideTower(ctx, isRight) {
  const x = 480;
  const w = 60;
  const baseY = 294;

  ctx.save();
  // Stone-and-timber tower body
  const wallGrad = ctx.createLinearGradient(x, 140, x + w, 140);
  wallGrad.addColorStop(0, '#4d5a73');
  wallGrad.addColorStop(0.6, '#39455c');
  wallGrad.addColorStop(1, '#283145');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x, 136, w, baseY - 136);

  // Subtle horizontal stone seams
  ctx.strokeStyle = 'rgba(15, 22, 36, 0.36)';
  ctx.lineWidth = 1;
  for (let sy = 148; sy < baseY; sy += 13) {
    ctx.beginPath();
    ctx.moveTo(x, sy);
    ctx.lineTo(x + w, sy);
    ctx.stroke();
  }

  // Timber eaves collar & pitched beacon roof
  ctx.fillStyle = '#222b3d';
  ctx.fillRect(x - 6, 130, w + 12, 8);

  // Glowing upper beacon lantern room
  drawGlow(ctx, x + w / 2, 114, 34, 'rgba(255, 214, 108, 0.45)');
  ctx.fillStyle = '#ffe699';
  ctx.fillRect(x + 16, 104, w - 32, 26);
  ctx.strokeStyle = '#222b3d';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, 104, w - 32, 26);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, 104);
  ctx.lineTo(x + w / 2, 130);
  ctx.stroke();

  // Curved pagoda beacon cap
  ctx.fillStyle = '#2c5364';
  ctx.beginPath();
  ctx.moveTo(x + 4, 106);
  ctx.quadraticCurveTo(x + w / 2, 74, x + w - 4, 106);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Arched wooden tower door at pier level
  ctx.fillStyle = '#281d1c';
  ctx.beginPath();
  ctx.arc(x + w / 2, 262, 11, Math.PI, 0);
  ctx.lineTo(x + w / 2 + 11, baseY);
  ctx.lineTo(x + w / 2 - 11, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6f7d96';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Tide plaque under dial
  drawSignboard(ctx, x + 10, 200, 40, 13, 'TIDE', '#1d2a42', '#e5b95c', '#fff3cf');

  // DIFFERENCE f3 (x: 510, y: 172, r: 26): Tide-gauge clock hand
  const needleAngle = isRight ? Math.PI * 0.76 : -Math.PI * 0.24;
  drawClockFace(ctx, 510, 172, 19, needleAngle, null, {
    rimColor: '#e0b050',
    faceColor: '#fff6df',
    tickColor: '#1f2b40',
    accentHand: '#d63939',
    glow: true,
  });
  ctx.restore();
}

function drawTeaCart(ctx, isRight) {
  const x = 312;
  const w = 74;
  const baseY = 296;

  ctx.save();
  // Rear wooden canopy supports
  ctx.fillStyle = '#5c3422';
  ctx.fillRect(x + 6, 232, 4.5, baseY - 232);
  ctx.fillRect(x + w - 10.5, 232, 4.5, baseY - 232);

  // Vendor standing behind tea cart
  drawPerson(ctx, x + 50, baseY - 6, {
    scale: 0.78,
    coatColor: '#315d6b',
    scarfColor: '#f7c948',
    hairColor: '#1d1a24',
  });

  // Curved lacquered cart roof
  ctx.fillStyle = '#7c2529';
  ctx.beginPath();
  ctx.moveTo(x - 6, 236);
  ctx.quadraticCurveTo(x + w / 2, 220, x + w + 6, 236);
  ctx.lineTo(x + w + 2, 241);
  ctx.lineTo(x - 2, 241);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Cart wooden counter body
  ctx.fillStyle = '#78442a';
  ctx.fillRect(x + 4, 266, w - 8, 22);
  ctx.strokeStyle = '#3f2113';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(x + 4, 266, w - 8, 22);

  // Steaming copper kettle & cups on counter
  ctx.fillStyle = '#d48244';
  ctx.beginPath();
  ctx.arc(x + 22, 262, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x + 22, 255);
  ctx.quadraticCurveTo(x + 25, 250, x + 21, 246);
  ctx.stroke();
  ctx.fillStyle = '#f6ecd6';
  ctx.fillRect(x + 34, 261, 5, 5);
  ctx.fillRect(x + 42, 261, 5, 5);

  drawSignboard(ctx, x + 13, 270, 48, 13, 'HOT TEA', '#3e1e1c', '#f0bf5a', '#fff2cf');

  // Spoked wooden cart wheels
  for (const wx of [x + 18, x + w - 18]) {
    ctx.strokeStyle = '#3a2216';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(wx, baseY - 4, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wx - 8, baseY - 4);
    ctx.lineTo(wx + 8, baseY - 4);
    ctx.moveTo(wx, baseY - 12);
    ctx.lineTo(wx, baseY + 4);
    ctx.stroke();
  }

  // DIFFERENCE f4 (x: 342, y: 248, r: 23): Tea cart lantern color
  const lanternBody = isRight ? '#2de8e0' : '#ff3d4f';
  const lanternGlow = isRight ? 'rgba(56, 240, 232, 0.65)' : 'rgba(255, 76, 92, 0.65)';
  drawLantern(ctx, 342, 248, 7.6, lanternBody, lanternGlow, 'oval');
  ctx.restore();
}

function drawOwl(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);

  // Tail feathers
  ctx.fillStyle = '#6c513e';
  ctx.beginPath();
  ctx.moveTo(-4, 7);
  ctx.lineTo(0, 15);
  ctx.lineTo(4, 7);
  ctx.closePath();
  ctx.fill();

  // Plump tawny owl body
  ctx.fillStyle = '#9c785c';
  ctx.beginPath();
  ctx.ellipse(0, 2, 8.8, 10.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cream speckled belly
  ctx.fillStyle = '#efe2ce';
  ctx.beginPath();
  ctx.ellipse(0, 4, 5.2, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Folded darker wings
  ctx.fillStyle = '#6e4e3a';
  ctx.beginPath();
  ctx.ellipse(-7.5, 3, 2.8, 7.5, 0.2, 0, Math.PI * 2);
  ctx.ellipse(7.5, 3, 2.8, 7.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Round owl head & ear tufts
  ctx.fillStyle = '#a88466';
  ctx.beginPath();
  ctx.arc(0, -6.5, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6.8, -10.5);
  ctx.lineTo(-8.5, -15.5);
  ctx.lineTo(-2.8, -12.5);
  ctx.moveTo(6.8, -10.5);
  ctx.lineTo(8.5, -15.5);
  ctx.lineTo(2.8, -12.5);
  ctx.fill();

  // Bright golden owl eyes
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-2.8, -6.8, 2.6, 0, Math.PI * 2);
  ctx.arc(2.8, -6.8, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141923';
  ctx.beginPath();
  ctx.arc(-2.8, -6.8, 1.25, 0, Math.PI * 2);
  ctx.arc(2.8, -6.8, 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Hooked beak & talons
  ctx.fillStyle = '#e8a838';
  ctx.beginPath();
  ctx.moveTo(-1.8, -4.5);
  ctx.lineTo(1.8, -4.5);
  ctx.lineTo(0, -1.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-3.8, 11, 2.4, 2);
  ctx.fillRect(1.4, 11, 2.4, 2);
  ctx.restore();
}

function drawPinwheel(ctx, x, y) {
  ctx.save();
  // Stick held from child's hand
  ctx.strokeStyle = '#e5cfa4';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 14);
  ctx.lineTo(x, y);
  ctx.stroke();

  // 4 bright alternating pinwheel vanes
  const blades = ['#ff595e', '#ffd166', '#38e8b0', '#58a6ff'];
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i * Math.PI) / 2 + 0.25);
    ctx.fillStyle = blades[i];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(11, -2);
    ctx.quadraticCurveTo(9, -10, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Center pin
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLotusCandle(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Shimmering water reflection below lotus
  drawGlow(ctx, 0, 8, 22, 'rgba(255, 198, 102, 0.34)');
  drawGlow(ctx, 0, -3, 24, 'rgba(255, 178, 112, 0.45)');

  // Lily pad saucer
  ctx.fillStyle = '#255c47';
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pink lotus petals
  const petals = [
    [-9, 1, -0.5],
    [-4.5, -1, -0.22],
    [0, -2, 0],
    [4.5, -1, 0.22],
    [9, 1, 0.5],
  ];
  for (const [px, py, rot] of petals) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.8, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc2d4';
    ctx.beginPath();
    ctx.ellipse(0, -1, 2.1, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Glowing golden candle flame in center
  ctx.fillStyle = '#fff5cc';
  ctx.fillRect(-2, -5, 4, 6);
  ctx.fillStyle = '#ffbe3b';
  ctx.beginPath();
  ctx.ellipse(0, -8.5, 2.6, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -7.8, 1.2, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFestivalBoat(ctx, isRight) {
  ctx.save();
  const hullY = 394;

  // Water shadow beneath hull
  ctx.fillStyle = 'rgba(5, 10, 22, 0.52)';
  ctx.beginPath();
  ctx.ellipse(154, hullY + 14, 64, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved festival mast
  ctx.strokeStyle = '#5c3824';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(148, hullY);
  ctx.lineTo(148, 304);
  ctx.stroke();

  // Warm cream junk-style ribbed festival sail centered around f7 (152, 344)
  const sailGrad = ctx.createLinearGradient(112, 312, 196, 382);
  sailGrad.addColorStop(0, '#fff4d6');
  sailGrad.addColorStop(1, '#e8cda0');
  ctx.fillStyle = sailGrad;
  ctx.beginPath();
  ctx.moveTo(122, 312);
  ctx.quadraticCurveTo(156, 304, 186, 318);
  ctx.quadraticCurveTo(198, 350, 188, 382);
  ctx.lineTo(116, 380);
  ctx.quadraticCurveTo(108, 346, 122, 312);
  ctx.closePath();
  ctx.fill();

  // Horizontal bamboo sail battens
  ctx.strokeStyle = 'rgba(92, 60, 32, 0.34)';
  ctx.lineWidth = 1.2;
  for (const by of [328, 346, 364]) {
    ctx.beginPath();
    ctx.moveTo(116, by);
    ctx.lineTo(191, by);
    ctx.stroke();
  }

  // DIFFERENCE f7 (x: 152, y: 344, r: 26): Festival sail emblem
  const ex = 152;
  const ey = 344;
  if (!isRight) {
    // Left panel: bold crimson festival sun-circle with radiating rays
    ctx.strokeStyle = '#c93338';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10);
      ctx.lineTo(ex + Math.cos(a) * 15, ey + Math.sin(a) * 15);
      ctx.stroke();
    }
    ctx.fillStyle = '#d63939';
    ctx.beginPath();
    ctx.arc(ex, ey, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Right panel: deep royal-indigo diamond crest with crescent inside
    ctx.fillStyle = '#203f7a';
    ctx.beginPath();
    ctx.moveTo(ex, ey - 15);
    ctx.lineTo(ex + 13, ey);
    ctx.lineTo(ex, ey + 15);
    ctx.lineTo(ex - 13, ey);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff4d6';
    ctx.beginPath();
    ctx.arc(ex, ey, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#203f7a';
    ctx.beginPath();
    ctx.arc(ex + 2.4, ey - 1, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painted wooden festival boat hull
  ctx.fillStyle = '#732b29';
  ctx.beginPath();
  ctx.moveTo(92, 386);
  ctx.lineTo(214, 386);
  ctx.quadraticCurveTo(206, 408, 186, 412);
  ctx.lineTo(118, 412);
  ctx.quadraticCurveTo(98, 408, 92, 386);
  ctx.closePath();
  ctx.fill();

  // Golden hull trim & bow lantern
  ctx.strokeStyle = '#f4c75d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 392);
  ctx.lineTo(210, 392);
  ctx.stroke();
  drawLantern(ctx, 212, 380, 4.5, '#ffbb4e', 'rgba(255, 206, 102, 0.55)', 'round');
  ctx.restore();
}

function drawPierAndBay(ctx, w, h, isRight) {
  const pierTop = 290;
  const waterTop = 320;

  ctx.save();
  // Festoon lantern strings spanning between pavilion, tea cart, and tide tower
  ctx.strokeStyle = 'rgba(20, 26, 42, 0.85)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(260, 208);
  ctx.quadraticCurveTo(300, 224, 344, 226);
  ctx.quadraticCurveTo(415, 232, 480, 206);
  ctx.stroke();

  const stringLanterns = [
    [282, 221, '#ffd166'],
    [306, 227, '#ff7b54'],
    [402, 231, '#ffd166'],
    [432, 226, '#ff6b6b'],
    [458, 219, '#ff9f43'],
  ];
  for (const [lx, ly, col] of stringLanterns) {
    drawLantern(ctx, lx, ly + 4, 4.8, col, 'rgba(255, 204, 102, 0.44)', 'round');
  }

  // Timber pier boardwalk deck
  const deckGrad = ctx.createLinearGradient(0, pierTop, 0, waterTop);
  deckGrad.addColorStop(0, '#5a3d2d');
  deckGrad.addColorStop(0.65, '#462e22');
  deckGrad.addColorStop(1, '#2f1e16');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, pierTop, w, waterTop - pierTop);

  // Boardwalk plank lines
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.42)';
  ctx.lineWidth = 1;
  for (let px = 0; px < w; px += 18) {
    ctx.beginPath();
    ctx.moveTo(px, pierTop);
    ctx.lineTo(px, waterTop);
    ctx.stroke();
  }

  // Left pier timber railing posts (supporting f6 owl at 66, 274 or 102, 286)
  ctx.strokeStyle = '#6f4b36';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(16, 294);
  ctx.lineTo(126, 298);
  ctx.stroke();

  const drawPierPost = (px, topY) => {
    ctx.fillStyle = '#4f3324';
    ctx.fillRect(px - 6, topY, 12, waterTop - topY);
    ctx.fillStyle = '#6f4a35';
    ctx.fillRect(px - 6, topY, 4, waterTop - topY);
    ctx.fillStyle = '#362116';
    ctx.fillRect(px - 7.5, topY - 2, 15, 4);
  };
  drawPierPost(24, 286);
  drawPierPost(66, 286); // Outer post for owl left position (66, 274)
  drawPierPost(102, 298); // Inner post for owl right position (102, 286)

  // DIFFERENCE f6 (x: 66, y: 274, altX: 102, altY: 286, r: 24): Moved pier owl
  const owlX = isRight ? 102 : 66;
  const owlY = isRight ? 286 : 274;
  drawOwl(ctx, owlX, owlY);

  // Celebrating festival visitors on the pier
  drawPerson(ctx, 240, 306, {
    scale: 0.9,
    coatColor: '#3a4f7a',
    scarfColor: '#ffd166',
    hairColor: '#1f1b24',
  });
  // Child near f5 (284, 274) holding pinwheel
  drawPerson(ctx, 268, 308, {
    scale: 0.68,
    coatColor: '#d9534f',
    scarfColor: '#fff0b3',
    hairColor: '#261b18',
  });
  // Child's raised arm pointing toward pinwheel spot
  ctx.strokeStyle = '#d9534f';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(271, 292);
  ctx.lineTo(276, 286);
  ctx.stroke();

  // DIFFERENCE f5 (x: 284, y: 274, r: 23): Child pinwheel (missing on right panel)
  if (!isRight) {
    drawPinwheel(ctx, 284, 274);
  }

  // Couple strolling near right pier
  drawPerson(ctx, 418, 306, {
    scale: 0.88,
    coatColor: '#8f3447',
    scarfColor: '#f7d894',
  });
  drawPerson(ctx, 438, 308, {
    scale: 0.86,
    coatColor: '#265c61',
    hatColor: '#253142',
  });

  // Tall right-end lantern post at x=562 (supports f9 star lantern at 562, 272)
  ctx.fillStyle = '#3f281c';
  ctx.fillRect(574, 238, 8, 84);
  ctx.fillStyle = '#5c3c2a';
  ctx.fillRect(574, 238, 3, 84);
  // Curved iron hook arm extending leftward over x=562
  ctx.strokeStyle = '#202634';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(576, 246);
  ctx.quadraticCurveTo(564, 244, 562, 256);
  ctx.stroke();

  // DIFFERENCE f9 (x: 562, y: 272, r: 24): Pier post star lantern (missing on right panel)
  if (!isRight) {
    drawLantern(ctx, 562, 272, 10.5, '#ffd147', 'rgba(255, 214, 88, 0.72)', 'star');
  }

  // Deep starlit bay water below the pier
  const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
  waterGrad.addColorStop(0, '#0d1b36');
  waterGrad.addColorStop(0.42, '#0a162d');
  waterGrad.addColorStop(1, '#070f20');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterTop, w, h - waterTop);

  // Dark timber pier pilings descending into water
  ctx.fillStyle = '#1f1512';
  for (const pilX of [20, 96, 178, 260, 344, 428, 512, 574]) {
    ctx.fillRect(pilX, waterTop, 9, 26);
  }

  // Reflections of moon, pavilion, and pier lanterns on bay water
  drawGlow(ctx, 76, waterTop + 28, 55, 'rgba(195, 220, 255, 0.22)');
  drawGlow(ctx, 201, waterTop + 34, 84, 'rgba(255, 190, 92, 0.28)');
  drawGlow(ctx, 342, waterTop + 26, 56, 'rgba(255, 202, 114, 0.22)');
  drawGlow(ctx, 510, waterTop + 32, 62, 'rgba(255, 208, 108, 0.24)');

  drawWaterRipples(ctx, 6, waterTop + 8, w - 12, h - waterTop - 12, 62, 5519, [
    'rgba(255, 208, 118, 0.24)',
    'rgba(154, 198, 245, 0.18)',
    'rgba(255, 166, 114, 0.18)',
  ]);

  // Subtle reflected starlight sparkles on water
  const rng = makeRng(3347);
  ctx.fillStyle = 'rgba(255, 242, 196, 0.32)';
  for (let i = 0; i < 22; i++) {
    const sx = 12 + rng() * (w - 24);
    const sy = waterTop + 14 + rng() * (h - waterTop - 22);
    ctx.fillRect(sx, sy, 2.5 + rng() * 5, 1.2);
  }

  // Festival junk sailboat on lower-left bay (f7 sail emblem at 152, 344)
  drawFestivalBoat(ctx, isRight);

  // Floating lotus candle lanterns on the bay (ambient pair identical on both panels)
  drawLotusCandle(ctx, 314, 384, 0.9);
  drawLotusCandle(ctx, 526, 392, 0.96);
  drawLotusCandle(ctx, 258, 418, 0.78);

  // DIFFERENCE f8 (x: 434, y: 406, r: 24): Floating lotus candle (missing on right panel)
  if (!isRight) {
    drawLotusCandle(ctx, 434, 406, 1.08);
  }
  ctx.restore();
}

/** Render Level 3 (Lantern Pier Festival) into logical 600x450 canvas space. */
export function drawFestivalScene(ctx, w, h, isRight) {
  ctx.save();
  drawNightBackdrop(ctx, w, isRight);
  drawTideTower(ctx, isRight);
  drawFestivalPavilion(ctx, isRight);
  drawTeaCart(ctx, isRight);
  drawPierAndBay(ctx, w, h, isRight);
  ctx.restore();
}

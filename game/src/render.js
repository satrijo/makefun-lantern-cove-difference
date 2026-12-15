// Canvas layout, offscreen 2x scene cache, HUD bar, twin-panel renderer, markers, and overlays.

import { LEVELS, SCENE_H, SCENE_W, diffCenter } from './levels.js';
import { drawFestivalScene } from './scene-festival.js';
import { drawHarborScene } from './scene-harbor.js';
import { drawStationScene } from './scene-station.js';
import {
  STREAK_WINDOW_SECONDS,
  activeStreak,
  computeStars,
  currentLevel,
  formatTime,
  remainingCount,
  streakPenaltyReduction,
} from './state.js';
import { roundRectPath } from './draw-helpers.js';

const SCENE_DRAWERS = {
  harbor: drawHarborScene,
  station: drawStationScene,
  festival: drawFestivalScene,
};

const AMBIENT_THEMES = {
  harbor: {
    seed: 104729,
    count: 20,
    colors: ['#ffd97d', '#ffbe5c', '#fff3c4'],
    glowRgb: '255, 212, 110',
    baseAlpha: 0.72,
  },
  station: {
    seed: 224737,
    count: 16,
    colors: ['#ffffff', '#e0f4ff', '#fff7cc'],
    glowRgb: '225, 245, 255',
    baseAlpha: 0.62,
  },
  festival: {
    seed: 350377,
    count: 24,
    colors: ['#ffd166', '#ff9f68', '#fff0b3'],
    glowRgb: '255, 198, 92',
    baseAlpha: 0.78,
  },
};

function makePrng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildAmbientParticles(levelId) {
  const theme = AMBIENT_THEMES[levelId] || AMBIENT_THEMES.harbor;
  const rand = makePrng(theme.seed);
  const list = [];
  for (let i = 0; i < theme.count; i++) {
    list.push({
      baseX: 18 + rand() * (SCENE_W - 36),
      baseY: 20 + rand() * (SCENE_H - 40),
      driftAmpX: 7 + rand() * 14,
      driftAmpY: 4 + rand() * 10,
      freqX: 0.35 + rand() * 0.5,
      freqY: 0.42 + rand() * 0.55,
      riseSpeed: 2.5 + rand() * 6.5,
      phase: rand() * Math.PI * 2,
      twinkleFreq: 1.15 + rand() * 1.35,
      twinklePhase: rand() * Math.PI * 2,
      radius: 1.45 + rand() * 1.35,
      color: theme.colors[Math.floor(rand() * theme.colors.length)],
    });
  }
  return { theme, particles: list };
}

const CACHE_SCALE = 2; // Render offscreen panels at 1200x900 for crisp HiDPI detail

export function createRenderer() {
  const cache = new Map(); // levelId -> { left: HTMLCanvasElement, right: HTMLCanvasElement }
  const ambientCache = new Map(); // levelId -> { theme, particles }
  const layout = {
    width: 1280,
    height: 720,
    hudH: 66,
    footerH: 38,
    leftPanel: { x: 0, y: 0, w: 600, h: 450 },
    rightPanel: { x: 0, y: 0, w: 600, h: 450 },
    buttons: [], // { id, x, y, w, h, action, payload?, disabled? }
  };

  function getSceneBitmaps(levelId) {
    if (cache.has(levelId)) return cache.get(levelId);
    const drawFn = SCENE_DRAWERS[levelId] || drawHarborScene;
    const makePanel = (isRight) => {
      const off = document.createElement('canvas');
      off.width = SCENE_W * CACHE_SCALE;
      off.height = SCENE_H * CACHE_SCALE;
      const octx = off.getContext('2d');
      octx.scale(CACHE_SCALE, CACHE_SCALE);
      drawFn(octx, SCENE_W, SCENE_H, isRight);
      return off;
    };
    const pair = { left: makePanel(false), right: makePanel(true) };
    cache.set(levelId, pair);
    return pair;
  }

  function getAmbientLayer(levelId) {
    if (ambientCache.has(levelId)) return ambientCache.get(levelId);
    const layer = buildAmbientParticles(levelId);
    ambientCache.set(levelId, layer);
    return layer;
  }

  function drawFlameIcon(ctx, cx, cy, scale, t) {
    const flicker = Math.sin(t * 7.2) * 0.7;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Outer orange-red flame
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(6.2 + flicker * 0.4, -4, 7.5, 3.5, 4.5, 7.8);
    ctx.quadraticCurveTo(0, 10.5, -4.5, 7.8);
    ctx.bezierCurveTo(-7.5, 3.5, -6.2 - flicker * 0.4, -4, 0, -10);
    ctx.closePath();
    ctx.fillStyle = '#ff7b39';
    ctx.fill();

    // Inner bright golden core
    ctx.beginPath();
    ctx.moveTo(0, -4.2);
    ctx.bezierCurveTo(3.2, -0.4, 3.8, 4.0, 2.2, 6.4);
    ctx.quadraticCurveTo(0, 8.0, -2.2, 6.4);
    ctx.bezierCurveTo(-3.8, 4.0, -3.2, -0.4, 0, -4.2);
    ctx.closePath();
    ctx.fillStyle = '#ffe17d';
    ctx.fill();
    ctx.restore();
  }

  function computeLayout(width, height) {
    layout.width = width;
    layout.height = height;
    const hudH = width < 900 ? 60 : 66;
    const footerH = 38;
    const padX = Math.max(14, Math.min(28, width * 0.02));
    const gap = Math.max(12, Math.min(22, width * 0.016));
    const padTop = 26;
    const padBottom = 14;

    const availW = Math.max(200, width - padX * 2 - gap);
    const availH = Math.max(160, height - hudH - footerH - padTop - padBottom);
    const aspect = SCENE_W / SCENE_H;

    let panelW = Math.floor(availW / 2);
    let panelH = Math.floor(panelW / aspect);
    if (panelH > availH) {
      panelH = Math.floor(availH);
      panelW = Math.floor(panelH * aspect);
    }

    const totalW = panelW * 2 + gap;
    const startX = Math.floor((width - totalW) / 2);
    const startY = Math.floor(hudH + padTop + (availH - panelH) / 2);

    layout.hudH = hudH;
    layout.footerH = footerH;
    layout.leftPanel = { x: startX, y: startY, w: panelW, h: panelH };
    layout.rightPanel = { x: startX + panelW + gap, y: startY, w: panelW, h: panelH };
  }

  function addButton(btn) {
    layout.buttons.push(btn);
  }

  function drawPillButton(ctx, { x, y, w, h, label, sublabel = '', active = false, accent = '#f4a261', disabled = false, hovered = false }) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 8);
    if (disabled) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    } else if (active) {
      ctx.fillStyle = accent;
    } else if (hovered) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    }
    ctx.fill();
    ctx.strokeStyle = active ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = disabled ? 'rgba(220,230,245,0.35)' : active ? '#111827' : '#edf2f7';
    ctx.font = `700 ${sublabel ? 12.5 : 13}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, sublabel ? y + h * 0.42 : y + h / 2 + 0.5);
    if (sublabel) {
      ctx.fillStyle = active ? 'rgba(17,24,39,0.75)' : 'rgba(205,218,236,0.68)';
      ctx.font = '600 9.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(sublabel, x + w / 2, y + h * 0.76);
    }
    ctx.restore();
  }

  function drawHud(ctx, state, hoveredBtnId) {
    const { width, hudH } = layout;
    const lvl = currentLevel(state);
    const total = lvl.differences.length;
    const found = state.foundIds.size;
    const remaining = total - found;

    // Bar background
    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 0, hudH);
    bg.addColorStop(0, '#162136');
    bg.addColorStop(1, '#10192b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, hudH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(0, hudH - 1, width, 1);

    const pad = Math.max(14, Math.min(24, width * 0.018));
    let cx = pad;

    // Brand Emblem + Title
    ctx.fillStyle = '#f6c25b';
    ctx.beginPath();
    ctx.arc(cx + 12, hudH / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#142033';
    ctx.beginPath();
    ctx.arc(cx + 12, hudH / 2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 15.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('LANTERN COVE', cx + 28, hudH / 2 - 7);
    ctx.fillStyle = 'rgba(195, 212, 236, 0.72)';
    ctx.font = '600 10.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('SPOT THE DIFFERENCE', cx + 28, hudH / 2 + 9);
    cx += width < 1040 ? 156 : 178;

    // Visible Level Select Tabs (1 Harbor, 2 Station, 3 Festival)
    const tabW = width < 1060 ? 74 : 88;
    const tabH = 38;
    const tabY = Math.round((hudH - tabH) / 2);
    for (let i = 0; i < LEVELS.length; i++) {
      const item = LEVELS[i];
      const isCurrent = i === state.levelIndex;
      const done = state.completedLevels.has(i);
      const id = `level-${i}`;
      drawPillButton(ctx, {
        x: cx,
        y: tabY,
        w: tabW,
        h: tabH,
        label: `${i + 1} ${item.shortName}`,
        sublabel: done ? 'CLEARED' : item.difficulty.toUpperCase(),
        active: isCurrent,
        accent: item.accent,
        hovered: hoveredBtnId === id,
      });
      addButton({ id, x: cx, y: tabY, w: tabW, h: tabH, action: 'level', payload: i });
      cx += tabW + 7;
    }

    // Right-hand Action Buttons (computed from right edge inward)
    const btnH = 36;
    const btnY = Math.round((hudH - btnH) / 2);
    let rx = width - pad;

    const muteW = 42;
    rx -= muteW;
    drawPillButton(ctx, {
      x: rx,
      y: btnY,
      w: muteW,
      h: btnH,
      label: state.muted ? 'OFF' : 'SFX',
      hovered: hoveredBtnId === 'mute',
    });
    addButton({ id: 'mute', x: rx, y: btnY, w: muteW, h: btnH, action: 'mute' });
    rx -= 8;

    const restartW = 76;
    rx -= restartW;
    drawPillButton(ctx, {
      x: rx,
      y: btnY,
      w: restartW,
      h: btnH,
      label: 'Restart',
      hovered: hoveredBtnId === 'restart',
    });
    addButton({ id: 'restart', x: rx, y: btnY, w: restartW, h: btnH, action: 'restart' });
    rx -= 8;

    const pauseW = 70;
    rx -= pauseW;
    drawPillButton(ctx, {
      x: rx,
      y: btnY,
      w: pauseW,
      h: btnH,
      label: state.screen === 'paused' ? 'Resume' : 'Pause',
      active: state.screen === 'paused',
      accent: '#7cc6fe',
      hovered: hoveredBtnId === 'pause',
    });
    addButton({ id: 'pause', x: rx, y: btnY, w: pauseW, h: btnH, action: 'pause' });
    rx -= 8;

    const hintW = 90;
    rx -= hintW;
    drawPillButton(ctx, {
      x: rx,
      y: btnY,
      w: hintW,
      h: btnH,
      label: `Hint (${state.hintsLeft})`,
      active: state.hint !== null,
      accent: '#f7c948',
      disabled: state.hintsLeft <= 0 && !state.hint,
      hovered: hoveredBtnId === 'hint',
    });
    addButton({ id: 'hint', x: rx, y: btnY, w: hintW, h: btnH, action: 'hint', disabled: state.hintsLeft <= 0 && !state.hint });
    rx -= 14;

    // Timer Pill
    const timerW = 86;
    rx -= timerW;
    roundRectPath(ctx, rx, btnY, timerW, btnH, 8);
    ctx.fillStyle = state.shake > 0 ? 'rgba(235, 87, 87, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
    ctx.strokeStyle = state.shake > 0 ? '#f06565' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#a8bdd8';
    ctx.font = '600 9.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIME', rx + timerW / 2, btnY + 10);
    ctx.fillStyle = state.shake > 0 ? '#ffd0d0' : '#f8fafc';
    ctx.font = '700 14.5px "Trebuchet MS", "Segoe UI", monospace';
    ctx.fillText(formatTime(state.elapsed), rx + timerW / 2, btnY + 25);
    rx -= 12;

    // Prominent Remaining Differences Counter Pill (+ optional Streak Flame Pill when active)
    const streak = activeStreak(state);
    const reduction = streakPenaltyReduction(state);
    const showStreak = streak >= 2;
    const midAvail = Math.max(150, rx - cx - 10);
    const streakW = showStreak ? (midAvail >= 280 ? 94 : 82) : 0;
    const streakGap = showStreak ? 10 : 0;
    const counterW = Math.max(146, Math.min(224, midAvail - streakW - streakGap));
    const groupW = counterW + streakGap + streakW;
    const counterX = Math.floor(cx + (rx - cx - groupW) / 2);

    roundRectPath(ctx, counterX, btnY - 2, counterW, btnH + 4, 10);
    ctx.fillStyle = 'rgba(24, 42, 66, 0.95)';
    ctx.fill();
    ctx.strokeStyle = remaining === 0 ? '#38e89e' : 'rgba(247, 201, 72, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = remaining === 0 ? '#56f0aa' : '#ffd166';
    ctx.font = '800 14px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const counterLabel = remaining === 0
      ? `ALL ${total} FOUND!`
      : `${remaining} REMAINING  (${found}/${total})`;
    ctx.fillText(counterLabel, counterX + counterW / 2, btnY + 11);

    // Visual progress pips inside counter
    const pipGap = Math.min(16, (counterW - 28) / Math.max(1, total));
    const pipsW = (total - 1) * pipGap;
    const pipStartX = counterX + (counterW - pipsW) / 2;
    const pipY = btnY + 27;
    for (let i = 0; i < total; i++) {
      const isFound = i < found;
      ctx.fillStyle = isFound ? '#38e89e' : 'rgba(200, 218, 240, 0.24)';
      ctx.beginPath();
      ctx.arc(pipStartX + i * pipGap, pipY, isFound ? 4.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Streak Flame Counter Pill (shown for consecutive finds within 8s)
    if (showStreak) {
      const sx = counterX + counterW + streakGap;
      const sy = btnY - 2;
      const sh = btnH + 4;
      const timerRatio = Math.max(0, Math.min(1, state.streakTimer / STREAK_WINDOW_SECONDS));

      roundRectPath(ctx, sx, sy, streakW, sh, 10);
      const sBg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
      sBg.addColorStop(0, 'rgba(255, 134, 52, 0.28)');
      sBg.addColorStop(1, 'rgba(180, 68, 24, 0.22)');
      ctx.fillStyle = sBg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 166, 77, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      drawFlameIcon(ctx, sx + 17, sy + sh / 2 - 1, 0.95, state.ambientClock);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff3d6';
      ctx.font = '800 13.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`${streak}x`, sx + 30, sy + 13);

      ctx.fillStyle = '#ffb86c';
      ctx.font = '700 9.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`-${reduction}s PEN`, sx + 30, sy + 26);

      // Subtle countdown bar along bottom of streak pill
      const barPad = 8;
      const barW = streakW - barPad * 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(sx + barPad, sy + sh - 4.5, barW, 2.5);
      ctx.fillStyle = '#ff9f43';
      ctx.fillRect(sx + barPad, sy + sh - 4.5, barW * timerRatio, 2.5);
    }

    // Brief HUD Hint Quadrant Banner (e.g. "top-left of Panel B") docked cleanly under the HUD bar
    if (state.hintHudLabel && state.screen === 'play') {
      const fade = state.demoFreeze ? 1 : Math.max(0, Math.min(1, state.hintHudLabel.timer / 0.6));
      const quadText = state.hintHudLabel.text;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.font = '700 12.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      const quadW = ctx.measureText(quadText).width;
      const tagW = 46;
      const pillW = Math.ceil(tagW + quadW + 32);
      const pillH = 28;
      const topGap = layout.leftPanel.y - hudH;
      const pillX = topGap >= 58
        ? Math.floor((width - pillW) / 2)
        : Math.floor(layout.rightPanel.x + (layout.rightPanel.w - pillW) / 2);
      const pillY = topGap >= 58
        ? Math.floor(hudH + (topGap - 20 - pillH) / 2)
        : layout.rightPanel.y + 8;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 12;
      roundRectPath(ctx, pillX, pillY, pillW, pillH, 14);
      ctx.fillStyle = 'rgba(24, 34, 54, 0.96)';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Golden "HINT" tag chip on left
      roundRectPath(ctx, pillX + 5, pillY + 4, tagW, pillH - 8, 10);
      ctx.fillStyle = '#ffd166';
      ctx.fill();
      ctx.fillStyle = '#151f30';
      ctx.font = '800 10.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HINT', pillX + 5 + tagW / 2, pillY + pillH / 2 + 0.5);

      // Quadrant label text
      ctx.fillStyle = '#fff5d6';
      ctx.font = '700 12.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(quadText, pillX + 5 + tagW + 10, pillY + pillH / 2 + 0.5);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPanelAmbientParticles(ctx, state, panelRect) {
    const sx = panelRect.w / SCENE_W;
    const sy = panelRect.h / SCENE_H;
    const lvl = currentLevel(state);
    const { theme, particles } = getAmbientLayer(lvl.id);
    const t = state.ambientClock;

    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, 8);
    ctx.clip();
    ctx.translate(panelRect.x, panelRect.y);
    ctx.scale(sx, sy);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rawX = p.baseX + Math.sin(t * p.freqX + p.phase) * p.driftAmpX;
      const rawY = p.baseY - t * p.riseSpeed + Math.cos(t * p.freqY + p.phase) * p.driftAmpY;
      const x = ((rawX % SCENE_W) + SCENE_W) % SCENE_W;
      const y = ((rawY % SCENE_H) + SCENE_H) % SCENE_H;

      const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * p.twinkleFreq + p.twinklePhase));
      const alpha = theme.baseAlpha * twinkle;
      const glowR = p.radius * 4.4;

      // Soft ambient firefly glow halo
      const grad = ctx.createRadialGradient(x, y, 0.2, x, y, glowR);
      grad.addColorStop(0, `rgba(${theme.glowRgb}, ${(alpha * 0.72).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(${theme.glowRgb}, ${(alpha * 0.24).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${theme.glowRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Bright particle core
      ctx.globalAlpha = Math.min(1, alpha + 0.15);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle 4-point sparkle glint on peak twinkle phase
      if (twinkle > 0.78) {
        const glint = p.radius * 2.4;
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = (twinkle - 0.78) * 2.6;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(x - glint, y);
        ctx.lineTo(x + glint, y);
        ctx.moveTo(x, y - glint);
        ctx.lineTo(x, y + glint);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawPanelMarkers(ctx, state, panelRect) {
    const sx = panelRect.w / SCENE_W;
    const sy = panelRect.h / SCENE_H;
    const lvl = currentLevel(state);

    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, 8);
    ctx.clip();
    ctx.translate(panelRect.x, panelRect.y);
    ctx.scale(sx, sy);

    // 1. Found difference markers (on BOTH panels!)
    let foundIndex = 0;
    for (const diff of lvl.differences) {
      if (!state.foundIds.has(diff.id)) continue;
      foundIndex += 1;
      const anim = state.foundAnim.get(diff.id) ?? 1;
      const pop = anim < 1 ? 1 + Math.sin(anim * Math.PI) * 0.24 : 1;

      const drawRing = (rx, ry, radius) => {
        // Outer dark contrast halo
        ctx.strokeStyle = 'rgba(8, 16, 28, 0.72)';
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.arc(rx, ry, radius * pop, 0, Math.PI * 2);
        ctx.stroke();
        // Bright emerald marker ring
        ctx.strokeStyle = '#38ef9d';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(rx, ry, radius * pop, 0, Math.PI * 2);
        ctx.stroke();
        // Soft luminous fill
        ctx.fillStyle = 'rgba(56, 239, 157, 0.14)';
        ctx.fill();
      };

      if (diff.altX !== undefined && diff.altY !== undefined) {
        // Moved item: twin rings joined by a dashed bridge
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 239, 157, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(diff.x, diff.y);
        ctx.lineTo(diff.altX, diff.altY);
        ctx.stroke();
        ctx.restore();
        drawRing(diff.x, diff.y, 19);
        drawRing(diff.altX, diff.altY, 19);
      } else {
        drawRing(diff.x, diff.y, Math.max(20, diff.r - 2));
      }

      // Small numbered check pill on top-right of primary ring
      const bx = diff.x + Math.max(16, diff.r - 6) * 0.78;
      const by = diff.y - Math.max(16, diff.r - 6) * 0.78;
      ctx.fillStyle = '#12382b';
      ctx.beginPath();
      ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4ef5a8';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(foundIndex), bx, by + 0.5);
    }

    // 2. Active Hint Pulsing Golden Region (on BOTH panels!)
    if (state.hint && state.screen === 'play') {
      const pulse = 0.5 + 0.5 * Math.sin(state.clock * 6.5);
      const baseR = 32 + pulse * 10;
      const hx = state.hint.x;
      const hy = state.hint.y;

      const grad = ctx.createRadialGradient(hx, hy, 4, hx, hy, baseR + 18);
      grad.addColorStop(0, 'rgba(255, 224, 102, 0.24)');
      grad.addColorStop(0.7, 'rgba(255, 200, 70, 0.14)');
      grad.addColorStop(1, 'rgba(255, 200, 70, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hx, hy, baseR + 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(18, 20, 30, 0.6)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(hx, hy, baseR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(hx, hy, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = `rgba(255, 232, 148, ${(0.85 - pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, baseR + 12 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Wrong-click feedback marks (red X + dynamic "+Ns" penalty)
    for (const mark of state.wrongMarks) {
      const alpha = Math.max(0, Math.min(1, mark.life / mark.maxLife));
      const rise = (1 - alpha) * 16;
      const penText = `+${mark.penalty ?? 5}s`;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ff595e';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mark.x - 10, mark.y - 10);
      ctx.lineTo(mark.x + 10, mark.y + 10);
      ctx.moveTo(mark.x + 10, mark.y - 10);
      ctx.lineTo(mark.x - 10, mark.y + 10);
      ctx.stroke();
      ctx.fillStyle = '#1b1016';
      ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(penText, mark.x + 1, mark.y - 15 - rise);
      ctx.fillStyle = '#ff8a8e';
      ctx.fillText(penText, mark.x, mark.y - 16 - rise);
      ctx.restore();
    }

    // 4. Found sparkle particles
    for (const p of state.sparkles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Twin-panel cursor reticle (keyboard cursor or mouse mirror crosshair)
    if (state.cursor.visible && state.screen === 'play') {
      const { x, y, mode } = state.cursor;
      const isKb = mode === 'keyboard';
      const r = isKb ? 18 : 14;
      ctx.save();
      ctx.strokeStyle = 'rgba(10, 16, 28, 0.72)';
      ctx.lineWidth = isKb ? 4.4 : 3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = isKb ? '#72efdd' : 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = isKb ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Crosshair ticks
      ctx.beginPath();
      ctx.moveTo(x - r - 5, y);
      ctx.lineTo(x - r + 4, y);
      ctx.moveTo(x + r - 4, y);
      ctx.lineTo(x + r + 5, y);
      ctx.moveTo(x, y - r - 5);
      ctx.lineTo(x, y - r + 4);
      ctx.moveTo(x, y + r - 4);
      ctx.lineTo(x, y + r + 5);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawPanelFrame(ctx, rect, title, subtitle) {
    ctx.save();
    // Soft elevation shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = '#0c1220';
    ctx.fill();
    ctx.restore();

    // Subtle crisp frame border
    ctx.save();
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.strokeStyle = 'rgba(216, 232, 250, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Label tag cleanly above top-left corner of each panel
    ctx.fillStyle = 'rgba(220, 234, 250, 0.85)';
    ctx.font = '700 11.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(title, rect.x + 2, rect.y - 6);
    if (subtitle) {
      ctx.fillStyle = 'rgba(165, 186, 214, 0.65)';
      ctx.font = '600 11px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(subtitle, rect.x + rect.w - 2, rect.y - 6);
    }
    ctx.restore();
  }

  function drawFooter(ctx, state) {
    const { width, height, footerH } = layout;
    const y = height - footerH;
    const lvl = currentLevel(state);

    ctx.save();
    ctx.fillStyle = '#0d1525';
    ctx.fillRect(0, y, width, footerH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, y, width, 1);

    const pad = Math.max(14, Math.min(26, width * 0.02));
    const cy = y + footerH / 2;

    // Left: Level title & toast notification
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = lvl.accent;
    ctx.font = '700 12.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const prefix = `Level ${state.levelIndex + 1}: ${lvl.title}`;
    ctx.fillText(prefix, pad, cy);

    if (state.toast) {
      const prefixW = ctx.measureText(prefix).width;
      const toneColors = {
        success: '#4ef5a8',
        error: '#ff7b7f',
        warn: '#ffd166',
        info: '#d5e4f7',
      };
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillText('•', pad + prefixW + 10, cy);
      ctx.fillStyle = toneColors[state.toast.tone] || '#d5e4f7';
      ctx.font = '600 12.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(state.toast.text, pad + prefixW + 22, cy);
    }

    // Right: Crisp controls reference
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(176, 196, 222, 0.72)';
    ctx.font = '600 11.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Click either panel  ·  Arrows + Enter  ·  H Hint  ·  P Pause  ·  R Restart', width - pad, cy);
    ctx.restore();
  }

  function drawStar(ctx, cx, cy, r, filled) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.44;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = filled ? '#ffd166' : 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = filled ? '#fff2bd' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  function drawPauseOverlay(ctx, state, hoveredBtnId) {
    const { width, height, hudH, footerH } = layout;
    const lvl = currentLevel(state);

    ctx.save();
    // Opaque frosted backdrop over panels so player can't peek while paused
    ctx.fillStyle = 'rgba(11, 18, 32, 0.94)';
    ctx.fillRect(0, hudH, width, height - hudH - footerH);

    const cardW = 360;
    const cardH = 224;
    const cx = Math.floor((width - cardW) / 2);
    const cy = Math.floor(hudH + (height - hudH - footerH - cardH) / 2);

    roundRectPath(ctx, cx, cy, cardW, cardH, 14);
    ctx.fillStyle = '#18253d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(124, 198, 254, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7cc6fe';
    ctx.font = '800 12px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('GAME PAUSED', width / 2, cy + 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 24px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(lvl.title, width / 2, cy + 68);

    ctx.fillStyle = '#b4c6de';
    ctx.font = '600 13.5px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `${remainingCount(state)} differences remaining  ·  Time ${formatTime(state.elapsed)}`,
      width / 2,
      cy + 104,
    );

    const btnW = 136;
    const btnH = 42;
    const btnY = cy + 148;
    const b1x = width / 2 - btnW - 8;
    const b2x = width / 2 + 8;

    drawPillButton(ctx, {
      x: b1x,
      y: btnY,
      w: btnW,
      h: btnH,
      label: 'Resume (P)',
      active: true,
      accent: '#4ef5a8',
      hovered: hoveredBtnId === 'overlay-resume',
    });
    addButton({ id: 'overlay-resume', x: b1x, y: btnY, w: btnW, h: btnH, action: 'pause' });

    drawPillButton(ctx, {
      x: b2x,
      y: btnY,
      w: btnW,
      h: btnH,
      label: 'Restart (R)',
      hovered: hoveredBtnId === 'overlay-restart',
    });
    addButton({ id: 'overlay-restart', x: b2x, y: btnY, w: btnW, h: btnH, action: 'restart' });
    ctx.restore();
  }

  function drawWinOverlay(ctx, state, hoveredBtnId) {
    const { width, height, hudH, footerH } = layout;
    const lvl = currentLevel(state);
    const isFinal = state.screen === 'all_win';
    const stars = computeStars(state);

    ctx.save();
    // Soft translucent scrim so the marked panels remain visible underneath!
    ctx.fillStyle = 'rgba(10, 16, 29, 0.62)';
    ctx.fillRect(0, hudH, width, height - hudH - footerH);

    const cardW = 430;
    const cardH = 300;
    const cx = Math.floor((width - cardW) / 2);
    const cy = Math.floor(hudH + (height - hudH - footerH - cardH) / 2);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 28;
    roundRectPath(ctx, cx, cy, cardW, cardH, 16);
    ctx.fillStyle = 'rgba(21, 33, 56, 0.96)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4ef5a8';
    ctx.font = '800 12px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(isFinal ? 'ALL 3 SCENES COMPLETED!' : `LEVEL ${state.levelIndex + 1} COMPLETE!`, width / 2, cy + 32);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(lvl.title, width / 2, cy + 64);

    // 3 Star rating
    for (let i = 0; i < 3; i++) {
      drawStar(ctx, width / 2 + (i - 1) * 44, cy + 110, 17, i < stars);
    }

    // Stats row
    const stats = [
      ['SPOTTED', `${lvl.differences.length}/${lvl.differences.length}`],
      ['TIME', formatTime(state.elapsed)],
      ['MISTAKES', String(state.mistakes)],
      ...(state.bestStreak >= 2 ? [['STREAK', `${state.bestStreak}x`]] : []),
      ['BEST', formatTime(state.bestTimes[lvl.id] ?? state.elapsed)],
    ];
    const statW = stats.length === 5 ? 78 : 86;
    const statStartX = width / 2 - (stats.length * statW) / 2;
    for (let i = 0; i < stats.length; i++) {
      const sx = statStartX + i * statW + statW / 2;
      ctx.fillStyle = '#8fa6c4';
      ctx.font = '700 10px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(stats[i][0], sx, cy + 158);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 16px "Trebuchet MS", "Segoe UI", monospace';
      ctx.fillText(stats[i][1], sx, cy + 178);
    }

    // Action buttons
    const btnY = cy + 224;
    const btnH = 44;
    const primaryW = 180;
    const secondaryW = 148;
    const pX = width / 2 - (primaryW + secondaryW + 12) / 2;
    const sX = pX + primaryW + 12;

    if (isFinal) {
      drawPillButton(ctx, {
        x: pX,
        y: btnY,
        w: primaryW,
        h: btnH,
        label: 'Play Again (Level 1)',
        active: true,
        accent: '#4ef5a8',
        hovered: hoveredBtnId === 'overlay-next',
      });
      addButton({ id: 'overlay-next', x: pX, y: btnY, w: primaryW, h: btnH, action: 'level', payload: 0 });
    } else {
      drawPillButton(ctx, {
        x: pX,
        y: btnY,
        w: primaryW,
        h: btnH,
        label: `Next: ${LEVELS[state.levelIndex + 1].shortName} →`,
        active: true,
        accent: '#4ef5a8',
        hovered: hoveredBtnId === 'overlay-next',
      });
      addButton({ id: 'overlay-next', x: pX, y: btnY, w: primaryW, h: btnH, action: 'next' });
    }

    drawPillButton(ctx, {
      x: sX,
      y: btnY,
      w: secondaryW,
      h: btnH,
      label: 'Replay Level',
      hovered: hoveredBtnId === 'overlay-replay',
    });
    addButton({ id: 'overlay-replay', x: sX, y: btnY, w: secondaryW, h: btnH, action: 'restart' });

    ctx.restore();
  }

  function render(ctx, width, height, state, hoveredBtnId = null) {
    computeLayout(width, height);
    layout.buttons = [];

    // Backdrop gradient
    const bg = ctx.createRadialGradient(width / 2, height * 0.25, 40, width / 2, height / 2, Math.max(width, height) * 0.8);
    bg.addColorStop(0, '#18243b');
    bg.addColorStop(1, '#0b1220');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle horizontal shake offset on wrong click
    const shakeX = state.shake > 0 ? Math.round(Math.sin(state.shake * 56) * (state.shake / 0.36) * 7) : 0;
    const leftRect = { ...layout.leftPanel, x: layout.leftPanel.x + shakeX };
    const rightRect = { ...layout.rightPanel, x: layout.rightPanel.x + shakeX };

    // Draw cached crisp scene panels
    const lvl = currentLevel(state);
    const bitmaps = getSceneBitmaps(lvl.id);

    drawPanelFrame(ctx, leftRect, 'PANEL A · ORIGINAL', lvl.subtitle);
    drawPanelFrame(ctx, rightRect, 'PANEL B · SPOT THE DIFFERENCES', `${lvl.differences.length} differences · ${lvl.difficulty}`);

    const drawClippedPanel = (rect, bitmap) => {
      ctx.save();
      roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.clip();
      ctx.drawImage(bitmap, rect.x, rect.y, rect.w, rect.h);
      ctx.restore();
    };

    drawClippedPanel(leftRect, bitmaps.left);
    drawClippedPanel(rightRect, bitmaps.right);

    // Draw subtle deterministic firefly/sparkle particles identically over BOTH panels (pauses with game)
    drawPanelAmbientParticles(ctx, state, leftRect);
    drawPanelAmbientParticles(ctx, state, rightRect);

    // Draw synchronized markers, hint ring, wrong marks, sparkles & cursor on BOTH panels
    drawPanelMarkers(ctx, state, leftRect);
    drawPanelMarkers(ctx, state, rightRect);

    // Draw top HUD bar and bottom footer
    drawHud(ctx, state, hoveredBtnId);
    drawFooter(ctx, state);

    // Draw overlays if paused or won
    if (state.screen === 'paused') {
      drawPauseOverlay(ctx, state, hoveredBtnId);
    } else if (state.screen === 'level_win' || state.screen === 'all_win') {
      drawWinOverlay(ctx, state, hoveredBtnId);
    }
  }

  return { layout, render };
}

// Unified mouse, touch, and keyboard input handling for Lantern Cove.

import { LEVELS, SCENE_H, SCENE_W } from './levels.js';
import { describeQuadrant, inspectPoint, loadLevel, restartLevel, togglePause, useHint } from './state.js';

const CURSOR_SPEED = 240; // logical scene pixels / sec
const SLOW_FACTOR = 0.45;

export function createInput(canvas, layout, state, audio, onStateChange) {
  const keys = new Set();
  let hoveredBtnId = null;

  function canvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function findButtonAt(x, y) {
    // Check in reverse order so overlay buttons win over HUD buttons if overlapping
    for (let i = layout.buttons.length - 1; i >= 0; i--) {
      const b = layout.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }

  function panelCoordsAt(x, y) {
    const panels = [
      { id: 'left', r: layout.leftPanel },
      { id: 'right', r: layout.rightPanel },
    ];
    for (const p of panels) {
      const r = p.r;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return {
          panel: p.id,
          sx: ((x - r.x) / r.w) * SCENE_W,
          sy: ((y - r.y) / r.h) * SCENE_H,
        };
      }
    }
    return null;
  }

  function triggerAction(action, payload) {
    if (action === 'level') {
      loadLevel(state, payload);
      audio.playClick();
    } else if (action === 'next') {
      const next = (state.levelIndex + 1) % LEVELS.length;
      loadLevel(state, next);
      audio.playClick();
    } else if (action === 'hint') {
      const panelLabel = payload?.panelLabel ?? 'Panel B';
      const hint = useHint(state, { panelLabel, source: payload?.source ?? 'button' });
      if (hint) {
        // Ensure HUD briefly displays the quadrant label (e.g. "top-left of Panel B")
        const quadrant = hint.quadrant || describeQuadrant(hint.x, hint.y, panelLabel);
        state.hintHudLabel = {
          text: quadrant,
          quadrant,
          timer: hint.timer,
          maxTimer: hint.maxTimer,
        };
        audio.playHint();
      } else {
        audio.playMiss();
      }
    } else if (action === 'pause') {
      if (togglePause(state)) audio.playClick();
    } else if (action === 'restart') {
      restartLevel(state);
      audio.playClick();
    } else if (action === 'mute') {
      state.muted = !state.muted;
      if (!state.muted) audio.playClick();
    }
    onStateChange();
  }

  function handleInspect(sx, sy) {
    const res = inspectPoint(state, sx, sy);
    if (res.outcome === 'found') {
      if (res.won) audio.playWin();
      else audio.playFound(state.foundIds.size + Math.max(0, (res.streak || 1) - 1));
      onStateChange();
    } else if (res.outcome === 'miss') {
      audio.playMiss();
      onStateChange();
    }
  }

  function onPointerMove(event) {
    const { x, y } = canvasCoords(event);
    const btn = findButtonAt(x, y);
    hoveredBtnId = btn ? btn.id : null;

    if (btn) {
      canvas.style.cursor = btn.disabled ? 'not-allowed' : 'pointer';
      if (state.cursor.mode === 'mouse') state.cursor.visible = false;
      return;
    }

    if (state.screen === 'play') {
      const hit = panelCoordsAt(x, y);
      if (hit) {
        canvas.style.cursor = 'crosshair';
        state.cursor.x = hit.sx;
        state.cursor.y = hit.sy;
        state.cursor.visible = true;
        state.cursor.mode = 'mouse';
        state.cursor.panel = hit.panel;
        return;
      }
    }

    canvas.style.cursor = 'default';
    if (state.cursor.mode === 'mouse') {
      state.cursor.visible = false;
      state.cursor.panel = null;
    }
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const { x, y } = canvasCoords(event);
    const btn = findButtonAt(x, y);
    if (btn) {
      if (!btn.disabled) triggerAction(btn.action, btn.payload);
      return;
    }
    if (state.screen !== 'play') return;
    const hit = panelCoordsAt(x, y);
    if (hit) {
      state.cursor.x = hit.sx;
      state.cursor.y = hit.sy;
      state.cursor.visible = true;
      state.cursor.mode = 'mouse';
      state.cursor.panel = hit.panel;
      handleInspect(hit.sx, hit.sy);
    }
  }

  function onPointerLeave() {
    hoveredBtnId = null;
    if (state.cursor.mode === 'mouse') {
      state.cursor.visible = false;
      state.cursor.panel = null;
    }
  }

  function onKeyDown(event) {
    const key = event.key;
    const lower = key.toLowerCase();

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)) {
      event.preventDefault();
    }

    if (key === 'Shift') {
      keys.add('shift');
      return;
    }

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key.length === 1 ? lower : key)) {
      keys.add(key.length === 1 ? lower : key);
      if (state.screen === 'play') {
        state.demoFreeze = false;
        state.cursor.visible = true;
        state.cursor.mode = 'keyboard';
      }
      return;
    }

    if (event.repeat) return;

    if (key === 'Enter' || key === ' ') {
      if (state.screen === 'play') {
        if (!state.cursor.visible) {
          state.cursor.visible = true;
          state.cursor.mode = 'keyboard';
        }
        handleInspect(state.cursor.x, state.cursor.y);
      } else if (state.screen === 'paused') {
        triggerAction('pause');
      } else if (state.screen === 'level_win') {
        triggerAction('next');
      } else if (state.screen === 'all_win') {
        triggerAction('level', 0);
      }
      return;
    }

    if (lower === 'h') {
      triggerAction('hint', { source: 'keyboard', panelLabel: 'Panel B' });
    } else if (lower === 'r') {
      triggerAction('restart');
    } else if (lower === 'p' || key === 'Escape') {
      triggerAction('pause');
    } else if (lower === 'm') {
      triggerAction('mute');
    } else if (key === '1' || key === '2' || key === '3') {
      triggerAction('level', Number(key) - 1);
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    keys.delete(key.length === 1 ? key.toLowerCase() : key);
  }

  function onBlur() {
    keys.clear();
  }

  function stepKeyboard(dt) {
    if (state.screen !== 'play') return;
    let dx = 0;
    let dy = 0;
    if (keys.has('ArrowLeft') || keys.has('a')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('d')) dx += 1;
    if (keys.has('ArrowUp') || keys.has('w')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('s')) dy += 1;
    if (dx === 0 && dy === 0) return;

    const len = Math.hypot(dx, dy);
    const speed = CURSOR_SPEED * (keys.has('shift') ? SLOW_FACTOR : 1);
    state.cursor.x = Math.max(10, Math.min(SCENE_W - 10, state.cursor.x + (dx / len) * speed * dt));
    state.cursor.y = Math.max(10, Math.min(SCENE_H - 10, state.cursor.y + (dy / len) * speed * dt));
    state.cursor.visible = true;
    state.cursor.mode = 'keyboard';
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return {
    stepKeyboard,
    getHoveredButtonId: () => hoveredBtnId,
  };
}

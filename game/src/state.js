// Pure game state, hit detection, timer, penalties, hints, progression, and demo query setup.

import { LEVELS, SCENE_H, SCENE_W, diffCenter } from './levels.js';

export const WRONG_PENALTY_SECONDS = 5;
export const HINT_DURATION = 4.5;
const STORAGE_KEY = 'lantern-cove-spot-best-v1';

function loadBestTimes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveBestTimes(bestTimes) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bestTimes));
  } catch {
    // Ignore storage unavailability in sandboxed frames.
  }
}

export function createState() {
  const state = {
    levelIndex: 0,
    screen: 'play', // 'play' | 'paused' | 'level_win' | 'all_win'
    foundIds: new Set(),
    foundAnim: new Map(), // diffId -> animation progress 0..1
    elapsed: 0,
    mistakes: 0,
    hintsLeft: LEVELS[0].hints,
    hint: null, // { diffId, x, y, timer, maxTimer }
    shake: 0,
    wrongMarks: [], // { x, y, life, maxLife }
    sparkles: [], // { x, y, vx, vy, color, life, maxLife, size }
    toast: null, // { text, tone, timer }
    cursor: {
      x: SCENE_W / 2,
      y: SCENE_H / 2,
      visible: false,
      mode: 'mouse', // 'mouse' | 'keyboard'
      panel: null, // 'left' | 'right' | null
    },
    completedLevels: new Set(),
    bestTimes: loadBestTimes(),
    clock: 0,
    muted: false,
    demoFreeze: false,
    lastAnnouncement: '',
  };
  return state;
}

export function currentLevel(state) {
  return LEVELS[state.levelIndex];
}

export function remainingCount(state) {
  return currentLevel(state).differences.length - state.foundIds.size;
}

export function loadLevel(state, index, announce = true) {
  const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.levelIndex = clamped;
  state.screen = 'play';
  state.foundIds = new Set();
  state.foundAnim = new Map();
  state.elapsed = 0;
  state.mistakes = 0;
  state.hintsLeft = LEVELS[clamped].hints;
  state.hint = null;
  state.shake = 0;
  state.wrongMarks = [];
  state.sparkles = [];
  state.demoFreeze = false;
  const lvl = LEVELS[clamped];
  if (announce) {
    setToast(state, `Level ${clamped + 1}: ${lvl.title} — Find ${lvl.differences.length} differences`, 'info', 2.8);
    state.lastAnnouncement = `Level ${clamped + 1}, ${lvl.title}. ${lvl.differences.length} differences remaining.`;
  }
}

export function restartLevel(state) {
  loadLevel(state, state.levelIndex, true);
}

export function togglePause(state) {
  if (state.screen === 'play') {
    state.screen = 'paused';
    state.lastAnnouncement = 'Game paused.';
    return true;
  }
  if (state.screen === 'paused') {
    state.screen = 'play';
    state.lastAnnouncement = 'Game resumed.';
    return true;
  }
  return false;
}

export function setToast(state, text, tone = 'info', duration = 2.4) {
  state.toast = { text, tone, timer: duration };
}

function hitTestDiff(diff, x, y) {
  const pad = 6; // Fair tolerance margin
  const r = diff.r + pad;
  const dx = x - diff.x;
  const dy = y - diff.y;
  if (dx * dx + dy * dy <= r * r) return true;
  if (diff.altX !== undefined && diff.altY !== undefined) {
    const ax = x - diff.altX;
    const ay = y - diff.altY;
    if (ax * ax + ay * ay <= r * r) return true;
  }
  return false;
}

function spawnSparkles(state, x, y, count = 16) {
  const palette = ['#56e39f', '#ffd166', '#ffffff', '#72efdd'];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.17;
    const speed = 38 + (i % 5) * 20;
    state.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: palette[i % palette.length],
      life: 0.65 + (i % 4) * 0.08,
      maxLife: 0.9,
      size: 2.2 + (i % 3) * 1.1,
    });
  }
}

/**
 * Inspect scene coordinates (x, y) from either panel.
 * Returns { outcome: 'found' | 'already' | 'miss' | 'ignored', diff?, won? }.
 */
export function inspectPoint(state, x, y) {
  if (state.screen !== 'play') return { outcome: 'ignored' };
  state.demoFreeze = false;
  const level = currentLevel(state);

  // Check unfound differences first
  for (const diff of level.differences) {
    if (state.foundIds.has(diff.id)) continue;
    if (hitTestDiff(diff, x, y)) {
      state.foundIds.add(diff.id);
      state.foundAnim.set(diff.id, 0);
      if (state.hint && state.hint.diffId === diff.id) {
        state.hint = null;
      }
      const center = diffCenter(diff);
      spawnSparkles(state, center.x, center.y, 18);
      const left = remainingCount(state);

      if (left === 0) {
        state.completedLevels.add(state.levelIndex);
        const prevBest = state.bestTimes[level.id];
        const finalSecs = Math.round(state.elapsed);
        if (prevBest === undefined || finalSecs < prevBest) {
          state.bestTimes[level.id] = finalSecs;
          saveBestTimes(state.bestTimes);
        }
        state.screen = state.levelIndex === LEVELS.length - 1 ? 'all_win' : 'level_win';
        setToast(state, `All ${level.differences.length} differences spotted!`, 'success', 3.5);
        state.lastAnnouncement = `Level complete! Found all ${level.differences.length} differences in ${formatTime(state.elapsed)}.`;
        return { outcome: 'found', diff, won: true };
      }

      setToast(state, `Found: ${diff.label} (${left} left)`, 'success', 2.4);
      state.lastAnnouncement = `Found ${diff.label}. ${left} remaining.`;
      return { outcome: 'found', diff, won: false };
    }
  }

  // Clicking an already-found difference does not penalize the player
  for (const diff of level.differences) {
    if (state.foundIds.has(diff.id) && hitTestDiff(diff, x, y)) {
      return { outcome: 'already', diff };
    }
  }

  // Wrong click: add time penalty, shake panels, show red X mark
  state.mistakes += 1;
  state.elapsed += WRONG_PENALTY_SECONDS;
  state.shake = 0.36;
  state.wrongMarks.push({ x, y, life: 0.95, maxLife: 0.95 });
  setToast(state, `Not a difference (+${WRONG_PENALTY_SECONDS}s penalty)`, 'error', 1.8);
  state.lastAnnouncement = `Miss. Plus ${WRONG_PENALTY_SECONDS} seconds penalty.`;
  return { outcome: 'miss' };
}

/** Trigger a hint pulse on the first unfound difference. */
export function useHint(state) {
  if (state.screen !== 'play') return false;
  state.demoFreeze = false;
  if (state.hintsLeft <= 0) {
    setToast(state, 'No hints left on this level', 'warn', 2.0);
    state.lastAnnouncement = 'No hints remaining.';
    return false;
  }
  const level = currentLevel(state);
  const nextDiff = level.differences.find((d) => !state.foundIds.has(d.id));
  if (!nextDiff) return false;

  // If a hint is already pulsing on the same diff, don't spend another hint
  if (state.hint && state.hint.diffId === nextDiff.id && state.hint.timer > 0.5) {
    state.hint.timer = HINT_DURATION;
    return true;
  }

  state.hintsLeft -= 1;
  const center = diffCenter(nextDiff);
  state.hint = {
    diffId: nextDiff.id,
    x: center.x,
    y: center.y,
    timer: HINT_DURATION,
    maxTimer: HINT_DURATION,
  };
  setToast(state, `Hint active — scan the pulsing golden ring (${state.hintsLeft} left)`, 'info', 2.6);
  state.lastAnnouncement = `Hint activated. ${state.hintsLeft} hints remaining.`;
  return true;
}

/** Star rating (1-3) for level completion based on time & accuracy. */
export function computeStars(state) {
  const lvl = currentLevel(state);
  if (state.elapsed <= lvl.parSeconds && state.mistakes <= 2) return 3;
  if (state.elapsed <= lvl.parSeconds * 1.65 && state.mistakes <= 5) return 2;
  return 1;
}

/** Advance animations and timer by dt seconds. */
export function stepState(state, dt) {
  const step = Math.min(dt, 0.05);
  state.clock += step;

  if (state.screen === 'play' && !state.demoFreeze) {
    state.elapsed += step;
  }

  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - step);
  }

  if (state.hint && !state.demoFreeze) {
    state.hint.timer -= step;
    if (state.hint.timer <= 0) state.hint = null;
  }

  if (state.toast && !state.demoFreeze) {
    state.toast.timer -= step;
    if (state.toast.timer <= 0) state.toast = null;
  }

  for (const [id, progress] of state.foundAnim.entries()) {
    if (progress < 1) {
      state.foundAnim.set(id, Math.min(1, progress + step * 3.4));
    }
  }

  for (let i = state.wrongMarks.length - 1; i >= 0; i--) {
    state.wrongMarks[i].life -= step;
    if (state.wrongMarks[i].life <= 0) state.wrongMarks.splice(i, 1);
  }

  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const p = state.sparkles[i];
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= step;
    if (p.life <= 0) state.sparkles.splice(i, 1);
  }
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Deterministic demo & screenshot state via URL query:
 *   ?demo=1                -> Level 1 mid-game, 3 differences pre-marked, 4 remaining
 *   ?demo=1&level=2&hint=1 -> Level 2 mid-game with golden hint pulse active
 *   ?demo=1&level=3&found=4&cursor=1 -> Level 3 mid-game with keyboard cursor visible
 *   ?demo=1&level=1&win=1  -> Level 1 victory summary overlay
 */
export function applyDemoQuery(state, search) {
  const params = new URLSearchParams(search);
  const demo = params.get('demo');
  const shot = params.get('shot');
  if (!demo && !shot) return false;

  const levelParam = Number(params.get('level') ?? (shot === 'station' ? 2 : shot === 'festival' ? 3 : 1));
  const levelIdx = Number.isFinite(levelParam) ? Math.max(0, Math.min(LEVELS.length - 1, levelParam - 1)) : 0;
  loadLevel(state, levelIdx, false);

  const lvl = currentLevel(state);
  const isWin = params.get('win') === '1' || shot === 'win';
  const showHint = params.get('hint') === '1' || shot === 'hint';
  const showCursor = params.get('cursor') === '1';

  if (isWin) {
    for (const d of lvl.differences) {
      state.foundIds.add(d.id);
      state.foundAnim.set(d.id, 1);
    }
    state.elapsed = 54;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.completedLevels.add(levelIdx);
    state.screen = 'level_win';
    state.demoFreeze = true;
    state.clock = 1.2;
    return true;
  }

  // Pick a visually well-spread subset of found differences for mid-game demo
  const defaultFound = Number(params.get('found') ?? 3);
  const foundCount = Math.max(1, Math.min(lvl.differences.length - 2, Number.isFinite(defaultFound) ? defaultFound : 3));
  // Indices spread across left, top, bottom-right so both found and unfound pop visually
  const pickOrder = [0, 4, 6, 2, 5, 1, 3, 7, 8];
  for (let i = 0; i < foundCount && i < pickOrder.length; i++) {
    const idx = pickOrder[i];
    const diff = lvl.differences[idx];
    if (diff) {
      state.foundIds.add(diff.id);
      state.foundAnim.set(diff.id, 1);
    }
  }

  state.elapsed = 42 + levelIdx * 16;
  state.mistakes = levelIdx === 0 ? 0 : 1;
  state.hintsLeft = showHint ? 2 : 3;
  state.clock = 0.85;
  state.demoFreeze = true;

  if (showHint) {
    // Prefer an unfound difference well separated from already-marked rings for clean visual clarity
    const foundCenters = lvl.differences
      .filter((d) => state.foundIds.has(d.id))
      .map((d) => diffCenter(d));
    const unfoundList = lvl.differences.filter((d) => !state.foundIds.has(d.id));
    const unfound = unfoundList.find((d) => {
      const c = diffCenter(d);
      return foundCenters.every((fc) => Math.hypot(c.x - fc.x, c.y - fc.y) > 110);
    }) ?? unfoundList[0];
    if (unfound) {
      const center = diffCenter(unfound);
      state.hint = {
        diffId: unfound.id,
        x: center.x,
        y: center.y,
        timer: 3.6,
        maxTimer: HINT_DURATION,
      };
      setToast(state, 'Hint active — inspect the pulsing golden ring', 'info', 4);
    }
  } else {
    const left = remainingCount(state);
    setToast(state, `${state.foundIds.size} spotted — ${left} differences still hidden`, 'info', 4);
  }

  if (showCursor) {
    const nextUnfound = lvl.differences.find((d) => !state.foundIds.has(d.id));
    if (nextUnfound) {
      state.cursor.x = nextUnfound.x - 16;
      state.cursor.y = nextUnfound.y + 12;
      state.cursor.visible = true;
      state.cursor.mode = 'keyboard';
      state.cursor.panel = 'right';
    }
  }

  return true;
}

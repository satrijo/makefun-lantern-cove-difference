// Pure game state, hit detection, timer, penalties, hints, progression, and demo query setup.

import { LEVELS, SCENE_H, SCENE_W, diffCenter } from './levels.js';

export const WRONG_PENALTY_SECONDS = 5;
export const STREAK_WINDOW_SECONDS = 8;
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
    streak: 0,
    streakTimer: 0,
    bestStreak: 0,
    hintsLeft: LEVELS[0].hints,
    hint: null, // { diffId, x, y, quadrant, timer, maxTimer }
    hintHudLabel: null, // { text, quadrant, timer, maxTimer }
    shake: 0,
    wrongMarks: [], // { x, y, life, maxLife, penalty }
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
    ambientClock: 0,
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

/** Active combo streak (2+ consecutive finds within STREAK_WINDOW_SECONDS). */
export function activeStreak(state) {
  if (state.streak < 2) return 0;
  if (state.streakTimer <= 0 && !state.demoFreeze) return 0;
  return state.streak;
}

/** Seconds shaved off the next wrong-click penalty by an active streak (max 3s). */
export function streakPenaltyReduction(state) {
  const s = activeStreak(state);
  return s >= 2 ? Math.min(3, s - 1) : 0;
}

/** Effective wrong-click penalty seconds after applying any active streak shield. */
export function effectiveWrongPenalty(state) {
  return Math.max(2, WRONG_PENALTY_SECONDS - streakPenaltyReduction(state));
}

/** Human-readable quadrant label for a logical scene point (e.g. "top-left of Panel B"). */
export function describeQuadrant(x, y, panelLabel = 'Panel B') {
  const vert = y < SCENE_H / 2 ? 'top' : 'bottom';
  const horiz = x < SCENE_W / 2 ? 'left' : 'right';
  return `${vert}-${horiz} of ${panelLabel}`;
}

export function loadLevel(state, index, announce = true) {
  const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.levelIndex = clamped;
  state.screen = 'play';
  state.foundIds = new Set();
  state.foundAnim = new Map();
  state.elapsed = 0;
  state.mistakes = 0;
  state.streak = 0;
  state.streakTimer = 0;
  state.bestStreak = 0;
  state.hintsLeft = LEVELS[clamped].hints;
  state.hint = null;
  state.hintHudLabel = null;
  state.shake = 0;
  state.wrongMarks = [];
  state.sparkles = [];
  state.ambientClock = 0;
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

function spawnSparkles(state, x, y, count = 16, onStreak = false) {
  const palette = onStreak
    ? ['#ff9f43', '#ffd166', '#56e39f', '#fff3b0']
    : ['#56e39f', '#ffd166', '#ffffff', '#72efdd'];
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
 * Returns { outcome: 'found' | 'already' | 'miss' | 'ignored', diff?, won?, streak?, penalty? }.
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
        state.hintHudLabel = null;
      }

      // Consecutive finds within STREAK_WINDOW_SECONDS (8s) build a combo streak
      if (state.streak > 0 && state.streakTimer > 0) {
        state.streak += 1;
      } else {
        state.streak = 1;
      }
      state.streakTimer = STREAK_WINDOW_SECONDS;
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }

      const streakCount = activeStreak(state);
      const center = diffCenter(diff);
      spawnSparkles(state, center.x, center.y, streakCount >= 2 ? 24 : 18, streakCount >= 2);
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
        return { outcome: 'found', diff, won: true, streak: state.streak };
      }

      if (streakCount >= 2) {
        const saved = streakPenaltyReduction(state);
        setToast(
          state,
          `Found: ${diff.label} · ${streakCount}x Streak (-${saved}s miss penalty) · ${left} left`,
          'success',
          2.8,
        );
        state.lastAnnouncement = `Found ${diff.label}. ${streakCount}x streak active, miss penalty reduced by ${saved} seconds. ${left} remaining.`;
      } else {
        setToast(state, `Found: ${diff.label} (${left} left)`, 'success', 2.4);
        state.lastAnnouncement = `Found ${diff.label}. ${left} remaining.`;
      }
      return { outcome: 'found', diff, won: false, streak: state.streak };
    }
  }

  // Clicking an already-found difference does not penalize the player
  for (const diff of level.differences) {
    if (state.foundIds.has(diff.id) && hitTestDiff(diff, x, y)) {
      return { outcome: 'already', diff };
    }
  }

  // Wrong click: apply streak-reduced penalty if active, then reset streak
  const reducedBy = streakPenaltyReduction(state);
  const penalty = effectiveWrongPenalty(state);
  state.mistakes += 1;
  state.elapsed += penalty;
  state.streak = 0;
  state.streakTimer = 0;
  state.shake = 0.36;
  state.wrongMarks.push({ x, y, life: 0.95, maxLife: 0.95, penalty });
  if (reducedBy > 0) {
    setToast(state, `Not a difference (+${penalty}s penalty, streak saved -${reducedBy}s)`, 'error', 2.1);
    state.lastAnnouncement = `Miss. Plus ${penalty} seconds penalty, reduced by ${reducedBy} seconds from your streak.`;
  } else {
    setToast(state, `Not a difference (+${penalty}s penalty)`, 'error', 1.8);
    state.lastAnnouncement = `Miss. Plus ${penalty} seconds penalty.`;
  }
  return { outcome: 'miss', penalty };
}

/**
 * Trigger a hint pulse on the first unfound difference and briefly label its quadrant in the HUD.
 * Returns the active hint object (truthy) or null if unavailable.
 */
export function useHint(state, options = {}) {
  if (state.screen !== 'play') return null;
  state.demoFreeze = false;
  if (state.hintsLeft <= 0 && !state.hint) {
    setToast(state, 'No hints left on this level', 'warn', 2.0);
    state.lastAnnouncement = 'No hints remaining.';
    return null;
  }
  const level = currentLevel(state);
  const nextDiff = level.differences.find((d) => !state.foundIds.has(d.id));
  if (!nextDiff) return null;

  const panelLabel = options.panelLabel ?? (options.panel === 'left' ? 'Panel A' : 'Panel B');
  const center = diffCenter(nextDiff);
  const quadrant = describeQuadrant(center.x, center.y, panelLabel);

  // If a hint is already pulsing on the same diff, refresh timer & quadrant label without spending another hint
  if (state.hint && state.hint.diffId === nextDiff.id && state.hint.timer > 0.5) {
    state.hint.timer = HINT_DURATION;
    state.hint.quadrant = quadrant;
    state.hintHudLabel = {
      text: quadrant,
      quadrant,
      timer: HINT_DURATION,
      maxTimer: HINT_DURATION,
    };
    setToast(state, `Hint: check ${quadrant} (${state.hintsLeft} left)`, 'info', 2.6);
    state.lastAnnouncement = `Hint active in ${quadrant}. ${state.hintsLeft} hints remaining.`;
    return state.hint;
  }

  if (state.hintsLeft <= 0) {
    setToast(state, 'No hints left on this level', 'warn', 2.0);
    state.lastAnnouncement = 'No hints remaining.';
    return null;
  }

  state.hintsLeft -= 1;
  state.hint = {
    diffId: nextDiff.id,
    x: center.x,
    y: center.y,
    quadrant,
    timer: HINT_DURATION,
    maxTimer: HINT_DURATION,
  };
  state.hintHudLabel = {
    text: quadrant,
    quadrant,
    timer: HINT_DURATION,
    maxTimer: HINT_DURATION,
  };
  setToast(state, `Hint: look in ${quadrant} (${state.hintsLeft} left)`, 'info', 2.8);
  state.lastAnnouncement = `Hint activated: ${quadrant}. ${state.hintsLeft} hints remaining.`;
  return state.hint;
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

  const isRunning = state.screen === 'play' && !state.demoFreeze;

  if (isRunning) {
    state.elapsed += step;
    state.ambientClock += step;

    if (state.streakTimer > 0) {
      state.streakTimer = Math.max(0, state.streakTimer - step);
      if (state.streakTimer === 0) {
        state.streak = 0;
      }
    }
  }

  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - step);
  }

  if (state.hint && isRunning) {
    state.hint.timer -= step;
    if (state.hint.timer <= 0) state.hint = null;
  }

  if (state.hintHudLabel && isRunning) {
    state.hintHudLabel.timer -= step;
    if (state.hintHudLabel.timer <= 0) state.hintHudLabel = null;
  }

  if (state.toast && isRunning) {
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
    state.streak = 0;
    state.streakTimer = 0;
    state.bestStreak = 3;
    state.hintsLeft = 2;
    state.completedLevels.add(levelIdx);
    state.screen = 'level_win';
    state.demoFreeze = true;
    state.clock = 1.2;
    state.ambientClock = 2.4;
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
  state.ambientClock = 1.8 + levelIdx * 1.1;
  state.demoFreeze = true;

  // Deterministic combo streak for mid-game demo screenshots
  const streakParam = params.get('streak');
  const demoStreak = streakParam !== null
    ? Math.max(0, Number(streakParam) || 0)
    : (foundCount >= 4 ? 3 : foundCount >= 2 ? 2 : 0);
  state.streak = demoStreak;
  state.bestStreak = demoStreak;
  state.streakTimer = demoStreak >= 2 ? 5.6 - levelIdx * 0.4 : 0;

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
      const quadrant = describeQuadrant(center.x, center.y, 'Panel B');
      state.hint = {
        diffId: unfound.id,
        x: center.x,
        y: center.y,
        quadrant,
        timer: 3.6,
        maxTimer: HINT_DURATION,
      };
      state.hintHudLabel = {
        text: quadrant,
        quadrant,
        timer: 3.6,
        maxTimer: HINT_DURATION,
      };
      setToast(state, `Hint: look in ${quadrant} — inspect the pulsing golden ring`, 'info', 4);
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

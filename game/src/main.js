// Entry point for Lantern Cove: Spot the Difference.
// Wires high-DPI canvas sizing, game state, WebAudio, input, demo URL query, and animation loop.

import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { applyDemoQuery, createState, loadLevel, stepState } from './state.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = createState();
const audio = createAudio(state);
const renderer = createRenderer();

let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  viewW = Math.max(320, window.innerWidth);
  viewH = Math.max(240, window.innerHeight);
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = `${viewW}px`;
  canvas.style.height = `${viewH}px`;
}

function announceStatus() {
  if (statusEl && state.lastAnnouncement) {
    statusEl.textContent = state.lastAnnouncement;
  }
}

const input = createInput(canvas, renderer.layout, state, audio, announceStatus);

// Initialize either deterministic demo state (?demo=1...) or fresh Level 1
const isDemo = applyDemoQuery(state, window.location.search);
if (!isDemo) {
  loadLevel(state, 0, true);
}
announceStatus();

resize();
window.addEventListener('resize', resize);

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  input.stepKeyboard(dt);
  stepState(state, dt);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderer.render(ctx, viewW, viewH, state, input.getHoveredButtonId());

  requestAnimationFrame(frame);
}

// Synchronous first draw so screenshots immediately capture a complete frame
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
renderer.render(ctx, viewW, viewH, state, null);
requestAnimationFrame(frame);

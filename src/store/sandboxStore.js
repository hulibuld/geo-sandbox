// src/store/sandboxStore.js —— 单一状态源（发布-订阅），供 Preact 与 Three.js 共享。
import { scenarioById, RAIN_MIN, RAIN_MAX } from '../core/scenarios.js';
import {
  createSimulation,
  resetSim,
  switchLandform,
  setRain as simSetRain,
  paint as simPaint,
  snapshot,
  restore,
  startStorm,
  pauseStorm,
  step,
  readouts as simReadouts,
  TICKS_PER_SEC,
} from '../core/simulation.js';
import { cycleLocale, getLocale } from '../i18n/index.js';
import { syncRainSound } from '../audio/rainSound.js';

const listeners = new Set();
const MAX_UNDO = 10;
let sim = null;
let undoStack = [];
let rafId = 0;
let lastTs = 0;
let acc = 0;

let state = {
  scenarioId: 'zhejiang_hill',
  landformId: 'alpine',
  rain: 85,
  budget: 100,
  running: false,
  done: false,
  brush: null,
  viewMode: 0,
  drawerOpen: false,
  result: null,
  hint: null,
  readouts: null,
  houses: [],
  undoDepth: 0,
  version: 0,
  locale: 'zh-CN',
};

function notify() {
  for (const fn of listeners) fn(state);
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function getSim() {
  return sim;
}

function refresh() {
  if (!sim) return;
  state.scenarioId = sim.scenario.id;
  state.landformId = sim.landformId;
  state.rain = sim.rain;
  state.budget = sim.budget;
  state.running = sim.running;
  state.done = sim.done;
  state.version = sim.version;
  state.readouts = simReadouts(sim);
  state.houses = sim.houses.map((h) => ({
    k: h.k,
    i: h.i,
    j: h.j,
    x: h.x,
    y: h.y,
    evacuated: h.evacuated,
    damaged: h.damaged,
  }));
  state.undoDepth = undoStack.length;
  if (sim.done && !state.result) state.result = sim.lastResult;
}

function stopLoop() {
  if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
  rafId = 0;
}

function loop(ts) {
  if (!sim || !sim.running) {
    rafId = 0;
    return;
  }
  const dt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  acc += dt * TICKS_PER_SEC;
  let n = 0;
  while (acc >= 1 && n < 4 && sim.running) {
    step(sim);
    acc -= 1;
    n++;
  }
  refresh();
  if (sim.done) {
    state.result = sim.lastResult;
    syncRainSound(0);
    rafId = 0;
    notify();
    return;
  }
  notify();
  rafId = requestAnimationFrame(loop);
}

function startLoop() {
  if (rafId || typeof requestAnimationFrame !== 'function') return;
  lastTs = performance.now();
  acc = 0;
  rafId = requestAnimationFrame(loop);
}

export function initStore() {
  if (sim) return state;
  sim = createSimulation(scenarioById('zhejiang_hill'));
  state.locale = getLocale();
  refresh();
  return state;
}

export function selectScenario(id) {
  stopLoop();
  sim = createSimulation(scenarioById(id));
  undoStack = [];
  state.brush = null;
  state.result = null;
  state.hint = null;
  state.viewMode = 0;
  syncRainSound(0);
  refresh();
  notify();
}

export function selectLandform(id) {
  if (!sim || !sim.scenario.free) return;
  stopLoop();
  switchLandform(sim, id);
  undoStack = [];
  state.result = null;
  state.hint = null;
  syncRainSound(0);
  refresh();
  notify();
}

export function setRain(r) {
  if (!sim || sim.running) return;
  const v = Math.max(RAIN_MIN, Math.min(RAIN_MAX, Number(r) || RAIN_MIN));
  simSetRain(sim, v);
  state.hint = null;
  refresh();
  notify();
}

export function setBrush(brush) {
  state.brush = state.brush === brush ? null : brush;
  state.hint = null;
  notify();
}

export function setViewMode(mode) {
  state.viewMode = mode;
  notify();
}

export function toggleDrawer() {
  state.drawerOpen = !state.drawerOpen;
  notify();
}

export function cycleLocaleAction() {
  cycleLocale();
  state.locale = getLocale();
  notify();
}

export function paintCell(k) {
  if (!sim || sim.running || !state.brush) return null;
  const snap = snapshot(sim);
  const res = simPaint(sim, state.brush, k);
  if (!res.ok) {
    state.hint = res.reason === 'budget' ? 'hint.budgetEmpty' : null;
    notify();
    return res;
  }
  undoStack.push(snap);
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  state.hint = state.brush === 'evacuate' ? 'hint.evacuated' : null;
  refresh();
  notify();
  return res;
}

export function undo() {
  if (!sim || sim.running || !undoStack.length) return;
  restore(sim, undoStack.pop());
  state.hint = null;
  state.result = null;
  refresh();
  notify();
}

export function toggleStorm() {
  if (!sim) return;
  if (sim.running) {
    pauseStorm(sim);
    syncRainSound(0);
    refresh();
    notify();
    return;
  }
  if (sim.done) {
    resetSim(sim);
    undoStack = [];
    state.result = null;
  }
  startStorm(sim);
  state.result = null;
  state.hint = null;
  state.brush = null;
  syncRainSound(sim.rain);
  refresh();
  notify();
  startLoop();
}

export function resetScene() {
  if (!sim) return;
  stopLoop();
  resetSim(sim);
  undoStack = [];
  state.result = null;
  state.hint = null;
  state.brush = null;
  syncRainSound(0);
  refresh();
  notify();
}

export function dismissResult() {
  state.result = null;
  notify();
}

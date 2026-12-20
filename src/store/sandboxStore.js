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
const HINT_MS = 2600;
let sim = null;
let undoStack = [];
let rafId = 0;
let lastTs = 0;
let acc = 0;
let strokeSnap = null;
let strokeChanged = false;
let hintTimer = 0;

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
  hintVars: null,
  progress: 0,
  remainingSec: 0,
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

function setHint(key, vars) {
  if (hintTimer) {
    clearTimeout(hintTimer);
    hintTimer = 0;
  }
  state.hint = key;
  state.hintVars = vars || null;
  if (key && typeof setTimeout === 'function') {
    hintTimer = setTimeout(() => {
      hintTimer = 0;
      state.hint = null;
      state.hintVars = null;
      notify();
    }, HINT_MS);
  }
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
  state.progress = sim.totalSteps ? Math.min(1, sim.steps / sim.totalSteps) : 0;
  state.remainingSec = Math.max(0, Math.ceil((sim.totalSteps - sim.steps) / TICKS_PER_SEC));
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
  if (n > 0 || sim.done) {
    refresh();
    if (sim.done) {
      state.result = sim.lastResult;
      syncRainSound(0);
      rafId = 0;
      notify();
      return;
    }
    notify();
  }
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
  strokeSnap = null;
  strokeChanged = false;
  sim = createSimulation(scenarioById(id));
  undoStack = [];
  state.brush = null;
  state.result = null;
  state.viewMode = 0;
  setHint(null);
  syncRainSound(0);
  refresh();
  notify();
}

export function selectLandform(id) {
  if (!sim || !sim.scenario.free) return;
  stopLoop();
  strokeSnap = null;
  strokeChanged = false;
  switchLandform(sim, id);
  undoStack = [];
  state.result = null;
  setHint(null);
  syncRainSound(0);
  refresh();
  notify();
}

export function setRain(r) {
  if (!sim || sim.running) return;
  const v = Math.max(RAIN_MIN, Math.min(RAIN_MAX, Number(r) || RAIN_MIN));
  simSetRain(sim, v);
  setHint(null);
  refresh();
  notify();
}

export function setBrush(brush) {
  state.brush = state.brush === brush ? null : brush;
  setHint(null);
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

export function beginStroke() {
  if (!sim || sim.running || !state.brush) return;
  strokeSnap = snapshot(sim);
  strokeChanged = false;
}

export function endStroke() {
  if (!strokeSnap) return;
  const snap = strokeSnap;
  const changed = strokeChanged;
  strokeSnap = null;
  strokeChanged = false;
  if (!changed) return;
  undoStack.push(snap);
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  refresh();
  notify();
}

export function paintCell(k) {
  if (!sim || sim.running || !state.brush) return null;
  const snap = strokeSnap ? null : snapshot(sim);
  const res = simPaint(sim, state.brush, k);
  if (!res.ok) {
    setHint(res.reason === 'budget' ? 'hint.budgetEmpty' : null);
    notify();
    return res;
  }
  if (strokeSnap) {
    strokeChanged = true;
  } else {
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }
  if (state.brush === 'evacuate') setHint('hint.evacuated', { n: res.count });
  else setHint(null);
  refresh();
  notify();
  return res;
}

export function undo() {
  if (!sim || sim.running || !undoStack.length) return;
  restore(sim, undoStack.pop());
  setHint(null);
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
  state.brush = null;
  setHint(null);
  syncRainSound(sim.rain);
  refresh();
  notify();
  startLoop();
}

export function resetScene() {
  if (!sim) return;
  stopLoop();
  strokeSnap = null;
  strokeChanged = false;
  resetSim(sim);
  undoStack = [];
  state.result = null;
  state.brush = null;
  setHint(null);
  syncRainSound(0);
  refresh();
  notify();
}

export function dismissResult() {
  state.result = null;
  notify();
}

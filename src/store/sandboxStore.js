// src/store/sandboxStore.js —— 状态容器、撤销栈与暴雨主循环（V4 精简版）。
import { scenarioById, RAIN_MIN, RAIN_MAX } from '../core/scenarios.js';
import {
  createSimulation, resetSim, setRain as simSetRain, paint as simPaint, applySculptAt,
  rebuildSculptGrid, snapshot, restore, startStorm, pauseStorm, step, readouts as simReadouts,
  TICKS_PER_SEC,
} from '../core/simulation.js';
import { isSculptBrush } from '../core/sculpt.js';
import {
  diagnoseDebris, baselineKey, getCachedBaseline, prefetchBaseline, awardBadges, getBadges,
  markLandformVisited,
} from '../core/assessment.js';
import { getLocale } from '../i18n/index.js';
import { syncRainSound } from '../audio/rainSound.js';
import { initTheme, nextMode, createSimLoop } from './geoActions.js';

const listeners = new Set();
const MAX_UNDO = 20;
const HINT_MS = 2600;
let sim = null;
let undoStack = [];
let stroke = null;
let hintTimer = 0;
let lastBaselineKey = '';

let state = {
  scenarioId: 'zhejiang_hill', mode: 'defense', themeMode: 'system', landformId: 'alpine',
  seed: 0, ve: 1, gridN: 129, soil: 'loam', soilZ: 2, baseVeg: 1,
  windDirDeg: 45, windSpeed: 6, seaTemp: 20, sunHour: 12,
  rain: 85, budget: 100, running: false, done: false, brush: null, sculptRadius: 1,
  viewMode: 0, wireMode: 0, showContours: false, showWind: false,
  profileOpen: false, profilePick: null, profile: { a: [-0.75, -0.35], b: [0.75, 0.35] },
  drawerOpen: false, drawerTab: 'view', result: null, baseline: null, diagnosis: null,
  badges: [], badgeCount: 0, newBadges: [], hint: null, hintVars: null,
  progress: 0, remainingSec: 0, readouts: null, houses: [], hoverHouse: null,
  undoDepth: 0, version: 0, locale: 'zh-CN',
};

export function notify() { for (const fn of listeners) fn(state); }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function getState() { return state; }
export function getSim() { return sim; }

function setHint(key, vars) {
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = 0; }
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

export function syncSim() {
  if (!sim) return;
  Object.assign(state, {
    scenarioId: sim.scenario.id, mode: sim.scenario.free ? 'lab' : 'defense',
    landformId: sim.landformId, seed: sim.seed, ve: sim.ve, gridN: sim.grid.N,
    soil: sim.soil, soilZ: sim.soilZ, baseVeg: sim.baseVeg,
    windDirDeg: sim.weather.windDirDeg, windSpeed: sim.weather.windSpeed, seaTemp: sim.weather.t0,
    rain: sim.rain, budget: sim.budget, running: sim.running, done: sim.done, version: sim.version,
    progress: sim.totalSteps ? Math.min(1, sim.steps / sim.totalSteps) : 0,
    remainingSec: Math.max(0, Math.ceil((sim.totalSteps - sim.steps) / TICKS_PER_SEC)),
    readouts: simReadouts(sim),
    houses: sim.houses.map((h) => ({
      k: h.k, i: h.i, j: h.j, x: h.x, y: h.y,
      evacuated: h.evacuated, damaged: h.damaged, deposit: h.deposit || 0,
    })),
    undoDepth: undoStack.length,
    diagnosis: sim.scenario.debris ? diagnoseDebris(sim) : { applicable: false },
    badges: getBadges(),
  });
  state.badgeCount = state.badges.length;
  const bKey = baselineKey(sim);
  state.baseline = getCachedBaseline(sim);
  if (bKey !== lastBaselineKey) {
    lastBaselineKey = bKey;
    prefetchBaseline(sim, (b) => {
      if (sim && baselineKey(sim) === bKey) { state.baseline = b; notify(); }
    });
  }
  if (sim.done && !state.result) {
    state.result = sim.lastResult;
    state.newBadges = awardBadges(sim.lastResult, sim.budget, sim.scenario.budget);
    state.badges = getBadges();
    state.badgeCount = state.badges.length;
  }
}

const loop = createSimLoop({
  getSim: () => sim,
  stepSim: step,
  onTick: () => {
    syncSim();
    if (sim.done) { state.result = sim.lastResult; syncRainSound(0); }
    notify();
  },
});

export function initStore() {
  if (sim) return state;
  sim = createSimulation(scenarioById('zhejiang_hill'));
  state.locale = getLocale();
  state.themeMode = initTheme();
  markLandformVisited(sim.landformId);
  syncSim();
  return state;
}

export function resetTransient() {
  loop.stop();
  stroke = null;
  undoStack = [];
  state.result = null;
  state.newBadges = [];
  setHint(null);
  syncRainSound(0);
}

export function selectScenario(id) {
  resetTransient();
  sim = createSimulation(scenarioById(id));
  markLandformVisited(sim.landformId);
  state.brush = null;
  state.viewMode = 0;
  state.mode = id === 'free_sandbox' ? 'lab' : 'defense';
  state.hoverHouse = null;
  lastBaselineKey = '';
  syncSim();
  notify();
}

export function setRain(r) {
  if (!sim || sim.running) return;
  simSetRain(sim, Math.max(RAIN_MIN, Math.min(RAIN_MAX, Number(r) || RAIN_MIN)));
  setHint(null);
  syncSim();
  notify();
}

export function setBrush(brush) {
  state.brush = state.brush === brush ? null : brush;
  if (state.brush) state.profilePick = null;
  setHint(null);
  notify();
}
export function setViewMode(mode) { state.viewMode = mode; notify(); }
export function toggleDrawer() { state.drawerOpen = !state.drawerOpen; notify(); }

export function beginStroke() {
  if (!sim || sim.running || !state.brush) return;
  stroke = isSculptBrush(state.brush)
    ? { kind: 'sculpt', delta: sim.sculptDelta.slice(), changed: false }
    : { kind: 'sim', snap: snapshot(sim), changed: false };
}

export function endStroke() {
  if (!stroke) return;
  const s = stroke;
  stroke = null;
  if (!s.changed) return;
  undoStack.push(s.kind === 'sculpt' ? { kind: 'sculpt', delta: s.delta } : { kind: 'sim', snap: s.snap });
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  syncSim();
  notify();
}

export function paintCell(k) {
  if (!sim || sim.running || !state.brush) return null;
  const sculpt = isSculptBrush(state.brush);
  const entry = stroke ? null : sculpt
    ? { kind: 'sculpt', delta: sim.sculptDelta.slice() }
    : { kind: 'sim', snap: snapshot(sim) };
  const res = sculpt
    ? applySculptAt(sim, state.brush, k, state.sculptRadius)
    : simPaint(sim, state.brush, k);
  if (!res.ok) {
    if (res.reason === 'budget') setHint('hint.budgetEmpty');
    notify();
    return res;
  }
  if (stroke) stroke.changed = true;
  else {
    undoStack.push(entry);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }
  if (state.brush === 'evacuate') setHint('hint.evacuated', { n: res.count });
  else if (!sculpt) setHint(null);
  syncSim();
  notify();
  return res;
}

export function undo() {
  if (!sim || sim.running || !undoStack.length) return;
  const e = undoStack.pop();
  if (e.kind === 'sculpt') {
    sim.sculptDelta.set(e.delta);
    rebuildSculptGrid(sim);
  } else restore(sim, e.snap);
  setHint(null);
  state.result = null;
  syncSim();
  notify();
}

export function toggleStorm() {
  if (!sim) return;
  if (sim.running) {
    pauseStorm(sim);
    syncRainSound(0);
    syncSim();
    notify();
    return;
  }
  if (sim.done) {
    resetSim(sim);
    undoStack = [];
    state.result = null;
    state.newBadges = [];
  }
  startStorm(sim);
  state.result = null;
  state.brush = null;
  setHint(null);
  syncRainSound(sim.rain);
  syncSim();
  notify();
  loop.start();
}

export function resetScene() {
  if (!sim) return;
  resetTransient();
  resetSim(sim);
  state.brush = null;
  state.hoverHouse = null;
  lastBaselineKey = '';
  syncSim();
  notify();
}

export function dismissResult() { state.result = null; notify(); }
export { nextMode };

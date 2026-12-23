// src/store/sandboxStore.js —— 核心状态树、撤销栈、暴雨主循环、搬迁与侵蚀运行控制。
import { scenarioById, RAIN_MIN, RAIN_MAX, isPartPreset, DEFAULT_SCENARIO_ID } from '../core/scenarios.js';
import {
  createSimulation, resetSim, refresh, setRain as simSetRain, paint as simPaint, applySculptAt,
  rebuildSculptGrid, snapshot, restore, startStorm, pauseStorm, step, readouts as simReadouts,
  TICKS_PER_SEC, runErosionStep, advanceErosionAnim, switchLandform,
} from '../core/simulation.js';
import { isSculptBrush } from '../core/sculpt.js';
import {
  diagnoseDebris, baselineKey, getCachedBaseline, prefetchBaseline, awardBadges, getBadges,
  markLandformVisited,
} from '../core/assessment.js';
import { houseSummary } from '../core/relocation.js';
import { placeRelocation } from './relocationActions.js';
import { applySnapshot, readHashSnapshot } from '../core/snapshot.js';
import { getLocale } from '../i18n/index.js';
import { syncRainSound } from '../audio/rainSound.js';
import { initTheme, createSimLoop, resetLectureVe } from './geoActions.js';
import { stopAllErosion } from './erosionActions.js';
import { addHouse } from '../core/houseEdit.js';

const listeners = new Set();
const MAX_UNDO = 20;
const HINT_MS = 2600;
let sim = null;
let undoStack = [];
let stroke = null;
let hintTimer = 0;
let lastBaselineKey = '';
let erodeRaf = 0;

const state = {
  scenarioId: DEFAULT_SCENARIO_ID, mode: 'defense', theme: 'light', landformId: 'alpine',
  partId: '', duneKind: 'barchan', singlePeak: true, seed: 0, ve: 1, gridN: 129,
  soil: 'loam', soilZ: 2, baseVeg: 1, windDirDeg: 45, windSpeed: 6, seaTemp: 20, sunHour: 8,
  rain: 85, budget: 100, budgetMax: 100, running: false, done: false, eroding: false,
  quality: 'normal', liveFps: 60, showFps: false, perfAlertOpen: false, perfAlertDismissed: false,
  cameraMoving: false, profilePanelOpen: false, erodingPlay: false, windEroding: false, windPlay: false,
  brush: null, sculptRadius: 1, viewMode: 0, wireMode: 0,
  showContours: false, showHachure: true, showKmGrid: true, showBase: true, showWind: false,
  showParts: false, colorblind: false, profileOpen: false, profilePick: null,
  profile: { a: [-0.72, 0.42], b: [-0.08, -0.42] }, profileMode: 'abs',
  contourOpt: { hachure: true, stream: true },
  measureMode: false, measureA: null, measureB: null, borehole: null, boreholePick: false,
  relocStage: 'idle', relocHouses: [], relocPreview: null,
  lectureOpen: false, lectureStep: 0, modal: null, exportOpen: false,
  result: null, baseline: null, diagnosis: null, badges: [], badgeCount: 0, newBadges: [],
  hint: null, hintVars: null, progress: 0, remainingSec: 0, readouts: null,
  houses: [], houseCounts: { total: 0, origSafe: 0, relocated: 0, damaged: 0 }, hoverHouse: null,
  undoDepth: 0, version: 0, locale: 'zh-CN', camSeq: 0, focus: null,
  compareOpen: false, beforeShot: null, afterShot: null, plans: { A: null, B: null },
  camPreset: 'persp', autoOrbit: false, muted: false, settingsOpen: false, railExpanded: false, soft3d: false,
};

// keepAndRetry：清除暴雨演进态与受损标记，完整保留已建工程、搬迁新址与剩余预算。
export function keepAndRetry() {
  if (!sim) return;
  resetTransient();
  refresh(sim);
  Object.assign(state, { result: null, newBadges: [], brush: null });
  syncSim(); notify();
}
export function resetTransient() {
  loop.stop(); stopErosionAnim(); stopAllErosion(); resetLectureVe();
  stroke = null;
  undoStack = [];
  Object.assign(state, {
    result: null, newBadges: [], relocStage: 'idle', relocHouses: [], relocPreview: null,
    eroding: false, beforeShot: null, afterShot: null, lectureOpen: false, lectureStep: 0,
  });
  setHint(null);
  syncRainSound(0);
}

export function notify() { for (const fn of listeners) fn(state); }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function getState() { return state; }
export function getSim() { return sim; }
export function setHint(key, vars) {
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = 0; }
  state.hint = key;
  state.hintVars = vars || null;
  if (key && typeof setTimeout === 'function') hintTimer = setTimeout(() => { hintTimer = 0; state.hint = null; state.hintVars = null; notify(); }, HINT_MS);
}

export function syncSim() {
  if (!sim) return;
  const houses = sim.houses.map((h) => ({
    k: h.k, i: h.i, j: h.j, x: h.x, y: h.y, relocated: !!h.relocated,
    damaged: !!h.damaged, damageCause: h.damageCause || 'none', damageMetric: h.damageMetric || 0,
    deposit: h.deposit || 0,
  }));
  Object.assign(state, {
    scenarioId: sim.scenario.id, mode: sim.scenario.free ? 'lab' : 'defense',
    landformId: sim.landformId, partId: isPartPreset(sim.landformId) ? sim.landformId : '',
    duneKind: sim.duneKind || 'barchan', singlePeak: sim.forbidSidePeak !== false,
    seed: sim.seed, ve: sim.ve, gridN: sim.grid.N, soil: sim.soil, soilZ: sim.soilZ, baseVeg: sim.baseVeg,
    windDirDeg: sim.weather.windDirDeg, windSpeed: sim.weather.windSpeed, seaTemp: sim.weather.t0,
    rain: sim.rain, budget: sim.budget, budgetMax: sim.scenario.budget,
    running: sim.running, done: sim.done, version: sim.version,
    progress: sim.totalSteps ? Math.min(1, sim.steps / sim.totalSteps) : 0,
    remainingSec: Math.max(0, Math.ceil((sim.totalSteps - sim.steps) / TICKS_PER_SEC)),
    readouts: simReadouts(sim), houses, houseCounts: houseSummary(sim.houses),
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
    state.newBadges = awardBadges(sim.lastResult, sim.budget, sim.scenario.budget, state.baseline);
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
  sim = createSimulation(scenarioById(DEFAULT_SCENARIO_ID));
  state.locale = getLocale();
  state.theme = initTheme();
  const hashSnap = typeof location !== 'undefined' ? readHashSnapshot(location.hash) : null;
  if (hashSnap && applySnapshot(sim, hashSnap)) {
    state.scenarioId = sim.scenario.id; state.mode = sim.scenario.free ? 'lab' : 'defense';
    if (hashSnap.a) state.profile = { a: hashSnap.a, b: hashSnap.b || state.profile.b };
  }
  markLandformVisited(sim.landformId); syncSim();
  return state;
}

export function selectScenario(id) {
  resetTransient();
  sim = createSimulation(scenarioById(id));
  markLandformVisited(sim.landformId);
  Object.assign(state, { brush: null, viewMode: 0, hoverHouse: null, measureA: null, measureB: null, borehole: null });
  flyHome();
  lastBaselineKey = '';
  syncSim(); notify();
}

export function setRain(r) {
  if (!sim || sim.running) return;
  simSetRain(sim, Math.max(RAIN_MIN, Math.min(RAIN_MAX, Number(r) || RAIN_MIN)));
  setHint(null);
  syncSim();
  notify();
}

export function setBrush(brush) {
  const next = state.brush === brush ? null : brush;
  state.brush = next;
  if (next) { state.profilePick = null; state.measureMode = false; }
  if (next === 'evacuate') {
    state.relocStage = 'select';
    state.relocHouses = [];
    setHint('hint.selectHouse');
  } else {
    state.relocStage = 'idle';
    state.relocHouses = [];
  }
  state.relocPreview = null;
  notify();
}

export function beginStroke() {
  if (!sim || sim.running || !state.brush) return;
  stroke = isSculptBrush(state.brush)
    ? { kind: 'sculpt', delta: sim.sculptDelta.slice(), erosion: sim.erosion.shown.slice(), changed: false }
    : { kind: 'sim', snap: snapshot(sim), changed: false };
}
export function endStroke() {
  if (!stroke) return;
  const s = stroke;
  stroke = null;
  if (!s.changed) return;
  undoStack.push(s.kind === 'sculpt'
    ? { kind: 'sculpt', delta: s.delta, erosion: s.erosion }
    : { kind: 'sim', snap: s.snap });
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  syncSim();
  notify();
}
export function paintCell(k) {
  if (!sim || sim.running || !state.brush) return null;
  if (state.brush === 'evacuate') {
    if (state.relocStage === 'pick') return placeRelocation(k);
    const N = sim.grid.N;
    const hi = k % N;
    const hj = (k / N) | 0;
    let best = -1;
    let bd = 3.0;
    sim.houses.forEach((h, idx) => {
      if (h.relocated) return;
      const d = Math.hypot(h.i - hi, h.j - hj);
      if (d < bd) { bd = d; best = idx; }
    });
    if (best < 0) { setHint('hint.noHouse'); notify(); return { ok: false, reason: 'none' }; }
    state.relocHouses = [best];
    state.relocStage = 'pick';
    setHint('hint.pickSite');
    notify();
    return { ok: true, count: 1 };
  }
  if (state.brush === 'buildHouse') {
    const entry = { kind: 'sim', snap: snapshot(sim) };
    const res = addHouse(sim, k % sim.grid.N, (k / sim.grid.N) | 0);
    if (res.ok) pushUndo(entry); else if (res.reason === 'limit') setHint('hint.houseLimit');
    syncSim(); notify();
    return res;
  }
  const sculpt = isSculptBrush(state.brush);
  const entry = stroke ? null : sculpt
    ? { kind: 'sculpt', delta: sim.sculptDelta.slice(), erosion: sim.erosion.shown.slice() }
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
  else pushUndo(entry);
  if (!sculpt) setHint(null);
  syncSim();
  notify();
  return res;
}

export function pushUndo(entry) { undoStack.push(entry); if (undoStack.length > MAX_UNDO) undoStack.shift(); }
export { placeRelocation, relocateAll, setRelocPreview, cancelRelocate } from './relocationActions.js';

export function undo() {
  if (!sim || sim.running || !undoStack.length) return;
  const e = undoStack.pop();
  if (e.kind === 'sculpt') {
    sim.sculptDelta.set(e.delta);
    if (e.erosion) {
      sim.erosion.target.set(e.erosion);
      sim.erosion.shown.set(e.erosion);
      sim.erosion.animating = false;
    }
    rebuildSculptGrid(sim);
  } else restore(sim, e.snap);
  setHint(null); state.result = null;
  syncSim(); notify();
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
  if (sim.done) state.newBadges = [];
  state.beforeShot = null;
  startStorm(sim);
  state.result = null;
  state.brush = null;
  state.relocStage = 'idle';
  setHint(null);
  syncRainSound(state.muted ? 0 : sim.rain);
  syncSim(); notify();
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

function stopErosionAnim() {
  if (erodeRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(erodeRaf);
  erodeRaf = 0;
}

// runErosion：自由沙盘中推进一步河流功率下切，并用 rAF 把显示层平滑逼近目标层。
export function runErosion() {
  if (!sim || sim.running || !sim.scenario.free) return;
  const before = snapshot(sim);
  const res = runErosionStep(sim);
  if (!res.ok) {
    setHint(res.reason === 'noop' ? 'hint.erosionNone' : 'hint.budgetEmpty');
    notify();
    return;
  }
  pushUndo({ kind: 'sim', snap: before });
  setHint('hint.erosionDone', { v: res.stepMax.toFixed(2) });
  state.eroding = true;
  syncSim();
  notify();
  stopErosionAnim();
  let last = performance.now();
  const tick = (now) => {
    if (!sim || !sim.erosion.animating) {
      state.eroding = false; syncSim(); notify(); erodeRaf = 0;
      return;
    }
    const dtMs = Math.min(80, Math.max(8, now - last));
    last = now;
    advanceErosionAnim(sim, dtMs);
    syncSim();
    notify();
    erodeRaf = requestAnimationFrame(tick);
  };
  erodeRaf = requestAnimationFrame(tick);
}

export function switchLandformAction(landformId, seedOverride, opts) {
  if (!sim || !sim.scenario.free) return;
  resetTransient();
  switchLandform(sim, landformId, seedOverride, opts);
  markLandformVisited(sim.landformId);
  Object.assign(state, { brush: null, result: null, measureA: null, measureB: null });
  flyHome();
  syncSim();
  notify();
}
// flyHome：切换剧本/地貌后回到以村落为锚点的斜视全景。
function flyHome() { state.camPreset = 'persp'; state.camSeq = (state.camSeq || 0) + 1; }

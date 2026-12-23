// src/core/snapshot.js —— JSON 工程快照、URL #s= 压缩编解码与方案 A/B 指标。
import {
  TICKS_PER_SEC, switchLandform, setRain, setSoil, setBaseVeg, setVE, setWeather, refresh,
} from './simulation.js';
import { scenarioById } from './scenarios.js';
import { paintCell } from './intervention.js';

export const SNAPSHOT_VERSION = 5;

// buildSnapshot：把当前工程状态压成可往返的纯数据对象。
export function buildSnapshot(sim, state) {
  const trees = [];
  const ditches = [];
  const walls = [];
  const int = sim.int;
  for (let k = 0; k < int.treeCenter.length; k++) {
    if (int.treeCenter[k]) trees.push(k);
    if (int.ditch[k]) ditches.push(k);
    if (int.wall[k]) walls.push(k);
  }
  const prof = state && state.profile;
  return {
    v: SNAPSHOT_VERSION,
    scenarioId: sim.scenario.id,
    landformId: sim.landformId,
    seed: sim.seed,
    duneKind: sim.duneKind || 'barchan',
    forbidSidePeak: sim.forbidSidePeak !== false,
    ve: sim.ve,
    rain: sim.rain,
    soil: sim.soil,
    soilZ: sim.soilZ,
    baseVeg: sim.baseVeg,
    weather: { ...sim.weather },
    budget: Number.isFinite(sim.budget) ? sim.budget : null,
    trees, ditches, walls,
    houses: sim.houses.map((h) => ({ i: h.i, j: h.j, relocated: !!h.relocated })),
    a: prof && prof.a ? [Number(prof.a[0]), Number(prof.a[1])] : null,
    b: prof && prof.b ? [Number(prof.b[0]), Number(prof.b[1])] : null,
  };
}

// applySnapshot：把快照写回仿真器（地貌、参数、工程、民居坐标、预算）。
export function applySnapshot(sim, snap) {
  if (!snap || typeof snap !== 'object' || !snap.landformId) return false;
  if (snap.scenarioId && snap.scenarioId !== sim.scenario.id) {
    const sc = scenarioById(snap.scenarioId);
    if (sc) {
      sim.scenario = sc;
      sim.totalSteps = Math.round(sc.stormDurationSec * TICKS_PER_SEC);
    }
  }
  switchLandform(sim, snap.landformId, snap.seed, {
    duneKind: snap.duneKind, forbidSidePeak: snap.forbidSidePeak, resetVE: true,
  });
  if (snap.rain != null) setRain(sim, snap.rain);
  if (snap.soil) setSoil(sim, snap.soil, snap.soilZ);
  if (snap.baseVeg != null) setBaseVeg(sim, snap.baseVeg);
  if (snap.ve != null) setVE(sim, snap.ve);
  if (snap.weather) setWeather(sim, snap.weather);
  const int = sim.int;
  for (const k of snap.ditches || []) paintCell(int, 'ditch', k);
  for (const k of snap.trees || []) paintCell(int, 'forest', k);
  for (const k of snap.walls || []) paintCell(int, 'wall', k);
  const N = sim.grid.N;
  (snap.houses || []).forEach((hs, idx) => {
    let h = sim.houses[idx];
    if (!h) {
      h = {
        id: idx + 1, origI: hs.i | 0, origJ: hs.j | 0, i: hs.i | 0, j: hs.j | 0, k: 0, x: 0, y: 0,
        relocated: false, evacuated: false, damaged: false, damageCause: 'none',
        damageMetric: 0, deposit: 0, peakWaterDepth: 0, minFos: Infinity,
      };
      sim.houses.push(h);
    }
    const i = Math.max(0, Math.min(N - 1, hs.i | 0));
    const j = Math.max(0, Math.min(N - 1, hs.j | 0));
    h.i = i;
    h.j = j;
    h.k = j * N + i;
    const [wx, wy] = sim.grid.toWorld(i, j);
    h.x = wx;
    h.y = wy;
    h.relocated = !!hs.relocated;
    h.evacuated = !!hs.relocated;
  });
  if (snap.houses && snap.houses.length < sim.houses.length) sim.houses.length = snap.houses.length;
  sim.budget = snap.budget == null ? sim.scenario.budget : snap.budget;
  refresh(sim);
  return true;
}

const b64encode = (str) => (typeof btoa === 'function'
  ? btoa(unescape(encodeURIComponent(str)))
  : Buffer.from(str, 'utf8').toString('base64'));
const b64decode = (str) => (typeof atob === 'function'
  ? decodeURIComponent(escape(atob(str)))
  : Buffer.from(str, 'base64').toString('utf8'));

export function encodeSnapshot(snap) {
  const raw = b64encode(JSON.stringify(snap));
  return raw.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodeSnapshot(code) {
  try {
    const b = String(code || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = b + '='.repeat((4 - (b.length % 4)) % 4);
    const obj = JSON.parse(b64decode(pad));
    return obj && typeof obj === 'object' ? obj : null;
  } catch (e) {
    return null;
  }
}

// readHashSnapshot：从 location.hash 的 #s= 参数解出快照。
export function readHashSnapshot(hash) {
  const h = String(hash || '');
  const m = h.match(/[#&?]s=([A-Za-z0-9\-_]+)/);
  return m ? decodeSnapshot(m[1]) : null;
}

// planMetrics：方案 A/B 对比用的指标集合。
export function planMetrics(sim, result, grade, baseline) {
  if (!result) return null;
  const works = result.works || { forest: 0, ditch: 0, wall: 0 };
  return {
    budgetLeft: result.budgetLeft,
    budgetMax: Number.isFinite(result.budgetMax) ? result.budgetMax : null,
    works: { ...works },
    relocated: result.relocated || 0,
    damaged: result.damaged,
    damagePct: result.damagePct,
    slideVolumeM3: result.slideVolumeM3,
    debrisM3: result.debrisM3,
    grade: grade.grade,
    stars: grade.stars,
    baselineDamaged: baseline ? baseline.damaged : null,
  };
}

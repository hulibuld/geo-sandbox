// src/core/assessment.js —— 异步零干预基线缓存、3 星评级、6 枚勋章判定与 localStorage 持久化。
import { channelFields, supplyArea, evaluate, DEMO } from './physics/debris.core.js';
import { effectiveSource } from './intervention.js';
import { createSimulation, startStorm, step, finish } from './simulation.js';

const BASELINE_CACHE = new Map();
const BASELINE_PENDING = new Map();
const BADGE_KEY = 'geo_v5_badges';
const VISIT_KEY = 'geo_v5_landforms';
export const BADGES = ['zero_loss', 'eco_first', 'precise_relocate', 'frugal', 'turnaround', 'master'];
let badgeState = null;

function readJSON(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* 本地存储不可用时仅本次会话生效 */ }
}

// diagnoseDebris：泥石流四要素诊断。仅在剧本/地貌/种子/雨强/土质变化时重算。
export function diagnoseDebris(sim) {
  if (!sim.scenario.debris) return { applicable: false };
  const key = baselineKey(sim);
  if (sim.diagCache && sim.diagKey === key) return sim.diagCache;
  const grid = sim.workGrid;
  const fields = channelFields(grid);
  const supply = supplyArea(grid);
  const src = effectiveSource(sim, supply, sim.rain);
  const ev = evaluate(fields, {
    rain: sim.rain, dM: 0.05, C: 0.5, W: 31.25,
    sourceOK: src >= DEMO.sourceThreshold, sourceRain: 0,
  });
  const out = {
    applicable: true, counts: ev.counts, sourceOK: ev.sourceOK,
    sourceAmount: src, sourceThreshold: DEMO.sourceThreshold,
  };
  sim.diagCache = out;
  sim.diagKey = key;
  return out;
}

// buildChiefDiagnosis：失败复盘首选诊断——定位受损最重的一户并给出成因。
export function buildChiefDiagnosis(sim, result) {
  if (!sim || !result) return null;
  if (result.goalPass === false) {
    const bad = sim.houses.map((h, idx) => ({ h, idx })).filter((o) => o.h.damaged);
    if (bad.length) {
      bad.sort((a, b) => (b.h.damageMetric || 0) - (a.h.damageMetric || 0));
      const worst = bad[0];
      const cause = worst.h.damageCause || 'slide';
      return {
        key: cause === 'debris' ? 'diag.debris' : cause === 'flood' ? 'diag.flood' : 'diag.slide',
        n: worst.idx + 1, x: worst.h.x, y: worst.h.y, cause, metric: worst.h.damageMetric || 0,
      };
    }
  }
  return { key: 'diag.pass', x: null, y: null };
}

export function baselineKey(sim) {
  return [sim.scenario.id, sim.landformId, sim.seed, sim.rain, sim.soil, sim.soilZ,
    sim.baseVeg, sim.duneKind || 'barchan'].join('|');
}

export function getCachedBaseline(sim) {
  return BASELINE_CACHE.get(baselineKey(sim)) || null;
}

// prefetchBaseline：后台空闲时运行一次零干预基准并缓存，结算时直接取用。
export function prefetchBaseline(sim, cb) {
  const key = baselineKey(sim);
  if (BASELINE_CACHE.has(key)) {
    if (cb) cb(BASELINE_CACHE.get(key));
    return;
  }
  if (BASELINE_PENDING.has(key)) {
    if (cb) BASELINE_PENDING.get(key).push(cb);
    return;
  }
  BASELINE_PENDING.set(key, cb ? [cb] : []);
  const opts = {
    landformId: sim.landformId, seed: sim.seed, soil: sim.soil, soilZ: sim.soilZ,
    baseVeg: sim.baseVeg, duneKind: sim.duneKind, forbidSidePeak: sim.forbidSidePeak,
  };
  const run = () => {
    if (!BASELINE_CACHE.has(key)) {
      const base = createSimulation(sim.scenario, opts);
      startStorm(base);
      while (base.running) step(base);
      BASELINE_CACHE.set(key, finish(base));
    }
    const cbs = BASELINE_PENDING.get(key) || [];
    BASELINE_PENDING.delete(key);
    for (const f of cbs) f(BASELINE_CACHE.get(key));
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1200 });
  else setTimeout(run, 0);
}

// gradeResult：综合评级 S/A/B/C 与 0–3 星。
export function gradeResult(result, budgetLeft, budgetMax) {
  const remain = Number.isFinite(budgetMax) && budgetMax > 0 ? budgetLeft / budgetMax : 1;
  if (result.damaged === 0 && remain >= 0.2) return { grade: 'S', stars: 3 };
  if (result.damagePct <= 15) return { grade: 'A', stars: result.damaged === 0 ? 2 : 1 };
  if (result.damagePct <= 40) return { grade: 'B', stars: 1 };
  return { grade: 'C', stars: 0 };
}

function loadBadges() {
  if (!badgeState) badgeState = readJSON(BADGE_KEY, {}) || {};
  return badgeState;
}
function unlock(id) {
  const m = loadBadges();
  if (m[id]) return false;
  m[id] = true;
  writeJSON(BADGE_KEY, m);
  return true;
}
export function getBadges() {
  const m = loadBadges();
  return BADGES.filter((b) => m[b]);
}
export function awardBadges(result, budgetLeft, budgetMax, baseline) {
  const got = [];
  const remain = Number.isFinite(budgetMax) && budgetMax > 0 ? budgetLeft / budgetMax : 1;
  const works = result.works || { forest: 0 };
  const add = (id) => { if (unlock(id)) got.push(id); };
  if (result.total > 0 && result.damaged === 0) add('zero_loss');
  if (result.damaged === 0 && works.forest >= 6) add('eco_first');
  if (result.damaged === 0 && (result.relocated || 0) > 0) add('precise_relocate');
  if (result.damaged === 0 && remain >= 0.5) add('frugal');
  if (baseline && baseline.damaged > 0 && result.damaged === 0) add('turnaround');
  const m = loadBadges();
  if (BADGES.slice(0, 5).every((b) => m[b])) add('master');
  return got;
}
export function markLandformVisited(id) {
  const list = readJSON(VISIT_KEY, []) || [];
  if (!list.includes(id)) {
    list.push(id);
    writeJSON(VISIT_KEY, list);
  }
  return list.length;
}
export function visitedCount() {
  return (readJSON(VISIT_KEY, []) || []).length;
}

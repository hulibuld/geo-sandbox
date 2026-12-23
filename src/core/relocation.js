// src/core/relocation.js —— 真实异地搬迁：房屋数据模型、选址安全预评估、整村排布与撤销恢复。
import { placeVillage } from './scenarios.js';
import { channelFields } from './physics/debris.core.js';
import { FOS_STABLE } from './physics/fos.core.js';
import { BRUSHES } from './intervention.js';

export const RELOCATE_COST = BRUSHES.evacuate.cost;
export const SITE_SAFE_DEG = 25;
export const SITE_DANGER_DEG = 32;

export function createHouses(grid, spec, waterLevel = null) {
  const picked = placeVillage(grid, spec, waterLevel);
  return picked.map((p, idx) => ({
    id: idx + 1,
    origI: p.i, origJ: p.j,
    i: p.i, j: p.j, k: p.k, x: p.x, y: p.y,
    relocated: false,
    evacuated: false,
    damaged: false,
    damageCause: 'none',
    damageMetric: 0,
    deposit: 0,
    peakWaterDepth: 0,
    minFos: Infinity,
  }));
}

export function snapshotHouses(houses) {
  return houses.map((h) => ({
    id: h.id, origI: h.origI, origJ: h.origJ, i: h.i, j: h.j, k: h.k, x: h.x, y: h.y,
    relocated: h.relocated, evacuated: h.evacuated, damaged: h.damaged,
    damageCause: h.damageCause, damageMetric: h.damageMetric,
    deposit: h.deposit, peakWaterDepth: h.peakWaterDepth, minFos: h.minFos,
  }));
}

export function restoreHouses(houses, snap) {
  if (snap.length < houses.length) houses.length = snap.length;
  for (let idx = 0; idx < snap.length; idx++) {
    const s = snap[idx];
    if (!s) continue;
    if (idx < houses.length) Object.assign(houses[idx], s);
    else houses.push({ ...s });
  }
}

// 沟道距离场缓存：按栅格对象身份缓存，避免每次鼠标移动都重算填洼。
function channelDistance(sim) {
  const grid = sim.workGrid || sim.grid;
  if (sim._siteCache && sim._siteCache.grid === grid) return sim._siteCache;
  const fields = channelFields(grid);
  const N = grid.N;
  const total = N * N;
  const dist = new Int32Array(total).fill(99);
  const queue = [];
  for (let k = 0; k < total; k++) {
    if (fields.channel[k]) { dist[k] = 0; queue.push(k); }
  }
  for (let qi = 0; qi < queue.length; qi++) {
    const k = queue[qi];
    const d = dist[k];
    if (d >= 2) continue;
    const i = k % N;
    const j = (k / N) | 0;
    const nb = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
    for (const [ni, nj] of nb) {
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const nk = nj * N + ni;
      if (dist[nk] > d + 1) { dist[nk] = d + 1; queue.push(nk); }
    }
  }
  sim._siteCache = { grid, dist };
  return sim._siteCache;
}

// evaluateRelocationSite：三色安全环与原因列表（安全 / 警戒 / 高危，高危允许落子）。
export function evaluateRelocationSite(sim, i, j) {
  const grid = sim.workGrid || sim.grid;
  const N = grid.N;
  const ci = Math.max(0, Math.min(N - 1, i | 0));
  const cj = Math.max(0, Math.min(N - 1, j | 0));
  const k = cj * N + ci;
  const fos = sim.physics && sim.physics.fos ? sim.physics.fos[k] : 99;
  const slope = grid.slopeDeg(ci, cj);
  const dist = channelDistance(sim).dist[k];
  const onChannel = dist === 0;
  const water = sim.built && sim.built.waterLevel != null ? sim.built.waterLevel : null;
  const aboveWater = water == null || grid.data[k] > water + 1;
  const reasons = [];
  let danger = false;
  let warn = false;
  if (fos < 1.0) { danger = true; reasons.push('fos'); }
  else if (fos < FOS_STABLE) { warn = true; reasons.push('fos'); }
  if (slope > SITE_DANGER_DEG) { danger = true; reasons.push('slope'); }
  else if (slope > SITE_SAFE_DEG) { warn = true; reasons.push('slope'); }
  if (onChannel) { danger = true; reasons.push('channel'); }
  else if (dist <= 2) { warn = true; reasons.push('channel'); }
  if (!aboveWater) { danger = true; reasons.push('water'); }
  return {
    k, i: ci, j: cj, fos, slope, distChannel: dist, onChannel, aboveWater,
    level: danger ? 'danger' : warn ? 'warn' : 'safe',
    reasons,
  };
}

// arrangeSites：以 (ci, cj) 为中心在 R=2–4 格内按最缓坡防重叠排布 count 个新址。
export function arrangeSites(sim, count, ci, cj) {
  const grid = sim.workGrid || sim.grid;
  const N = grid.N;
  const { dist } = channelDistance(sim);
  const out = [];
  const used = new Set();
  const cands = [];
  const push = (i, j, ring) => {
    if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) return;
    const k = j * N + i;
    cands.push({ k, i, j, ring, slope: grid.slopeDeg(i, j), ch: dist[k] });
  };
  push(ci, cj, 0);
  for (let ring = 1; ring <= 4; ring++) {
    for (let dj = -ring; dj <= ring; dj++) {
      for (let di = -ring; di <= ring; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== ring) continue;
        push(ci + di, cj + dj, ring);
      }
    }
  }
  cands.sort((a, b) => (a.ch > 0 ? 0 : 1) - (b.ch > 0 ? 0 : 1)
    || a.ring - b.ring || a.slope - b.slope || a.k - b.k);
  for (const c of cands) {
    if (out.length >= count) break;
    if (used.has(c.k)) continue;
    let clash = false;
    for (const u of used) {
      if (Math.hypot((u % N) - c.i, ((u / N) | 0) - c.j) < 1.5) { clash = true; break; }
    }
    if (clash) continue;
    used.add(c.k);
    out.push(c);
  }
  return out;
}

// relocateHouses：扣分 3×户数并把民居搬到新址；整村搬迁自动在周边排布。
export function relocateHouses(sim, houseIdxs, ci, cj) {
  const idxs = houseIdxs.filter((idx) => sim.houses[idx] && !sim.houses[idx].relocated);
  if (!idxs.length) return { ok: false, reason: 'none' };
  const cost = RELOCATE_COST * idxs.length;
  if (sim.budget < cost) return { ok: false, reason: 'budget' };
  const sites = arrangeSites(sim, idxs.length, ci, cj);
  if (!sites.length) return { ok: false, reason: 'none' };
  const N = sim.grid.N;
  let moved = 0;
  for (let n = 0; n < idxs.length && n < sites.length; n++) {
    const h = sim.houses[idxs[n]];
    const s = sites[n];
    h.i = s.i;
    h.j = s.j;
    h.k = s.j * N + s.i;
    const [wx, wy] = sim.grid.toWorld(s.i, s.j);
    h.x = wx;
    h.y = wy;
    h.relocated = true;
    h.evacuated = true;
    h.damaged = false;
    h.damageCause = 'none';
    h.damageMetric = 0;
    h.deposit = 0;
    h.peakWaterDepth = 0;
    h.minFos = Infinity;
    moved++;
  }
  sim.budget -= cost;
  sim.version++;
  return { ok: true, cost, count: moved, sites, level: evaluateRelocationSite(sim, ci, cj).level };
}

export function unrelocateHouses(sim, houseIdxs) {
  const N = sim.grid.N;
  let n = 0;
  for (const idx of houseIdxs) {
    const h = sim.houses[idx];
    if (!h || !h.relocated) continue;
    h.i = h.origI;
    h.j = h.origJ;
    h.k = h.j * N + h.i;
    const [wx, wy] = sim.grid.toWorld(h.i, h.j);
    h.x = wx;
    h.y = wy;
    h.relocated = false;
    h.evacuated = false;
    n++;
  }
  if (n) sim.version++;
  return n;
}

// houseSummary：原址完好 / 异地新址 / 已受损 三态计数（受损优先）。
export function houseSummary(houses) {
  let origSafe = 0;
  let relocated = 0;
  let damaged = 0;
  for (const h of houses) {
    if (h.damaged) damaged++;
    else if (h.relocated) relocated++;
    else origSafe++;
  }
  return { total: houses.length, origSafe, relocated, damaged };
}

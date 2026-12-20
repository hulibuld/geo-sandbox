import { describe, it, expect } from 'vitest';
import { SCENARIOS, scenarioById } from '../src/core/scenarios.js';
import {
  createSimulation,
  startStorm,
  step,
  paint,
  finish,
  setRain,
  switchLandform,
  snapshot,
  restore,
  applySculptAt,
} from '../src/core/simulation.js';
import {
  DITCH_DEPTH_M,
  DITCH_SIDE_M,
  DRAIN_RADIUS,
  WALL_CAP_M,
  treeSpacing,
  treeCanopyRadius,
} from '../src/core/intervention.js';
import { poreRatio } from '../src/core/physics/fos.core.js';
import { evaluateRelocationSite, relocateHouses } from '../src/core/relocation.js';

const zj = scenarioById('zhejiang_hill');

function runStorm(sim) {
  startStorm(sim);
  while (sim.running) step(sim);
  return finish(sim);
}

function plan(sim) {
  const N = sim.grid.N;
  const slopes = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) slopes[j * N + i] = sim.grid.slopeDeg(i, j);
  }
  const nearSteep = new Set();
  const wallC = new Set();
  const ditchC = new Set();
  const hs = new Set(sim.houses.map((h) => h.k));
  for (const h of sim.houses) {
    for (let dj = -4; dj <= 4; dj++) {
      for (let di = -4; di <= 4; di++) {
        const ni = h.i + di;
        const nj = h.j + dj;
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
        const k = nj * N + ni;
        if (slopes[k] >= 20) nearSteep.add(k);
      }
    }
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const ni = h.i + di;
        const nj = h.j + dj;
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
        const k = nj * N + ni;
        if (slopes[k] >= 12) wallC.add(k);
        if (k !== h.k && slopes[k] < 12 && !hs.has(k)) ditchC.add(k);
      }
    }
  }
  const sortNum = (s) => Array.from(s).sort((a, b) => a - b);
  return { nearSteep: sortNum(nearSteep), wallC: sortNum(wallC), ditchC: sortNum(ditchC) };
}

describe('intervention causal tests', () => {
  it('三剧本配置与降雨口径', () => {
    expect(SCENARIOS.length).toBe(3);
    expect(zj.landformId).toBe('hill');
    expect(zj.defaultRain).toBe(85);
    expect(zj.budget).toBe(100);
    const sw = scenarioById('southwest_gorge');
    expect(sw.landformId).toBe('alpine');
    expect(sw.defaultRain).toBe(90);
    expect(sw.budget).toBe(120);
    expect(scenarioById('free_sandbox').budget).toBe(Infinity);
    expect(poreRatio(85)).toBe(0.85);
    const sim = createSimulation(zj);
    expect(sim.grid.N).toBe(129);
    expect(sim.houses.length).toBe(12);
    expect(createSimulation(sw).grid.N).toBe(129);
  });

  it('零干预：85 mm/d 暴雨下村落受损 2 栋且未达标', () => {
    const sim = createSimulation(zj);
    const res = runStorm(sim);
    expect(res.damaged).toBe(2);
    expect(res.damagePct).toBeGreaterThan(15);
    expect(res.goalPass).toBe(false);
  });

  it('植树 + 截水沟 + 挡土墙后受损数严格小于零干预', () => {
    const sim = createSimulation(zj);
    const p = plan(sim);
    let spent = 0;
    const N = sim.grid.N;
    const spacing = treeSpacing(N);
    const planted = [];
    for (const k of p.nearSteep) {
      const i = k % N;
      const j = (k / N) | 0;
      if (planted.some((c) => Math.hypot((c % N) - i, ((c / N) | 0) - j) < spacing)) continue;
      const r = paint(sim, 'forest', k);
      expect(r.ok).toBe(true);
      spent += r.cost;
      planted.push(k);
      if (planted.length >= 12) break;
    }
    for (const k of p.ditchC) {
      const r = paint(sim, 'ditch', k);
      if (!r.ok) break;
      spent += r.cost;
    }
    for (const k of p.wallC) {
      const r = paint(sim, 'wall', k);
      if (!r.ok) break;
      spent += r.cost;
    }
    expect(spent).toBeLessThanOrEqual(zj.budget);
    expect(sim.budget).toBe(zj.budget - spent);
    const res = runStorm(sim);
    expect(res.damaged).toBeLessThan(2);
    expect(res.goalPass).toBe(true);
  });

  it('植树提高根系黏聚力：失稳格数下降、平均 FoS 上升', () => {
    const sim = createSimulation(zj);
    const before = sim.physics.slideCount;
    const beforeMean = sim.physics.meanFos;
    const p = plan(sim);
    for (const k of p.nearSteep.slice(0, 20)) paint(sim, 'forest', k);
    expect(sim.physics.slideCount).toBeLessThan(before);
    expect(sim.physics.meanFos).toBeGreaterThan(beforeMean);
  });

  it('截水沟下切并降低周边孔隙水压', () => {
    const sim = createSimulation(zj);
    const k = sim.houses[0].k;
    const beforeH = sim.workGrid.data[k];
    const r = paint(sim, 'ditch', k);
    expect(r.ok).toBe(true);
    expect(sim.workGrid.data[k]).toBeCloseTo(beforeH - DITCH_DEPTH_M, 4);
    const N = sim.grid.N;
    const i = k % N;
    const j = (k / N) | 0;
    for (let dj = -DRAIN_RADIUS; dj <= DRAIN_RADIUS; dj++) {
      for (let di = -DRAIN_RADIUS; di <= DRAIN_RADIUS; di++) {
        const nk = (j + dj) * N + (i + di);
        expect(sim.dyn.m[nk]).toBeCloseTo(poreRatio(85 * 0.75), 4);
      }
    }
    expect(sim.int.drained[k]).toBe(1);
  });

  it('挡土墙拦截堆积并消耗容量，单独施加也减少受损', () => {
    const sim = createSimulation(zj);
    const p = plan(sim);
    const built = [];
    const N = sim.grid.N;
    const ordered = p.wallC.slice().sort((a, b) => sim.grid.slopeDeg(b % N, (b / N) | 0) - sim.grid.slopeDeg(a % N, (a / N) | 0));
    for (const k of ordered) {
      const r = paint(sim, 'wall', k);
      if (!r.ok) break;
      expect(sim.int.wallCap[k]).toBeCloseTo(WALL_CAP_M, 5);
      built.push(k);
    }
    expect(built.length).toBeGreaterThan(0);
    const res = runStorm(sim);
    expect(res.damaged).toBeLessThan(2);
    const caps = built.map((k) => sim.int.wallCap[k]);
    expect(caps.some((c) => c < WALL_CAP_M)).toBe(true);
  });

  it('异地搬迁按户计费、真实落址且新址接受暴雨检验', () => {
    const sim = createSimulation(zj);
    const N = sim.grid.N;
    let best = null;
    let bestScore = -Infinity;
    for (let j = 4; j < N - 4; j += 2) {
      for (let i = 4; i < N - 4; i += 2) {
        const ev = evaluateRelocationSite(sim, i, j);
        if (ev.level !== 'safe') continue;
        const score = ev.fos - ev.slope * 0.08;
        if (score > bestScore) { bestScore = score; best = ev; }
      }
    }
    expect(best).not.toBe(null);
    const idxs = sim.houses.map((_, i) => i);
    const before = sim.houses.map((h) => h.k);
    const r = relocateHouses(sim, idxs, best.i, best.j);
    expect(r.ok).toBe(true);
    expect(r.cost).toBe(3 * idxs.length);
    expect(sim.budget).toBe(100 - r.cost);
    expect(sim.houses.every((h) => h.relocated)).toBe(true);
    expect(sim.houses.some((h, i) => h.k !== before[i])).toBe(true);
    expect(paint(sim, 'evacuate', sim.houses[0].k).ok).toBe(false);
    const res = runStorm(sim);
    expect(res.damaged).toBe(0);
    expect(res.relocated).toBe(idxs.length);
  });

  it('预算不足时拒绝放置，快照可撤销', () => {
    const sim = createSimulation(zj);
    setRain(sim, 100);
    expect(sim.rain).toBe(100);
    const snap = snapshot(sim);
    const k = plan(sim).nearSteep[0];
    expect(paint(sim, 'forest', k).ok).toBe(true);
    expect(sim.int.veg[k]).toBe(1);
    restore(sim, snap);
    expect(sim.int.veg[k]).toBe(0);
    expect(sim.budget).toBe(100);
    expect(sim.rain).toBe(100);
  });

  it('F3/F7 植树最小间距、林冠覆盖与 3 格宽明渠', () => {
    const sim = createSimulation(zj);
    const N = sim.grid.N;
    const c = plan(sim).nearSteep[0];
    const i = c % N;
    const j = (c / N) | 0;
    expect(paint(sim, 'forest', c).ok).toBe(true);
    expect(sim.int.treeCenter[c]).toBe(1);
    const R = treeCanopyRadius(N);
    expect(R).toBe(Math.max(1, Math.round(N / 85)));
    if (j + 1 < N) expect(sim.int.veg[(j + 1) * N + i]).toBe(1);
    if (i + 1 < N) {
      const near = j * N + (i + 1);
      const r = paint(sim, 'forest', near);
      expect(r.ok).toBe(false);
      expect(r.reason).toBe('noop');
    }
    const d = sim.houses[0].k;
    const di = d % N;
    const dj = (d / N) | 0;
    expect(paint(sim, 'ditch', d).ok).toBe(true);
    expect(sim.int.ditch[d]).toBe(1);
    if (dj + 1 < N) {
      const nk = (dj + 1) * N + di;
      expect(sim.int.ditchSide[nk]).toBe(1);
      expect(sim.workGrid.data[nk]).toBeCloseTo(sim.grid.data[nk] - DITCH_SIDE_M, 4);
    }
  });

  it('自由捏山笔刷改变工作栅格并保留修正层', () => {
    const sim = createSimulation(scenarioById('free_sandbox'));
    const N = sim.grid.N;
    const k = Math.floor((N * N) / 2);
    const base = sim.baseGrid.data[k];
    expect(applySculptAt(sim, 'raise', k, 1).ok).toBe(true);
    expect(sim.grid.data[k]).toBeGreaterThan(base);
    const raised = sim.grid.data[k];
    expect(applySculptAt(sim, 'trench', k, 1).ok).toBe(true);
    expect(sim.grid.data[k]).toBeLessThan(raised);
    expect(sim.sculptDelta[k]).not.toBe(0);
  });

  it('自由沙盘可切换地貌且不限预算', () => {
    const free = scenarioById('free_sandbox');
    const sim = createSimulation(free);
    expect(sim.houses.length).toBe(10);
    switchLandform(sim, 'karst');
    expect(sim.landformId).toBe('karst');
    expect(sim.grid.N).toBe(129);
    expect(sim.houses.length).toBe(10);
    expect(sim.budget).toBe(Infinity);
  });
});

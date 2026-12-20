import { describe, it, expect } from 'vitest';
import {
  buildScenarioGrid, scenarioById, FREE_LANDFORMS, PART_PRESETS, DUNE_KINDS,
  LANDFORM_DEFAULTS, resolveSafeVolcanoSeed, defaultVEFor,
} from '../src/core/scenarios.js';
import { volcanoLayout } from '../src/core/physics/terrain.core.js';
import { poreRatio, rootCohesion } from '../src/core/physics/fos.core.js';
import {
  createSimulation, startStorm, step, finish, setRain, setSoil, setWeather, paint,
  switchLandform, snapshot, restore, applySculptAt, runErosionStep, advanceErosionAnim,
} from '../src/core/simulation.js';
import { evaluateRelocationSite, relocateHouses } from '../src/core/relocation.js';
import { buildSnapshot, applySnapshot, encodeSnapshot, decodeSnapshot, readHashSnapshot } from '../src/core/snapshot.js';
import { buildContourSvg, buildReportHtml } from '../src/core/reportExport.js';
import { prefetchBaseline, getCachedBaseline, gradeResult, awardBadges, baselineKey } from '../src/core/assessment.js';
import { weatherSummary, thresholdData, boreholeData, measureTwoPoints, slopeAspect, catchmentM2 } from '../src/core/geoAnalysis.js';

const zj = scenarioById('zhejiang_hill');
const sw = scenarioById('southwest_gorge');
const free = scenarioById('free_sandbox');

function runStorm(sim) {
  startStorm(sim);
  while (sim.running) step(sim);
  return finish(sim);
}

describe('V5 地貌与沙盘', () => {
  it('7 大地貌 + 7 部位预设全部可构建，高程非退化，火山种子过滤无侧锥', () => {
    const ids = [...FREE_LANDFORMS.map((l) => l.id), ...PART_PRESETS.map((p) => p.id)];
    expect(ids.length).toBe(14);
    for (const id of ids) {
      const r = buildScenarioGrid(free, id, undefined, { duneKind: 'barchan', forbidSidePeak: true });
      expect(r.grid.N, id).toBeGreaterThanOrEqual(129);
      expect(r.grid.max - r.grid.min, id).toBeGreaterThan(5);
      expect(defaultVEFor(id), id).toBeGreaterThanOrEqual(1);
      if (id === 'volcano') expect(volcanoLayout(r.seed).side).toBe(null);
    }
    expect(resolveSafeVolcanoSeed(202605)).toBe(202606);
    expect(volcanoLayout(resolveSafeVolcanoSeed(202605)).side).toBe(null);
    expect(Object.keys(LANDFORM_DEFAULTS).length).toBe(7);
  });

  it('3 种沙丘子型可切换且形态不同', () => {
    expect(DUNE_KINDS.length).toBe(3);
    const sig = DUNE_KINDS.map((k) => {
      const r = buildScenarioGrid(free, 'dune', 71, { duneKind: k.id });
      let sum = 0;
      for (let i = 0; i < r.grid.data.length; i += 97) sum += r.grid.data[i];
      return Math.round(sum * 100);
    });
    expect(new Set(sig).size).toBe(3);
  });

  it('4 种捏山笔刷改变栅格，撤销恢复原状', () => {
    const sim = createSimulation(free, { landformId: 'plain' });
    const N = sim.grid.N;
    const k = Math.floor(N * N / 2);
    const base = sim.baseGrid.data[k];
    const snap = snapshot(sim);
    expect(applySculptAt(sim, 'raise', k, 1).ok).toBe(true);
    const raised = sim.grid.data[k];
    expect(raised).toBeGreaterThan(base);
    expect(applySculptAt(sim, 'trench', k, 0).ok).toBe(true);
    expect(sim.grid.data[k]).toBeLessThan(raised);
    expect(applySculptAt(sim, 'lower', k + 5, 0).ok).toBe(true);
    expect(applySculptAt(sim, 'smooth', k, 2).ok).toBe(true);
    expect(sim.sculptDelta[k]).not.toBe(0);
    restore(sim, snap);
    expect(sim.sculptDelta[k]).toBe(0);
    expect(sim.grid.data[k]).toBeCloseTo(base, 5);
  });

  it('流水侵蚀演进：下切集中在沟道，动画逼近后归位，撤销清零', () => {
    const sim = createSimulation(free, { landformId: 'alpine' });
    const snap = snapshot(sim);
    const before = sim.grid.data.slice();
    const res = runErosionStep(sim);
    expect(res.ok).toBe(true);
    expect(res.stepMax).toBeGreaterThan(0.01);
    let incised = 0;
    let maxDrop = 0;
    for (let k = 0; k < sim.erosion.target.length; k++) {
      if (sim.erosion.target[k] > 0) incised++;
      if (sim.erosion.target[k] > maxDrop) maxDrop = sim.erosion.target[k];
    }
    expect(incised).toBeGreaterThan(5);
    expect(maxDrop).toBeLessThanOrEqual(42.0001);
    let guard = 0;
    while (sim.erosion.animating && guard++ < 200) advanceErosionAnim(sim, 60);
    expect(sim.erosion.animating).toBe(false);
    expect(sim.erosion.shown[maxDrop > 0 ? sim.erosion.target.indexOf(maxDrop) : 0]).toBeCloseTo(maxDrop, 4);
    restore(sim, snap);
    let sum = 0;
    for (let k = 0; k < sim.erosion.target.length; k++) sum += sim.erosion.target[k];
    expect(sum).toBe(0);
    let diff = 0;
    for (let k = 0; k < before.length; k++) diff += Math.abs(sim.grid.data[k] - before[k]);
    expect(diff).toBeLessThan(1e-3);
  });
});

describe('V5 搬迁闭环', () => {
  it('选址评估三色齐全，安全新址暴雨后零受损', () => {
    const sim = createSimulation(zj);
    const N = sim.grid.N;
    const levels = new Set();
    let best = null;
    let bestScore = -Infinity;
    for (let j = 3; j < N - 3; j += 2) {
      for (let i = 3; i < N - 3; i += 2) {
        const ev = evaluateRelocationSite(sim, i, j);
        levels.add(ev.level);
        if (ev.level === 'safe' && ev.fos - ev.slope * 0.08 > bestScore) {
          bestScore = ev.fos - ev.slope * 0.08;
          best = ev;
        }
      }
    }
    expect(levels.has('safe')).toBe(true);
    expect(levels.has('danger')).toBe(true);
    expect(best).not.toBe(null);
    const idxs = sim.houses.map((_, i) => i);
    const r = relocateHouses(sim, idxs, best.i, best.j);
    expect(r.ok).toBe(true);
    expect(r.cost).toBe(3 * idxs.length);
    const res = runStorm(sim);
    expect(res.damaged).toBe(0);
    expect(res.relocated).toBe(idxs.length);
  });

  it('迁入沟道高危新址，暴雨中依然受损', () => {
    const sim = createSimulation(sw);
    const N = sim.grid.N;
    let dangerCell = null;
    for (let j = 3; j < N - 3 && !dangerCell; j++) {
      for (let i = 3; i < N - 3; i++) {
        const ev = evaluateRelocationSite(sim, i, j);
        if (ev.level === 'danger' && ev.onChannel) { dangerCell = ev; break; }
      }
    }
    expect(dangerCell).not.toBe(null);
    const before = sim.houses[0].k;
    const r = relocateHouses(sim, [0], dangerCell.i, dangerCell.j);
    expect(r.ok).toBe(true);
    expect(sim.houses[0].relocated).toBe(true);
    expect(sim.houses[0].k).not.toBe(before);
    const res = runStorm(sim);
    const h0 = res.houses[0];
    expect(h0.damaged).toBe(true);
    expect(['debris', 'slide', 'flood']).toContain(h0.damageCause);
  });

  it('预算不足拒绝搬迁，整村搬迁扣分正确', () => {
    const sim = createSimulation(zj);
    sim.budget = 2;
    const r = relocateHouses(sim, [0], 10, 10);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('budget');
    expect(sim.houses[0].relocated).toBe(false);
    sim.budget = 100;
    const r2 = relocateHouses(sim, [0, 1, 2], 20, 20);
    expect(r2.ok).toBe(true);
    expect(r2.cost).toBe(9);
    expect(sim.houses.slice(0, 3).every((h) => h.relocated)).toBe(true);
  });
});

describe('V5 气象、阈值与勘察', () => {
  it('焚风、气温直减率、迎风背风降水与 FoS 口径', () => {
    const sim = createSimulation(free, { landformId: 'alpine', windDirDeg: 270, windSpeed: 8, t0: 20 });
    const ws = weatherSummary(sim);
    expect(ws.summitTemp).toBeCloseTo(20 - 6.5 * sim.grid.max / 1000, 4);
    expect(ws.maxDelta).toBeGreaterThan(0);
    expect(ws.meanPrecipWindward).toBeGreaterThan(ws.meanPrecipLeeward);
    expect(poreRatio(85)).toBe(0.85);
    expect(rootCohesion(1)).toBe(15);
    setWeather(sim, { t0: 30 });
    expect(sim.weather.t0).toBe(30);
    expect(weatherSummary(sim).summitTemp).toBeCloseTo(30 - 6.5 * sim.grid.max / 1000, 4);
  });

  it('泥石流四要素与阈值聚合：高山峡谷适用、浙江不适用', () => {
    const swSim = createSimulation(sw);
    const td = thresholdData(swSim);
    expect(td.debris.applicable).toBe(true);
    expect(td.debris.rainCrit).not.toBe(null);
    expect(td.debris.tauC).toBeGreaterThan(0);
    expect(td.fos.rootMax).toBe(15);
    const zjSim = createSimulation(zj);
    expect(thresholdData(zjSim).debris.applicable).toBe(false);
    const bogus = thresholdData(zjSim);
    expect(bogus.houses.length).toBe(12);
  });

  it('测距、坡向、汇水与钻孔参数口径正确', () => {
    const sim = createSimulation(zj);
    const grid = sim.grid;
    const m = measureTwoPoints(grid, [-0.5, -0.2], [0.5, 0.3]);
    expect(m.horizontal).toBeGreaterThan(1000);
    expect(m.surface).toBeGreaterThanOrEqual(m.horizontal);
    expect(Math.abs(m.slopeDeg)).toBeLessThan(60);
    const sa = slopeAspect(grid, 10, 10);
    expect(sa.slope).toBeGreaterThanOrEqual(0);
    expect(sa.aspect).toBeGreaterThanOrEqual(0);
    expect(sa.aspect).toBeLessThan(360);
    expect(catchmentM2(grid, 100)).toBeGreaterThan(0);
    const bh = boreholeData(sim, 20, 20);
    expect(bh.waterDepthM).toBeGreaterThanOrEqual(0);
    expect(bh.cohesion).toBeCloseTo(20, 4);
    setRain(sim, 50);
    const bh50 = boreholeData(sim, 20, 20);
    expect(bh50.waterDepthM).toBeGreaterThan(bh.waterDepthM);
  });
});

describe('V5 快照、基线、导出与评分', () => {
  it('JSON 快照往返：工程数组、房屋坐标与核心参数 100% 一致', () => {
    const sim = createSimulation(free, { landformId: 'karst', seed: 202604 });
    switchLandform(sim, 'karst', 202604);
    setRain(sim, 65);
    setSoil(sim, 'clay', 3.2);
    setWeather(sim, { windDirDeg: 120, windSpeed: 9, t0: 24 });
    sim.budget = 80;
    const N = sim.grid.N;
    const cells = [];
    for (let j = 0; j < N; j += 6) {
      for (let i = 0; i < N; i += 6) cells.push(j * N + i);
    }
    let added = 0;
    for (const k of cells) {
      if (added >= 4) break;
      if (paint(sim, 'forest', k).ok) added++;
    }
    expect(paint(sim, 'ditch', cells[10]).ok).toBe(true);
    expect(paint(sim, 'wall', cells[12]).ok).toBe(true);
    const ev = evaluateRelocationSite(sim, 40, 40);
    const rl = relocateHouses(sim, [0, 1], ev.i, ev.j);
    expect(rl.ok).toBe(true);
    const state = { profile: { a: [-0.6, -0.3], b: [0.5, 0.4] } };
    const snap = buildSnapshot(sim, state);
    const code = encodeSnapshot(snap);
    expect(readHashSnapshot(`#s=${code}`)).toEqual(snap);
    const sim2 = createSimulation(free);
    expect(applySnapshot(sim2, decodeSnapshot(code))).toBe(true);
    const snap2 = buildSnapshot(sim2, state);
    expect(snap2.landformId).toBe(snap.landformId);
    expect(snap2.seed).toBe(snap.seed);
    expect(snap2.rain).toBe(snap.rain);
    expect(snap2.soil).toBe(snap.soil);
    expect(snap2.soilZ).toBe(snap.soilZ);
    expect(snap2.weather).toEqual(snap.weather);
    expect(snap2.budget).toBe(snap.budget);
    expect(snap2.trees).toEqual(snap.trees);
    expect(snap2.ditches).toEqual(snap.ditches);
    expect(snap2.walls).toEqual(snap.walls);
    expect(snap2.houses).toEqual(snap.houses);
  });

  it('异步零干预基线缓存命中且数值与同步基线一致', async () => {
    const sim = createSimulation(zj);
    const key = baselineKey(sim);
    expect(getCachedBaseline(sim)).toBe(null);
    const base = await new Promise((resolve) => prefetchBaseline(sim, resolve));
    expect(base.damaged).toBe(2);
    expect(getCachedBaseline(sim)).toBe(base);
    const again = await new Promise((resolve) => prefetchBaseline(sim, resolve));
    expect(again).toBe(base);
    expect(baselineKey(createSimulation(zj))).toBe(key);
  });

  it('等高线 SVG 与 HTML 实验报告可离线生成', () => {
    const sim = createSimulation(zj);
    const svg = buildContourSvg(sim, { profile: { a: [-0.7, -0.3], b: [0.7, 0.3] } });
    expect(svg).toContain('<svg');
    expect(svg).toContain('<path');
    expect(svg).toContain('>A</text>');
    const res = runStorm(sim);
    const g = gradeResult(res, res.budgetLeft, res.budgetMax);
    const html = buildReportHtml({
      title: '地质灾害推演实验报告', sub: 'test', dateStr: '2026-12-20', result: res, grade: g,
      badges: ['zero_loss'], baseline: { damaged: 2, slideVolumeM3: 1 }, contourSvg: svg, profileSvg: '<svg></svg>',
      questions: ['q1', 'q2', 'q3'], causeName: (c) => c, badgeName: (b) => b,
    });
    expect(html).toContain('<html');
    expect(html).toContain('地质灾害推演实验报告');
    expect(html).toContain('q3');
  });

  it('评级与勋章：零损高效益 S 级三星并解锁零损卫士', () => {
    const g = gradeResult({ damaged: 0, damagePct: 0 }, 80, 100);
    expect(g.grade).toBe('S');
    expect(g.stars).toBe(3);
    expect(gradeResult({ damaged: 2, damagePct: 16.7 }, 50, 100).grade).toBe('B');
    expect(gradeResult({ damaged: 6, damagePct: 50 }, 50, 100).grade).toBe('C');
    const got = awardBadges({ damaged: 0, total: 12, damagePct: 0, relocated: 2, works: { forest: 6 } }, 60, 100, { damaged: 2 });
    expect(got).toContain('zero_loss');
    expect(got).toContain('eco_first');
    expect(got).toContain('precise_relocate');
    expect(got).toContain('frugal');
    expect(got).toContain('turnaround');
  });
});

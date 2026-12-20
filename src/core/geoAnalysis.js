// src/core/geoAnalysis.js —— 坡度/坡向/流域集水区/气温/降水/焚风/两点测距/钻孔柱状/阈值聚合。
import { d8Flow, sampleLine, contourSegments } from './physics/core.js';
import { weatherStats, summitTemp } from './physics/weather.core.js';
import { poreRatio, rootCohesion, soilPhiDeg, FOS_STABLE } from './physics/fos.core.js';
import {
  channelFields, supplyArea, evaluate, DEMO, flowDischarge, flowDepth, bedShear, criticalShear,
} from './physics/debris.core.js';
import { effectiveSource, effectiveSourceRain } from './intervention.js';
import { partLabelsFor } from './physics/terrain.core.js';
import { weatherFields } from './simulation.js';

const DEG = 180 / Math.PI;
let accCache = { grid: null, acc: null };
let diagCache = { grid: null, data: null };

// slopeAspect：中央差分坡度（度）与坡向（下坡方位角，正北为 0°，顺时针）。
export function slopeAspect(grid, i, j) {
  const N = grid.N;
  const i0 = i > 0 ? i - 1 : 0;
  const i1 = i < N - 1 ? i + 1 : N - 1;
  const j0 = j > 0 ? j - 1 : 0;
  const j1 = j < N - 1 ? j + 1 : N - 1;
  const row = j * N;
  const dzdx = (grid.data[row + i1] - grid.data[row + i0]) / ((i1 - i0) * grid.cellM);
  const dzdy = (grid.data[j1 * N + i] - grid.data[j0 * N + i]) / ((j1 - j0) * grid.cellM);
  const slope = Math.atan(Math.hypot(dzdx, dzdy)) * DEG;
  let aspect = Math.atan2(-dzdx, -dzdy) * DEG;
  if (aspect < 0) aspect += 360;
  return { slope, aspect };
}

const CONTOUR_STEPS = [5, 10, 20, 50, 100, 200];
export function contourStepM(grid) {
  const range = grid.max - grid.min;
  for (const s of CONTOUR_STEPS) if (range / s <= 18) return s;
  return CONTOUR_STEPS[CONTOUR_STEPS.length - 1];
}

// slopeTickSegments：主要等高线（每 5 条）上的 3D 示坡线，终点高程严格低于起点高程。
export function slopeTickSegments(grid, stepM) {
  const step = stepM || contourStepM(grid);
  const len = Math.max(0.008, (2 / (grid.N - 1)) * 0.9);
  const out = [];
  for (let li = Math.ceil((grid.min + 1e-6) / step); li <= Math.floor((grid.max - 1e-6) / step); li++) {
    if (li % 5 !== 0) continue;
    const level = li * step;
    const segs = contourSegments(grid, level);
    for (let q = 0; q < segs.length; q += 16) {
      const mx = (segs[q] + segs[q + 2]) / 2;
      const my = (segs[q + 1] + segs[q + 3]) / 2;
      const eps = 0.012;
      const gx = (grid.sample(mx + eps, my) - grid.sample(mx - eps, my)) / (2 * eps);
      const gy = (grid.sample(mx, my + eps) - grid.sample(mx, my - eps)) / (2 * eps);
      const gl = Math.hypot(gx, gy);
      if (gl < 1e-7) continue;
      const dx = -gx / gl;
      const dy = -gy / gl;
      const x2 = mx + dx * len;
      const y2 = my + dy * len;
      const h1 = grid.sample(mx, my);
      const h2 = grid.sample(x2, y2);
      if (!(h2 < h1)) continue;
      out.push({ x1: mx, y1: my, x2, y2, h1, h2 });
    }
  }
  return out;
}

export function catchmentAcc(grid) {
  if (accCache.grid !== grid) {
    accCache = { grid, acc: d8Flow(grid).acc };
  }
  return accCache.acc;
}

export function catchmentM2(grid, k) {
  const acc = catchmentAcc(grid);
  return acc[k] * grid.cellM * grid.cellM;
}

// measureTwoPoints：两点测距（水平距 Dh、地表距 Ds、高差 ΔH、平均坡度）。
export function measureTwoPoints(grid, a, b) {
  const sl = sampleLine(grid, a, b, 96);
  let surface = 0;
  for (let k = 1; k < sl.n; k++) {
    const dh = sl.dist[k] - sl.dist[k - 1];
    const dz = sl.h[k] - sl.h[k - 1];
    surface += Math.hypot(dh, dz);
  }
  const horizontal = Math.hypot(b[0] - a[0], b[1] - a[1]) * (grid.metersPerUnit || 2000);
  const dz = sl.h[sl.n - 1] - sl.h[0];
  const slopeDeg = horizontal > 0 ? Math.atan(dz / horizontal) * DEG : 0;
  return {
    horizontal, surface: Math.max(surface, horizontal), dz,
    slopeDeg, slopePct: horizontal > 0 ? (dz / horizontal) * 100 : 0,
  };
}

// boreholeData：单点钻孔勘察参数（岩土柱状 + 动态浸润水位线）。
export function boreholeData(sim, i, j) {
  const grid = sim.workGrid || sim.grid;
  const N = grid.N;
  const k = j * N + i;
  const { slope, aspect } = slopeAspect(grid, i, j);
  const wx = weatherFields(sim);
  const m = poreRatio(sim.rain);
  const z = sim.soilZ;
  return {
    k, i, j, x: grid.toWorld(i, j)[0], y: grid.toWorld(i, j)[1],
    elev: grid.data[k], slope, aspect,
    catchmentM2: catchmentM2(grid, k),
    phiDeg: soilPhiDeg(sim.soil),
    cohesion: 5 + rootCohesion(sim.baseVeg),
    rootCohesion: rootCohesion(sim.baseVeg),
    fos: sim.physics.fos[k],
    temp: wx.temp[k], precip: wx.precip[k], rain: sim.rain,
    poreRatio: m, soilZ: z,
    waterDepthM: Math.max(0, z * (1 - m)),
  };
}

// thresholdData：透明化灾害阈值聚合（FoS 三区、泥石流四要素、逐户受损死因）。
export function thresholdData(sim) {
  const grid = sim.workGrid || sim.grid;
  const N = grid.N;
  const total = N * N;
  let slide = 0;
  let warn = 0;
  for (let k = 0; k < total; k++) {
    const f = sim.physics.fos[k];
    if (f < 1.0) slide++;
    else if (f < FOS_STABLE) warn++;
  }
  const area = grid.cellM * grid.cellM * total;
  const out = {
    fos: {
      slidePct: (slide * grid.cellM * grid.cellM / area) * 100,
      warnPct: (warn * grid.cellM * grid.cellM / area) * 100,
      meanFos: sim.physics.meanFos,
      poreRatio: poreRatio(sim.rain),
      rootMin: 0, rootMax: rootCohesion(sim.baseVeg),
    },
    debris: { applicable: !!sim.scenario.debris },
    houses: sim.houses.map((h, idx) => ({
      n: idx + 1, i: h.i, j: h.j, relocated: !!h.relocated, damaged: !!h.damaged,
      cause: h.damageCause || 'none', metric: h.damageMetric || 0,
      deposit: h.deposit || 0, minFos: Number.isFinite(h.minFos) ? h.minFos : sim.physics.fos[h.k],
    })),
  };
  if (sim.scenario.debris) {
    const supply = supplyArea(grid);
    const fields = channelFields(grid);
    const src = effectiveSource(sim, supply, sim.rain);
    const rainCrit = effectiveSourceRain(sim, supply, DEMO.sourceThreshold, DEMO.rainMax);
    const ev = evaluate(fields, {
      rain: sim.rain, dM: 0.05, C: 0.5, W: 31.25,
      sourceOK: src >= DEMO.sourceThreshold, sourceRain: rainCrit,
    });
    let maxTau = 0;
    let tauC = criticalShear(0.05);
    let peakQ = 0;
    for (let k = 0; k < total; k++) {
      if (!fields.channel[k] || !(fields.S[k] > 0)) continue;
      const q = flowDischarge(sim.rain, fields.A[k], 0.5);
      const hf = flowDepth(q, fields.S[k], 31.25);
      const tau = bedShear(hf, fields.S[k]);
      if (q > peakQ) peakQ = q;
      if (tau > maxTau) { maxTau = tau; tauC = criticalShear(0.05); }
    }
    out.debris = {
      applicable: true, sourceAmount: src, sourceThreshold: DEMO.sourceThreshold,
      rainNow: sim.rain, rainCrit: Number.isFinite(rainCrit) ? rainCrit : null,
      tau: maxTau, tauC, peakQ, startCount: ev.counts.start,
      channelCount: ev.counts.channel, status: ev.counts.start > 0 ? 'start' : 'idle',
    };
  }
  return out;
}

// weatherSummary：气象沙盘读数（山顶气温、迎风/背风均雨、最大焚风增温）。
export function weatherSummary(sim) {
  const grid = sim.workGrid || sim.grid;
  const f = weatherFields(sim);
  const st = weatherStats(grid, f);
  return {
    ...st,
    summitTemp: summitTemp(grid, sim.weather.t0),
    t0: sim.weather.t0, windDirDeg: sim.weather.windDirDeg, windSpeed: sim.weather.windSpeed,
  };
}

// partLabels：当前地貌的部位判读标注（山顶/山脊/山谷/鞍部/陡崖/盆地），调用冻结 partLabelsFor。
export function partLabels(sim) {
  const c = diagCache;
  if (c.grid === sim.grid && c.landformId === sim.landformId && c.seed === sim.seed) return c.data;
  let data = [];
  try {
    data = partLabelsFor(sim.landformId, sim.grid, sim.built) || [];
  } catch (e) {
    data = [];
  }
  diagCache = { grid: sim.grid, landformId: sim.landformId, seed: sim.seed, data };
  return data;
}

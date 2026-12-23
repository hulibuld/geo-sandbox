// src/core/layerValues.js —— 专题图层的逐格归一化取值（3D 覆盖纹理与软件 3D 兜底渲染共用同一套算法）。
import { slopeAspect, catchmentAcc } from './geoAnalysis.js';
import { weatherFields } from './simulation.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// fillLayerValues(sim, view)：返回长度 N×N 的 Float32Array，取值 0–1；view 为 0（真实地貌）时返回 null。
export function fillLayerValues(sim, view) {
  if (!view) return null;
  const grid = sim.grid;
  const N = grid.N;
  const total = N * N;
  const out = new Float32Array(total);
  const range = grid.max - grid.min || 1;
  if (view === 1) {
    for (let k = 0; k < total; k++) out[k] = Math.min(1, (sim.physics.fos[k] || 0) / 3);
  } else if (view === 2 || view === 3) {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        out[j * N + i] = view === 2 ? Math.min(1, grid.slopeDeg(i, j) / 60) : slopeAspect(grid, i, j).aspect / 360;
      }
    }
  } else if (view === 4) {
    const acc = catchmentAcc(grid);
    let mx = 1;
    for (let k = 0; k < total; k++) if (acc[k] > mx) mx = acc[k];
    const lg = Math.log1p(mx);
    for (let k = 0; k < total; k++) out[k] = lg > 0 ? Math.log1p(acc[k]) / lg : 0;
  } else if (view === 5) {
    for (let k = 0; k < total; k++) out[k] = (grid.data[k] - grid.min) / range;
  } else if (view === 6 || view === 7) {
    const wx = weatherFields(sim);
    const arr = view === 6 ? wx.temp : wx.precip;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k < total; k++) {
      if (arr[k] < lo) lo = arr[k];
      if (arr[k] > hi) hi = arr[k];
    }
    const span = hi - lo < 1e-6 ? 1 : hi - lo;
    for (let k = 0; k < total; k++) out[k] = (arr[k] - lo) / span;
  } else if (view === 8) {
    const net = new Float32Array(total);
    let maxAbs = 0;
    for (let k = 0; k < total; k++) {
      const n = (sim.sculptDelta[k] || 0) - (sim.erosion.shown[k] || 0)
        + (sim.dyn ? sim.dyn.h[k] - sim.dyn.h0[k] : 0)
        + (sim.flow ? sim.flow.h[k] - sim.flow.h0[k] : 0);
      net[k] = n;
      const a = Math.abs(n);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 0.05) {
      const scale = Math.max(2.0, maxAbs);
      for (let k = 0; k < total; k++) out[k] = 0.5 + clamp(net[k] / scale, -0.5, 0.5);
    } else {
      const acc = catchmentAcc(grid);
      const p = new Float32Array(total);
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = j * N + i;
          const tan = Math.tan((grid.slopeDeg(i, j) * Math.PI) / 180);
          p[k] = Math.log1p(Math.sqrt(acc[k]) * tan);
        }
      }
      const sorted = Array.from(p).sort((a, b) => a - b);
      const q95 = sorted[Math.floor(0.95 * (total - 1))];
      const norm = q95 > 1e-6 ? q95 : 1;
      for (let k = 0; k < total; k++) out[k] = 0.5 + 0.5 * clamp(p[k] / norm, 0, 1);
    }
  }
  return out;
}

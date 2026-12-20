// src/scene/SceneLayers.js —— 6 视图 overlay 填充、地形属性刷写、Bresenham 连续画沟与民居悬停查询。
import { d8Flow } from '../core/physics/core.js';
import { computeFields } from '../core/physics/weather.core.js';
import { isSculptBrush } from '../core/sculpt.js';

const VIEW = { REAL: 0, FOS: 1, FLOW: 2, ELEV: 3, SLOPE: 4, WIND: 5 };

// bresenhamCells：整数格坐标直线插值，返回含首尾的格下标序列。
export function bresenhamCells(N, fromK, toK) {
  let i0 = fromK % N;
  let j0 = (fromK / N) | 0;
  const i1 = toK % N;
  const j1 = (toK / N) | 0;
  const dx = Math.abs(i1 - i0);
  const dy = Math.abs(j1 - j0);
  const sx = i0 < i1 ? 1 : -1;
  const sy = j0 < j1 ? 1 : -1;
  let err = dx - dy;
  const out = [];
  for (let guard = 0; guard < N * 3; guard++) {
    out.push(j0 * N + i0);
    if (i0 === i1 && j0 === j1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; i0 += sx; }
    if (e2 < dx) { err += dx; j0 += sy; }
  }
  return out;
}

// houseAtCell：复用 hoverCell 匹配民居（半径 ≤ 1 格），返回淤积读数。
export function houseAtCell(sim, k) {
  if (!sim || k == null || k < 0) return null;
  const N = sim.grid.N;
  const hi = k % N;
  const hj = (k / N) | 0;
  for (let idx = 0; idx < sim.houses.length; idx++) {
    const h = sim.houses[idx];
    if (Math.hypot(h.i - hi, h.j - hj) <= 1.0 + 1e-6) {
      return { n: idx + 1, deposit: h.deposit || 0, damaged: !!h.damaged, evacuated: !!h.evacuated };
    }
  }
  return null;
}

export function createSceneLayers({ getTerrain }) {
  let heightBuf = new Float32Array(1);
  let moisture = new Float32Array(1);
  let hazardBuf = new Float32Array(1);
  let overlay = new Float32Array(1);
  let ditchBuf = new Float32Array(1);
  let lastVersion = -1;
  let lastSteps = -1;
  let lastView = -1;
  let lastVE = -1;
  let accGrid = null;
  let accCache = null;
  let slopeGrid = null;
  let slopeCache = null;
  let wxGrid = null;
  let wxT0 = null;
  let wxRain = null;
  let wxDir = null;
  let wxFields = null;

  function fillOverlay(sim, view, total) {
    const wg = sim.workGrid || sim.grid;
    if (view === VIEW.FOS) {
      for (let k = 0; k < total; k++) overlay[k] = Math.min(3, sim.physics.fos[k]) / 3;
    } else if (view === VIEW.FLOW) {
      if (!accCache || accGrid !== wg) {
        accCache = d8Flow(wg).acc;
        accGrid = wg;
      }
      let maxAcc = 1;
      for (let k = 0; k < total; k++) if (accCache[k] > maxAcc) maxAcc = accCache[k];
      for (let k = 0; k < total; k++) overlay[k] = Math.pow(accCache[k] / maxAcc, 0.52);
    } else if (view === VIEW.ELEV) {
      const span = wg.max - wg.min || 1;
      for (let k = 0; k < total; k++) {
        overlay[k] = Math.max(0, Math.min(1, (wg.data[k] - wg.min) / span));
      }
    } else if (view === VIEW.SLOPE) {
      if (!slopeCache || slopeGrid !== wg) {
        slopeCache = wg.slopeField();
        slopeGrid = wg;
      }
      for (let k = 0; k < total; k++) overlay[k] = Math.min(1, slopeCache[k] / 60);
    } else if (view === VIEW.WIND) {
      const w = sim.weather;
      if (!wxFields || wxGrid !== wg || wxT0 !== w.t0 || wxRain !== sim.rain || wxDir !== w.windDirDeg) {
        wxFields = computeFields(wg, { t0: w.t0, rain: sim.rain, windDirDeg: w.windDirDeg });
        wxGrid = wg;
        wxT0 = w.t0;
        wxRain = sim.rain;
        wxDir = w.windDirDeg;
      }
      overlay.set(wxFields.w);
    } else {
      overlay.fill(0);
    }
  }

  function refresh(sim, state, force) {
    const terrain = getTerrain();
    if (!terrain || !sim) return;
    const total = sim.grid.N * sim.grid.N;
    if (heightBuf.length !== total) {
      heightBuf = new Float32Array(total);
      moisture = new Float32Array(total);
      hazardBuf = new Float32Array(total);
      overlay = new Float32Array(total);
      ditchBuf = new Float32Array(total);
    }
    const view = state.viewMode | 0;
    const ve = sim.ve || 1;
    const geomChanged = force || sim.version !== lastVersion || sim.steps !== lastSteps || ve !== lastVE;
    const viewChanged = view !== lastView;
    if (!geomChanged && !viewChanged) return;
    const running = sim.running || sim.done;
    if (geomChanged) {
      lastVersion = sim.version;
      lastSteps = sim.steps;
      lastVE = ve;
      if (running) {
        const dyn = sim.dyn;
        const flow = sim.flow;
        for (let k = 0; k < total; k++) {
          heightBuf[k] = dyn.h[k] + (flow ? flow.h[k] - flow.h0[k] : 0);
        }
      } else {
        heightBuf.set(sim.workGrid.data);
      }
      const int = sim.int;
      terrain.updateHeights(heightBuf, ve, int);
      for (let k = 0; k < total; k++) {
        const dynDep = sim.dyn.h[k] - sim.dyn.h0[k];
        const flowDep = sim.flow ? sim.flow.h[k] - sim.flow.h0[k] : 0;
        hazardBuf[k] = Math.min(1, (Math.max(0, dynDep) + Math.max(0, flowDep)) / 2);
        moisture[k] = running ? Math.min(1, sim.dyn.m[k] * 0.9 + (flowDep > 0.02 ? 0.5 : 0)) : 0;
        ditchBuf[k] = int.ditch[k] ? 1 : int.ditchSide[k] ? 0.5 : 0;
      }
      terrain.updateAttributes({
        moisture, hazard: hazardBuf, veg: int.veg, ditch: ditchBuf,
      });
    }
    if (viewChanged || (geomChanged && !running)) {
      fillOverlay(sim, view, total);
      terrain.updateAttributes({ overlay });
      lastView = view;
    }
  }

  function paintLine(sim, state, fromK, toK, paintFn) {
    if (!sim || fromK == null || toK == null || fromK === toK) return;
    if (isSculptBrush(state.brush) || state.brush === 'evacuate') {
      paintFn(toK);
      return;
    }
    const cells = bresenhamCells(sim.grid.N, fromK, toK);
    for (let i = 1; i < cells.length; i++) paintFn(cells[i]);
  }

  return { refresh, paintLine };
}

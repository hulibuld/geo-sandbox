// src/core/intervention.js —— 四种防灾工程与冻结物理层的合法耦合适配器。
// 不修改 src/core/physics/*：所有逐格效应都通过传入参数、gate 掩码、dyn.m 与步进后处理实现。
import { touchGrid } from './physics/core.js';
import { computeFoS, rootCohesion, poreRatio, soilPhiDeg } from './physics/fos.core.js';
import { createDynamics } from './physics/fos.dynamics.js';
import { flowDischarge, stepFlow } from './physics/debris.core.js';

export const BRUSHES = {
  forest: { cost: 1, key: 'brush.forest' },
  ditch: { cost: 2, key: 'brush.ditch' },
  wall: { cost: 4, key: 'brush.wall' },
  evacuate: { cost: 3, key: 'brush.evacuate' },
};

export const DITCH_DEPTH_M = 3.5;
export const WALL_HEIGHT_M = 2.0;
export const WALL_CAP_M = 4.0;
export const DRAIN_RADIUS = 2;

export function createIntervention(N) {
  const total = N * N;
  return {
    N,
    veg: new Uint8Array(total),
    ditch: new Uint8Array(total),
    wall: new Uint8Array(total),
    drained: new Uint8Array(total),
    wallCap: new Float32Array(total),
  };
}

function markDrained(int, k) {
  const N = int.N;
  const i = k % N;
  const j = (k / N) | 0;
  for (let dj = -DRAIN_RADIUS; dj <= DRAIN_RADIUS; dj++) {
    for (let di = -DRAIN_RADIUS; di <= DRAIN_RADIUS; di++) {
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      int.drained[nj * N + ni] = 1;
    }
  }
}

// paintCell：在单格上放置工程；返回本格消耗的分数（0 = 未变化或不适用）。
export function paintCell(int, brushId, k) {
  if (brushId === 'forest') {
    if (int.veg[k]) return 0;
    int.veg[k] = 1;
    return BRUSHES.forest.cost;
  }
  if (brushId === 'ditch') {
    if (int.ditch[k]) return 0;
    int.ditch[k] = 1;
    markDrained(int, k);
    return BRUSHES.ditch.cost;
  }
  if (brushId === 'wall') {
    if (int.wall[k]) return 0;
    int.wall[k] = 1;
    int.wallCap[k] = WALL_CAP_M;
    return BRUSHES.wall.cost;
  }
  return 0;
}

// buildWorkGrid：在工作副本上执行截水沟下切与挡土墙抬升，返回新栅格（不改基准栅格）。
export function buildWorkGrid(grid, int) {
  const data = Float32Array.from(grid.data);
  for (let k = 0; k < data.length; k++) {
    if (int.ditch[k]) data[k] -= DITCH_DEPTH_M;
    if (int.wall[k]) data[k] += WALL_HEIGHT_M;
  }
  return touchGrid({ N: grid.N, metersPerUnit: grid.metersPerUnit, data });
}

// computeEffectiveFoS：对 (裸地/林地) × (未排水/排水) 四种工况调用冻结 computeFoS，再按格拼接。
export function computeEffectiveFoS(workGrid, int, params = {}) {
  const rain = Number(params.rain) || 0;
  const z = params.z == null ? 2 : Number(params.z);
  const phiDeg = params.phiDeg == null ? soilPhiDeg('loam') : Number(params.phiDeg);
  const base = { z, phiDeg, slopeGain: 1 };
  const crForest = rootCohesion(1.0);
  const bare = computeFoS(workGrid, { ...base, rain, cr: 0 });
  const bareD = computeFoS(workGrid, { ...base, rain: rain * 0.75, cr: 0 });
  const veg = computeFoS(workGrid, { ...base, rain, cr: crForest });
  const vegD = computeFoS(workGrid, { ...base, rain: rain * 0.75, cr: crForest });
  const total = int.veg.length;
  const fos = new Float32Array(total);
  const slide = new Uint8Array(total);
  const gate = new Uint8Array(total);
  let slideCount = 0;
  let sum = 0;
  let counted = 0;
  for (let k = 0; k < total; k++) {
    const v = int.veg[k] === 1;
    const d = int.drained[k] === 1;
    const r = v ? (d ? vegD : veg) : (d ? bareD : bare);
    fos[k] = r.fos[k];
    const sl = r.slide[k] || r.collapse[k] ? 1 : 0;
    slide[k] = r.slide[k] ? 1 : 0;
    if (sl) slideCount++;
    if (int.wall[k]) gate[k] = 0;
    else gate[k] = sl;
    if (fos[k] < 99) {
      sum += fos[k];
      counted++;
    }
  }
  const cellArea = workGrid.cellM * workGrid.cellM;
  return {
    bare,
    bareD,
    veg,
    vegD,
    fos,
    slide,
    gate,
    slideCount,
    slideAreaM2: slideCount * cellArea,
    meanFos: counted ? sum / counted : 99,
  };
}

// createDyn：按工作栅格建立动态状态，并把排水格（含截水沟周边 2 格）的逐格含水率降为 0.75 倍。
export function createDyn(workGrid, int, rain, reg = 20) {
  const dyn = createDynamics(workGrid, { reg, m: poreRatio(rain) });
  const mDry = poreRatio(rain * 0.75);
  for (let k = 0; k < dyn.m.length; k++) {
    if (int.drained[k]) dyn.m[k] = mDry;
  }
  return dyn;
}

// computeWallDown：每面挡墙格的最陡下坡邻格（用于拦截紧邻下坡格的堆积增量）。
export function computeWallDown(workGrid, int) {
  const N = workGrid.N;
  const down = new Int32Array(N * N).fill(-1);
  const DX = [1, 1, 0, -1, -1, -1, 0, 1];
  const DY = [0, 1, 1, 1, 0, -1, -1, -1];
  for (let k = 0; k < down.length; k++) {
    if (!int.wall[k]) continue;
    const i = k % N;
    const j = (k / N) | 0;
    let best = -1;
    let bestS = 0;
    for (let d = 0; d < 8; d++) {
      const ni = i + DX[d];
      const nj = j + DY[d];
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const nk = nj * N + ni;
      const drop = workGrid.data[k] - workGrid.data[nk];
      if (drop <= 0) continue;
      const s = drop / ((d & 1 ? Math.SQRT2 : 1) * workGrid.cellM);
      if (s > bestS) {
        bestS = s;
        best = nk;
      }
    }
    down[k] = best;
  }
  return down;
}

// applyWallInterception：在 stepDynamics 之后，拦截挡墙格及其紧邻下坡格本步的堆积增量，
// 按米等效厚度扣减 wallCap，耗尽后不再拦截（漫顶）。
export function applyWallInterception(dyn, int, wallDown, prevH) {
  for (let k = 0; k < int.wall.length; k++) {
    if (!int.wall[k] || int.wallCap[k] <= 0) continue;
    const targets = [k, wallDown[k]];
    for (const t of targets) {
      if (t < 0) continue;
      const inc = dyn.h[t] - prevH[t];
      if (!(inc > 0)) continue;
      const block = Math.min(inc, int.wallCap[k]);
      dyn.h[t] -= block;
      dyn.reg[t] = Math.max(0, dyn.reg[t] - block);
      int.wallCap[k] -= block;
      if (int.wallCap[k] <= 0) break;
    }
  }
}

// stepFlowWithWalls：步进后若泥石流前缘抵达尚有容量的挡墙格，把前缘钳在墙前并按本步通量扣减容量。
export function stepFlowWithWalls(flow, int, params) {
  const res = stepFlow(flow, params);
  const area = flow.cellM * flow.cellM;
  for (const path of flow.paths) {
    for (let idx = 0; idx < path.cells.length; idx++) {
      const c = path.cells[idx];
      if (!int.wall[c] || int.wallCap[c] <= 0) continue;
      if (path.front > idx + 0.5) {
        path.front = idx + 0.5;
        const q = flowDischarge(params.rain, flow.A[c], params.C);
        const flux = Math.max(0, (q * params.dt) / area);
        int.wallCap[c] = Math.max(0, int.wallCap[c] - flux);
        break;
      }
    }
  }
  return res;
}

// fos.dynamics.js —— 坡面颗粒流元胞模型（教学简化）的纯计算内核。
// 约束：不 import 外壳、不碰 DOM、不碰 three.js，必须能在 Node 里直接 import 做单元测试。
//
// 每格三个场：
//   h   地表高程（米）
//   reg 可动风化层厚度（米）
//   m   含水率（0–1，演示设定：全场取孔隙水压比）
//
// 临界坡度（无量纲，坡度正切）：
//   S_c = tanφ·(1 − 0.6·m) + c_r / (ρ·g·reg)，φ = 32°
// 每步对每个允许失稳的格点找最陡的下坡邻格（八个邻格，坡度 s = 高差 ÷ 水平距离）：
//   1) s_max > S_c 且 reg > 0：把 Δ = min(reg, k·(s_max − S_c)·Δt·格距) 搬到该邻格；
//   2) s_max ≥ tan60°：按岩体崩落处理，每步削去「当前高差 − 休止角 35° 对应高差」的 COLLAPSE_RATE，堆积在崖脚。
// 搬运时源格 h、reg 各减 Δ，邻格 h、reg 各加 Δ；只在域内格点之间搬运，土方量守恒。

import { FOS_DEFAULTS } from './fos.core.js';

const DEG = Math.PI / 180;

// 全部是演示设定，不是实测值：
//   φ 32°、含水率折减系数 0.6、搬运速率系数 k 0.03、步长 Δt 1（无量纲）、崩落每步削去超额高差的 12%、
//   崩落阈值 60°、休止角 35°、单步搬运量下限 0.02 m、风化层厚度下限 0.05 m、源区 / 堆积区判定阈值 0.01 m。
//   REG_DEFAULT_M：可动风化层厚度 reg 的默认初值（米）。reg 是独立的演示参数（面板上单独给滑块），
//   不由土层厚度 z 乘倍数得到；4 km 的块体上几米的下切看不出来，所以默认取 20 m 这个量级。
export const DYNAMICS = {
  PHI_DEG: 32,
  WET_FACTOR: 0.6,
  GAMMA: FOS_DEFAULTS.gamma, // 天然容重 γ = ρ·g，kN/m³
  COLLAPSE_DEG: 60,
  REPOSE_DEG: 35,
  RATE: 0.03,
  COLLAPSE_RATE: 0.12,
  DT: 1,
  REG_DEFAULT_M: 20,
  REG_MIN: 0.05,
  MIN_DELTA_M: 0.02,
  ZONE_EPS_M: 0.01,
};

// 八个邻格的格数偏移；奇数下标是对角方向，水平距离是 √2 个格距。
const DX = [1, 1, 0, -1, -1, -1, 0, 1];
const DY = [0, 1, 1, 1, 0, -1, -1, -1];

// criticalSlope：临界坡度 S_c = tanφ·(1 − 0.6·m) + c_r/(ρ·g·reg)。
// reg ≤ 0 时没有可动物质，c_r/(ρ·g·reg) 趋于无穷，返回 Infinity（该格不失稳）。
export function criticalSlope({ m = 0, reg = 0, phiDeg = DYNAMICS.PHI_DEG, cr = 0, gamma = DYNAMICS.GAMMA } = {}) {
  const r = Number(reg);
  if (!(r > 0)) return Infinity;
  return Math.tan(phiDeg * DEG) * (1 - DYNAMICS.WET_FACTOR * Math.min(1, Math.max(0, m))) + cr / (gamma * r);
}

// createDynamics(grid, { reg, m })：按当前栅格建一份动态状态。
// h 是栅格高程的拷贝（不改栅格），h0 留作方量守恒与源区 / 堆积区判定的基准。
export function createDynamics(grid, { reg = 2, m = 0 } = {}) {
  const N = grid.N;
  const total = N * N;
  const r0 = Math.max(DYNAMICS.REG_MIN, Number(reg) || 0);
  const m0 = Math.min(1, Math.max(0, Number(m) || 0));
  return {
    N,
    cellM: grid.cellM,
    h: Float32Array.from(grid.data),
    h0: Float32Array.from(grid.data),
    reg: new Float32Array(total).fill(r0),
    m: new Float32Array(total).fill(m0),
    reg0: r0,
    m0,
    steps: 0,
    movedM3: 0, // 累计搬运方量（m³）
  };
}

// setMoisture：全场含水率（降雨强度变化后由外壳接入模块调用）
export function setMoisture(dyn, m) {
  const v = Math.min(1, Math.max(0, Number(m) || 0));
  dyn.m.fill(v);
  return dyn;
}

// resetDynamics：把高程、风化层与含水率恢复到初始状态（不保留任何搬运结果）
export function resetDynamics(dyn) {
  dyn.h.set(dyn.h0);
  dyn.reg.fill(dyn.reg0);
  dyn.m.fill(dyn.m0);
  dyn.steps = 0;
  dyn.movedM3 = 0;
  return dyn;
}

// stepDynamics(dyn, params)：推进一步。
// params: { cr（kPa）, phiDeg, gamma, rate, dt, gate（可选，Uint8Array：只有非 0 的格点允许失稳） }
// 返回 { moved（米，ΣΔ）, movedM3（本步搬运方量）, activeCells（本步发生搬运的格数） }。
export function stepDynamics(dyn, params = {}) {
  const p = { cr: 0, phiDeg: DYNAMICS.PHI_DEG, gamma: DYNAMICS.GAMMA, rate: DYNAMICS.RATE, dt: DYNAMICS.DT, gate: null, ...params };
  const { N, cellM, h, reg, m } = dyn;
  const tanPhi = Math.tan(p.phiDeg * DEG);
  const tanCollapse = Math.tan(DYNAMICS.COLLAPSE_DEG * DEG);
  const tanRepose = Math.tan(DYNAMICS.REPOSE_DEG * DEG);
  const gate = p.gate;
  let moved = 0;
  let activeCells = 0;

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      if (gate && !gate[k]) continue;
      const r = reg[k];
      if (!(r > DYNAMICS.REG_MIN)) continue;
      const hk = h[k];
      // 最陡的下坡邻格
      let best = -1;
      let bestS = 0;
      let bestDist = 1;
      for (let d = 0; d < 8; d++) {
        const ni = i + DX[d];
        const nj = j + DY[d];
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue; // 域外不搬运：土方量不出域
        const n = nj * N + ni;
        const drop = hk - h[n];
        if (drop <= 0) continue;
        const dist = d & 1 ? Math.SQRT2 : 1;
        const s = drop / (dist * cellM);
        if (s > bestS) {
          bestS = s;
          best = n;
          bestDist = dist;
        }
      }
      if (best < 0) continue;
      let delta;
      if (bestS >= tanCollapse) {
        // 崩落：削到休止角，每步只削去超额高差的一部分
        const excess = hk - h[best] - tanRepose * bestDist * cellM;
        if (!(excess > 0)) continue;
        delta = (excess / 2) * DYNAMICS.COLLAPSE_RATE;
      } else {
        const sc = tanPhi * (1 - DYNAMICS.WET_FACTOR * m[k]) + p.cr / (p.gamma * r);
        if (!(bestS > sc)) continue;
        delta = p.rate * (bestS - sc) * p.dt * cellM;
      }
      if (!(delta >= DYNAMICS.MIN_DELTA_M)) continue; // 小于 1 mm 的搬运不记：避免坡度贴到临界值后无限微动
      if (delta > r) delta = r;
      h[k] = hk - delta;
      h[best] += delta;
      reg[k] = r - delta;
      reg[best] += delta;
      moved += delta;
      activeCells++;
    }
  }

  dyn.steps++;
  dyn.movedM3 += moved * cellM * cellM;
  return { moved, movedM3: moved * cellM * cellM, activeCells };
}

// dynamicsStats(dyn)：方量与格数统计。
//   sourceVolumeM3 / depositVolumeM3：源区减少量与堆积增加量（相对初始高程的净变化）
//   volumeBeforeM3 / volumeAfterM3：初始与当前的总土方量（Σh × 单格面积）
//   balanceError：总土方量前后相对误差（|后 − 前| ÷ 前）
export function dynamicsStats(dyn) {
  const { cellM, h, h0 } = dyn;
  const area = cellM * cellM;
  const eps = DYNAMICS.ZONE_EPS_M;
  let loss = 0;
  let gain = 0;
  let before = 0;
  let after = 0;
  let sourceCells = 0;
  let depositCells = 0;
  let maxCut = 0;
  let maxFill = 0;
  for (let k = 0; k < h.length; k++) {
    const d = h[k] - h0[k];
    before += h0[k];
    after += h[k];
    if (d < -eps) {
      loss -= d;
      sourceCells++;
      if (-d > maxCut) maxCut = -d;
    } else if (d > eps) {
      gain += d;
      depositCells++;
      if (d > maxFill) maxFill = d;
    }
  }
  return {
    sourceVolumeM3: loss * area,
    depositVolumeM3: gain * area,
    volumeBeforeM3: before * area,
    volumeAfterM3: after * area,
    balanceError: Math.abs(after - before) / Math.max(Math.abs(before), 1e-9),
    sourceCells,
    depositCells,
    maxCutM: maxCut,
    maxFillM: maxFill,
  };
}

// zoneMasks(dyn)：源区（高程比初始低）与堆积区（高程比初始高）的 0/1 掩膜，叠加层用
export function zoneMasks(dyn) {
  const total = dyn.h.length;
  const eps = DYNAMICS.ZONE_EPS_M;
  const source = new Uint8Array(total);
  const deposit = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    const d = dyn.h[k] - dyn.h0[k];
    if (d < -eps) source[k] = 1;
    else if (d > eps) deposit[k] = 1;
  }
  return { source, deposit };
}

// 一维平方距离变换（下包络扫描）：
// 输入 f[q]（平方距离，格²），输出 d[q] = min_p (q − p)² + f[p]。f 用有限的大数代替无穷，避免 0/0。
const EDT_FAR = 1e20;
function edt1d(f, n, d, v, zb) {
  let k = 0;
  v[0] = 0;
  zb[0] = -EDT_FAR;
  zb[1] = EDT_FAR;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= zb[k]) {
      k--;
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    zb[k] = s;
    zb[k + 1] = EDT_FAR;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (zb[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

// runoutMeters(dyn)：运移距离（米）。堆积区每个格心到最近源区格心的直线距离，取其中最大值。
// 欧氏距离，按格心算；没有源区时返回 0。
export function runoutMeters(dyn) {
  const { N, cellM, h, h0 } = dyn;
  const eps = DYNAMICS.ZONE_EPS_M;
  let hasSource = false;
  for (let k = 0; k < N * N; k++) {
    if (h[k] - h0[k] < -eps) {
      hasSource = true;
      break;
    }
  }
  if (!hasSource) return 0;
  const f = new Float64Array(N);
  const d = new Float64Array(N);
  const v = new Int32Array(N);
  const zb = new Float64Array(N + 1);
  const g = new Float64Array(N * N); // 行变换后的平方距离（格²）
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) f[i] = h[j * N + i] - h0[j * N + i] < -eps ? 0 : EDT_FAR;
    edt1d(f, N, d, v, zb);
    for (let i = 0; i < N; i++) g[j * N + i] = d[i];
  }
  let best = 0;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) f[j] = g[j * N + i];
    edt1d(f, N, d, v, zb);
    for (let j = 0; j < N; j++) {
      if (h[j * N + i] - h0[j * N + i] > eps) {
        const dm = Math.sqrt(d[j]) * cellM;
        if (dm > best) best = dm;
      }
    }
  }
  return best;
}

// water.js —— 水域内核（纯计算）。
// 约束：不 import 外壳、不碰 DOM、不碰 three、不发起任何网络请求，Node 里可直接 import 做自测。
// 约定：高度与水位一律用米；栅格行主序 idx = j*N + i，与 core.js 的高度栅格一致。
// 水面只存在本文件的 surface 里，绝不写回高程栅格。

import { WORLD } from './core.js';

// 水域状态。渲染侧每帧比对 version，变化了才重传数据。
export const water = {
  N: 0,
  mask: null, // Uint8Array(N*N)，1 = 该格属于水域
  baseMask: null, // Uint8Array(N*N)，初始水域掩膜（河网、峡谷谷底）
  rain: null, // Float32Array(N*N)，每格降水蓄水深度（米）
  cap: null, // Float32Array(N*N)，每格可蓄水上限（米），洼地填平深度
  surface: null, // Float32Array(N*N)，每格水面高度（米）；无水处为 -Infinity
  level: 0, // 全局水位（米）
  baseLevel: 0, // 初始水位（米）
  version: 0, // 任何修改都 +1；渲染侧靠它判断要不要重传
};

// 最近一次 initWater 传入的栅格。setLevel / infiltrate / resetWater 不带栅格参数，
// 重算水面时靠它取高程；addRain 传入的栅格尺寸对得上时会顶替它。
let currentGrid = null;

// ---------------------------------------------------------------- 最小堆
// 键与下标都放在类型化数组里，257×257 规模下不产生对象分配。
// 每个格子最多入堆一次，所以容量取格点数即可。
function makeMinHeap(capacity) {
  const keys = new Float32Array(capacity);
  const ids = new Int32Array(capacity);
  let size = 0;
  return {
    get size() {
      return size;
    },
    push(id, key) {
      let k = size++;
      while (k > 0) {
        const parent = (k - 1) >> 1;
        if (keys[parent] <= key) break;
        keys[k] = keys[parent];
        ids[k] = ids[parent];
        k = parent;
      }
      keys[k] = key;
      ids[k] = id;
    },
    pop() {
      const top = ids[0];
      size--;
      const key = keys[size];
      const id = ids[size];
      let k = 0;
      for (;;) {
        let child = 2 * k + 1;
        if (child >= size) break;
        if (child + 1 < size && keys[child + 1] < keys[child]) child++;
        if (keys[child] >= key) break;
        keys[k] = keys[child];
        ids[k] = ids[child];
        k = child;
      }
      keys[k] = key;
      ids[k] = id;
      return top;
    },
  };
}

// ---------------------------------------------------------------- 洼地填平
// 从边界一圈出发，按填平高程由低到高向内扩展：某格的填平高程 = 从出口走到该格的所有路径上
// 最高点的最小值。边界一圈视为出口，八邻域连通。cap[i] = filled[i] - h[i]，小于 0 的按 0 处理。
// 用最小堆出队，每个格子只入堆、出堆一次，257×257 也能在几十毫秒内算完。
function computeCap(data, N) {
  const total = N * N;
  const filled = new Float32Array(total);
  const done = new Uint8Array(total);
  const heap = makeMinHeap(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      if (i !== 0 && j !== 0 && i !== N - 1 && j !== N - 1) continue;
      const idx = j * N + i;
      filled[idx] = data[idx];
      done[idx] = 1;
      heap.push(idx, data[idx]);
    }
  }
  while (heap.size > 0) {
    const idx = heap.pop();
    const level = filled[idx];
    const i = idx % N;
    const j = (idx - i) / N;
    for (let dj = -1; dj <= 1; dj++) {
      const nj = j + dj;
      if (nj < 0 || nj >= N) continue;
      for (let di = -1; di <= 1; di++) {
        if (di === 0 && dj === 0) continue;
        const ni = i + di;
        if (ni < 0 || ni >= N) continue;
        const n = nj * N + ni;
        if (done[n]) continue;
        done[n] = 1;
        const h = data[n];
        filled[n] = h > level ? h : level;
        heap.push(n, filled[n]);
      }
    }
  }
  const cap = new Float32Array(total);
  for (let k = 0; k < total; k++) {
    const d = filled[k] - data[k];
    cap[k] = d > 0 ? d : 0;
  }
  return cap;
}

// ---------------------------------------------------------------- 水面
// 某格有水 ⟺ mask[i] === 1 且 level > h[i]（全局水面，水面 = level），
// 或 rain[i] > 0（局部水面 = h[i] + min(rain[i], cap[i])）。两者都成立时取水面较高者；无水写 -Infinity。
// 只读高程栅格。
function refreshSurface(grid) {
  if (!grid || !water.surface || grid.N !== water.N) return;
  const { N, mask, rain, cap, surface, level } = water;
  const h = grid.data;
  const total = N * N;
  for (let i = 0; i < total; i++) {
    const hi = h[i];
    let s = -Infinity;
    if (mask[i] === 1 && level > hi) s = level;
    const r = rain[i];
    if (r > 0) {
      const local = hi + (r < cap[i] ? r : cap[i]);
      if (local > s) s = local;
    }
    surface[i] = s;
  }
}

// ---------------------------------------------------------------- 对外接口
// initWater(grid, { mask, level, keepRain })：按当前栅格重分配全部数组并回到初始状态。
// mask 传 null 表示该地貌初始无水；mask 长度不等于 N*N 时按 null 处理，并把 level 置 0。
// keepRain 为 true 时把上一份 rain 带过来（栅格尺寸变了按最近邻重采样），再按新 cap 逐格夹取。
export function initWater(grid, { mask = null, level = 0, keepRain = false } = {}) {
  const N = grid.N;
  const total = N * N;
  let src = mask;
  let lv = level;
  if (src && src.length !== total) {
    src = null;
    lv = 0;
  }
  const base = new Uint8Array(total);
  if (src) for (let i = 0; i < total; i++) base[i] = src[i] ? 1 : 0;
  const cap = computeCap(grid.data, N);
  const rain = new Float32Array(total);
  const prevN = water.N;
  if (keepRain && water.rain && water.rain.length && prevN > 1 && N > 1) {
    const prev = water.rain;
    const ratio = (prevN - 1) / (N - 1);
    for (let j = 0; j < N; j++) {
      const pj = prevN === N ? j : Math.round(j * ratio);
      for (let i = 0; i < N; i++) {
        const v = prev[pj * prevN + (prevN === N ? i : Math.round(i * ratio))];
        if (!(v > 0)) continue;
        const k = j * N + i;
        rain[k] = v < cap[k] ? v : cap[k];
      }
    }
  }
  water.N = N;
  water.baseMask = base;
  water.mask = base.slice();
  water.rain = rain;
  water.cap = cap;
  water.surface = new Float32Array(total); // 下面 refreshSurface 会逐格写满
  water.level = lv;
  water.baseLevel = lv;
  currentGrid = grid;
  refreshSurface(grid);
  water.version++;
}

// setLevel(meters)：只改全局水位，绝不动 mask。无水地貌不会因为拖水位滑块而凭空造水。
export function setLevel(meters) {
  water.level = meters;
  refreshSurface(currentGrid);
  water.version++;
}

// addRain(grid, depthMeters)：只对 cap[i] > 0 的格子累积，rain[i] = min(cap[i], rain[i] + depthMeters)。
// 返回本次新增蓄水量（立方米）；单格面积取栅格单格水平间距的平方。
export function addRain(grid, depthMeters) {
  const N = water.N;
  const rain = water.rain;
  const cap = water.cap;
  let added = 0; // 新增蓄水深度之和（米）
  if (rain && cap) {
    for (let i = 0; i < rain.length; i++) {
      const c = cap[i];
      if (!(c > 0)) continue;
      const before = rain[i];
      rain[i] = before + depthMeters < c ? before + depthMeters : c;
      added += rain[i] - before; // 读回存进 Float32Array 的值，返回量与实际蓄水一致
    }
    if (grid && grid.N === N) currentGrid = grid;
    refreshSurface(currentGrid);
  }
  water.version++;
  return added * cellAreaM(grid);
}

// fillTo(grid, depthMeters)：把 cap[i] > 0 的格子补到至少 depthMeters 深（rain[i] = max(rain[i], min(cap[i], depthMeters))），
// 已有积水不减。用于泡田水这类「注到指定水深」的场合；addRain 是累加的，重复调用会越注越深。
// 返回本次新增蓄水量（立方米）。
export function fillTo(grid, depthMeters) {
  const N = water.N;
  const rain = water.rain;
  const cap = water.cap;
  let added = 0; // 新增蓄水深度之和（米）
  if (rain && cap) {
    for (let i = 0; i < rain.length; i++) {
      const c = cap[i];
      if (!(c > 0)) continue;
      const target = depthMeters < c ? depthMeters : c;
      const before = rain[i];
      if (target > before) {
        rain[i] = target;
        added += rain[i] - before; // 读回存进 Float32Array 的值
      }
    }
    if (grid && grid.N === N) currentGrid = grid;
    refreshSurface(currentGrid);
  }
  water.version++;
  return added * cellAreaM(grid);
}

// cellAreaM(grid)：单格面积（平方米）。优先取栅格自带的单格间距（随地貌的每单位米数变），否则按当前世界尺度算。
function cellAreaM(grid) {
  const N = water.N;
  if (grid && grid.N === N && grid.cellM > 0) return grid.cellM * grid.cellM;
  const cellM = N > 1 ? WORLD.cellMeters(N) : 0;
  return cellM * cellM;
}

// infiltrate(step)：rain[i] *= (1 - step)，小于 0.005 m 归零；不碰 level 与 baseMask。
// 返回是否仍有积水（rain 里还有大于 0 的格子）。
export function infiltrate(step = 0.08) {
  const rain = water.rain;
  let any = false;
  if (rain) {
    const keep = 1 - step;
    for (let i = 0; i < rain.length; i++) {
      const v = rain[i] * keep;
      if (v < 0.005) {
        rain[i] = 0;
      } else {
        rain[i] = v;
        any = true;
      }
    }
    refreshSurface(currentGrid);
  }
  water.version++;
  return any;
}

// resetWater()：回到初始状态——mask = baseMask、rain = 0、level = baseLevel。
export function resetWater() {
  if (water.mask && water.baseMask) water.mask.set(water.baseMask);
  if (water.rain) water.rain.fill(0);
  water.level = water.baseLevel;
  refreshSurface(currentGrid);
  water.version++;
}

// waterStats(grid)：只统计有水的格子。深度 = 水面高度 − 地表高程。
// 返回 { wetCells, areaM2, meanDepth, maxDepth, volume }；没有水时 meanDepth / maxDepth 为 0。
export function waterStats(grid) {
  const N = water.N;
  const surface = water.surface;
  const g = grid && grid.N === N ? grid : currentGrid;
  let wetCells = 0;
  let sum = 0;
  let maxDepth = 0;
  if (surface && g && g.N === N) {
    const h = g.data;
    for (let i = 0; i < surface.length; i++) {
      const s = surface[i];
      if (s === -Infinity) continue;
      const d = s - h[i];
      wetCells++;
      sum += d;
      if (d > maxDepth) maxDepth = d;
    }
  }
  const area = cellAreaM(g && g.N === N ? g : null);
  return {
    wetCells,
    areaM2: wetCells * area,
    meanDepth: wetCells > 0 ? sum / wetCells : 0,
    maxDepth,
    volume: sum * area,
  };
}

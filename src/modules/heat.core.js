// heat.core.js —— 06 城市热岛的纯计算：覆被加总约束、覆被分布、地表温度场、读数用到的数值、剖面采样。
// 不 import 外壳、不碰 DOM、不碰 three，Node 里可直接 import 做自测。
// 约定：比例一律用 0–1；温度单位 ℃；距离单位米。
import { sampleLine } from '../core.js';
import { tempColor } from './weather.core.js'; // 温度色带与气象沙盘共用（冷蓝 → 暖红）

export const COVER_KEYS = ['forest', 'grass', 'built', 'water'];
// 绿地比例里林地与草地的固定拆分（沿用共享覆被的默认值 0.6 : 0.1）
export const GREEN_SPLIT = { forest: 6 / 7, grass: 1 / 7 };
export const DEFAULT_SEED = 20240607;
// 读数句式里用到的起止比例
export const BENCH = { greenFrom: 0.2, greenTo: 0.7, builtFrom: 0.3, builtTo: 0.8, waterFrom: 0.1, waterTo: 0.5 };

// 覆被类别
export const COVER = { OTHER: 0, BUILT: 1, WATER: 2, GREEN: 3 };

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// ---------------------------------------------------------------- 加总约束
export function coverSum(cover) {
  return COVER_KEYS.reduce((s, k) => s + num(cover[k]), 0);
}

export function greenShare(cover) {
  return num(cover.forest) + num(cover.grass);
}

export function otherShare(cover) {
  return Math.max(0, 1 - coverSum(cover));
}

// greenPatch(g)：把绿地比例拆成林地与草地
export function greenPatch(g) {
  const v = clamp01(num(g));
  return { forest: v * GREEN_SPLIT.forest, grass: v * GREEN_SPLIT.grass };
}

// clampCover(patch, cover)：把要写入的覆被项压到剩余额度内，patch 之外的项不动。
// 写入项之和超过额度（1 − 其余项）时按比例缩放；浮点尾差从最大的一项里扣掉，保证四项之和 ≤ 1。
export function clampCover(patch, cover) {
  const keys = Object.keys(patch).filter((k) => COVER_KEYS.includes(k));
  let fixed = 0;
  for (const k of COVER_KEYS) if (!keys.includes(k)) fixed += num(cover[k]);
  const budget = Math.max(0, 1 - fixed);
  const values = keys.map((k) => clamp01(num(patch[k])));
  const sum = values.reduce((s, v) => s + v, 0);
  const scale = sum > budget && sum > 0 ? budget / sum : 1;
  const out = {};
  keys.forEach((k, n) => {
    out[k] = values[n] * scale;
  });
  const excess = fixed + keys.reduce((s, k) => s + out[k], 0) - 1;
  if (excess > 0 && keys.length) {
    const big = keys.reduce((m, k) => (out[k] > out[m] ? k : m), keys[0]);
    out[big] = Math.max(0, out[big] - excess);
  }
  return out;
}

// ---------------------------------------------------------------- 覆被分布
function hash2(ix, iy, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function valueNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// coverNoise(N, seed)：每格一个 0–1 的平滑噪声，两个倍频，斑块尺度约 10 格与 5 格
function coverNoise(N, seed) {
  const out = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const v = j / (N - 1);
      const n1 = valueNoise((u * N) / 10, (v * N) / 10, seed);
      const n2 = valueNoise((u * N) / 5, (v * N) / 5, seed + 101);
      out[j * N + i] = 0.65 * n1 + 0.35 * n2;
    }
  }
  return out;
}

const ordersCache = new Map(); // `${N}|${seed}` → { built, water, green }

// coverOrders(N, seed)：三类覆被各一份「按噪声从低到高」的格点顺序。同一 N 与种子结果不变。
export function coverOrders(N, seed = DEFAULT_SEED) {
  const key = `${N}|${seed}`;
  let orders = ordersCache.get(key);
  if (orders) return orders;
  const make = (s) => {
    const noise = coverNoise(N, s);
    const idx = Array.from({ length: N * N }, (_, k) => k);
    idx.sort((p, q) => noise[p] - noise[q] || p - q);
    return Int32Array.from(idx);
  };
  orders = { built: make(seed), water: make(seed + 17), green: make(seed + 31) };
  ordersCache.set(key, orders);
  return orders;
}

// 覆被分布规则（演示设定）：建成区的排序权重与禁铺条件、绿地的排序权重。
export const COVER_RULES = {
  builtMaxSlopeDeg: 15, // 坡度 ≥ 这个值的格子不铺建成区（陡坡不建城）
  builtElevW: 0.6, // 建成区排序权重里高程（归一化 0–1）的系数：越低越先铺
  builtSlopeW: 0.8, // 建成区排序权重里坡度（按 45° 归一化，封顶 1）的系数：越缓越先铺
  greenElevW: 0.6, // 绿地排序权重里「1 − 归一化高程」的系数：越高越先铺
};

const terrainOrdersCache = new WeakMap(); // 栅格对象 → 按高程与坡度加权后的三类顺序

// coverOrdersFor(grid, seed)：在噪声顺序的基础上按高程与坡度加权，给三类覆被各排一个顺序。
// 结果按栅格对象缓存；栅格换了（切地貌、拖几何滑块、就地改写）就重排。
export function coverOrdersFor(grid, seed = DEFAULT_SEED) {
  if (!grid) return null;
  const hit = terrainOrdersCache.get(grid);
  if (hit) return hit;
  const N = grid.N;
  const n = N * N;
  const span = grid.max - grid.min || 1;
  const slope = grid.slopeField();
  const eNorm = new Float32Array(n);
  for (let k = 0; k < n; k++) eNorm[k] = (grid.data[k] - grid.min) / span;
  const make = (s, score) => {
    const noise = coverNoise(N, s);
    const scoreOf = new Float32Array(n);
    for (let k = 0; k < n; k++) scoreOf[k] = noise[k] + score(eNorm[k], slope[k]);
    const idx = Array.from({ length: n }, (_, k) => k);
    idx.sort((p, q) => scoreOf[p] - scoreOf[q] || p - q);
    return Int32Array.from(idx);
  };
  const orders = {
    built: make(seed, (e, deg) => COVER_RULES.builtElevW * e + COVER_RULES.builtSlopeW * Math.min(1, deg / 45)),
    water: make(seed + 17, () => 0),
    green: make(seed + 31, (e) => COVER_RULES.greenElevW * (1 - e)),
  };
  terrainOrdersCache.set(grid, orders);
  return orders;
}

// classifyCover(N, shares, orders, terrain)：按顺序把格子划成建成区 / 水体 / 绿地 / 其他。
// 建成区优先，其次水体，再次绿地；每类都取满目标格数，所以三类占比与滑块一致（精确到一格）。
// shares = { built, green, water }，比例 0–1。
// terrain（可选）= { grid, waterMask }：给了就按高程与坡度排权重（陡坡与水面不铺建成区），水体类直接取真实水面格。
export function classifyCover(N, shares, orders, terrain = null) {
  const n = N * N;
  return classifyCounts(N, {
    [COVER.BUILT]: Math.round(clamp01(num(shares.built)) * n),
    [COVER.WATER]: Math.round(clamp01(num(shares.water)) * n),
    [COVER.GREEN]: Math.round(clamp01(num(shares.green)) * n),
  }, orders, terrain);
}

// classifyCounts(N, want, orders, terrain)：按给定的目标格数划分（逐批落格过渡时按帧插值的就是这三个数）。
// want = { [COVER.BUILT]: 格数, [COVER.WATER]: 格数, [COVER.GREEN]: 格数 }。
// terrain（可选）= { grid, waterMask }：
//   waterMask 为 Uint8Array(N*N)，1 = 该格是真实水面（水面高于地表）。
//   建成区：坡度 ≥ COVER_RULES.builtMaxSlopeDeg 或真实水面格不铺；绿地也不铺在真实水面格上。
//   水体：直接取真实水面格（按噪声顺序取前 want 格），真实水面格不够时不再用噪声补齐。
export function classifyCounts(N, want, orders, terrain = null) {
  const n = N * N;
  const marks = new Uint8Array(n);
  const got = [0, 0, 0, 0];
  const water = terrain && terrain.waterMask && terrain.waterMask.length === n ? terrain.waterMask : null;
  const slope = terrain && terrain.grid && terrain.grid.N === N ? terrain.grid.slopeField() : null;
  const steep = slope ? COVER_RULES.builtMaxSlopeDeg : Infinity;
  const builtOK = (k) => !(water && water[k]) && !(slope && slope[k] >= steep);
  const notWater = water ? (k) => !water[k] : null;
  const pass = (kind, order, ok) => {
    for (let s = 0; s < n && got[kind] < want[kind]; s++) {
      const k = order[s];
      if (marks[k] !== COVER.OTHER) continue;
      if (ok && !ok(k)) continue;
      marks[k] = kind;
      got[kind]++;
    }
  };
  pass(COVER.BUILT, orders.built, slope || water ? builtOK : null);
  if (water) {
    for (let s = 0; s < n && got[COVER.WATER] < want[COVER.WATER]; s++) {
      const k = orders.water[s];
      if (!water[k] || marks[k] !== COVER.OTHER) continue;
      marks[k] = COVER.WATER;
      got[COVER.WATER]++;
    }
  } else {
    pass(COVER.WATER, orders.water, null);
  }
  pass(COVER.GREEN, orders.green, notWater);
  got[COVER.OTHER] = n - got[COVER.BUILT] - got[COVER.WATER] - got[COVER.GREEN];
  return {
    marks,
    counts: { built: got[COVER.BUILT], water: got[COVER.WATER], green: got[COVER.GREEN], other: got[COVER.OTHER] },
  };
}

// ---------------------------------------------------------------- 地表温度
// heatField(marks, { tBase, a, b, c })：T = T_base + a·建成区 − b·绿地 − c·水体。
// 每格只属于一类覆被，比例取 0 或 1；「其他」系数为 0，温度等于 T_base。
export function heatField(marks, { tBase, a, b, c }) {
  const out = new Float32Array(marks.length);
  for (let k = 0; k < marks.length; k++) {
    const m = marks[k];
    out[k] = m === COVER.BUILT ? tBase + a : m === COVER.GREEN ? tBase - b : m === COVER.WATER ? tBase - c : tBase;
  }
  return out;
}

export function heatStats(temp, counts) {
  const n = temp.length;
  let sum = 0;
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < n; k++) {
    const v = temp[k];
    sum += v;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return {
    meanT: n ? sum / n : 0,
    minT: n ? lo : 0,
    maxT: n ? hi : 0,
    shares: {
      built: n ? counts.built / n : 0,
      green: n ? counts.green / n : 0,
      water: n ? counts.water / n : 0,
      other: n ? counts.other / n : 0,
    },
  };
}

// heatRange({ tBase, a, b, c })：温度场的取值范围 [T_base − max(b, c), T_base + a]。
// 范围不随当前有哪些覆被变化，色带与图例位置才稳定；三个系数都为 0 时退回 T_base ± 0.5。
export function heatRange({ tBase, a, b, c }) {
  const lo = tBase - Math.max(b, c);
  const hi = tBase + a;
  if (hi - lo < 1) return { lo: tBase - 0.5, hi: tBase + 0.5 };
  return { lo, hi };
}

// heatLegendStops({ tBase, a, b, c }, counts)：图例刻度，只列当前存在的覆被类别，按温度从低到高。
export function heatLegendStops(p, counts) {
  const items = [];
  if (counts.water > 0) items.push({ key: 'water', T: p.tBase - p.c });
  if (counts.green > 0) items.push({ key: 'green', T: p.tBase - p.b });
  if (counts.other > 0) items.push({ key: 'other', T: p.tBase });
  if (counts.built > 0) items.push({ key: 'built', T: p.tBase + p.a });
  items.sort((x, y) => x.T - y.T || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  const { lo, hi } = heatRange(p);
  return items.map((it) => {
    const t = (it.T - lo) / (hi - lo);
    return { key: it.key, T: it.T, t, color: tempColor(t) };
  });
}

// ---------------------------------------------------------------- 读数用到的数值
// benchmarks({ a, b, c })：绿地 20%→70% 降温、建成区 30%→80% 升温、水体 10%→50% 降温，各多少度
export function benchmarks({ a, b, c }) {
  return {
    green: b * (BENCH.greenTo - BENCH.greenFrom),
    built: a * (BENCH.builtTo - BENCH.builtFrom),
    water: c * (BENCH.waterTo - BENCH.waterFrom),
  };
}

// greenToTarget(b, current, target)：绿地比例从当前值变到 target 的降温量；当前高于 target 时为负
export function greenToTarget(b, current, target = BENCH.greenTo) {
  return b * (target - current);
}

// ---------------------------------------------------------------- 剖面
// heatProfile(grid, temp, a, b)：沿 a→b 每格取一个点（步长 = grid.cellM，N = 129 时 31.25 m）
export function heatProfile(grid, temp, a, b) {
  const line = sampleLine(grid, a, b);
  const N = grid.N;
  const values = new Float32Array(line.n);
  for (let k = 0; k < line.n; k++) values[k] = temp[line.j[k] * N + line.i[k]];
  return { n: line.n, dist: line.dist, temp: values, stepM: grid.cellM };
}

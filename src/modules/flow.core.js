// flow.core.js —— 坡面水流离线演示沙盘的浅水内核（C1，教学示意模型，非工程水文计算）。
// 约束：纯计算，不碰 DOM、不碰 three、不发起网络请求；Node 可直接 import。全部公式自己写，参数为演示值。
import { WORLD } from '../core.js';

// 单位换算：1 mm/h = (1/1000)/3600 m/s ≈ 2.777777777777778e-7 m/s
export const MMH_TO_MS = 1 / 3.6e6;

export const FLOW = {
  G: 9.81, // 重力加速度 m/s²（演示常量）
  DRY: 1e-4, // 干格阈值 m（h ≤ DRY 不产生出流）
  CFL: 0.4, // CFL 数（演示值）
  DT_CAP: 0.05, // 单步封顶 0.05 s（演示值）
  STEPS_PER_FRAME: 4, // 每帧最多 4 步（演示值，控制主线程耗时）
  RES_DEFAULT: 64,
  RES_FINE: 96,
  DEFAULT_RAIN_RATE: 60, // mm/h 演示值
  DEFAULT_RAIN_DURATION: 20, // s 演示值
  DEFAULT_MANNING: 0.04, // 曼宁 n 演示值
  DEFAULT_INFIL: 0, // mm/h 演示值
  WET_DISPLAY: 1e-4, // 显示与湿润面积用的水深阈值 m
};

// 深度显示色带（蓝—青—黄—红；t 归一化），数组值 0–255
export const DEPTH_STOPS = [
  [0, [232, 242, 252]],
  [0.2, [150, 202, 240]],
  [0.5, [52, 140, 214]],
  [0.75, [250, 206, 84]],
  [1, [198, 58, 46]],
];

export function depthColor(t) {
  const v = t < 0 ? 0 : t > 1 ? 1 : t;
  for (let i = 1; i < DEPTH_STOPS.length; i++) {
    const a = DEPTH_STOPS[i - 1];
    const b = DEPTH_STOPS[i];
    if (v <= b[0]) {
      const f = (v - a[0]) / (b[0] - a[0] || 1);
      return [
        Math.round(a[1][0] + (b[1][0] - a[1][0]) * f),
        Math.round(a[1][1] + (b[1][1] - a[1][1]) * f),
        Math.round(a[1][2] + (b[1][2] - a[1][2]) * f),
      ];
    }
  }
  return DEPTH_STOPS[DEPTH_STOPS.length - 1][1].slice();
}

// 从 grid 求计算网格的床面高程与格距（双线性降采样；显式取 grid.cellM，缺失时回落到 2000 m/单位 的默认尺度）
export function sampleGridToBed(grid, res) {
  const N = grid.N;
  const n = Math.max(2, Math.floor(Number(res) || FLOW.RES_DEFAULT));
  const src = grid.data;
  const z = new Float64Array(n * n);
  for (let j = 0; j < n; j++) {
    const fy = ((j + 0.5) / n) * (N - 1);
    const y0 = Math.floor(fy);
    const y1 = Math.min(N - 1, y0 + 1);
    const wy = fy - y0;
    for (let i = 0; i < n; i++) {
      const fx = ((i + 0.5) / n) * (N - 1);
      const x0 = Math.floor(fx);
      const x1 = Math.min(N - 1, x0 + 1);
      const wx = fx - x0;
      const a = src[y0 * N + x0] * (1 - wx) + src[y0 * N + x1] * wx;
      const b = src[y1 * N + x0] * (1 - wx) + src[y1 * N + x1] * wx;
      z[j * n + i] = a * (1 - wy) + b * wy;
    }
  }
  let base = Number.isFinite(grid.cellM) && grid.cellM > 0 ? grid.cellM : 0;
  if (!(base > 0)) base = WORLD.cellMeters(N, WORLD.BASE_METERS_PER_UNIT);
  const dx = (base * (N - 1)) / n; // 保持计算域边长 = (N−1) 个全分辨率格距
  return { n, z, dx };
}

// createFlowState：状态全部放对象里（纯数据，Node 可测）
// opts: { n, dx, z, rainRate(mm/h), rainDuration(s), manning, infil(mm/h), boundary:'open'|'closed' }
export function createFlowState(opts = {}) {
  const n = Math.max(2, Math.floor(Number(opts.n) || 16));
  const dx = Number.isFinite(Number(opts.dx)) && Number(opts.dx) > 0 ? Number(opts.dx) : 31.25;
  const z = new Float64Array(n * n);
  const zs = opts.z;
  if (zs && typeof zs.length === 'number' && zs.length === n * n) {
    for (let k = 0; k < n * n; k++) z[k] = Number(zs[k]) || 0;
  }
  const rainRate = Number.isFinite(Number(opts.rainRate)) ? Math.max(0, Number(opts.rainRate)) : FLOW.DEFAULT_RAIN_RATE;
  const rainDuration = Number.isFinite(Number(opts.rainDuration)) ? Math.max(0, Number(opts.rainDuration)) : FLOW.DEFAULT_RAIN_DURATION;
  const manning = Number.isFinite(Number(opts.manning)) && Number(opts.manning) > 0 ? Number(opts.manning) : FLOW.DEFAULT_MANNING;
  const infil = Number.isFinite(Number(opts.infil)) ? Math.max(0, Number(opts.infil)) : FLOW.DEFAULT_INFIL;
  const boundary = opts.boundary === 'closed' ? 'closed' : 'open';
  return {
    n,
    dx,
    dx2: dx * dx,
    z,
    h: new Float64Array(n * n),
    delta: new Float64Array(n * n),
    t: 0,
    steps: 0,
    rainRate,
    rainDuration,
    rainMps: rainRate * MMH_TO_MS,
    manning,
    infil,
    infilMps: infil * MMH_TO_MS,
    boundary,
    dry: FLOW.DRY,
    g: FLOW.G,
    cfl: FLOW.CFL,
    dtCap: FLOW.DT_CAP,
    cumRain: 0, // 累计降雨体积 m³
    cumOutflow: 0, // 累计边界出流体积 m³
    cumInfil: 0, // 累计入渗体积 m³
    lastDt: 0,
  };
}

// stepFlow：推进一步，返回这一步用的 dt（秒）
// 显式、迎风、Manning 流速估通量、单格出流不超过该格存水；开放边界外流丢弃、闭环边界无越界通量。
export function stepFlow(s) {
  const n = s.n;
  const dx = s.dx;
  const dx2 = s.dx2;
  const z = s.z;
  const h = s.h;
  const delta = s.delta;
  const dry = s.dry;
  const g = s.g;
  const man = s.manning > 0 ? s.manning : 0.04;
  const open = s.boundary === 'open';

  // CFL：重力波速 √(g·h) 限制步长，并封顶 0.05 s
  let maxH = 0;
  for (let k = 0; k < h.length; k++) if (h[k] > maxH) maxH = h[k];
  const wave = Math.sqrt(g * Math.max(0, maxH));
  let dt = s.dtCap;
  if (wave > 1e-12) dt = Math.min(s.dtCap, (s.cfl * dx) / wave);
  if (!(dt > 1e-6)) dt = 1e-6;

  delta.fill(0);
  let outflow = 0;

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const hk = h[k];
      if (!(hk > dry)) continue; // 干格不出流
      const eta = z[k] + hk;
      // 单宽流量换算因子：vol = h·(1/n)·h^(2/3)·√(slope)·dx·dt = h·coef·√(slope)
      const coef = (Math.pow(hk, 2 / 3) / man) * dx * dt;
      let vL = 0;
      let vR = 0;
      let vU = 0;
      let vD = 0;
      let out = 0;
      // 四邻：仅当下游界面高程更低时流出（√slope）；越界按边界条件处理
      if (i > 0) {
        const diff = eta - (z[k - 1] + h[k - 1]);
        if (diff > 0) vL = hk * coef * Math.sqrt(diff / dx);
      } else if (open) {
        out += hk * coef * Math.sqrt(hk / dx);
      }
      if (i < n - 1) {
        const diff = eta - (z[k + 1] + h[k + 1]);
        if (diff > 0) vR = hk * coef * Math.sqrt(diff / dx);
      } else if (open) {
        out += hk * coef * Math.sqrt(hk / dx);
      }
      if (j > 0) {
        const diff = eta - (z[k - n] + h[k - n]);
        if (diff > 0) vU = hk * coef * Math.sqrt(diff / dx);
      } else if (open) {
        out += hk * coef * Math.sqrt(hk / dx);
      }
      if (j < n - 1) {
        const diff = eta - (z[k + n] + h[k + n]);
        if (diff > 0) vD = hk * coef * Math.sqrt(diff / dx);
      } else if (open) {
        out += hk * coef * Math.sqrt(hk / dx);
      }
      const total = vL + vR + vU + vD + out;
      if (!(total > 0)) continue;
      // 单步出流不超过该格存水体积
      const avail = hk * dx2;
      const scale = total > avail ? avail / total : 1;
      delta[k] -= total * scale;
      if (i > 0 && vL > 0) delta[k - 1] += vL * scale;
      if (i < n - 1 && vR > 0) delta[k + 1] += vR * scale;
      if (j > 0 && vU > 0) delta[k - n] += vU * scale;
      if (j < n - 1 && vD > 0) delta[k + n] += vD * scale;
      if (out > 0) outflow += out * scale;
    }
  }

  // 更新水深（除以格面积）
  for (let k = 0; k < h.length; k++) {
    let hn = h[k] + delta[k] / dx2;
    if (!(hn > 0)) hn = 0; // 无负水深
    h[k] = hn;
  }

  // 线性入渗库：dh = min(infil_rate·dt, h)
  let infilVol = 0;
  if (s.infilMps > 0) {
    const maxTake = s.infilMps * dt;
    for (let k = 0; k < h.length; k++) {
      const take = Math.min(h[k], maxTake);
      if (take > 0) {
        h[k] -= take;
        infilVol += take * dx2;
      }
    }
  }

  // 降雨：只在本步落在降雨时长内的那一段时间加雨
  const rainTime = Math.max(0, Math.min(dt, s.rainDuration - s.t));
  let rainVol = 0;
  if (rainTime > 0 && s.rainMps > 0) {
    const depth = s.rainMps * rainTime;
    for (let k = 0; k < h.length; k++) h[k] += depth;
    rainVol = depth * dx2 * n * n;
  }

  s.cumOutflow += outflow;
  s.cumInfil += infilVol;
  s.cumRain += rainVol;
  s.t += dt;
  s.steps += 1;
  s.lastDt = dt;
  return dt;
}

// stepFlowN：连跑 k 步，返回实际步数
export function stepFlowN(s, k) {
  const count = Math.max(0, Math.floor(Number(k) || 0));
  for (let i = 0; i < count; i++) stepFlow(s);
  return count;
}

// flowStats：统计与守恒检查（Σh·dx² + 累计出流 + 累计入渗 ≈ 累计降雨）
export function flowStats(s) {
  let total = 0;
  let maxDepth = 0;
  let minDepth = Infinity;
  let wet = 0;
  let hasNaN = false;
  for (let k = 0; k < s.h.length; k++) {
    const v = s.h[k];
    if (!Number.isFinite(v)) {
      hasNaN = true;
      continue;
    }
    total += v;
    if (v > maxDepth) maxDepth = v;
    if (v < minDepth) minDepth = v;
    if (v > FLOW.WET_DISPLAY) wet++;
  }
  const totalWater = total * s.dx2;
  const massError = totalWater + s.cumOutflow + s.cumInfil - s.cumRain;
  const massRelErr = Math.abs(s.cumRain) > 1e-12 ? Math.abs(massError) / Math.abs(s.cumRain) : Math.abs(massError);
  if (!Number.isFinite(minDepth)) minDepth = 0;
  return {
    t: s.t,
    steps: s.steps,
    dx: s.dx,
    totalWater,
    cumRain: s.cumRain,
    cumOutflow: s.cumOutflow,
    cumInfil: s.cumInfil,
    massError,
    massRelErr,
    maxDepth,
    meanDepth: total / s.h.length,
    minDepth,
    wetCount: wet,
    hasNaN,
  };
}

// upsampleFlow：把计算分辨率 n×n 的水深双线性插值到显示栅格 N×N（Float32Array，给现有字段着色层用）
export function upsampleFlow(h, n, N) {
  const out = new Float32Array(N * N);
  if (n === N) {
    for (let k = 0; k < out.length; k++) out[k] = h[k];
    return out;
  }
  for (let j = 0; j < N; j++) {
    let fy = ((j + 0.5) / N) * n - 0.5;
    if (fy < 0) fy = 0;
    if (fy > n - 1) fy = n - 1;
    const y0 = Math.floor(fy);
    const y1 = Math.min(n - 1, y0 + 1);
    const wy = fy - y0;
    for (let i = 0; i < N; i++) {
      let fx = ((i + 0.5) / N) * n - 0.5;
      if (fx < 0) fx = 0;
      if (fx > n - 1) fx = n - 1;
      const x0 = Math.floor(fx);
      const x1 = Math.min(n - 1, x0 + 1);
      const wx = fx - x0;
      const a = h[y0 * n + x0] * (1 - wx) + h[y0 * n + x1] * wx;
      const b = h[y1 * n + x0] * (1 - wx) + h[y1 * n + x1] * wx;
      out[j * N + i] = a * (1 - wy) + b * wy;
    }
  }
  return out;
}

// 质量重心（按水深加权）：给 smoke 验证“水从高处向低处净迁移”
export function flowCenterOfMass(s) {
  let sw = 0;
  let sx = 0;
  let sy = 0;
  const n = s.n;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const h = s.h[j * n + i];
      if (!(h > 0)) continue;
      sw += h;
      sx += h * i;
      sy += h * j;
    }
  }
  if (!(sw > 0)) return { x: 0, y: 0, weight: 0 };
  return { x: sx / sw, y: sy / sw, weight: sw };
}

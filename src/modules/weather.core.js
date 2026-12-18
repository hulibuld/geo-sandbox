// weather.core.js —— 05 气象沙盘的纯计算：迎风权重、抬升量、降水倍率、焚风增温、温度场、降水场与统计。
// 不 import 外壳、不碰 DOM、不碰 three，Node 里可直接 import 做自测。
// 约定：高度 h 一律是米；海拔差进公式前先换成 km；风向量 = 风吹去的方向（0° = +x，逆时针为正）。
import { lerpColor } from '../core.js';

// ---------------------------------------------------------------- 写死口径（任务书 05）
export const LAPSE_C_PER_KM = 6.5; // 自由大气平均气温直减率（℃/km）
export const WET_C_PER_KM = 5.5; // 湿绝热直减率（℃/km）
export const DRY_C_PER_KM = 9.8; // 干绝热直减率（℃/km）
export const FOEHN_CAP_C = 5; // 焚风增温封顶（℃）
export const LIFT_K = 0.5; // 降水倍率里的抬升系数
export const LIFT_MAX_KM = 0.9; // 抬升量上限（km）
export const LEE_FACTOR = 0.3; // 背风坡降水倍率
export const RAIN_MAX = 100; // 降雨强度量程（mm/d）
export const WINDWARD_COS = 0.5; // θ < 60° 判迎风（cosθ > 0.5）
export const LEEWARD_COS = -0.5; // θ > 120° 判背风（cosθ < −0.5）

// ---------------------------------------------------------------- 演示设定
export const POND_RATE_M_PER_S = 0.25; // 雨强 100 mm/d 时每秒往洼地里加的水深（米）
export const POND_TICK_MS = 200; // 蓄水时间片（毫秒）
export const INFILTRATE_STEP = 0.08; // 每次下渗去掉的积水比例
export const INFILTRATE_TICK_MS = 120; // 下渗时间片（毫秒）
export const FOG_RAIN_GAIN = 1; // 雾随雨强增大的系数：有效雾 = 设置雾浓度 ×（1 + 雨强/100）

// 温度色带（数据色，不随主题变）：冷蓝 → 浅蓝 → 浅黄 → 橙 → 红，按归一化位置 t ∈ [0,1] 取色
export const TEMP_STOPS = [
  [0, [44, 84, 168]],
  [0.25, [110, 164, 214]],
  [0.5, [226, 226, 190]],
  [0.75, [236, 160, 92]],
  [1, [190, 52, 44]],
];

const DEG = Math.PI / 180;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function tempColor(t) {
  return lerpColor(TEMP_STOPS, t);
}

// ---------------------------------------------------------------- 梯度与迎风权重
// gradientField(grid)：中央差分梯度（米/米），边界退化为单侧差分；Δ水平取米制格距。
export function gradientField(grid) {
  const N = grid.N;
  const cellM = grid.cellM;
  const d = grid.data;
  const gx = new Float32Array(N * N);
  const gy = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    const j0 = j > 0 ? j - 1 : 0;
    const j1 = j < N - 1 ? j + 1 : N - 1;
    for (let i = 0; i < N; i++) {
      const i0 = i > 0 ? i - 1 : 0;
      const i1 = i < N - 1 ? i + 1 : N - 1;
      const k = j * N + i;
      gx[k] = (d[j * N + i1] - d[j * N + i0]) / ((i1 - i0) * cellM);
      gy[k] = (d[j1 * N + i] - d[j0 * N + i]) / ((j1 - j0) * cellM);
    }
  }
  return { gx, gy };
}

// windExposure(grid, dirDeg, grad?)：迎风权重场 w ∈ [0,1]。
// a = (∇h·w)/√(1+|∇h|²) = cosθ，θ 为坡面外法向与来风方向（−w）的夹角；
// θ < 60°（a > 0.5）迎风 w = 1，θ > 120°（a < −0.5）背风 w = 0，中间线性过渡：w = clamp(a + 0.5, 0, 1)。
// dirDeg 是风吹去的方向。
export function windExposure(grid, dirDeg, grad) {
  const g = grad || gradientField(grid);
  const th = (Number(dirDeg) || 0) * DEG;
  const wx = Math.cos(th);
  const wy = Math.sin(th);
  const n = g.gx.length;
  const out = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const gx = g.gx[k];
    const gy = g.gy[k];
    const a = (gx * wx + gy * wy) / Math.sqrt(1 + gx * gx + gy * gy);
    out[k] = clamp(a + 0.5, 0, 1);
  }
  return out;
}

// liftKm(grid)：抬升量 U（km）= clamp((h − 全域最低点海拔)/1000, 0, 0.9)。
export function liftKm(grid) {
  const d = grid.data;
  const out = new Float32Array(d.length);
  for (let k = 0; k < d.length; k++) out[k] = clamp((d[k] - grid.min) / 1000, 0, LIFT_MAX_KM);
  return out;
}

// precipMultiplier(uKm, w)：M = 0.3 + (1 + 0.5·U − 0.3)·w。迎风 1–1.45，背风固定 0.3。
export function precipMultiplier(uKm, w) {
  return LEE_FACTOR + (1 + LIFT_K * uKm - LEE_FACTOR) * w;
}

// foehnDelta(grid, w)：ΔT = (1 − w) × min(5, (9.8 − 5.5) × (全域最高点海拔 − h)/1000)。
export function foehnDelta(grid, w) {
  const d = grid.data;
  const out = new Float32Array(d.length);
  for (let k = 0; k < d.length; k++) {
    const raw = ((DRY_C_PER_KM - WET_C_PER_KM) * (grid.max - d[k])) / 1000;
    out[k] = (1 - w[k]) * Math.min(FOEHN_CAP_C, raw > 0 ? raw : 0);
  }
  return out;
}

// temperatureField(grid, t0, w)：T = T0 − 6.5·h/1000 + ΔT焚风。
export function temperatureField(grid, t0, w) {
  const d = grid.data;
  const out = new Float32Array(d.length);
  const delta = foehnDelta(grid, w);
  for (let k = 0; k < d.length; k++) out[k] = t0 - (LAPSE_C_PER_KM * d[k]) / 1000 + delta[k];
  return out;
}

// precipitationField(grid, rain, w, lift?)：降水 = 基础降水 × M（mm/d）。
export function precipitationField(grid, rain, w, lift) {
  const u = lift || liftKm(grid);
  const base = clamp(Number(rain) || 0, 0, RAIN_MAX);
  const out = new Float32Array(u.length);
  for (let k = 0; k < u.length; k++) out[k] = base * precipMultiplier(u[k], w[k]);
  return out;
}

// cloudIntensity(uKm, w, rain)：降水云团强度场（0–1，演示设定）。
// 强度 = 朝向因子 clamp((w − 0.8)/0.2, 0, 1) × 抬升因子 (0.7 + 0.5·U)/1.15 × 雨强/100。
// 只有迎风坡（w > 0.8，即 θ 在 72° 以内）出云，越迎风、抬升越高、雨越大云越厚；其余坡面不出云。
export function cloudIntensity(uKm, w, rain) {
  const base = clamp(Number(rain) || 0, 0, RAIN_MAX) / RAIN_MAX;
  const facing = clamp((w - 0.8) / 0.2, 0, 1);
  return facing * ((1 + LIFT_K * uKm - LEE_FACTOR) / (1 + LIFT_K * LIFT_MAX_KM - LEE_FACTOR)) * base;
}

// computeFields(grid, { t0, rain, windDirDeg })：一次算齐 w / lift / mult / delta / temp / precip / cloud。
// cloud 是降水云团强度场（0–1），给 3D 视口的云片用。
export function computeFields(grid, { t0, rain, windDirDeg }) {
  const w = windExposure(grid, windDirDeg);
  const lift = liftKm(grid);
  const mult = new Float32Array(w.length);
  for (let k = 0; k < w.length; k++) mult[k] = precipMultiplier(lift[k], w[k]);
  const delta = foehnDelta(grid, w);
  const temp = new Float32Array(w.length);
  const precip = new Float32Array(w.length);
  const cloud = new Float32Array(w.length);
  const base = clamp(Number(rain) || 0, 0, RAIN_MAX);
  for (let k = 0; k < w.length; k++) {
    temp[k] = t0 - (LAPSE_C_PER_KM * grid.data[k]) / 1000 + delta[k];
    precip[k] = base * mult[k];
    cloud[k] = cloudIntensity(lift[k], w[k], base);
  }
  return { w, lift, mult, delta, temp, precip, cloud };
}

// weatherStats(grid, f)：迎风 / 背风 / 过渡格数、两侧平均降水、最大焚风增温、最高点与最低点气温、温度极值。
// 迎风 = w 达到 1（θ ≤ 60°），背风 = w 降到 0（θ ≥ 120°），其余算过渡。
export function weatherStats(grid, f) {
  const d = grid.data;
  const n = d.length;
  let windward = 0;
  let leeward = 0;
  let transition = 0;
  let pW = 0;
  let pL = 0;
  let maxDelta = 0;
  let hi = 0;
  let lo = 0;
  let tMin = Infinity;
  let tMax = -Infinity;
  for (let k = 0; k < n; k++) {
    const w = f.w[k];
    if (w >= 1) {
      windward++;
      pW += f.precip[k];
    } else if (w <= 0) {
      leeward++;
      pL += f.precip[k];
    } else {
      transition++;
    }
    if (f.delta[k] > maxDelta) maxDelta = f.delta[k];
    if (d[k] > d[hi]) hi = k;
    if (d[k] < d[lo]) lo = k;
    const tv = f.temp[k];
    if (tv < tMin) tMin = tv;
    if (tv > tMax) tMax = tv;
  }
  return {
    windward,
    leeward,
    transition,
    meanPrecipWindward: windward ? pW / windward : 0,
    meanPrecipLeeward: leeward ? pL / leeward : 0,
    maxDelta,
    summitH: d[hi],
    summitT: f.temp[hi],
    lowestH: d[lo],
    lowestT: f.temp[lo],
    tempMin: tMin,
    tempMax: tMax,
  };
}

// ---------------------------------------------------------------- 温度-海拔曲线（气块过山示意）
// 山顶气温：两条线在这里相接
export function summitTemp(grid, t0) {
  return t0 - (LAPSE_C_PER_KM * grid.max) / 1000;
}

// parcelTemp(grid, t0, h, side)：side = 'windward' 按湿绝热 5.5℃/km、'lee' 按干绝热 9.8℃/km，
// 从山顶（全域最高点）往下走到海拔 h 时的气温。
export function parcelTemp(grid, t0, h, side) {
  const rate = side === 'lee' ? DRY_C_PER_KM : WET_C_PER_KM;
  return summitTemp(grid, t0) + (rate * (grid.max - h)) / 1000;
}

// foehnCapElevation(grid)：焚风增温达到 +5℃ 封顶的海拔（米）。整座山都没到封顶时返回 null。
export function foehnCapElevation(grid) {
  const h = grid.max - (FOEHN_CAP_C * 1000) / (DRY_C_PER_KM - WET_C_PER_KM);
  return h > grid.min ? h : null;
}

// ---------------------------------------------------------------- 雨、雾、蓄水的换算
// rainParticleCount(rain, max)：雨粒子数随雨强线性变化
export function rainParticleCount(rain, max) {
  return Math.round(max * (clamp(Number(rain) || 0, 0, RAIN_MAX) / RAIN_MAX));
}

// rainDepthPerTick(rain)：每个蓄水时间片往洼地里加的水深（米）
export function rainDepthPerTick(rain) {
  return (clamp(Number(rain) || 0, 0, RAIN_MAX) / RAIN_MAX) * POND_RATE_M_PER_S * (POND_TICK_MS / 1000);
}

// fogWithRain(fog, rain)：有效雾浓度 = min(1, 设置雾浓度 ×（1 + 雨强/100)）；设置雾浓度为 0 时不出雾
export function fogWithRain(fog, rain) {
  const f = clamp(Number(fog) || 0, 0, 1);
  return clamp(f * (1 + FOG_RAIN_GAIN * (clamp(Number(rain) || 0, 0, RAIN_MAX) / RAIN_MAX)), 0, 1);
}

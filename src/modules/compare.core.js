// compare.core.js —— 同条件基线对比（A/B 实验）的纯计算内核。
// 约束：不碰 DOM、不碰 three、不发起网络请求，Node 里可直接 import 做单元测试。
// 只调用现有纯内核取指标，不新增任何公式；所有数值都属于模型输出（演示设定），不是工程评估。
import { computeFoS, soilPhiDeg, rootCohesion } from './fos.core.js';
import {
  DEMO,
  channelFields,
  supplyArea,
  sourceAmount,
  depositIncrement,
  rainForSource,
  evaluate,
} from './debris.core.js';
import { computeFields, weatherStats } from './weather.core.js';
import { coverOrdersFor, classifyCover, greenShare, heatField, heatStats } from './heat.core.js';
import { water } from '../water.js';

// 支持对比的模块（与六个模板块的 id 一致）
export const COMPARE_MODULES = ['fos', 'debris', 'weather', 'heat'];

export function supportsCompare(moduleId) {
  return COMPARE_MODULES.includes(moduleId);
}

// 栅格指纹：FNV-1a 32 位，逐格把高乘以 1000 取整后按字节哈希，O(N²) 一轮。
export function gridFingerprint(grid) {
  if (!grid || !grid.data) return '00000000';
  let h = 0x811c9dc5;
  const d = grid.data;
  for (let k = 0; k < d.length; k++) {
    const v = Math.round(d[k] * 1000) | 0;
    h = Math.imul(h ^ (v & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 8) & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 16) & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 24) & 0xff), 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// 深拷贝 state 快照：去掉高程修正层（edit）与侵蚀下切量（erosion）这类大数组；其余类型化数组转普通数组
function cloneState(state) {
  return JSON.parse(
    JSON.stringify(state, function replacer(k, v) {
      if ((k === 'edit' || k === 'erosion') && this === state.terrain && v != null) return undefined;
      return ArrayBuffer.isView(v) ? Array.from(v) : v;
    }),
  );
}

const metric = (id, labelKey, value, unit = '') => ({ id, labelKey, value: Number.isFinite(value) ? value : 0, unit });

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// 边坡参数：与 fos.js 的 currentParams() 同一套映射
function fosParams(state) {
  return {
    rain: state.weather.rain,
    z: state.hazard.z,
    phiDeg: soilPhiDeg(state.hazard.soil),
    cr: rootCohesion(state.cover.forest),
    slopeGain: state.hazard.slopeGain,
  };
}

// 真实水面掩膜：与热岛模块的 waterMask 同一判定（水面高于地表即为有水）
function waterMask(grid) {
  const w = water;
  if (!w || w.N !== grid.N || !w.surface || w.surface.length !== grid.data.length) return null;
  const mask = new Uint8Array(grid.data.length);
  for (let k = 0; k < mask.length; k++) mask[k] = w.surface[k] > grid.data[k] ? 1 : 0;
  return mask;
}

// 栅格级缓存：沟道场、供源面积按栅格对象缓存，避免每次滑动都重算整幅 D8 汇流
const channelCache = new WeakMap();
const supplyCache = new WeakMap();
const sourceRainCache = new WeakMap(); // grid -> Map(key → rain)

function debrisFields(grid) {
  let f = channelCache.get(grid);
  if (!f) {
    f = channelFields(grid);
    channelCache.set(grid, f);
  }
  return f;
}

function debrisSupply(grid) {
  let a = supplyCache.get(grid);
  if (a == null) {
    a = supplyArea(grid);
    supplyCache.set(grid, a);
  }
  return a;
}

function currentDeposit(state) {
  const d = state.hazard && state.hazard.deposit;
  if (!d) return null;
  const areaM2 = Number(d.areaM2);
  const volumeM3 = Number(d.volumeM3);
  const cells = Number(d.cells);
  if (!(areaM2 > 0) && !(volumeM3 > 0)) return null;
  return { areaM2: areaM2 > 0 ? areaM2 : 0, volumeM3: volumeM3 > 0 ? volumeM3 : 0, cells: cells > 0 ? cells : 0 };
}

// 泥石流物源：与 debris.js 的 currentSource() 同一映射（自动或手动覆盖 + 垮塌堆积增量）
function debrisSource(grid, state) {
  const fp = {
    z: state.hazard.z,
    phiDeg: soilPhiDeg(state.hazard.soil),
    cr: rootCohesion(state.cover.forest),
    slopeGain: state.hazard.slopeGain,
  };
  const supply = debrisSupply(grid);
  const deposit = currentDeposit(state);
  const auto = sourceAmount(grid, { ...fp, rain: state.weather.rain }, supply, deposit);
  const override = state.debris.sourceOverride;
  const manual = override != null && Number.isFinite(Number(override));
  const amount = manual ? clamp01(Number(override)) : auto;
  const ok = amount >= DEMO.sourceThreshold;
  let sourceRain;
  if (manual) sourceRain = ok ? 0 : Infinity;
  else {
    let map = sourceRainCache.get(grid);
    if (!map) {
      map = new Map();
      sourceRainCache.set(grid, map);
    }
    const dk = deposit ? `${deposit.areaM2}|${deposit.volumeM3}` : '';
    const key = [fp.z, fp.phiDeg, fp.cr, fp.slopeGain, supply, dk].join('|');
    if (map.has(key)) sourceRain = map.get(key);
    else {
      sourceRain = rainForSource(grid, fp, DEMO.sourceThreshold, supply, DEMO.rainMax, deposit);
      map.set(key, sourceRain);
    }
  }
  return { ok, sourceRain };
}

// collectMetrics(state, grid, moduleId) → [{ id, labelKey, value, unit }]
// 不支持的模块或没有栅格时返回空数组，不抛错。
export function collectMetrics(state, grid, moduleId) {
  if (!grid || !state || !supportsCompare(moduleId)) return [];
  if (moduleId === 'fos') {
    const res = computeFoS(grid, fosParams(state));
    return [
      metric('fos.minFoS', 'compare.metric.fos.minFoS', res.minFoS),
      metric('fos.slideArea', 'compare.metric.fos.slideAreaM2', res.slideAreaM2, 'm²'),
      metric('fos.collapseCount', 'compare.metric.fos.collapseCount', res.collapseCount),
    ];
  }
  if (moduleId === 'debris') {
    const f = debrisFields(grid);
    const src = debrisSource(grid, state);
    const wCells = state.debris && state.debris.wCells != null ? state.debris.wCells : DEMO.wCells;
    const W = wCells * grid.cellM;
    const ev = evaluate(f, {
      rain: state.weather.rain,
      dM: state.debris.dM,
      C: state.debris.C,
      W,
      sourceOK: src.ok,
      sourceRain: src.sourceRain,
    });
    return [
      metric('debris.start', 'compare.metric.debris.start', ev.counts.start),
      metric('debris.channel', 'compare.metric.debris.channel', ev.counts.channel),
    ];
  }
  if (moduleId === 'weather') {
    const f = computeFields(grid, { t0: state.weather.t0, rain: state.weather.rain, windDirDeg: state.weather.windDirDeg });
    const s = weatherStats(grid, f);
    return [
      metric('weather.precipWindward', 'compare.metric.weather.precipWindward', s.meanPrecipWindward, 'mm/d'),
      metric('weather.precipLeeward', 'compare.metric.weather.precipLeeward', s.meanPrecipLeeward, 'mm/d'),
      metric('weather.foehnMax', 'compare.metric.weather.foehnMax', s.maxDelta, '℃'),
      metric('weather.tempRange', 'compare.metric.weather.tempRange', s.tempMax - s.tempMin, '℃'),
    ];
  }
  if (moduleId === 'heat') {
    const p = { tBase: state.weather.t0, a: state.heat.a, b: state.heat.b, c: state.heat.c };
    const shares = { built: state.cover.built, green: greenShare(state.cover), water: state.cover.water };
    const terrain = { grid, waterMask: waterMask(grid) };
    const orders = coverOrdersFor(grid);
    const cls = classifyCover(grid.N, shares, orders, terrain);
    const temp = heatField(cls.marks, p);
    const stats = heatStats(temp, cls.counts);
    return [
      metric('heat.meanT', 'compare.metric.heat.meanT', stats.meanT, '℃'),
      metric('heat.tempRange', 'compare.metric.heat.tempRange', stats.maxT - stats.minT, '℃'),
    ];
  }
  return [];
}

// captureBaseline(state, grid, moduleId) → { moduleId, at, gridHash, state, metrics }
export function captureBaseline(state, grid, moduleId) {
  return {
    moduleId,
    at: Date.now(),
    gridHash: gridFingerprint(grid),
    state: cloneState(state),
    metrics: collectMetrics(state, grid, moduleId),
  };
}

// diffMetric(baseMetrics, curMetrics, moduleId) → [{ id, labelKey, base, cur, delta, unit }]
// 基线缺失、模块不支持或当前没有指标时返回空数组，不抛错。
export function diffMetric(baseMetrics, curMetrics, moduleId) {
  if (!supportsCompare(moduleId) || !Array.isArray(baseMetrics) || !Array.isArray(curMetrics)) return [];
  const byId = new Map();
  for (const m of curMetrics) if (m && m.id) byId.set(m.id, m);
  const out = [];
  for (const b of baseMetrics) {
    if (!b || !b.id) continue;
    const c = byId.get(b.id);
    if (!c) continue;
    const base = Number(b.value) || 0;
    const cur = Number(c.value) || 0;
    out.push({
      id: b.id,
      labelKey: b.labelKey || c.labelKey || b.id,
      base,
      cur,
      delta: cur - base,
      unit: b.unit || c.unit || '',
    });
  }
  return out;
}

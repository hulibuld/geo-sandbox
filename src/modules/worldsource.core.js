// worldsource.core.js —— 世界源管线：按“类型 + 种子 + 几何参数”确定性重建栅格；规范化 spec 与短哈希。
// 约束：纯函数，不碰 DOM、不碰 three、不发起网络请求。
// 与现网 terrain.rebuild() 走同一条构造链（buildTerrain + makeGrid），只是不读全局每单位米数、不带侵蚀层。
import { makeGrid } from '../core.js';
import { buildTerrain } from './terrain.core.js';

// 参与地形生成的几何参数键（其余如 ve / wire / coloring / edit / erosion 不进世界源）
export const GEOMETRY_KEYS = ['type', 'seed', 'heightScale', 'detail', 'duneKind', 'windDeg', 'duneA', 'duneShow'];

function sortKeys(obj) {
  const out = {};
  for (const k of Object.keys(obj).sort()) out[k] = obj[k];
  return out;
}

// canonicalSpec(state) → { type, seed, ...几何参数 }，键按字典序；去掉 edit / erosion / 展示项
export function canonicalSpec(state) {
  const t = (state && state.terrain) || {};
  const out = {};
  for (const k of GEOMETRY_KEYS.slice().sort()) {
    if (t[k] !== undefined && k !== 'edit' && k !== 'erosion') out[k] = t[k];
  }
  if (out.type == null) out.type = 'alpine';
  return out;
}

// 规范 JSON：键按字典序，用于哈希与比较
export function specJson(spec) {
  return JSON.stringify(sortKeys(spec || {}));
}

// specHash(spec) → 8 位十六进制短 id（FNV-1a 32 位）
export function specHash(spec) {
  const s = typeof spec === 'string' ? spec : specJson(spec);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i) & 0xff;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// buildWorld(spec) → { N, metersPerUnit, cellM, data, min, max, waterLevel }
// 不读全局 WORLD.METERS_PER_UNIT：每单位米数由 buildTerrain 显式按类型算出并挂在 heightAt 上。
export function buildWorld(spec) {
  const s = sortKeys(spec || {});
  const id = s.type || 'alpine';
  const terr = buildTerrain(id, s, null);
  const N = terr.N || 129;
  const grid = makeGrid({ heightAt: terr.heightAt, N, smooth: !!terr.smooth });
  return {
    N: grid.N,
    metersPerUnit: grid.metersPerUnit,
    cellM: grid.cellM,
    data: grid.data,
    min: grid.min,
    max: grid.max,
    waterLevel: terr.waterLevel,
  };
}

// 高程 → 16 位灰度量化：round((h − min) / (max − min) × 65535)；min = max 时全 0
export function quantizeHeight(grid) {
  const n = grid.N * grid.N;
  const out = new Uint16Array(n);
  const span = grid.max - grid.min;
  if (!(span > 0)) return out;
  for (let k = 0; k < n; k++) {
    let v = Math.round(((grid.data[k] - grid.min) / span) * 65535);
    if (v < 0) v = 0;
    else if (v > 65535) v = 65535;
    out[k] = v;
  }
  return out;
}

// 16 位灰度 → 高程：h = min + v / 65535 × (max − min)
export function dequantizeHeight(values, min, max) {
  const out = new Float32Array(values.length);
  const span = max - min;
  for (let k = 0; k < values.length; k++) out[k] = min + (values[k] / 65535) * span;
  return out;
}

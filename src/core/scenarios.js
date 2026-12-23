// src/core/scenarios.js —— 剧本、14 地貌（7 大地貌 + 7 部位预设）、3 沙丘子型与差异化 VE。
import { makeGrid, touchGrid } from './physics/core.js';
import { buildTerrain, PART_PRESETS as RAW_PARTS, DUNE_KINDS as RAW_DUNES, volcanoLayout } from './physics/terrain.core.js';
import { buildHill } from './hillTerrain.js';

// 默认进场剧本：西南高山峡谷（首屏即见峡谷、常态小河与红瓦村落）。
export const DEFAULT_SCENARIO_ID = 'southwest_canyon';
const SCENARIO_ALIAS = { southwest_gorge: 'southwest_canyon' };

export const SCENARIOS = [
  {
    id: 'zhejiang_hill', i18nKey: 'scenario.zhejiang', landformId: 'hill', seed: 202610,
    defaultRain: 85, stormDurationSec: 25, budget: 100, village: { count: 12, zone: 'footslope' },
    goalDamageMaxPct: 15, debris: false, conclusionKey: 'result.conclusion.zhejiang',
  },
  {
    id: 'southwest_canyon', i18nKey: 'scenario.southwest', landformId: 'alpine', seed: 202602,
    defaultRain: 90, stormDurationSec: 25, budget: 120, village: { count: 8, zone: 'fan' },
    goalDamageMaxPct: 15, debris: true, conclusionKey: 'result.conclusion.southwest',
  },
  {
    id: 'free_sandbox', i18nKey: 'scenario.free', landformId: 'alpine', seed: 202603,
    defaultRain: 50, stormDurationSec: 25, budget: Infinity, village: { count: 10, zone: 'footslope' },
    goalDamageMaxPct: null, debris: true, free: true, conclusionKey: 'result.conclusion.free',
  },
];

// 7 大地貌默认种子与差异化垂直夸大倍率（V5）。
export const LANDFORM_DEFAULTS = {
  alpine: { seed: 202602, defaultVE: 1.45 },
  karst: { seed: 202604, defaultVE: 1.8 },
  volcano: { seed: 202606, defaultVE: 1.0 },
  coast: { seed: 41, defaultVE: 3.4 },
  plain: { seed: 53, defaultVE: 2.8 },
  terrace: { seed: 202601, defaultVE: 3.2 },
  dune: { seed: 71, defaultVE: 4.8 },
};

// 7 个高中地理部位判读预设（默认 VE 1.6–2.2）。
const PART_VE = {
  'part-mixed': 2.0, 'part-peak': 1.8, 'part-ridge': 1.8, 'part-valley': 1.8,
  'part-saddle': 1.7, 'part-cliff': 1.6, 'part-basin': 1.8,
};
const KEY_MAP = {
  'part-mixed': 'part.mixed', 'part-peak': 'part.peak', 'part-ridge': 'part.ridge',
  'part-valley': 'part.valley', 'part-saddle': 'part.saddle', 'part-cliff': 'part.cliff',
  'part-basin': 'part.basin',
};
export const PART_PRESETS = RAW_PARTS.map((p) => ({
  id: p.id, key: KEY_MAP[p.id] || p.id, seed: p.seed, order: p.order, defaultVE: PART_VE[p.id] || 1.8,
}));
export const DUNE_KINDS = RAW_DUNES.map((d, i) => ({ id: d.id, key: ['dune.barchan', 'dune.transverse', 'dune.longitudinal'][i] || d.id }));

export function defaultVEFor(landformId) {
  if (landformId === 'hill') return 2.6;
  const hit = LANDFORM_DEFAULTS[landformId];
  if (hit) return hit.defaultVE;
  const part = PART_PRESETS.find((p) => p.id === landformId);
  return part ? part.defaultVE : 1.0;
}

export const FREE_LANDFORMS = [
  { id: 'alpine', key: 'landform.alpine', seed: LANDFORM_DEFAULTS.alpine.seed },
  { id: 'karst', key: 'landform.karst', seed: LANDFORM_DEFAULTS.karst.seed },
  { id: 'volcano', key: 'landform.volcano', seed: LANDFORM_DEFAULTS.volcano.seed },
  { id: 'coast', key: 'landform.coast', seed: LANDFORM_DEFAULTS.coast.seed },
  { id: 'plain', key: 'landform.plain', seed: LANDFORM_DEFAULTS.plain.seed },
  { id: 'terrace', key: 'landform.terrace', seed: LANDFORM_DEFAULTS.terrace.seed },
  { id: 'dune', key: 'landform.dune', seed: LANDFORM_DEFAULTS.dune.seed },
];

export const RAIN_MIN = 10;
export const RAIN_MAX = 100;

export function scenarioById(id) {
  const key = SCENARIO_ALIAS[id] || id;
  return SCENARIOS.find((s) => s.id === key) || SCENARIOS[0];
}

// 火山默认无侧锥种子过滤：逐号递增直到 volcanoLayout(s).side === null。
export function resolveSafeVolcanoSeed(rawSeed, forbidSidePeak = true) {
  let s = Math.max(1, Math.floor(Number(rawSeed) || 1));
  if (!forbidSidePeak) return s;
  for (let i = 0; i < 200; i++) {
    if (volcanoLayout(s).side === null) return s;
    s++;
  }
  return s;
}

export function isPartPreset(id) {
  return !!PART_PRESETS.find((p) => p.id === id);
}

export function scenarioSeed(scenario, landformId, seedOverride) {
  if (seedOverride != null && Number.isFinite(Number(seedOverride))) return Number(seedOverride);
  const part = PART_PRESETS.find((p) => p.id === landformId);
  if (part) return part.seed;
  if (scenario.free && landformId) {
    const hit = FREE_LANDFORMS.find((l) => l.id === landformId);
    if (hit) return hit.seed;
  }
  return scenario.seed;
}

// buildScenarioGrid：生成栅格并附带构造元信息（水位、部位锚点、公里格距、每单位米数）。
export function buildScenarioGrid(scenario, landformId, seedOverride, opts = {}) {
  const rawId = landformId || scenario.landformId;
  let id = rawId;
  let seed = scenarioSeed(scenario, id, seedOverride);
  if (id === 'hill') return buildHill(seed);
  if (id === 'volcano') seed = resolveSafeVolcanoSeed(seed, opts.forbidSidePeak !== false);
  const t = buildTerrain(id, { seed, duneKind: opts.duneKind, windDeg: opts.windDeg });
  let grid = makeGrid({ heightAt: t.heightAt, N: t.N, smooth: t.smooth });
  let waterLevel = t.waterLevel;
  if (id === 'coast') {
    // 海岸地貌：冻结内核不返回水位（以海平面 0 m 为海陆分界），在此补全海平面并放大峡湾山海落差。
    waterLevel = grid.min < 0 && grid.max > 0 ? 0 : grid.min + 0.22 * (grid.max - grid.min);
    const wl = waterLevel;
    for (let k = 0; k < grid.data.length; k++) {
      const d = grid.data[k] - wl;
      grid.data[k] = wl + (d >= 0 ? d * 1.95 : d * 1.5);
    }
    grid = touchGrid(grid);
  }
  return {
    grid, landformId: id, seed,
    built: {
      N: t.N, smooth: t.smooth, waterLevel, anchors: t.anchors || [],
      classify: t.classify || null, metersPerUnit: t.metersPerUnit || grid.metersPerUnit,
      datumM: t.datumM || 0, kmStepM: t.kmStepM || 1000, ripple: t.ripple || null,
    },
  };
}

// villageWaterLevel：只有带可见水面的海岸与平原在村落选址时避让水位；其他地貌保持原规则。
export function villageWaterLevel(landformId, built) {
  return (landformId === 'coast' || landformId === 'plain') && built ? built.waterLevel : null;
}

// placeVillage：确定性选址。footslope = 低处缓坡且邻近陡坡；fan = 最低处缓坡（沟口冲积扇）。
export function placeVillage(grid, spec, waterLevel = null) {
  const N = grid.N;
  const total = N * N;
  const slopes = new Float32Array(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) slopes[j * N + i] = grid.slopeDeg(i, j);
  }
  const fan = spec.zone === 'fan';
  const seedLimit = fan ? 15 : 18;
  const bfsLimit = fan ? 15 : 22;
  const wet = waterLevel != null;
  const wetPad = wet ? Math.min(8, 0.25 * (grid.max - waterLevel)) : 0;
  const dry = (k) => !wet || grid.data[k] > waterLevel + wetPad;
  const lowMax = wet
    ? waterLevel + wetPad + 0.28 * (grid.max - waterLevel - wetPad)
    : grid.min + (fan ? 10 : 0.28 * (grid.max - grid.min));
  const cands = [];
  for (let j = 2; j < N - 2; j++) {
    for (let i = 2; i < N - 2; i++) {
      const k = j * N + i;
      if (!dry(k) || slopes[k] > seedLimit || grid.data[k] > lowMax) continue;
      if (!fan) {
        let steepN = 0;
        for (let dj = -2; dj <= 2; dj++) {
          for (let di = -2; di <= 2; di++) {
            if (slopes[(j + dj) * N + (i + di)] >= 25) steepN++;
          }
        }
        if (steepN < 4) continue;
      }
      cands.push(k);
    }
  }
  // 坡脚选址：优先低处、坡度 8°–15° 的坡脚缓台，避免落在无堆积的谷底平地。
  const score = (k) => grid.data[k] + Math.abs(slopes[k] - 6) * 2.6;
  cands.sort((a, b) => score(a) - score(b) || a - b);
  if (!cands.length) {
    for (let j = 2; j < N - 2; j++) {
      for (let i = 2; i < N - 2; i++) {
        const k = j * N + i;
        if (slopes[k] < 28 && dry(k)) cands.push(k);
      }
    }
    cands.sort((a, b) => grid.data[a] - grid.data[b] || a - b);
  }
  // 泊松盘物理间距：129 网格两两 ≥7 格，257 网格两两 ≥14 格，根除屋檐黏连。
  const minGap = N >= 200 ? 14 : 7;
  const picked = [];
  const coords = [];
  const take = (gap) => {
    const g2 = gap * gap;
    for (const k of cands) {
      if (picked.length >= spec.count) break;
      const i = k % N;
      const j = (k / N) | 0;
      let ok = true;
      for (const c of coords) {
        const di = c[0] - i;
        const dj = c[1] - j;
        if (di * di + dj * dj < g2) { ok = false; break; }
      }
      if (!ok) continue;
      picked.push(k);
      coords.push([i, j]);
    }
  };
  for (const gap of [minGap, minGap * 0.82, minGap * 0.66, 3.2]) {
    if (picked.length >= spec.count) break;
    take(gap);
  }
  if (picked.length < spec.count) {
    const used = new Set(picked);
    for (let j = 1; j < N - 1 && picked.length < spec.count; j++) {
      for (let i = 1; i < N - 1 && picked.length < spec.count; i++) {
        const k = j * N + i;
        if (used.has(k) || slopes[k] >= bfsLimit || !dry(k)) continue;
        used.add(k);
        picked.push(k);
      }
    }
  }
  return picked.map((k) => {
    const i = k % N;
    const j = (k / N) | 0;
    const [x, y] = grid.toWorld(i, j);
    return { k, i, j, x, y, evacuated: false, damaged: false };
  });
}

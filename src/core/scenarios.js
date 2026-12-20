// src/core/scenarios.js —— 剧本、14 地貌（7 大地貌 + 7 部位预设）、3 沙丘子型与差异化 VE。
import { makeGrid } from './physics/core.js';
import { buildTerrain, PART_PRESETS as RAW_PARTS, DUNE_KINDS as RAW_DUNES, volcanoLayout } from './physics/terrain.core.js';

export const SCENARIOS = [
  {
    id: 'zhejiang_hill', i18nKey: 'scenario.zhejiang', landformId: 'terrace', seed: 202601,
    defaultRain: 85, stormDurationSec: 25, budget: 100, village: { count: 12, zone: 'footslope' },
    goalDamageMaxPct: 15, debris: false, conclusionKey: 'result.conclusion.zhejiang',
  },
  {
    id: 'southwest_gorge', i18nKey: 'scenario.southwest', landformId: 'alpine', seed: 202602,
    defaultRain: 90, stormDurationSec: 25, budget: 120, village: { count: 14, zone: 'fan' },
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
  volcano: { seed: 202606, defaultVE: 1.6 },
  coast: { seed: 41, defaultVE: 2.0 },
  plain: { seed: 53, defaultVE: 2.8 },
  terrace: { seed: 202601, defaultVE: 3.2 },
  dune: { seed: 71, defaultVE: 2.2 },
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
  return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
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
  if (id === 'volcano') seed = resolveSafeVolcanoSeed(seed, opts.forbidSidePeak !== false);
  const t = buildTerrain(id, { seed, duneKind: opts.duneKind, windDeg: opts.windDeg });
  const grid = makeGrid({ heightAt: t.heightAt, N: t.N, smooth: t.smooth });
  return {
    grid, landformId: id, seed,
    built: {
      N: t.N, smooth: t.smooth, waterLevel: t.waterLevel, anchors: t.anchors || [],
      classify: t.classify || null, metersPerUnit: t.metersPerUnit || grid.metersPerUnit,
      datumM: t.datumM || 0, kmStepM: t.kmStepM || 1000, ripple: t.ripple || null,
    },
  };
}

// placeVillage：确定性选址。footslope = 低处缓坡且邻近陡坡；fan = 最低处缓坡（沟口冲积扇）。
export function placeVillage(grid, spec) {
  const N = grid.N;
  const total = N * N;
  const slopes = new Float32Array(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) slopes[j * N + i] = grid.slopeDeg(i, j);
  }
  const fan = spec.zone === 'fan';
  const seedLimit = fan ? 15 : 6;
  const bfsLimit = fan ? 15 : 10;
  const lowMax = grid.min + (fan ? 10 : 0.2 * (grid.max - grid.min));
  const cands = [];
  for (let j = 2; j < N - 2; j++) {
    for (let i = 2; i < N - 2; i++) {
      const k = j * N + i;
      if (slopes[k] > seedLimit || grid.data[k] > lowMax) continue;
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
  cands.sort((a, b) => grid.data[a] - grid.data[b] || a - b);
  const seed = cands.length ? cands[0] : Math.floor(total / 2);
  const seen = new Set([seed]);
  const queue = [seed];
  const picked = [];
  while (queue.length && picked.length < spec.count) {
    const k = queue.shift();
    picked.push(k);
    const i = k % N;
    const j = (k / N) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const nk = nj * N + ni;
      if (seen.has(nk) || slopes[nk] >= bfsLimit) continue;
      seen.add(nk);
      queue.push(nk);
    }
  }
  if (picked.length < spec.count) {
    const si = seed % N;
    const sj = (seed / N) | 0;
    const rest = [];
    for (let j = 1; j < N - 1; j++) {
      for (let i = 1; i < N - 1; i++) {
        const k = j * N + i;
        if (seen.has(k) || slopes[k] >= bfsLimit) continue;
        rest.push({ k, d: Math.hypot(i - si, j - sj) });
      }
    }
    rest.sort((a, b) => a.d - b.d || a.k - b.k);
    for (const r of rest) {
      if (picked.length >= spec.count) break;
      seen.add(r.k);
      picked.push(r.k);
    }
  }
  return picked.map((k) => {
    const i = k % N;
    const j = (k / N) | 0;
    const [x, y] = grid.toWorld(i, j);
    return { k, i, j, x, y, evacuated: false, damaged: false };
  });
}

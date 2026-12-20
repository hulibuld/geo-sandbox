// src/core/scenarios.js —— 三个核心剧本配置与确定性村落选址。
import { makeGrid } from './physics/core.js';
import { buildTerrain } from './physics/terrain.core.js';

export const SCENARIOS = [
  {
    id: 'zhejiang_hill',
    i18nKey: 'scenario.zhejiang',
    landformId: 'terrace',
    seed: 202601,
    defaultRain: 85,
    stormDurationSec: 25,
    budget: 100,
    village: { count: 12, zone: 'footslope' },
    goalDamageMaxPct: 15,
    debris: false,
    conclusionKey: 'result.conclusion.zhejiang',
  },
  {
    id: 'southwest_gorge',
    i18nKey: 'scenario.southwest',
    landformId: 'alpine',
    seed: 202602,
    defaultRain: 90,
    stormDurationSec: 25,
    budget: 120,
    village: { count: 14, zone: 'fan' },
    goalDamageMaxPct: 15,
    debris: true,
    conclusionKey: 'result.conclusion.southwest',
  },
  {
    id: 'free_sandbox',
    i18nKey: 'scenario.free',
    landformId: 'alpine',
    seed: 202603,
    defaultRain: 50,
    stormDurationSec: 25,
    budget: Infinity,
    village: { count: 10, zone: 'footslope' },
    goalDamageMaxPct: null,
    debris: true,
    free: true,
    conclusionKey: 'result.conclusion.free',
  },
];

// LANDFORM_DEFAULTS：7 种地貌的默认种子与默认垂直夸大倍率（V4）。
export const LANDFORM_DEFAULTS = {
  alpine: { seed: 202602, defaultVE: 1.0 },
  karst: { seed: 202604, defaultVE: 1.35 },
  volcano: { seed: 202606, defaultVE: 1.0 },
  coast: { seed: 41, defaultVE: 2.0 },
  plain: { seed: 53, defaultVE: 4.5 },
  terrace: { seed: 202601, defaultVE: 2.2 },
  dune: { seed: 71, defaultVE: 3.5 },
};

export function defaultVEFor(landformId) {
  const hit = LANDFORM_DEFAULTS[landformId];
  return hit ? hit.defaultVE : 1.0;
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

export function scenarioSeed(scenario, landformId, seedOverride) {
  if (seedOverride != null && Number.isFinite(Number(seedOverride))) return Number(seedOverride);
  if (scenario.free && landformId) {
    const hit = FREE_LANDFORMS.find((l) => l.id === landformId);
    if (hit) return hit.seed;
  }
  return scenario.seed;
}

export function buildScenarioGrid(scenario, landformId, seedOverride) {
  const id = landformId || scenario.landformId;
  const seed = scenarioSeed(scenario, id, seedOverride);
  const t = buildTerrain(id, { seed });
  return { grid: makeGrid({ heightAt: t.heightAt, N: t.N, smooth: t.smooth }), landformId: id, seed };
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

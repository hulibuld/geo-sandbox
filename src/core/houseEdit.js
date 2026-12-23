// src/core/houseEdit.js —— 自由沙盘建民居：户数上限、水域与防黏连校验、数据写入与物理刷新。
import { refresh } from './simulation.js';

export const MAX_HOUSES = 28;

// canBuildHouse：自由沙盘落房前置校验（上限 / 水下 / 与已有民居格距过近）。
export function canBuildHouse(sim, i, j) {
  if (!sim || !sim.scenario.free) return { ok: false, reason: 'mode' };
  if (sim.houses.length >= MAX_HOUSES) return { ok: false, reason: 'limit' };
  const N = sim.grid.N;
  const ci = Math.max(0, Math.min(N - 1, i | 0));
  const cj = Math.max(0, Math.min(N - 1, j | 0));
  const k = cj * N + ci;
  const wl = sim.built && sim.built.waterLevel != null ? sim.built.waterLevel : null;
  if (wl != null && sim.grid.data[k] <= wl) return { ok: false, reason: 'water' };
  const minGap = Math.max(4, Math.round(N * 0.04));
  for (const h of sim.houses) {
    if (Math.hypot(h.i - ci, h.j - cj) < minGap) return { ok: false, reason: 'near' };
  }
  return { ok: true, i: ci, j: cj, k };
}

// addHouse：在自由沙盘落一户民居并刷新仿真版本，新房自动参与后续暴雨、滑坡与泥石流判定。
export function addHouse(sim, i, j) {
  const c = canBuildHouse(sim, i, j);
  if (!c.ok) return c;
  const [x, y] = sim.grid.toWorld(c.i, c.j);
  const id = sim.houses.reduce((m, h) => Math.max(m, h.id || 0), 0) + 1;
  sim.houses.push({
    id, origI: c.i, origJ: c.j, i: c.i, j: c.j, k: c.k, x, y,
    relocated: false, evacuated: false, damaged: false, damageCause: 'none',
    damageMetric: 0, deposit: 0, peakWaterDepth: 0, minFos: Infinity,
  });
  refresh(sim);
  return { ok: true, id, k: c.k };
}

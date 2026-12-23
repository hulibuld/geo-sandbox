// src/store/relocationActions.js —— 异地搬迁交互：选址预评估、单户/整村落址、选房与取消。
import { snapshot } from '../core/simulation.js';
import { relocateHouses, evaluateRelocationSite, RELOCATE_COST } from '../core/relocation.js';
import { layoutCells } from '../scene/houseLayout.js';
import { getState, getSim, notify, syncSim, setHint, pushUndo } from './sandboxStore.js';

// placeRelocation：在格 k 落址，把待搬迁民居迁入并扣分（整村自动排布）；可连续搬迁时保持画笔。
export function placeRelocation(k) {
  const sim = getSim();
  const state = getState();
  if (!sim || sim.running || !state.relocHouses.length) return { ok: false };
  const N = sim.grid.N;
  const before = snapshot(sim);
  const res = relocateHouses(sim, state.relocHouses, k % N, (k / N) | 0);
  if (!res.ok) {
    if (res.reason === 'budget') setHint('hint.budgetEmpty');
    notify();
    return res;
  }
  pushUndo({ kind: 'sim', snap: before });
  const more = sim.houses.some((h) => !h.relocated) && sim.budget >= RELOCATE_COST;
  Object.assign(state, more
    ? { brush: 'evacuate', relocStage: 'select', relocHouses: [], relocPreview: null }
    : { brush: null, relocStage: 'idle', relocHouses: [], relocPreview: null });
  setHint('hint.relocated', { n: res.count });
  syncSim();
  notify();
  return res;
}

// selectRelocHouse：选中一栋未搬迁民居——优先屏幕投影命中，否则按逻辑格与视觉排布格兜底。
export function selectRelocHouse(k, screenIdx = -1) {
  const sim = getSim();
  const state = getState();
  if (!sim || sim.running) return { ok: false, reason: 'none' };
  let best = screenIdx >= 0 && sim.houses[screenIdx] && !sim.houses[screenIdx].relocated ? screenIdx : -1;
  if (best < 0) {
    if (k == null || k < 0) { setHint('hint.noHouse'); notify(); return { ok: false, reason: 'none' }; }
    const N = sim.grid.N;
    const hi = k % N;
    const hj = (k / N) | 0;
    const lay = layoutCells(sim.grid, sim.houses.map((h) => h.k));
    const tol = Math.max(5.0, N * 0.055);
    let bd = tol;
    for (let idx = 0; idx < sim.houses.length; idx++) {
      const h = sim.houses[idx];
      if (h.relocated) continue;
      const p = lay[idx];
      const d = Math.min(Math.hypot(h.i - hi, h.j - hj), Math.hypot(p.vi - hi, p.vj - hj));
      if (d < bd) { bd = d; best = idx; }
    }
  }
  if (best < 0) { setHint('hint.noHouse'); notify(); return { ok: false, reason: 'none' }; }
  state.relocHouses = [best];
  state.relocStage = 'pick';
  setHint('hint.pickSite');
  notify();
  return { ok: true, count: 1 };
}

export function relocateAll() {
  const sim = getSim();
  const state = getState();
  if (!sim || sim.running) return;
  const idxs = [];
  sim.houses.forEach((h, idx) => { if (!h.relocated) idxs.push(idx); });
  if (!idxs.length) return;
  state.brush = 'evacuate';
  state.relocHouses = idxs;
  state.relocStage = 'pick';
  setHint('hint.pickSite');
  notify();
}

export function setRelocPreview(cell) {
  const sim = getSim();
  const state = getState();
  if (!sim || state.relocStage !== 'pick' || !cell) {
    if (state.relocPreview) { state.relocPreview = null; notify(); }
    return;
  }
  const ev = evaluateRelocationSite(sim, cell.i, cell.j);
  const cur = state.relocPreview;
  if (cur && cur.k === ev.k && cur.level === ev.level) return;
  state.relocPreview = { k: ev.k, i: ev.i, j: ev.j, level: ev.level, reasons: ev.reasons };
  setHint(ev.level === 'safe' ? 'hint.siteSafe' : ev.level === 'warn' ? 'hint.siteWarn' : 'hint.siteDanger');
  notify();
}

export function cancelRelocate() {
  const state = getState();
  Object.assign(state, { relocStage: 'idle', relocHouses: [], relocPreview: null });
  if (state.brush === 'evacuate') state.brush = null;
  setHint(null);
  notify();
}

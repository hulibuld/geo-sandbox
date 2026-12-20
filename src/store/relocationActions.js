// src/store/relocationActions.js —— 异地搬迁交互：选址预评估、单户/整村落址、取消。
import { snapshot } from '../core/simulation.js';
import { relocateHouses, evaluateRelocationSite } from '../core/relocation.js';
import { getState, getSim, notify, syncSim, setHint, pushUndo } from './sandboxStore.js';

// placeRelocation：在格 k 落址，把待搬迁民居迁入并扣分（整村自动排布）。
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
  Object.assign(state, { brush: null, relocStage: 'idle', relocHouses: [], relocPreview: null });
  setHint('hint.relocated', { n: res.count });
  syncSim();
  notify();
  return res;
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

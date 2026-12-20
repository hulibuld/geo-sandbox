// src/store/windowStore.js —— 右侧滑出侧栏面板的互斥显隐与本地记忆（含制图剖面双联）。
export const WINDOW_IDS = ['mapprofile', 'contour2d', 'profile', 'threshold', 'borehole', 'inspector', 'compare'];
export const WINDOW_DEFS = {
  mapprofile: { w: 440, key: 'win.mapprofile' },
  contour2d: { w: 344, key: 'win.contour' },
  profile: { w: 380, key: 'win.profile' },
  threshold: { w: 356, key: 'win.threshold' },
  borehole: { w: 340, key: 'win.borehole' },
  inspector: { w: 350, key: 'win.inspector' },
  compare: { w: 380, key: 'win.compare' },
};
const STORE_KEY = 'geo_v5_side_panel';
const listeners = new Set();
let state = null;

function defaults() {
  const out = {};
  WINDOW_IDS.forEach((id) => { out[id] = { open: false }; });
  return out;
}

function load() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const id = String(raw).trim();
      if (base[id]) base[id].open = true;
    }
  } catch (e) { /* 本次会话有效 */ }
  return base;
}

function persist() {
  try {
    const openId = WINDOW_IDS.find((id) => state[id].open);
    if (openId) localStorage.setItem(STORE_KEY, openId);
    else localStorage.removeItem(STORE_KEY);
  } catch (e) { /* 本次会话有效 */ }
}

function emit() {
  persist();
  for (const fn of listeners) fn(state);
}

export function initWindows() {
  if (!state) state = load();
  return state;
}

export function getWindows() {
  if (!state) initWindows();
  return state;
}

export function subscribeWindows(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function openWindow(id) {
  if (!state) initWindows();
  if (!state[id]) return;
  for (const k of WINDOW_IDS) state[k].open = k === id;
  emit();
}

export function closeWindow(id) {
  if (!state || !state[id]) return;
  state[id].open = false;
  emit();
}

export function toggleWindow(id) {
  if (!state) initWindows();
  if (!state[id]) return;
  if (state[id].open) closeWindow(id);
  else openWindow(id);
}

export function resetWindowLayout() {
  state = defaults();
  emit();
}

export function clampWindows() {
  /* 侧栏贴边定位，无需边界钳制 */
}

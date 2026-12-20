// src/store/windowStore.js —— 6 个可拖拽悬浮窗的位置 / 折叠 / 显隐 / 置顶 / 边缘吸附与本地记忆。
export const WINDOW_IDS = ['contour2d', 'profile', 'threshold', 'borehole', 'inspector', 'compare'];
export const WINDOW_DEFS = {
  contour2d: { w: 320, h: 396, key: 'win.contour' },
  profile: { w: 360, h: 268, key: 'win.profile' },
  threshold: { w: 344, h: 388, key: 'win.threshold' },
  borehole: { w: 320, h: 366, key: 'win.borehole' },
  inspector: { w: 334, h: 486, key: 'win.inspector' },
  compare: { w: 360, h: 300, key: 'win.compare' },
};
const STORE_KEY = 'geo_v5_windows';
const listeners = new Set();
let zTop = 30;
let state = null;

function viewport() {
  if (typeof window === 'undefined') return { vw: 1440, vh: 900 };
  return { vw: window.innerWidth || 1440, vh: window.innerHeight || 900 };
}

function clampPos(id, x, y) {
  const { vw, vh } = viewport();
  const d = WINDOW_DEFS[id];
  const maxX = Math.max(8, vw - d.w - 8);
  const maxY = Math.max(80, vh - 132);
  return {
    x: Math.max(8, Math.min(maxX, Math.round(x))),
    y: Math.max(80, Math.min(maxY, Math.round(y))),
  };
}

function defaults() {
  const { vw, vh } = viewport();
  const rightX = Math.max(8, vw - WINDOW_DEFS.contour2d.w - 12);
  const out = {};
  WINDOW_IDS.forEach((id, i) => {
    out[id] = { x: 16, y: 96, open: false, collapsed: false, z: 30 + i };
  });
  out.contour2d = { ...out.contour2d, ...clampPos('contour2d', rightX, 84), open: true, collapsed: false, z: 31 };
  out.threshold = { ...out.threshold, ...clampPos('threshold', rightX - 14, 84 + WINDOW_DEFS.contour2d.h + 10), open: true, collapsed: vh < 820, z: 32 };
  out.profile = { ...out.profile, ...clampPos('profile', 16, vh - 132 - 268), open: false, z: 33 };
  out.borehole = { ...out.borehole, ...clampPos('borehole', 16, 96), open: false, z: 34 };
  out.inspector = { ...out.inspector, ...clampPos('inspector', rightX - WINDOW_DEFS.inspector.w - 12, 96), open: false, z: 35 };
  out.compare = { ...out.compare, ...clampPos('compare', Math.round(vw / 2 - 180), 96), open: false, z: 36 };
  return out;
}

function load() {
  let saved = null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (e) { saved = null; }
  const base = defaults();
  if (saved && typeof saved === 'object') {
    for (const id of WINDOW_IDS) {
      const s = saved[id];
      if (!s) continue;
      const p = clampPos(id, Number(s.x) || base[id].x, Number(s.y) || base[id].y);
      base[id] = {
        x: p.x, y: p.y,
        open: s.open == null ? base[id].open : !!s.open,
        collapsed: !!s.collapsed,
        z: Number(s.z) || base[id].z,
      };
    }
  }
  return base;
}

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 本次会话有效 */ }
}

function emit() {
  persist();
  for (const fn of listeners) fn(state);
}

export function initWindows() {
  if (!state) state = load();
  zTop = 30;
  for (const id of WINDOW_IDS) zTop = Math.max(zTop, state[id].z || 30);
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

export function bringToFront(id) {
  if (!state || !state[id]) return;
  zTop = Math.max(zTop + 1, 31);
  state[id].z = zTop;
  emit();
}

export function openWindow(id) {
  if (!state) initWindows();
  if (!state[id]) return;
  state[id].open = true;
  bringToFront(id);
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

export function toggleCollapse(id) {
  if (!state || !state[id]) return;
  state[id].collapsed = !state[id].collapsed;
  emit();
}

// setWindowPos：拖拽中调用，边缘 ≤ 12px 磁性吸附到最近边界。
export function setWindowPos(id, x, y, snap = true) {
  if (!state || !state[id]) return;
  const { vw, vh } = viewport();
  let nx = x;
  let ny = y;
  if (snap) {
    if (nx < 8 + 12) nx = 8;
    if (nx > vw - WINDOW_DEFS[id].w - 8 - 12) nx = vw - WINDOW_DEFS[id].w - 8;
    if (ny < 80 + 12) ny = 80;
    if (ny > vh - 132 - 12) ny = vh - 132;
  }
  const p = clampPos(id, nx, ny);
  state[id].x = p.x;
  state[id].y = p.y;
  emit();
}

export function resetWindowLayout() {
  state = defaults();
  emit();
}

export function clampWindows() {
  if (!state) return;
  for (const id of WINDOW_IDS) {
    const p = clampPos(id, state[id].x, state[id].y);
    state[id].x = p.x;
    state[id].y = p.y;
  }
  emit();
}

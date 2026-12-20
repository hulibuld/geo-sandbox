// src/store/geoActions.js —— 主题三态、双模式、主循环与地理实验室/剖面/判据 action。
import {
  TICKS_PER_SEC, switchLandform, setVE as simSetVE, setSoil as simSetSoil,
  setBaseVeg as simSetBaseVeg, setWeather as simSetWeather,
} from '../core/simulation.js';
import { markLandformVisited } from '../core/assessment.js';
import { cycleLocale, getLocale } from '../i18n/index.js';
import { getState, getSim, notify, syncSim, resetTransient, selectScenario } from './sandboxStore.js';

const THEME_KEY = 'geo_theme';
export const THEMES = ['system', 'light', 'dark'];
export const MODES = ['defense', 'lab'];
const themeListeners = new Set();
let themeMode = readThemeMode();

function readThemeMode() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (THEMES.includes(v)) return v;
  } catch (e) { /* 无本地存储时退回跟随系统 */ }
  return 'system';
}
function prefersDark() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}
export function resolveTheme(mode = themeMode) {
  return mode === 'system' ? (prefersDark() ? 'dark' : 'light') : mode;
}
export function applyTheme() {
  if (typeof document !== 'undefined') document.documentElement.setAttribute('data-theme', resolveTheme());
}
export function initTheme() {
  applyTheme();
  if (typeof matchMedia === 'function') {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', () => {
        if (themeMode === 'system') { applyTheme(); emitTheme(); }
      });
    }
  }
  return themeMode;
}
export function getThemeMode() { return themeMode; }
export function getResolvedTheme() { return resolveTheme(); }
export function cycleTheme() {
  themeMode = THEMES[(THEMES.indexOf(themeMode) + 1) % THEMES.length];
  try { localStorage.setItem(THEME_KEY, themeMode); } catch (e) { /* 存不进去不影响本次会话 */ }
  applyTheme();
  emitTheme();
  return themeMode;
}
export function subscribeTheme(fn) {
  themeListeners.add(fn);
  return () => themeListeners.delete(fn);
}
function emitTheme() { for (const fn of themeListeners) fn(themeMode); }
export function nextMode(mode) { return mode === 'defense' ? 'lab' : 'defense'; }

// createSimLoop：按固定 tick 率推进暴雨演进，每帧最多追 4 步，done 时停表。
export function createSimLoop({ getSim, stepSim, onTick }) {
  let rafId = 0;
  let lastTs = 0;
  let acc = 0;
  function stop() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
    rafId = 0;
  }
  function frame(ts) {
    const sim = getSim();
    if (!sim || !sim.running) { rafId = 0; return; }
    const dt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    acc += dt * TICKS_PER_SEC;
    let n = 0;
    while (acc >= 1 && n < 4 && sim.running) { stepSim(sim); acc -= 1; n++; }
    if (n > 0 || sim.done) {
      onTick();
      if (sim.done) { rafId = 0; return; }
    }
    rafId = requestAnimationFrame(frame);
  }
  function start() {
    if (rafId || typeof requestAnimationFrame !== 'function') return;
    lastTs = performance.now();
    acc = 0;
    rafId = requestAnimationFrame(frame);
  }
  return { start, stop };
}

export function selectLandform(id) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  resetTransient();
  switchLandform(sim, id);
  markLandformVisited(id);
  const st = getState();
  st.brush = null;
  st.result = null;
  syncSim();
  notify();
}

export function randomizeSeed() {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  resetTransient();
  switchLandform(sim, sim.landformId, 1 + Math.floor(Math.random() * 999999));
  const st = getState();
  st.brush = null;
  st.result = null;
  syncSim();
  notify();
}

export function setVE(v) {
  const sim = getSim();
  if (!sim) return;
  simSetVE(sim, v);
  syncSim();
  notify();
}
export function setSoil(soil) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  simSetSoil(sim, soil);
  syncSim();
  notify();
}
export function setSoilZ(z) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  simSetSoil(sim, null, z);
  syncSim();
  notify();
}
export function setBaseVeg(v) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  simSetBaseVeg(sim, v);
  syncSim();
  notify();
}
export function setWeather(patch) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  simSetWeather(sim, patch);
  syncSim();
  notify();
}
export function setSunHour(h) {
  const st = getState();
  st.sunHour = Math.max(5, Math.min(20, Number(h) || 12));
  notify();
}
export function setSculptRadius(t) {
  const st = getState();
  st.sculptRadius = Math.max(0, Math.min(2, Number(t) | 0));
  notify();
}
export function setDrawerTab(tab) { getState().drawerTab = tab; notify(); }
export function setOverlayOption(key, val) { getState()[key] = val; notify(); }
export function setProfile(a, b) {
  const st = getState();
  st.profile = { a: a || st.profile.a, b: b || st.profile.b };
  notify();
}
export function beginProfilePick() {
  const st = getState();
  st.profileOpen = true;
  st.profilePick = 'a';
  st.brush = null;
  notify();
}
export function pickProfileCell(i, j) {
  const sim = getSim();
  const st = getState();
  if (!sim || !st.profilePick) return;
  const pt = sim.grid.toWorld(i, j);
  const cur = st.profile;
  if (st.profilePick === 'a') {
    st.profile = { a: pt, b: cur.b };
    st.profilePick = 'b';
  } else {
    st.profile = { a: cur.a, b: pt };
    st.profilePick = null;
  }
  notify();
}
export function clearProfilePick() {
  const st = getState();
  if (st.profilePick) { st.profilePick = null; notify(); }
}
export function setHoverHouse(info) {
  const st = getState();
  const cur = st.hoverHouse;
  if (!info && !cur) return;
  if (info && cur && info.n === cur.n && Math.abs(info.deposit - cur.deposit) < 0.005 &&
    info.damaged === cur.damaged && info.evacuated === cur.evacuated) return;
  st.hoverHouse = info;
  notify();
}
export function cycleThemeAction() {
  const st = getState();
  st.themeMode = cycleTheme();
  notify();
}
export function toggleMode() {
  selectScenario(nextMode(getState().mode) === 'lab' ? 'free_sandbox' : 'zhejiang_hill');
}
export function cycleLocaleAction() {
  cycleLocale();
  const st = getState();
  st.locale = getLocale();
  notify();
}

// src/store/geoActions.js —— 主题/语言直选、地貌/部位/沙丘、剖面/测距/钻孔、机位、导览与弹层动作。
import {
  TICKS_PER_SEC, switchLandform, setVE as simSetVE, setSoil as simSetSoil,
  setBaseVeg as simSetBaseVeg, setWeather as simSetWeather,
} from '../core/simulation.js';
import { defaultVEFor } from '../core/scenarios.js';
import { markLandformVisited } from '../core/assessment.js';
import { setLocale, getLocale } from '../i18n/index.js';
import { openWindow } from './windowStore.js';
import { setMuted } from './viewActions.js';
import {
  getState, getSim, notify, syncSim, selectScenario, switchLandformAction,
} from './sandboxStore.js';
export * from './exportActions.js';

export const THEMES = ['light', 'dark'];
export const LOCALE_TAGS = ['zh-CN', 'zh-TW', 'en'];
const THEME_KEY = 'geo_v5_theme';
// 旧版本存过的三套主题名：图册/投影并入明亮，夜间并入暗色。
const LEGACY_THEME = { atlas: 'light', projector: 'light', night: 'dark' };
const themeListeners = new Set();

function applyThemeAttr(theme) {
  if (typeof document !== 'undefined') document.documentElement.setAttribute('data-theme', theme);
}
export function initTheme() {
  let theme = 'light';
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (THEMES.includes(v)) theme = v;
    else if (LEGACY_THEME[v]) theme = LEGACY_THEME[v];
  } catch (e) { /* 默认明亮 */ }
  applyThemeAttr(theme);
  return theme;
}
export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* 本次会话生效 */ }
  applyThemeAttr(theme);
  getState().theme = theme;
  for (const fn of themeListeners) fn(theme);
  notify();
}
export function subscribeTheme(fn) {
  themeListeners.add(fn);
  return () => themeListeners.delete(fn);
}
export function setLocaleAction(loc) {
  setLocale(loc);
  getState().locale = getLocale();
  notify();
}

// createSimLoop：按固定 tick 率推进暴雨演进，每帧最多追 4 步，done 时停表。
export function createSimLoop({ getSim: gs, stepSim, onTick }) {
  let rafId = 0;
  let lastTs = 0;
  let acc = 0;
  function stop() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
    rafId = 0;
  }
  function frame(ts) {
    const sim = gs();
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
  switchLandformAction(id);
}
export function selectPart(id) {
  const sim = getSim();
  if (!sim || !sim.scenario.free || !id) return;
  switchLandformAction(id);
}
export function selectDuneKind(kind) {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  switchLandformAction('dune', sim.seed, { duneKind: kind });
}
export function toggleSinglePeak() {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  switchLandformAction('volcano', sim.seed, { forbidSidePeak: !(sim.forbidSidePeak !== false) });
}
export function randomizeSeed() {
  const sim = getSim();
  if (!sim || !sim.scenario.free) return;
  switchLandformAction(sim.landformId, 1 + Math.floor(Math.random() * 999999));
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
  getState().sunHour = Math.max(0, Math.min(23.95, Number(h) || 0));
  notify();
}
export function setSculptRadius(t) {
  getState().sculptRadius = Math.max(0, Math.min(2, Number(t) | 0));
  notify();
}
export function setViewMode(mode) { getState().viewMode = mode | 0; notify(); }
export function setOverlayOption(key, val) { getState()[key] = val; notify(); }
export function setProfileMode(mode) { getState().profileMode = mode; notify(); }
export function setContourOpt(key, val) {
  const st = getState();
  st.contourOpt = { ...st.contourOpt, [key]: val };
  notify();
}

export function setProfile(a, b) {
  const st = getState();
  st.profile = { a: a || st.profile.a, b: b || st.profile.b };
  notify();
}
export function beginProfilePick() {
  const st = getState();
  openWindow('profile');
  st.profileOpen = true;
  st.profilePick = 'a';
  st.brush = null;
  st.measureMode = false;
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

export function toggleMeasure() {
  const st = getState();
  st.measureMode = !st.measureMode;
  st.measureA = null;
  st.measureB = null;
  if (st.measureMode) { st.brush = null; st.profilePick = null; st.boreholePick = false; }
  notify();
}
export function measurePick(i, j) {
  const sim = getSim();
  const st = getState();
  if (!sim || !st.measureMode) return;
  const pt = sim.grid.toWorld(i, j);
  if (!st.measureA) st.measureA = pt;
  else if (!st.measureB) st.measureB = pt;
  else { st.measureA = pt; st.measureB = null; }
  notify();
}
export function toggleBoreholePick() {
  const st = getState();
  const next = !st.boreholePick;
  st.boreholePick = next;
  if (next) { st.brush = null; st.measureMode = false; st.profilePick = null; openWindow('borehole'); }
  notify();
}
export function setBorehole(i, j) {
  const st = getState();
  st.borehole = { i, j };
  st.boreholePick = false;
  notify();
}
export function setHoverHouse(info) {
  const st = getState();
  const cur = st.hoverHouse;
  if (!info && !cur) return;
  if (info && cur && info.n === cur.n && Math.abs(info.deposit - cur.deposit) < 0.005
    && info.damaged === cur.damaged && info.relocated === cur.relocated) return;
  st.hoverHouse = info;
  notify();
}

export function setCamera(preset) {
  const st = getState();
  st.camPreset = preset;
  st.camSeq = (st.camSeq || 0) + 1;
  notify();
}
export function toggleAutoOrbit() {
  const st = getState();
  st.autoOrbit = !st.autoOrbit;
  notify();
}

let lectureVe = null;
export function resetLectureVe() { lectureVe = null; }
export function startLecture() {
  const st = getState();
  const sim = getSim();
  if (!st.lectureOpen) lectureVe = sim ? sim.ve : null;
  st.lectureOpen = true;
  st.lectureStep = 0;
  applyLectureStep(0);
  notify();
}
export function setLectureStep(n) {
  const st = getState();
  st.lectureStep = Math.max(0, Math.min(6, n));
  applyLectureStep(st.lectureStep);
  notify();
}
export function exitLecture() {
  const st = getState();
  const wasOpen = !!st.lectureOpen;
  st.lectureOpen = false;
  const sim = getSim();
  if (wasOpen && sim && lectureVe != null) {
    simSetVE(sim, lectureVe);
    syncSim();
  }
  lectureVe = null;
  notify();
}
function applyLectureStep(step) {
  const st = getState();
  const sim = getSim();
  st.viewMode = 0;
  st.showParts = false;
  if (step === 0) {
    setCamera('top');
    if (sim) simSetVE(sim, 0.35);
    openWindow('mapprofile');
    st.showContours = true;
  } else if (step === 1) {
    setCamera('persp');
    if (sim) simSetVE(sim, defaultVEFor(sim.landformId));
  } else if (step === 2) {
    st.viewMode = 2;
    openWindow('inspector');
  } else if (step === 3) {
    st.viewMode = 4;
    st.showHachure = true;
    st.showParts = true;
    openWindow('mapprofile');
  } else if (step === 4) {
    openWindow('mapprofile');
    setCamera('profile');
  } else if (step === 5) {
    st.viewMode = 1;
    openWindow('threshold');
    setCamera('village');
  } else if (step === 6) {
    setCamera('persp');
  }
  syncSim();
}
export function focusAt(x, y) {
  const s = getState();
  s.focus = [x, y];
  s.camPreset = 'focus';
  s.camSeq = (s.camSeq || 0) + 1;
  notify();
}
export function toggleMute() {
  const s = getState();
  setMuted(!s.muted);
}
export function openModal(name) { getState().modal = name; notify(); }
export function closeModal() { getState().modal = null; notify(); }
export function setSettingsOpen(open) { getState().settingsOpen = !!open; notify(); }
export function demoLandform(id) {
  if (getState().mode !== 'lab') selectScenario('free_sandbox');
  switchLandformAction(id);
  getState().showParts = true;
  closeModal();
}

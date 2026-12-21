// src/store/viewActions.js —— 画质档位、帧率显示、降档提示、相机移动态与静音等视图级动作。
import { getState, notify } from './sandboxStore.js';
import { syncRainSound, syncDebrisSound } from '../audio/rainSound.js';

export function setQuality(id) {
  const s = getState();
  s.quality = id === 'ultra' ? 'ultra' : 'normal';
  s.perfAlertOpen = false;
  notify();
}
export function setShowFps(on) { getState().showFps = !!on; notify(); }
export function setLiveFps(fps) { getState().liveFps = Math.max(0, fps | 0); notify(); }
export function setPerfAlertOpen(open) { getState().perfAlertOpen = !!open; notify(); }
export function dismissPerfAlert() {
  const s = getState();
  s.perfAlertOpen = false;
  s.perfAlertDismissed = true;
  notify();
}
export function setCameraMoving(v) {
  const s = getState();
  if (s.cameraMoving === !!v) return;
  s.cameraMoving = !!v;
  notify();
}
export function setProfilePanelOpen(v) { getState().profilePanelOpen = !!v; notify(); }
// 右侧停靠栏的展开态（图标 / 图标+名称+说明）记在本地，下次打开沿用。
const RAIL_KEY = 'geo_v5_rail_expanded';
export function initRailExpanded() {
  try { return localStorage.getItem(RAIL_KEY) === '1'; } catch (e) { return false; }
}
export function setRailExpanded(v) {
  const s = getState();
  s.railExpanded = !!v;
  try { localStorage.setItem(RAIL_KEY, v ? '1' : '0'); } catch (e) { /* 本次会话生效 */ }
  notify();
}
export function setMuted(v) {
  const s = getState();
  s.muted = !!v;
  if (s.muted) { syncRainSound(0); syncDebrisSound(0); }
  else syncRainSound(s.running ? s.rain : 0);
  notify();
}

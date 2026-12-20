// src/core/fpsMonitor.js —— 实时帧率采样器与精美档连续低帧率监测。
import { getState } from '../store/sandboxStore.js';
import { setLiveFps, setPerfAlertOpen } from '../store/viewActions.js';

const WINDOW_MS = 500;
const LOW_STREAK_LIMIT = 6;
const LOW_FPS = 20;
let winStart = 0;
let frames = 0;
let lowStreak = 0;
let lastFps = 60;

export function resetFpsMonitor() {
  winStart = 0;
  frames = 0;
  lowStreak = 0;
  lastFps = 60;
}

export function tickFps(nowMs) {
  if (!winStart) {
    winStart = nowMs;
    frames = 0;
    return;
  }
  frames++;
  const elapsed = nowMs - winStart;
  if (elapsed < WINDOW_MS) return;
  const fps = Math.max(0, Math.round((frames * 1000) / elapsed));
  winStart = nowMs;
  frames = 0;
  if (fps !== lastFps) {
    lastFps = fps;
    setLiveFps(fps);
  }
  const st = getState();
  if (st.quality === 'ultra' && !st.perfAlertDismissed) {
    if (fps < LOW_FPS) lowStreak++;
    else lowStreak = 0;
    if (lowStreak >= LOW_STREAK_LIMIT) {
      lowStreak = 0;
      setPerfAlertOpen(true);
    }
  } else {
    lowStreak = 0;
  }
}

// src/store/erosionActions.js —— 流水侵蚀与风力侵蚀的播放/暂停/单步/重置动作。
import { getSim, getState, syncSim, notify } from './sandboxStore.js';
import { runErosionStep, rebuildSculptGrid } from '../core/simulation.js';
import { windErosionStep, resetWindErosion } from '../core/windErosion.js';

let erodeTimer = 0;
let windTimer = 0;

function stopErode() {
  if (erodeTimer) { clearInterval(erodeTimer); erodeTimer = 0; }
  getState().erodingPlay = false;
}
function stopWind() {
  if (windTimer) { clearInterval(windTimer); windTimer = 0; }
  getState().windPlay = false;
  getState().windEroding = false;
}

export function stepErosion() {
  const sim = getSim();
  if (!sim || sim.running) return;
  runErosionStep(sim);
  sim.erosion.shown.set(sim.erosion.target);
  sim.erosion.animating = false;
  rebuildSculptGrid(sim);
  syncSim();
  notify();
}

export function toggleErosionPlay() {
  const s = getState();
  if (s.erodingPlay) {
    stopErode();
    notify();
    return;
  }
  const sim = getSim();
  if (!sim || sim.running) return;
  stepErosion();
  s.erodingPlay = true;
  erodeTimer = setInterval(() => {
    const sim = getSim();
    if (!sim || sim.running) { stopErode(); notify(); return; }
    stepErosion();
  }, 900);
  notify();
}

export function resetErosion() {
  const sim = getSim();
  stopErode();
  if (sim && sim.erosion) {
    sim.erosion.target.fill(0);
    sim.erosion.shown.fill(0);
    sim.erosion.animating = false;
    rebuildSculptGrid(sim);
    syncSim();
  }
  notify();
}

export function stepWind() {
  const sim = getSim();
  if (!sim || sim.running) return;
  windErosionStep(sim, 1);
  syncSim();
  notify();
}

export function toggleWindPlay() {
  const s = getState();
  if (s.windPlay) {
    stopWind();
    notify();
    return;
  }
  const sim = getSim();
  if (!sim || sim.running) return;
  s.windPlay = true;
  s.windEroding = true;
  stepWind();
  windTimer = setInterval(() => {
    const sim = getSim();
    if (!sim || sim.running) { stopWind(); notify(); return; }
    stepWind();
  }, 520);
  notify();
}

export function resetWind() {
  const sim = getSim();
  stopWind();
  if (sim) {
    resetWindErosion(sim);
    syncSim();
  }
  notify();
}

export function stopAllErosion() {
  stopErode();
  stopWind();
}

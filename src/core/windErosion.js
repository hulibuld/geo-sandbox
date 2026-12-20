// src/core/windErosion.js —— 风力侵蚀粒子算法：顺风向搬运松散颗粒，坡度超过 32° 休止角时自动崩塌。
import { rebuildSculptGrid } from './simulation.js';

const DEG = Math.PI / 180;
const REPOSE_DEG = 32;

export function windErosionStep(sim, strength = 1) {
  const grid = sim.grid;
  const N = grid.N;
  const delta = sim.sculptDelta;
  if (!delta || N < 3) return 0;
  const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = Math.cos(rad);
  const stepW = 2 / (N - 1);
  const mpu = grid.metersPerUnit || 2000;
  const cellM = stepW * mpu;
  const tanRepose = Math.tan(REPOSE_DEG * DEG);
  const amp = Math.max(0.05, Math.min(0.4, 0.06 + sim.weather.windSpeed * 0.012)) * strength;
  const changes = new Float32Array(N * N);
  let moved = 0;
  for (let j = 1; j < N - 1; j++) {
    for (let i = 1; i < N - 1; i++) {
      const k = j * N + i;
      const h = grid.data[k];
      const ni = Math.max(0, Math.min(N - 1, Math.round(i + dx)));
      const nj = Math.max(0, Math.min(N - 1, Math.round(j + dy)));
      const nk = nj * N + ni;
      if (nk === k) continue;
      const slope = (h - grid.data[nk]) / cellM;
      const drop = Math.min(amp, Math.max(0, slope) * cellM * 0.18 + amp * 0.25);
      if (slope > tanRepose) {
        changes[k] -= drop * 2.2;
        changes[nk] += drop * 2.2;
        moved++;
      } else if (grid.slopeDeg(i, j) < 26) {
        changes[k] -= drop * 0.5;
        changes[nk] += drop * 0.5;
        moved++;
      }
    }
  }
  for (let k = 0; k < changes.length; k++) {
    if (changes[k] !== 0) {
      const v = delta[k] + changes[k];
      delta[k] = Math.max(-60, Math.min(60, v));
    }
  }
  rebuildSculptGrid(sim);
  return moved;
}

export function resetWindErosion(sim) {
  if (!sim.sculptDelta) return;
  sim.sculptDelta.fill(0);
  rebuildSculptGrid(sim);
}

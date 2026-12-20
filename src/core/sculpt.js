// src/core/sculpt.js —— 地理实验室自由捏山：4 种笔刷 × 3 档半径，独立高程修正层。
import { touchGrid } from './physics/core.js';

export const SCULPT_BRUSHES = {
  raise: { key: 'brush.raise', gain: 18 },
  lower: { key: 'brush.lower', gain: -18 },
  smooth: { key: 'brush.smooth', gain: 0 },
  trench: { key: 'brush.trench', gain: -26 },
};

// 3 档半径以 129 栅格为基准，按当前网格边长等比缩放。
export const SCULPT_RADII = [3, 6, 10];
export const SCULPT_MAX_UNDO = 20;

export function isSculptBrush(id) {
  return !!SCULPT_BRUSHES[id];
}

export function sculptRadius(N, tier) {
  const t = Math.max(0, Math.min(SCULPT_RADII.length - 1, Number(tier) || 0));
  return Math.max(2, Math.round((SCULPT_RADII[t] * N) / 129));
}

export function createSculpt(N) {
  return new Float32Array(N * N);
}

// applySculpt：在 baseData + delta 上施加单笔；返回是否产生变化。
export function applySculpt(baseData, delta, N, brushId, k, radius) {
  const brush = SCULPT_BRUSHES[brushId];
  if (!brush) return false;
  const bi = k % N;
  const bj = (k / N) | 0;
  const R = Math.max(1, radius | 0);
  const r2 = R * R;
  if (brushId === 'smooth') {
    const side = 2 * R + 1;
    const src = new Float32Array(side * side);
    for (let dj = -R; dj <= R; dj++) {
      for (let di = -R; di <= R; di++) {
        const i = bi + di;
        const j = bj + dj;
        if (i < 0 || j < 0 || i >= N || j >= N) continue;
        const idx = j * N + i;
        src[(dj + R) * side + (di + R)] = baseData[idx] + delta[idx];
      }
    }
    for (let dj = -R; dj <= R; dj++) {
      for (let di = -R; di <= R; di++) {
        const d2 = di * di + dj * dj;
        if (d2 > r2) continue;
        const i = bi + di;
        const j = bj + dj;
        if (i < 0 || j < 0 || i >= N || j >= N) continue;
        const idx = j * N + i;
        const w = Math.exp(-d2 / (r2 * 0.45));
        let sum = 0;
        let cnt = 0;
        for (let qj = -1; qj <= 1; qj++) {
          for (let qi = -1; qi <= 1; qi++) {
            const ni = i + qi;
            const nj = j + qj;
            if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
            const ddi = ni - bi;
            const ddj = nj - bj;
            const inside = Math.abs(ddi) <= R && Math.abs(ddj) <= R;
            sum += inside
              ? src[(ddj + R) * side + (ddi + R)]
              : baseData[nj * N + ni] + delta[nj * N + ni];
            cnt++;
          }
        }
        const mean = sum / cnt;
        const cur = baseData[idx] + delta[idx];
        delta[idx] += (mean - cur) * w * 0.85;
      }
    }
    return true;
  }
  const sharp = brushId === 'trench' ? 0.32 : 0.5;
  for (let dj = -R; dj <= R; dj++) {
    for (let di = -R; di <= R; di++) {
      const d2 = di * di + dj * dj;
      if (d2 > r2) continue;
      const i = bi + di;
      const j = bj + dj;
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const w = Math.exp(-d2 / (r2 * sharp));
      delta[j * N + i] += brush.gain * w;
    }
  }
  return true;
}

// sculptGrid：把基准栅格与修正层叠加成新的工作栅格对象（触发按对象身份缓存的失效）。
export function sculptGrid(baseGrid, delta) {
  const data = Float32Array.from(baseGrid.data);
  for (let k = 0; k < data.length; k++) data[k] += delta[k];
  return touchGrid({ N: baseGrid.N, metersPerUnit: baseGrid.metersPerUnit, data });
}

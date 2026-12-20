// src/scene/terrainSmooth.js —— 渲染高度平滑与双三次采样（仅用于显示，不改物理栅格）。

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Catmull-Rom 一维插值并限制在邻域极值内，避免陡坎处过冲振铃。
function catmull(p0, p1, p2, p3, t) {
  const v = 0.5 * ((2 * p1) + (-p0 + p2) * t
    + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
    + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const lo = Math.min(p0, p1, p2, p3);
  const hi = Math.max(p0, p1, p2, p3);
  return v < lo ? lo : v > hi ? hi : v;
}

// 在逻辑栅格上双三次采样（格坐标为浮点）；整数格点直接返回原值。
export function sampleGrid(data, N, fi, fj) {
  const i1 = Math.floor(fi);
  const j1 = Math.floor(fj);
  const ti = fi - i1;
  const tj = fj - j1;
  if (ti < 1e-6 && tj < 1e-6) return data[j1 * N + i1];
  const i0 = clampInt(i1 - 1, 0, N - 1);
  const ia = clampInt(i1, 0, N - 1);
  const ib = clampInt(i1 + 1, 0, N - 1);
  const i3 = clampInt(i1 + 2, 0, N - 1);
  const j0 = clampInt(j1 - 1, 0, N - 1);
  const ja = clampInt(j1, 0, N - 1);
  const jb = clampInt(j1 + 1, 0, N - 1);
  const j3 = clampInt(j1 + 2, 0, N - 1);
  const r0 = catmull(data[j0 * N + i0], data[j0 * N + ia], data[j0 * N + ib], data[j0 * N + i3], ti);
  const r1 = catmull(data[ja * N + i0], data[ja * N + ia], data[ja * N + ib], data[ja * N + i3], ti);
  const r2 = catmull(data[jb * N + i0], data[jb * N + ia], data[jb * N + ib], data[jb * N + i3], ti);
  const r3 = catmull(data[j3 * N + i0], data[j3 * N + ia], data[j3 * N + ib], data[j3 * N + i3], ti);
  return catmull(r0, r1, r2, r3, tj);
}

// 可分离二项滤波：抹平台阶与尖峰；明渠格保持物理下切值。
export function smoothHeights(data, N, passes, protect, smoothBuf, tmpBuf) {
  let src = data;
  for (let p = 0; p < passes; p++) {
    for (let j = 0; j < N; j++) {
      const row = j * N;
      for (let i = 0; i < N; i++) {
        const i0 = i > 0 ? i - 1 : 0;
        const i1 = i < N - 1 ? i + 1 : N - 1;
        tmpBuf[row + i] = (src[row + i0] + 2 * src[row + i] + src[row + i1]) * 0.25;
      }
    }
    for (let j = 0; j < N; j++) {
      const j0 = j > 0 ? j - 1 : 0;
      const j1 = j < N - 1 ? j + 1 : N - 1;
      for (let i = 0; i < N; i++) {
        smoothBuf[j * N + i] = (tmpBuf[j0 * N + i] + 2 * tmpBuf[j * N + i] + tmpBuf[j1 * N + i]) * 0.25;
      }
    }
    src = smoothBuf;
  }
  if (protect && protect.ditch && protect.ditchSide) {
    for (let k = 0; k < N * N; k++) {
      if (protect.ditch[k] || protect.ditchSide[k]) smoothBuf[k] = data[k];
    }
  }
  return smoothBuf;
}

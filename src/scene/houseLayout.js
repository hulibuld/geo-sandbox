// src/scene/houseLayout.js —— 民居视觉排布：受损判定用真实格位（h.k），渲染时按最小间距松弛展开，避免 2.2× 民居互相黏连。
const MIN_GAP = 0.135;
const ITER = 48;
const PULL = 0.018;
const MAX_SHIFT = 0.38;
let cacheKey = '';
let cacheVal = null;

export function layoutCells(grid, cells) {
  const N = grid.N;
  const key = `${N}|${cells.join(',')}`;
  if (key === cacheKey && cacheVal) return cacheVal;
  const out = cells.map((k) => {
    const i = k % N;
    const j = (k / N) | 0;
    const [x, y] = grid.toWorld(i, j);
    return { x, y, i, j, k, vx: x, vy: y, vk: k, ox: x, oy: y, vi: i, vj: j };
  });
  const n = out.length;
  for (let it = 0; it < ITER; it++) {
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const pa = out[a];
        const pb = out[b];
        let dx = pb.vx - pa.vx;
        let dy = pb.vy - pa.vy;
        let d = Math.hypot(dx, dy);
        if (d >= MIN_GAP) continue;
        if (d < 1e-5) {
          const ang = ((a * 7 + b * 13) % 12) * (Math.PI / 6);
          dx = Math.cos(ang);
          dy = Math.sin(ang);
          pa.vx -= dx * 0.003;
          pa.vy -= dy * 0.003;
          pb.vx += dx * 0.003;
          pb.vy += dy * 0.003;
          continue;
        }
        const push = (MIN_GAP - d) * 0.52;
        dx /= d;
        dy /= d;
        pa.vx -= dx * push;
        pa.vy -= dy * push;
        pb.vx += dx * push;
        pb.vy += dy * push;
      }
    }
    for (const p of out) {
      p.vx += (p.ox - p.vx) * PULL;
      p.vy += (p.oy - p.vy) * PULL;
      const sx = p.vx - p.ox;
      const sy = p.vy - p.oy;
      const sd = Math.hypot(sx, sy);
      if (sd > MAX_SHIFT) {
        p.vx = p.ox + (sx / sd) * MAX_SHIFT;
        p.vy = p.oy + (sy / sd) * MAX_SHIFT;
      }
      p.vx = Math.max(-0.96, Math.min(0.96, p.vx));
      p.vy = Math.max(-0.96, Math.min(0.96, p.vy));
    }
  }
  for (const p of out) {
    p.vi = Math.max(0, Math.min(N - 1, Math.round(((p.vx + 1) / 2) * (N - 1))));
    p.vj = Math.max(0, Math.min(N - 1, Math.round(((p.vy + 1) / 2) * (N - 1))));
    p.vk = p.vj * N + p.vi;
  }
  cacheKey = key;
  cacheVal = out;
  return out;
}

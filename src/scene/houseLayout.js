// src/scene/houseLayout.js —— 民居视觉排布：受损判定用真实格位（h.k），渲染时把挤成一簇的 2.2× 民居按间距展开。
const SPACING = 0.032;
const NEAR_CELLS = 4;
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
    return { x, y, i, j, k, vx: x, vy: y, vk: k };
  });
  const n = out.length;
  const comp = new Array(n).fill(-1);
  let cc = 0;
  for (let a = 0; a < n; a++) {
    if (comp[a] >= 0) continue;
    const stack = [a];
    comp[a] = cc;
    while (stack.length) {
      const u = stack.pop();
      for (let v = 0; v < n; v++) {
        if (comp[v] >= 0) continue;
        if (Math.hypot(out[u].i - out[v].i, out[u].j - out[v].j) <= NEAR_CELLS) {
          comp[v] = cc;
          stack.push(v);
        }
      }
    }
    cc++;
  }
  const clusters = Array.from({ length: cc }, () => []);
  for (let a = 0; a < n; a++) clusters[comp[a]].push(a);
  for (const idxs of clusters) {
    if (idxs.length < 2) continue;
    const cols = Math.ceil(Math.sqrt(idxs.length));
    const rows = Math.ceil(idxs.length / cols);
    let cx = 0;
    let cy = 0;
    for (const q of idxs) { cx += out[q].x; cy += out[q].y; }
    cx /= idxs.length;
    cy /= idxs.length;
    idxs.forEach((q, t) => {
      const r = Math.floor(t / cols);
      const c = t % cols;
      const vx = Math.max(-0.97, Math.min(0.97, cx + (c - (cols - 1) / 2) * SPACING));
      const vy = Math.max(-0.97, Math.min(0.97, cy + ((rows - 1) / 2 - r) * SPACING));
      const vi = Math.max(0, Math.min(N - 1, Math.round(((vx + 1) / 2) * (N - 1))));
      const vj = Math.max(0, Math.min(N - 1, Math.round(((vy + 1) / 2) * (N - 1))));
      out[q].vx = vx;
      out[q].vy = vy;
      out[q].vk = vj * N + vi;
    });
  }
  cacheKey = key;
  cacheVal = out;
  return out;
}

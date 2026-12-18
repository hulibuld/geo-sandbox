// shell/render/waterSurface.js —— 三维水面网格与四壁水体截面的纯数据计算。
// 约束：不 import three、不碰 DOM、不碰 WebGL，Node 里可直接 import 做自测。
// 水面只读高程栅格与水域内核的 surface，绝不写回高程栅格。
import { nodeX, nodeZ, sideCell, sideNormal } from './block.js';

// 无水格的水面高度写成「地表 − 1 m」，保证深度为负、在片元里被软边剔除
export const DRY_OFFSET_M = 1;

// buildWaterAttributes(N, heightsM, surface)：逐顶点的「地表高程」与「水面高度」。
// surface 里无水处是 -Infinity，这里换成 heightsM[i] - DRY_OFFSET_M。
export function buildWaterAttributes(N, heightsM, surface) {
  const total = N * N;
  const terrainH = new Float32Array(total);
  const surfaceH = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const h = heightsM[i];
    const s = surface[i];
    terrainH[i] = h;
    surfaceH[i] = s === -Infinity || !(s > h) ? h - DRY_OFFSET_M : s;
  }
  return { terrainH, surfaceH };
}

// waterDepthRange(terrainH, surfaceH)：有水格数与最大水深（米），用来定深水色的归一化上限
export function waterDepthRange(terrainH, surfaceH) {
  let wetCells = 0;
  let maxDepth = 0;
  for (let i = 0; i < surfaceH.length; i++) {
    const d = surfaceH[i] - terrainH[i];
    if (d > 0) {
      wetCells++;
      if (d > maxDepth) maxDepth = d;
    }
  }
  return { wetCells, maxDepth };
}

// 四壁水体截面：沿四条边界各一条竖直带，每列上沿取水面、下沿取地表。
// 返回 { positions, terrainH, surfaceH, isTop, indices }；positions 的 y 恒为 0，由着色器按属性算高度。
export function waterWallCounts(N) {
  return { verts: 8 * N, indices: 24 * (N - 1) };
}

export function buildWaterWallAttributes(N, heightsM, surface, eps = 0.0015) {
  const { verts, indices } = waterWallCounts(N);
  const positions = new Float32Array(verts * 3);
  const terrainH = new Float32Array(verts);
  const surfaceH = new Float32Array(verts);
  const isTop = new Float32Array(verts);
  const idx = new Uint32Array(indices);
  let v = 0;
  let q = 0;
  for (let s = 0; s < 4; s++) {
    const [nx, , nz] = sideNormal(s);
    const first = v;
    for (let t = 0; t < N; t++) {
      const cell = sideCell(s, t, N);
      const i = cell % N;
      const j = (cell - i) / N;
      const x = nodeX(i, N) + nx * eps;
      const z = nodeZ(j, N) + nz * eps;
      const h = heightsM[cell];
      const sv = surface[cell];
      const top = sv === -Infinity || !(sv > h) ? h - DRY_OFFSET_M : sv;
      // 上沿
      positions[v * 3] = x;
      positions[v * 3 + 2] = z;
      terrainH[v] = h;
      surfaceH[v] = top;
      isTop[v] = 1;
      v++;
      // 下沿
      positions[v * 3] = x;
      positions[v * 3 + 2] = z;
      terrainH[v] = h;
      surfaceH[v] = top;
      isTop[v] = 0;
      v++;
      if (t > 0) {
        const a = first + (t - 1) * 2;
        const b = first + t * 2;
        idx[q++] = a;
        idx[q++] = a + 1;
        idx[q++] = b;
        idx[q++] = a + 1;
        idx[q++] = b + 1;
        idx[q++] = b;
      }
    }
  }
  return { positions, terrainH, surfaceH, isTop, indices: idx };
}

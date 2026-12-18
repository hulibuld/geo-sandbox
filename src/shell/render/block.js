// shell/render/block.js —— 立方体空心块体的纯几何计算。
// 约束：不 import three、不碰 DOM、不碰 WebGL，Node 里可直接 import 做自测。
// 坐标映射与视口一致：世界 x -> three.x，世界 y -> three.z 的反向（three.z = -y）；
// 视觉高度 = 高程（米）× k，k = 垂直夸张 ÷ 该地貌的每单位米数（默认 2000；沙丘地貌按显示比例取 2000 ÷ k）。
import { WORLD } from '../../core.js';

// 基底比栅格最低高程再低这么多米，保证任何地形上四壁都有高度
export const BASE_MARGIN_M = 60;

// 栅格节点 -> three 坐标
export function nodeX(i, N) {
  return -WORLD.HALF + (2 * i) / (N - 1);
}
export function nodeZ(j, N) {
  return WORLD.HALF - (2 * j) / (N - 1); // 世界 y = -HALF + 2j/(N-1)，three.z = -y
}

// 基底高程（米）：当前栅格最低高程再往下留一段。
// 留白按世界宽度的同一比例取（默认 60 m / 4 km）：沙丘地貌每单位米数更小，按比例折算，四壁厚度才和其他地貌一致。
export function baseElevation(grid) {
  const mpu = grid && grid.metersPerUnit > 0 ? grid.metersPerUnit : WORLD.METERS_PER_UNIT;
  return grid.min - (BASE_MARGIN_M * mpu) / WORLD.BASE_METERS_PER_UNIT;
}

// 地表网格的三角索引：对角线方向交替，避免单向条纹
export function buildGridIndices(N) {
  const idx = new Uint32Array((N - 1) * (N - 1) * 6);
  let k = 0;
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      const b = a + 1;
      const c = a + N;
      const d = c + 1;
      if ((i + j) & 1) {
        idx[k++] = a;
        idx[k++] = b;
        idx[k++] = d;
        idx[k++] = a;
        idx[k++] = d;
        idx[k++] = c;
      } else {
        idx[k++] = a;
        idx[k++] = b;
        idx[k++] = c;
        idx[k++] = b;
        idx[k++] = d;
        idx[k++] = c;
      }
    }
  }
  return idx;
}

// 四壁沿边界走一圈的顺序：南（j=0，i 递增）→ 东（i=N-1，j 递增）→ 北（j=N-1，i 递减）→ 西（i=0，j 递减）。
// 每条边 N 列，每列上沿（地表边缘）+ 下沿（基底）两个顶点，法线水平朝外。
const SIDES = [
  { at: (t, N) => t, nx: 0, nz: 1 },
  { at: (t, N) => t * N + (N - 1), nx: 1, nz: 0 },
  { at: (t, N) => (N - 1) * N + (N - 1 - t), nx: 0, nz: -1 },
  { at: (t, N) => (N - 1 - t) * N, nx: -1, nz: 0 },
];

export function sideCell(side, t, N) {
  return SIDES[side].at(t, N);
}
export function sideNormal(side) {
  return [SIDES[side].nx, 0, SIDES[side].nz];
}

// 块体（四壁 + 底面）的顶点与索引数量
export function blockCounts(N) {
  const wallVerts = 8 * N;
  const wallIndices = 24 * (N - 1);
  return {
    wallVerts,
    bottomVerts: 4,
    verts: wallVerts + 4,
    wallIndices,
    bottomIndices: 6,
    indices: wallIndices + 6,
  };
}

// buildBlockIndices(N)：四壁 + 底面的三角索引（只与 N 有关）。
// 四壁的三角形按「从外面看逆时针」排列，与朝外的法线一致。
export function buildBlockIndices(N) {
  const { indices } = blockCounts(N);
  const idx = new Uint32Array(indices);
  let q = 0;
  for (let s = 0; s < 4; s++) {
    const first = s * N * 2;
    for (let t = 1; t < N; t++) {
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
  const b0 = 8 * N;
  idx[q++] = b0;
  idx[q++] = b0 + 2;
  idx[q++] = b0 + 1;
  idx[q++] = b0;
  idx[q++] = b0 + 3;
  idx[q++] = b0 + 2;
  return idx;
}

// buildBlock(N, heightsM, k, baseM)：四壁 + 底面，各自独立顶点、法线朝外。
// heightsM 为 N*N 的视觉高程（米，可含滑体下沉），baseM 为基底高程（米）。
// 返回 { positions, normals, baseY }；索引用 buildBlockIndices(N)。
export function buildBlock(N, heightsM, k, baseM) {
  const { verts } = blockCounts(N);
  const positions = new Float32Array(verts * 3);
  const normals = new Float32Array(verts * 3);
  const baseY = baseM * k;
  let v = 0; // 顶点计数
  for (let s = 0; s < 4; s++) {
    const { nx, nz } = SIDES[s];
    for (let t = 0; t < N; t++) {
      const cell = SIDES[s].at(t, N);
      const i = cell % N;
      const j = (cell - i) / N;
      const x = nodeX(i, N);
      const z = nodeZ(j, N);
      const p = v * 3;
      positions[p] = x;
      positions[p + 1] = heightsM[cell] * k;
      positions[p + 2] = z;
      normals[p] = nx;
      normals[p + 1] = 0;
      normals[p + 2] = nz;
      v++;
      const p2 = v * 3;
      positions[p2] = x;
      positions[p2 + 1] = baseY;
      positions[p2 + 2] = z;
      normals[p2] = nx;
      normals[p2 + 1] = 0;
      normals[p2 + 2] = nz;
      v++;
    }
  }
  // 底面：四个角（南西、南东、北东、北西），法线朝下
  const half = WORLD.HALF;
  const corners = [
    [-half, half],
    [half, half],
    [half, -half],
    [-half, -half],
  ];
  for (let c = 0; c < 4; c++) {
    const p = v * 3;
    positions[p] = corners[c][0];
    positions[p + 1] = baseY;
    positions[p + 2] = corners[c][1];
    normals[p] = 0;
    normals[p + 1] = -1;
    normals[p + 2] = 0;
    v++;
  }
  return { positions, normals, baseY };
}

// 棱线线段数：4 条竖棱 + 4 条底棱 + 顶面边界折线（4 条边，每条 N-1 段）
export function edgeSegmentCounts(N) {
  const vertical = 4;
  const bottom = 4;
  const top = 4 * (N - 1);
  return { vertical, bottom, top, total: vertical + bottom + top };
}

// buildEdgeSegments(N, heightsM, k, baseM, lift)：块体 12 条棱 + 顶面边界折线。
// 顶面四条棱不是直线，按地表边缘逐点连成折线；lift 为上沿抬离地表的量（避免与地形深度冲突）。
// 返回线段端点数组 [x1,y1,z1,x2,y2,z2,...]。
export function buildEdgeSegments(N, heightsM, k, baseM, lift = 0) {
  const { total } = edgeSegmentCounts(N);
  const out = new Float32Array(total * 6);
  const baseY = baseM * k;
  const half = WORLD.HALF;
  let p = 0;
  const push = (x1, y1, z1, x2, y2, z2) => {
    out[p++] = x1;
    out[p++] = y1;
    out[p++] = z1;
    out[p++] = x2;
    out[p++] = y2;
    out[p++] = z2;
  };
  // 四个角：南西、南东、北东、北西
  const cornerCells = [0, N - 1, (N - 1) * N + (N - 1), (N - 1) * N];
  const cornerXZ = [
    [-half, half],
    [half, half],
    [half, -half],
    [-half, -half],
  ];
  // 竖棱
  for (let c = 0; c < 4; c++) {
    const top = heightsM[cornerCells[c]] * k + lift;
    push(cornerXZ[c][0], baseY, cornerXZ[c][1], cornerXZ[c][0], top, cornerXZ[c][1]);
  }
  // 底棱
  for (let c = 0; c < 4; c++) {
    const d = (c + 1) % 4;
    push(cornerXZ[c][0], baseY, cornerXZ[c][1], cornerXZ[d][0], baseY, cornerXZ[d][1]);
  }
  // 顶面边界折线
  for (let s = 0; s < 4; s++) {
    for (let t = 0; t < N - 1; t++) {
      const c0 = SIDES[s].at(t, N);
      const c1 = SIDES[s].at(t + 1, N);
      const i0 = c0 % N;
      const j0 = (c0 - i0) / N;
      const i1 = c1 % N;
      const j1 = (c1 - i1) / N;
      push(nodeX(i0, N), heightsM[c0] * k + lift, nodeZ(j0, N), nodeX(i1, N), heightsM[c1] * k + lift, nodeZ(j1, N));
    }
  }
  return out;
}

// 网格线步长：节点数多时隔一行画一条，避免线太密
export function gridLineStride(N) {
  return N > 160 ? 2 : 1;
}

// gridStrideForSpacing(N, cellPx, minPx)：按屏幕间距选步长。
// cellPx 是一个栅格单元在屏幕上的像素长度；步长取到相邻网格线的间距不小于 minPx 像素，
// 线太密时相邻线会糊成一片，看不出是网格。
export function gridStrideForSpacing(N, cellPx, minPx) {
  if (!(cellPx > 0) || !(minPx > 0)) return 1;
  const s = Math.ceil(minPx / cellPx);
  return s < 1 ? 1 : s > N - 1 ? N - 1 : s;
}

// 画网格线的节点下标：0, stride, 2·stride, ...，末行（列）一定画
export function gridLineIndices(N, stride) {
  const s = Math.max(1, Math.floor(stride) || 1);
  const list = [];
  for (let i = 0; i < N; i += s) list.push(i);
  if (list[list.length - 1] !== N - 1) list.push(N - 1);
  return list;
}

// 网格线线段数：行数 = 列数 = gridLineIndices 长度，每条线 N-1 段
export function gridLineSegmentCount(N, stride) {
  return 2 * gridLineIndices(N, stride).length * (N - 1);
}

// buildGridLineColors(N, nodeColors, stride)：与 buildGridLines 的线段一一对应的端点颜色。
// nodeColors 为逐节点颜色（长度 N*N*3）；每条线段的两个端点各取所在节点的颜色，线色沿线段从一端渐变到另一端。
export function buildGridLineColors(N, nodeColors, stride) {
  const lines = gridLineIndices(N, stride);
  const out = new Float32Array(lines.length * 2 * (N - 1) * 6);
  let p = 0;
  const push = (cell) => {
    const q = cell * 3;
    out[p++] = nodeColors[q];
    out[p++] = nodeColors[q + 1];
    out[p++] = nodeColors[q + 2];
  };
  for (const idx of lines) {
    // 一行（j = idx）
    for (let i = 0; i < N - 1; i++) {
      push(idx * N + i);
      push(idx * N + i + 1);
    }
    // 一列（i = idx）
    for (let j = 0; j < N - 1; j++) {
      push(j * N + idx);
      push((j + 1) * N + idx);
    }
  }
  return out;
}

// buildGridLines(N, heightsM, k, stride, lift)：按栅格行 / 列画线，不带三角对角线。
// 返回线段端点数组 [x1,y1,z1,x2,y2,z2,...]。
export function buildGridLines(N, heightsM, k, stride, lift = 0) {
  const lines = gridLineIndices(N, stride);
  const out = new Float32Array(lines.length * 2 * (N - 1) * 6);
  let p = 0;
  for (const idx of lines) {
    // 一行（j = idx）
    const z = nodeZ(idx, N);
    for (let i = 0; i < N - 1; i++) {
      out[p++] = nodeX(i, N);
      out[p++] = heightsM[idx * N + i] * k + lift;
      out[p++] = z;
      out[p++] = nodeX(i + 1, N);
      out[p++] = heightsM[idx * N + i + 1] * k + lift;
      out[p++] = z;
    }
    // 一列（i = idx）
    const x = nodeX(idx, N);
    for (let j = 0; j < N - 1; j++) {
      out[p++] = x;
      out[p++] = heightsM[j * N + idx] * k + lift;
      out[p++] = nodeZ(j, N);
      out[p++] = x;
      out[p++] = heightsM[(j + 1) * N + idx] * k + lift;
      out[p++] = nodeZ(j + 1, N);
    }
  }
  return out;
}

// smoke-render.mjs —— src/shell/render/ 纯逻辑与视口接线约束的 Node 自测。
// 运行：node scripts/smoke-render.mjs   通过时最后一行输出 ALL PASS
// 纯逻辑文件不 import three、不碰 DOM / WebGL；这里断言的是真实数值，不是「不报错」。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { WORLD, makeGrid, hypsometricColor } from '../src/core.js';
import { water, initWater, setLevel, addRain, waterStats } from '../src/water.js';
import {
  BASE_MARGIN_M,
  nodeX,
  nodeZ,
  baseElevation,
  buildGridIndices,
  blockCounts,
  buildBlockIndices,
  buildBlock,
  sideCell,
  sideNormal,
  edgeSegmentCounts,
  buildEdgeSegments,
  gridLineStride,
  gridStrideForSpacing,
  gridLineIndices,
  gridLineSegmentCount,
  buildGridLines,
  buildGridLineColors,
} from '../src/shell/render/block.js';
import {
  DRY_OFFSET_M,
  buildWaterAttributes,
  waterDepthRange,
  waterWallCounts,
  buildWaterWallAttributes,
} from '../src/shell/render/waterSurface.js';
import {
  LIGHT_ELEV_DEG,
  LIGHT_AZ_DEFAULT,
  lightDirection,
  clampLightIntensity,
  fogDensity,
  FOG_DENSITY_MAX,
  FOG_REF_DEPTH,
  fogDepth,
  fogFactor,
  fogDepthRange,
  SHEET_IDS,
  SHEET_DEFAULT,
  SHEET_SCALE_DENOM,
  sheetSpec,
  orthoFrustum,
  DUST_WOBBLE,
  DUST_SIZE_MIN,
  DUST_SIZE_MAX,
  DUST_STRETCH,
  DUST_OPACITY_MAX,
  DUST_BAND_ALONG,
  DUST_BAND_ACROSS,
  DUST_BAND_LO,
  DUST_BAND_HI,
  DUST_LAYER_MAX_M,
  DUST_LAYER_POWER,
  DUST_BOB_M,
  dustLiftM,
  wrapUnit,
  dustState,
  dustBudget,
  dustDensity,
  VIEW_DIST,
  VIEW_TARGET_Y,
  defaultViewPosition,
  ORTHO_ELEV_DEG,
  VIEW_AZ_DEG,
  VIEW_FILL,
  defaultOrthoViewPosition,
  blockHalfWidth,
  orthoZoomForSpan,
  viewDistanceForSpan,
  blockScreenSpan,
  CLOUD_MIN,
  CLOUD_OVERLAP,
  cloudBlockSize,
  buildCloudQuads,
  QUALITY,
  qualityPreset,
  SOFTWARE_RENDERER_RE,
  isSoftwareRenderer,
  LOW_FPS,
  LOW_FPS_WINDOWS,
  autoDowngradeStep,
  SKY,
  wrapHour,
  clockText,
  skyBodyDir,
  skyBodyAngles,
  skyScreenDome,
  skyBodyNdc,
  skyBodyRadius,
  groundDir,
  compassPoint,
  skyState,
  skyStrength,
  defaultViewUp,
} from '../src/shell/render/atmosphere.js';
import { PAPERS, PAPER_IDS, MONO_COLOR, paperStyle, surfaceColor, hexToLinear, gridStyle, GRID_DARK, wireNodeColors, wireEdgeStyle } from '../src/shell/render/paper.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const DEG = Math.PI / 180;
let failed = 0;
let passed = 0;

function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}`);
    console.log(`     ${err && err.message ? err.message : err}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function near(a, b, tol, msg) {
  if (!(Math.abs(a - b) <= tol)) throw new Error(`${msg}：期望 ${b} ± ${tol}，实际 ${a}`);
}

function eq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg}：期望 ${e}，实际 ${a}`);
}

// ---------------------------------------------------------------- 测试地形与水域
// 台地 600 m、平地 300 m，台地中心一个碗，y = -0.75 处一条通到东边界的沟槽。
const PLATEAU = 600;
const LOWLAND = 300;
const BOWL_R = 0.25;
const BOWL_FLOOR = 500;
const TRENCH_Y = -0.75;
const TRENCH_HALF = 0.05;
const TRENCH_X0 = -0.5;
const TRENCH_BED0 = 280;
const TRENCH_BED1 = 260;
const inTrench = (x, y) => Math.abs(y - TRENCH_Y) <= TRENCH_HALF && x >= TRENCH_X0;

function heightAt(x, y) {
  if (inTrench(x, y)) return TRENCH_BED0 + ((TRENCH_BED1 - TRENCH_BED0) * (x - TRENCH_X0)) / (1 - TRENCH_X0);
  const r = Math.hypot(x, y);
  if (r < BOWL_R) {
    const t = r / BOWL_R;
    return BOWL_FLOOR + (PLATEAU - BOWL_FLOOR) * t * t;
  }
  if (Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5) return PLATEAU;
  return LOWLAND;
}

function build(N) {
  const grid = makeGrid({ heightAt, N });
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const [x, y] = grid.toWorld(i, j);
      if (inTrench(x, y)) mask[j * N + i] = 1;
    }
  }
  return { grid, mask };
}

const VE = 1.6;
const K = VE / WORLD.METERS_PER_UNIT;
const LIFT = 0.004;

// ---------------------------------------------------------------- 0. 源码约束
const PURE_FILES = ['src/shell/render/block.js', 'src/shell/render/waterSurface.js', 'src/shell/render/atmosphere.js', 'src/shell/render/paper.js'];
const GL_FILES = ['src/shell/viewport3d.js', 'src/shell/render/effects.js', 'src/shell/render/postfx.js'];
const ALL_FILES = [...PURE_FILES, ...GL_FILES];
// 检索报告里的仓库名、项目名、作者名一律不许进代码
const FORBIDDEN_NAMES = [
  'github', 'gitlab', 'mrdoob', 'moebius', 'geospatial', 'takram', 'natural-disasters', 'Token-Gremlin',
  'PriorityFlood', 'Vehxx', 'jobtalle', 'IceCreamYou', 'kbladin', 'abhishekmill', 'neurofuzzy', 'gkjohnson',
  'hughsk', 'loktar00', 'pmndrs', 'FarazzShaikh', 'ZyFou', 'shootTheLuck', 'ashima', 'thaslle', 'stylized-water',
  'curl_noise', 'three-terrain', 'hello-terrain', 'WorldPainter', 'meanderpy', 'feifei', 'R3F', 'drei',
];

check('纯逻辑文件不 import three、不碰 DOM / WebGL / 网络', () => {
  for (const f of PURE_FILES) {
    const src = readFileSync(resolve(root, f), 'utf8');
    assert(!/from\s+['"]three/.test(src), `${f} 里出现了 three`);
    assert(!/\bdocument\s*\./.test(src), `${f} 里出现了 document.`);
    assert(!/\bwindow\s*\./.test(src), `${f} 里出现了 window.`);
    assert(!/\bnavigator\s*\./.test(src), `${f} 里出现了 navigator.`);
    assert(!/\bperformance\s*\./.test(src), `${f} 里出现了 performance.`);
    assert(!/\bfetch\s*\(/.test(src), `${f} 里出现了 fetch(`);
    assert(!/XMLHttpRequest|WebSocket|\bWorker\b/.test(src), `${f} 里出现了网络或线程接口`);
  }
});

check('视口与绘制对象不发起网络请求、不引用外部资源', () => {
  for (const f of GL_FILES) {
    const src = readFileSync(resolve(root, f), 'utf8');
    assert(!/\bfetch\s*\(/.test(src), `${f} 里出现了 fetch(`);
    assert(!/XMLHttpRequest|WebSocket|new\s+Worker|importScripts/.test(src), `${f} 里出现了网络或线程接口`);
    assert(!/https?:\/\//.test(src), `${f} 里出现了网址`);
    assert(!/\.(png|jpe?g|gif|webp|svg|woff2?|ttf|glb|gltf|hdr|exr)\b/i.test(src), `${f} 里引用了外部资源文件`);
    assert(!/TextureLoader|ImageLoader|FileLoader|\.load\(/.test(src), `${f} 里出现了加载器`);
  }
});

check('代码与注释里没有出处信息、没有 emoji', () => {
  for (const f of ALL_FILES) {
    const src = readFileSync(resolve(root, f), 'utf8');
    for (const name of FORBIDDEN_NAMES) {
      assert(!src.toLowerCase().includes(name.toLowerCase()), `${f} 里出现了出处信息：${name}`);
    }
    assert(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u.test(src), `${f} 里出现了 emoji`);
  }
});

check('视口文件只从约定允许的模块 import', () => {
  const src = readFileSync(resolve(root, 'src/shell/viewport3d.js'), 'utf8');
  const imports = [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const allowed = [
    'three',
    'three/examples/jsm/controls/OrbitControls.js',
    'three/examples/jsm/lines/LineSegments2.js',
    'three/examples/jsm/lines/LineSegmentsGeometry.js',
    'three/examples/jsm/lines/LineMaterial.js',
    '../core.js',
    '../water.js',
  ];
  for (const imp of imports) {
    assert(allowed.includes(imp) || imp.startsWith('./render/'), `不允许的 import：${imp}`);
  }
  assert(imports.includes('../water.js'), '视口必须自己 import 水域内核');
});

// ---------------------------------------------------------------- 1. 块体
check('块体：四壁上沿 = 地表边缘高程、下沿 = 基底高程，法线朝外', () => {
  const { grid } = build(129);
  const N = grid.N;
  const baseM = baseElevation(grid);
  near(baseM, grid.min - BASE_MARGIN_M, 1e-9, '基底高程 = 栅格最低高程 − 留白');
  assert(grid.min < 300 && baseM < grid.min, `基底应低于最低高程：min=${grid.min} base=${baseM}`);

  const counts = blockCounts(N);
  assert(counts.verts === 8 * N + 4, `顶点数应为 8N+4，实际 ${counts.verts}`);
  assert(counts.indices === 24 * (N - 1) + 6, `索引数应为 24(N−1)+6，实际 ${counts.indices}`);

  const b = buildBlock(N, grid.data, K, baseM);
  assert(b.positions.length === counts.verts * 3, 'positions 长度不对');
  assert(b.normals.length === counts.verts * 3, 'normals 长度不对');
  near(b.baseY, baseM * K, 1e-12, 'baseY');

  let wallVerts = 0;
  let lowestTop = Infinity;
  for (let s = 0; s < 4; s++) {
    const [nx, ny, nz] = sideNormal(s);
    for (let t = 0; t < N; t++) {
      const cell = sideCell(s, t, N);
      const i = cell % N;
      const j = (cell - i) / N;
      const vTop = (s * N + t) * 2;
      const vBot = vTop + 1;
      const pt = vTop * 3;
      const pb = vBot * 3;
      near(b.positions[pt], nodeX(i, N), 1e-6, `边 ${s} 列 ${t} 上沿 x`);
      near(b.positions[pt + 2], nodeZ(j, N), 1e-6, `边 ${s} 列 ${t} 上沿 z`);
      near(b.positions[pt + 1], grid.data[cell] * K, 1e-6, `边 ${s} 列 ${t} 上沿高度`);
      near(b.positions[pb], nodeX(i, N), 1e-6, `边 ${s} 列 ${t} 下沿 x`);
      near(b.positions[pb + 2], nodeZ(j, N), 1e-6, `边 ${s} 列 ${t} 下沿 z`);
      near(b.positions[pb + 1], baseM * K, 1e-7, `边 ${s} 列 ${t} 下沿高度`);
      for (const p of [pt, pb]) {
        near(b.normals[p], nx, 1e-12, `边 ${s} 法线 x`);
        near(b.normals[p + 1], ny, 1e-12, `边 ${s} 法线 y`);
        near(b.normals[p + 2], nz, 1e-12, `边 ${s} 法线 z`);
      }
      if (b.positions[pt + 1] < lowestTop) lowestTop = b.positions[pt + 1];
      wallVerts += 2;
    }
  }
  assert(wallVerts === 8 * N, `四壁顶点数应为 8N，实际 ${wallVerts}`);
  assert(lowestTop > baseM * K, `四壁上沿必须高于基底：最低上沿 ${lowestTop}，基底 ${baseM * K}`);

  // 底面：四个角、法线朝下
  for (let c = 0; c < 4; c++) {
    const p = (8 * N + c) * 3;
    near(b.positions[p + 1], baseM * K, 1e-7, `底面角 ${c} 高度`);
    assert(Math.abs(b.positions[p]) === 1 && Math.abs(b.positions[p + 2]) === 1, `底面角 ${c} 应在域的角上`);
    near(b.normals[p + 1], -1, 1e-12, `底面角 ${c} 法线 y`);
  }

  // 三角形绕向与朝外法线一致（从外面看逆时针）
  const idx = buildBlockIndices(N);
  assert(idx.length === counts.indices, '索引长度不对');
  let flipped = 0;
  for (let q = 0; q < idx.length; q += 3) {
    const a = idx[q] * 3;
    const bb = idx[q + 1] * 3;
    const c = idx[q + 2] * 3;
    const ux = b.positions[bb] - b.positions[a];
    const uy = b.positions[bb + 1] - b.positions[a + 1];
    const uz = b.positions[bb + 2] - b.positions[a + 2];
    const vx = b.positions[c] - b.positions[a];
    const vy = b.positions[c + 1] - b.positions[a + 1];
    const vz = b.positions[c + 2] - b.positions[a + 2];
    const gx = uy * vz - uz * vy;
    const gy = uz * vx - ux * vz;
    const gz = ux * vy - uy * vx;
    const dot = gx * b.normals[a] + gy * b.normals[a + 1] + gz * b.normals[a + 2];
    if (dot <= 0) flipped++;
  }
  assert(flipped === 0, `有 ${flipped} 个三角形的绕向与法线相反`);
});

check('块体：内部不建模（顶点只在四条边界与四个底角上）', () => {
  const { grid } = build(129);
  const N = grid.N;
  const b = buildBlock(N, grid.data, K, baseElevation(grid));
  const seen = new Set();
  for (let v = 0; v < 8 * N; v++) {
    const x = b.positions[v * 3];
    const z = b.positions[v * 3 + 2];
    const onEdge = Math.abs(Math.abs(x) - 1) < 1e-6 || Math.abs(Math.abs(z) - 1) < 1e-6;
    assert(onEdge, `四壁顶点 ${v} 不在边界上：(${x}, ${z})`);
    seen.add(`${x.toFixed(6)},${z.toFixed(6)}`);
  }
  // 边界一圈共 4(N−1) 个不同位置，角点被两条边各算一次
  assert(seen.size === 4 * (N - 1), `边界上的不同位置应为 4(N−1)，实际 ${seen.size}`);
});

check('棱线：4 条竖棱 + 4 条底棱 + 顶面边界折线 4(N−1) 段', () => {
  const { grid } = build(129);
  const N = grid.N;
  const baseM = baseElevation(grid);
  const c = edgeSegmentCounts(N);
  assert(c.vertical === 4 && c.bottom === 4 && c.top === 4 * (N - 1), `线段数不对：${JSON.stringify(c)}`);
  assert(c.total === 8 + 4 * (N - 1), `总线段数应为 8 + 4(N−1)，实际 ${c.total}`);
  assert(c.total === 520, `N=129 时应为 520 段，实际 ${c.total}`);

  const seg = buildEdgeSegments(N, grid.data, K, baseM, LIFT);
  assert(seg.length === c.total * 6, `端点数组长度应为 ${c.total * 6}，实际 ${seg.length}`);

  // 竖棱：两端 x / z 相同，下端在基底、上端在地表角点
  const corners = [
    [0, -1, 1],
    [N - 1, 1, 1],
    [(N - 1) * N + (N - 1), 1, -1],
    [(N - 1) * N, -1, -1],
  ];
  for (let e = 0; e < 4; e++) {
    const p = e * 6;
    const [cell, cx, cz] = corners[e];
    near(seg[p], cx, 1e-9, `竖棱 ${e} 下端 x`);
    near(seg[p + 2], cz, 1e-9, `竖棱 ${e} 下端 z`);
    near(seg[p + 3], cx, 1e-9, `竖棱 ${e} 上端 x`);
    near(seg[p + 5], cz, 1e-9, `竖棱 ${e} 上端 z`);
    near(seg[p + 1], baseM * K, 1e-7, `竖棱 ${e} 下端高度`);
    near(seg[p + 4], grid.data[cell] * K + LIFT, 1e-6, `竖棱 ${e} 上端高度`);
  }
  // 底棱：两端都在基底
  for (let e = 0; e < 4; e++) {
    const p = (4 + e) * 6;
    near(seg[p + 1], baseM * K, 1e-7, `底棱 ${e} 起点高度`);
    near(seg[p + 4], baseM * K, 1e-7, `底棱 ${e} 终点高度`);
    const len = Math.hypot(seg[p + 3] - seg[p], seg[p + 5] - seg[p + 2]);
    near(len, 2, 1e-9, `底棱 ${e} 长度`);
  }
  // 顶面边界折线：首尾相接，端点落在地表边缘上
  const top = 8;
  let pts = 0;
  for (let s = 0; s < 4; s++) {
    for (let t = 0; t < N - 1; t++) {
      const p = (top + s * (N - 1) + t) * 6;
      const c0 = sideCell(s, t, N);
      const c1 = sideCell(s, t + 1, N);
      const i0 = c0 % N;
      const j0 = (c0 - i0) / N;
      const i1 = c1 % N;
      const j1 = (c1 - i1) / N;
      near(seg[p], nodeX(i0, N), 1e-6, `折线 ${s} 段 ${t} 起点 x`);
      near(seg[p + 2], nodeZ(j0, N), 1e-6, `折线 ${s} 段 ${t} 起点 z`);
      near(seg[p + 1], grid.data[c0] * K + LIFT, 1e-6, `折线 ${s} 段 ${t} 起点高度`);
      near(seg[p + 3], nodeX(i1, N), 1e-6, `折线 ${s} 段 ${t} 终点 x`);
      near(seg[p + 5], nodeZ(j1, N), 1e-6, `折线 ${s} 段 ${t} 终点 z`);
      near(seg[p + 4], grid.data[c1] * K + LIFT, 1e-6, `折线 ${s} 段 ${t} 终点高度`);
      if (t > 0) {
        const prev = p - 6;
        near(seg[p], seg[prev + 3], 1e-9, `折线 ${s} 段 ${t} 与上一段不相接（x）`);
        near(seg[p + 1], seg[prev + 4], 1e-9, `折线 ${s} 段 ${t} 与上一段不相接（y）`);
        near(seg[p + 2], seg[prev + 5], 1e-9, `折线 ${s} 段 ${t} 与上一段不相接（z）`);
      }
      pts++;
    }
  }
  assert(pts === 4 * (N - 1), `顶面边界折线段数应为 4(N−1)，实际 ${pts}`);
});

// ---------------------------------------------------------------- 2. 网格线
check('网格线：行 / 列数与栅格 N 的关系，线段不带三角对角线', () => {
  assert(gridLineStride(129) === 1, `129 栅格的步长应为 1，实际 ${gridLineStride(129)}`);
  assert(gridLineStride(257) === 2, `257 栅格的步长应为 2，实际 ${gridLineStride(257)}`);
  // 按屏幕间距选步长：一个单元 1.5 px 时，6 px 的最小间距要隔 4 条线画一条
  assert(gridStrideForSpacing(129, 1.5, 6) === 4, `单元 1.5 px、间距 6 px 的步长应为 4，实际 ${gridStrideForSpacing(129, 1.5, 6)}`);
  assert(gridStrideForSpacing(129, 6, 6) === 1, `单元 6 px 时的步长应为 1，实际 ${gridStrideForSpacing(129, 6, 6)}`);
  assert(gridStrideForSpacing(129, 9.5, 6) === 1, '单元比最小间距还宽时步长应为 1');
  assert(gridStrideForSpacing(129, 0, 6) === 1 && gridStrideForSpacing(129, 1.5, 0) === 1, '像素长度未知时步长回退到 1');
  assert(gridStrideForSpacing(129, 0.01, 6) === 128, `步长最多 N−1，实际 ${gridStrideForSpacing(129, 0.01, 6)}`);
  assert(gridLineIndices(129, 1).length === 129, '步长 1 时行数应等于 N');
  assert(gridLineIndices(257, 2).length === 129, '257 栅格步长 2 时行数应为 129');
  assert(gridLineIndices(130, 4).length === 34, `130 栅格步长 4 时应有 0,4,…,128,129 共 34 条，实际 ${gridLineIndices(130, 4).length}`);
  assert(gridLineIndices(129, 2).length === 65, '129 栅格步长 2 时应有 65 条');
  assert(gridLineSegmentCount(129, 1) === 2 * 129 * 128, `线段数应为 2N(N−1)，实际 ${gridLineSegmentCount(129, 1)}`);
  assert(gridLineSegmentCount(257, 2) === 2 * 129 * 256, `257 栅格线段数不对：${gridLineSegmentCount(257, 2)}`);

  const { grid } = build(129);
  const N = grid.N;
  const arr = buildGridLines(N, grid.data, K, 1, LIFT);
  assert(arr.length === gridLineSegmentCount(N, 1) * 6, `端点数组长度不对：${arr.length}`);
  let rows = 0;
  let cols = 0;
  let diagonal = 0;
  for (let s = 0; s < arr.length; s += 6) {
    const dx = Math.abs(arr[s + 3] - arr[s]);
    const dz = Math.abs(arr[s + 5] - arr[s + 2]);
    if (dx < 1e-9 && dz < 1e-9) diagonal++; // 退化线段
    else if (dz < 1e-9) rows++;
    else if (dx < 1e-9) cols++;
    else diagonal++; // 同时变 x 和 z 的就是三角对角线
  }
  assert(diagonal === 0, `出现了 ${diagonal} 条对角线或退化线段`);
  assert(rows === 129 * 128 && cols === 129 * 128, `行线段 ${rows}、列线段 ${cols}，应各为 129×128`);
  // 每条线都贴着地表：端点高度 = 栅格高程 × k + 抬升
  let lifted = 0;
  for (let s = 0; s < arr.length; s += 6) {
    const fx0 = (arr[s] + 1) * 0.5 * (N - 1);
    const fy0 = (1 - arr[s + 2]) * 0.5 * (N - 1);
    const fx1 = (arr[s + 3] + 1) * 0.5 * (N - 1);
    const fy1 = (1 - arr[s + 5]) * 0.5 * (N - 1);
    const h0 = grid.data[Math.round(fy0) * N + Math.round(fx0)];
    const h1 = grid.data[Math.round(fy1) * N + Math.round(fx1)];
    near(arr[s + 1], h0 * K + LIFT, 1e-6, '线段起点高度');
    near(arr[s + 4], h1 * K + LIFT, 1e-6, '线段终点高度');
    lifted++;
  }
  assert(lifted === gridLineSegmentCount(N, 1), '线段数与预期不符');
});

check('线框网格线：端点颜色取所在节点的分层设色，线色随高程变化；单色模式取单色', () => {
  const { grid } = build(129);
  const N = grid.N;
  // 字段顶点色：按高程分层设色（sRGB 0–255 换算成线性 0–1），与 3D 顶面用的是同一份
  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const base = new Float32Array(N * N * 3);
  for (let i = 0; i < N * N; i++) {
    const c = hypsometricColor(grid.data[i]);
    for (let k = 0; k < 3; k++) base[i * 3 + k] = toLinear(c[k] / 255);
  }
  const atlas = paperStyle('atlas');
  const node = wireNodeColors(N, atlas, 'elevation', base, atlas.grid.color);
  assert(node.length === N * N * 3, `逐节点颜色长度应为 N*N*3，实际 ${node.length}`);
  for (let i = 0; i < node.length; i++) assert(node[i] === base[i], `节点 ${Math.floor(i / 3)} 的线色应沿用字段顶点色`);

  // 线段端点颜色与线段位置一一对应：按端点坐标反查节点，颜色应与该节点一致
  const pos = buildGridLines(N, grid.data, K, 1, LIFT);
  const col = buildGridLineColors(N, node, 1);
  assert(col.length === pos.length, `颜色数组长度应与端点数组一致：${col.length} / ${pos.length}`);
  for (let s = 0; s < pos.length; s += 6) {
    const i0 = Math.round((pos[s] + 1) * 0.5 * (N - 1));
    const j0 = Math.round((1 - pos[s + 2]) * 0.5 * (N - 1));
    const i1 = Math.round((pos[s + 3] + 1) * 0.5 * (N - 1));
    const j1 = Math.round((1 - pos[s + 5]) * 0.5 * (N - 1));
    for (let c = 0; c < 3; c++) {
      near(col[s + c], node[(j0 * N + i0) * 3 + c], 1e-9, `线段 ${s / 6} 起点的线色`);
      near(col[s + 3 + c], node[(j1 * N + i1) * 3 + c], 1e-9, `线段 ${s / 6} 终点的线色`);
    }
  }
  // 线色随高程变化：台地与低地的线色明显不同；颜色取值都在 0–1
  const findCell = (h) => {
    for (let i = 0; i < N * N; i++) if (grid.data[i] === h) return i;
    return -1;
  };
  const top = findCell(PLATEAU);
  const low = findCell(LOWLAND);
  assert(top >= 0 && low >= 0, '测试地形应同时有台地与低地节点');
  let diff = 0;
  for (let c = 0; c < 3; c++) diff += Math.abs(node[top * 3 + c] - node[low * 3 + c]);
  assert(diff > 0.01, `台地与低地的线色应明显不同：三通道差之和 ${diff}`);
  for (let i = 0; i < col.length; i++) assert(col[i] >= 0 && col[i] <= 1, `线色越界：${col[i]}`);

  // 单色着色：所有节点、所有线段取同一个单色
  const mono = hexToLinear(MONO_COLOR);
  const uniformIs = (arr, c, msg) => {
    for (let i = 0; i < arr.length; i += 3) {
      near(arr[i], c[0], 1e-6, `${msg}（r）`);
      near(arr[i + 1], c[1], 1e-6, `${msg}（g）`);
      near(arr[i + 2], c[2], 1e-6, `${msg}（b）`);
    }
  };
  uniformIs(wireNodeColors(N, atlas, 'mono', base, atlas.grid.color), mono, '单色着色下节点的线色应取单色');
  const monoCol = buildGridLineColors(N, wireNodeColors(N, atlas, 'mono', base, atlas.grid.color), 2);
  assert(monoCol.length === gridLineSegmentCount(N, 2) * 6, `步长 2 的颜色数组长度不对：${monoCol.length}`);
  uniformIs(monoCol, mono, '单色着色下线段端点应取单色');

  // 还没有字段顶点色（或长度与栅格不符）时退回按主题取的网格线色
  const dark = hexToLinear(GRID_DARK.color);
  for (const b of [null, new Float32Array(9)]) {
    uniformIs(wireNodeColors(N, atlas, 'elevation', b, GRID_DARK.color), dark, '没有字段顶点色时应退回按主题取的网格线色');
  }

  // 自带底色的纸面：线色取纸面表面色，与着色模式无关
  const pen = paperStyle('pen');
  const penC = hexToLinear(pen.surface);
  for (const mode of ['elevation', 'slope', 'mono']) {
    uniformIs(wireNodeColors(N, pen, mode, base, pen.grid.color), penC, `针笔图版（${mode}）的线色应取纸面表面色`);
  }

  // 棱线：画布透明的纸面用主题里的中性色；读不到主题色时退回按主题取的网格线色；自带纸底的纸面沿用纸面样式
  const themed = wireEdgeStyle(atlas, '#5f6b7a', GRID_DARK);
  assert(themed.css === '#5f6b7a', `画布透明的纸面应取主题里的中性色：${JSON.stringify(themed)}`);
  assert(themed.width === atlas.edge.width && themed.opacity === atlas.edge.opacity, '棱线的线宽与不透明度应沿用纸面样式');
  assert(wireEdgeStyle(atlas, '   ', GRID_DARK) === GRID_DARK, '读不到主题色时应退回按主题取的网格线色');
  assert(wireEdgeStyle(atlas, null, GRID_DARK) === GRID_DARK, '读不到主题色时应退回按主题取的网格线色');
  assert(wireEdgeStyle(pen, '#5f6b7a', GRID_DARK) === pen.edge, '自带纸底的纸面应沿用纸面自带的棱线样式');
});

// ---------------------------------------------------------------- 3. 水面属性
check('水面属性：无水格深度为负、有水格深度 = 水面 − 地表', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const total = N * N;
  const LEVEL = 270;
  const dataBefore = grid.data.slice();
  initWater(grid, { mask, level: LEVEL });
  setLevel(LEVEL);
  addRain(grid, 5);

  const { terrainH, surfaceH } = buildWaterAttributes(N, grid.data, water.surface);
  assert(terrainH.length === total && surfaceH.length === total, '属性数组长度应为 N*N');
  let wet = 0;
  let dry = 0;
  for (let i = 0; i < total; i++) {
    const depth = surfaceH[i] - terrainH[i];
    near(terrainH[i], grid.data[i], 1e-9, `格 ${i} 的地表高程`);
    if (water.surface[i] === -Infinity) {
      dry++;
      assert(depth < 0, `无水格 ${i} 的深度应小于 0，实际 ${depth}`);
      near(depth, -DRY_OFFSET_M, 1e-6, `无水格 ${i} 的深度应为 −${DRY_OFFSET_M} m`);
    } else {
      wet++;
      near(depth, water.surface[i] - grid.data[i], 1e-4, `有水格 ${i} 的深度`);
      assert(depth > 0, `有水格 ${i} 的深度应大于 0，实际 ${depth}`);
    }
  }
  const st = waterStats(grid);
  assert(wet === st.wetCells, `有水格数 ${wet} 与水域内核统计 ${st.wetCells} 不一致`);
  assert(wet > 0 && dry > 0, `有水格 ${wet}、无水格 ${dry}，两类都要有`);

  const range = waterDepthRange(terrainH, surfaceH);
  assert(range.wetCells === wet, `waterDepthRange 的有水格数不对：${range.wetCells}`);
  near(range.maxDepth, st.maxDepth, 1e-3, '最大水深');

  // 东边界出口格：河床 260 m，全局水位 270 m，深度 10 m
  const east = 16 * N + (N - 1);
  near(surfaceH[east] - terrainH[east], LEVEL - TRENCH_BED1, 1e-3, '东端出口水深');
  // 碗底：局部水面 = 500 + 5
  const mid = (N - 1) / 2;
  const cIdx = mid * N + mid;
  near(surfaceH[cIdx] - terrainH[cIdx], 5, 1e-4, '碗底降水蓄水深度');
  // 水面计算不改高程栅格
  for (let i = 0; i < total; i++) assert(grid.data[i] === dataBefore[i], `高程栅格第 ${i} 格被改写`);
});

check('四壁水体截面：上沿取水面、下沿取地表，无水列不画', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  initWater(grid, { mask, level: 270 });
  const EPS = 0.0015;
  const counts = waterWallCounts(N);
  assert(counts.verts === 8 * N && counts.indices === 24 * (N - 1), `截面顶点 / 索引数不对：${JSON.stringify(counts)}`);
  const w = buildWaterWallAttributes(N, grid.data, water.surface, EPS);
  assert(w.positions.length === 8 * N * 3 && w.terrainH.length === 8 * N && w.surfaceH.length === 8 * N, '截面数组长度不对');
  assert(w.isTop.length === 8 * N && w.indices.length === 24 * (N - 1), '截面数组长度不对');

  let wetCols = 0;
  for (let s = 0; s < 4; s++) {
    const [nx, , nz] = sideNormal(s);
    for (let t = 0; t < N; t++) {
      const cell = sideCell(s, t, N);
      const vTop = (s * N + t) * 2;
      const vBot = vTop + 1;
      assert(w.isTop[vTop] === 1 && w.isTop[vBot] === 0, `列 ${s}/${t} 的上下沿标记不对`);
      near(w.terrainH[vTop], grid.data[cell], 1e-9, '上沿的地表高程');
      near(w.terrainH[vBot], grid.data[cell], 1e-9, '下沿的地表高程');
      const depth = w.surfaceH[vTop] - w.terrainH[vTop];
      if (water.surface[cell] === -Infinity) {
        near(depth, -DRY_OFFSET_M, 1e-6, `无水列 ${s}/${t} 的深度`);
      } else {
        wetCols++;
        near(depth, water.surface[cell] - grid.data[cell], 1e-4, `有水列 ${s}/${t} 的深度`);
      }
      // 位置在块体侧壁外侧 eps 处
      const i = cell % N;
      const j = (cell - i) / N;
      near(w.positions[vTop * 3], nodeX(i, N) + nx * EPS, 1e-6, '截面顶点 x');
      near(w.positions[vTop * 3 + 2], nodeZ(j, N) + nz * EPS, 1e-6, '截面顶点 z');
      near(w.positions[vBot * 3], nodeX(i, N) + nx * EPS, 1e-6, '截面顶点 x');
    }
  }
  // 沟槽通到东边界，东壁上沟槽出口那一列（j = 16）有水
  assert(wetCols >= 1, '东壁应有有水列');
  const outletJ = Math.round(((TRENCH_Y + 1) / 2) * (N - 1));
  const eastCol = (1 * N + outletJ) * 2; // 东壁 t = j
  near(w.surfaceH[eastCol] - w.terrainH[eastCol], 270 - TRENCH_BED1, 1e-3, '东壁出口列的水深');
});

// ---------------------------------------------------------------- 4. 尘埃
check('尘埃：位置在风向位移上、按寿命循环、越界回绕', () => {
  near(wrapUnit(0.5), 0.5, 1e-12, 'wrapUnit(0.5)');
  near(wrapUnit(1), -1, 1e-12, 'wrapUnit(1)');
  near(wrapUnit(-1), -1, 1e-12, 'wrapUnit(-1)');
  near(wrapUnit(2.3), 0.3, 1e-12, 'wrapUnit(2.3)');
  near(wrapUnit(-2.3), -0.3, 1e-12, 'wrapUnit(-2.3)');

  // 风向 30°、风速 12 m/s、时间 3 s、寿命 6 s、相位 0.1
  const args = { x0: 0.2, y0: -0.3, dirDeg: 30, speed: 12, time: 3, life: 6, phase: 0.1, seed: 0.4 };
  const st = dustState(args);
  near(st.age, 0.6, 1e-12, '寿命进度');
  const s = (12 / WORLD.METERS_PER_UNIT) * 0.6 * 6;
  near(st.s, s, 1e-12, '顺风位移（世界单位）');
  near(s, 0.0216, 1e-12, '顺风位移应为 21.6 m = 0.0216 单位');
  const dx = Math.cos((30 * Math.PI) / 180);
  const dy = Math.sin((30 * Math.PI) / 180);
  const wob = Math.sin(3 * (0.7 + 0.4 * 0.9) + 0.4 * 40) * DUST_WOBBLE;
  near(st.wob, wob, 1e-12, '横向摆动');
  near(st.x, 0.2 + dx * s - dy * wob, 1e-12, 'x');
  near(st.y, -0.3 + dy * s + dx * wob, 1e-12, 'y');
  // 顺风分量 = 出生点的顺风分量 + 位移；横风分量只有摆动
  near(st.x * dx + st.y * dy, 0.2 * dx - 0.3 * dy + s, 1e-12, '顺风分量');
  assert(Math.abs(-st.x * dy + st.y * dx - (0.2 * -dy - 0.3 * dx)) <= DUST_WOBBLE + 1e-12, '横风分量超出摆动幅度');

  // 越界回绕：风向 0°、风速 2000 m/s（1 单位/秒），0.5 单位后从东边界绕回西侧
  const w1 = dustState({ x0: 0.9, y0: 0.25, dirDeg: 0, speed: 2000, time: 0.5, life: 1, phase: 0, seed: 0 });
  near(w1.s, 0.5, 1e-12, '回绕用例的顺风位移');
  near(w1.x, -0.6, 1e-12, 'x 应从 0.9 走到 1.4 再折回 −0.6');
  const wob1 = Math.sin(0.5 * 0.7) * DUST_WOBBLE;
  near(w1.wob, wob1, 1e-12, '回绕用例的横向摆动');
  near(w1.y, 0.25 + wob1, 1e-12, '风向 0° 时 y 只受横向摆动影响');
  // 绕好几圈也落在 [-1, 1)
  for (let k = 0; k < 40; k++) {
    const w2 = dustState({ x0: -0.7, y0: 0.6, dirDeg: 215, speed: 37, time: k * 3.7, life: 5.5, phase: 0.37, seed: 0.61 });
    assert(w2.x >= -1 && w2.x < 1 && w2.y >= -1 && w2.y < 1, `第 ${k} 步越界：(${w2.x}, ${w2.y})`);
    assert(w2.age >= 0 && w2.age < 1, `寿命进度越界：${w2.age}`);
  }
  // 寿命循环：时间加一个寿命，进度不变
  const a = dustState({ x0: 0, y0: 0, dirDeg: 45, speed: 8, time: 11.3, life: 7, phase: 0.2, seed: 0.3 });
  const b = dustState({ x0: 0, y0: 0, dirDeg: 45, speed: 8, time: 18.3, life: 7, phase: 0.2, seed: 0.3 });
  near(a.age, b.age, 1e-12, '寿命进度应按寿命循环');
  // 风速为 0 时原地不动（只有摆动）
  const still = dustState({ x0: 0.4, y0: -0.2, dirDeg: 120, speed: 0, time: 2.2, life: 5, phase: 0.5, seed: 0.8 });
  assert(Math.abs(still.x - 0.4) <= DUST_WOBBLE && Math.abs(still.y + 0.2) <= DUST_WOBBLE, '风速为 0 时粒子应停在出生点附近');
});

check('尘埃：浓度同时映射绘制数量、不透明度、粒径，0 时不画', () => {
  const max = QUALITY.default.dustCount;
  const z = dustBudget(0, max);
  assert(z.count === 0 && z.opacity === 0, `浓度 0 时不应画：${JSON.stringify(z)}`);
  const half = dustBudget(0.5, max);
  assert(half.count === Math.round(max * 0.5), `浓度 0.5 应画 ${Math.round(max * 0.5)} 个，实际 ${half.count}`);
  assert(half.opacity > 0 && half.opacity < 1, `不透明度应在 0–1：${half.opacity}`);
  const full = dustBudget(1, max);
  assert(full.count === max && full.opacity > half.opacity && full.size > half.size, '浓度 1 应比 0.5 更多、更实、更大');
  assert(dustBudget(2, max).count === max, '浓度超过 1 应按 1 处理');
  assert(dustBudget(-1, max).count === 0, '负浓度应按 0 处理');
  assert(dustBudget(1, QUALITY.fine.dustCount).count > dustBudget(1, QUALITY.default.dustCount).count, '精致档粒子应多于默认档');
  // 数量有上限、单粒不透明度有上限、粒径落在 2–5 像素，浓度再高也不会堆成噪点
  for (const a of [0, 0.01, 0.3, 0.7, 1, 2]) {
    const b = dustBudget(a, max);
    assert(b.count >= 0 && b.count <= max, `浓度 ${a} 的数量越界：${b.count}`);
    assert(b.opacity >= 0 && b.opacity <= DUST_OPACITY_MAX + 1e-12, `浓度 ${a} 的单粒不透明度越界：${b.opacity}`);
    assert(b.size >= DUST_SIZE_MIN && b.size <= DUST_SIZE_MAX, `浓度 ${a} 的粒径越界：${b.size}`);
  }
  // 浓度 0.7 要看得出成带的贴地沙尘：数量与单粒不透明度都接近上限，粒径也够大
  const mid = dustBudget(0.7, max);
  assert(mid.count === Math.round(max * 0.7), `浓度 0.7 应画 ${Math.round(max * 0.7)} 个，实际 ${mid.count}`);
  assert(mid.opacity >= DUST_OPACITY_MAX * 0.9, `浓度 0.7 的单粒不透明度应接近上限：${mid.opacity}`);
  assert(mid.size >= 3.5, `浓度 0.7 的粒径应不小于 3.5 像素：${mid.size}`);
  assert(QUALITY.default.dustCount <= 1200, `默认档粒子上限应不超过 1200，实际 ${QUALITY.default.dustCount}`);
  assert(QUALITY.fine.dustCount <= 4000, `精致档粒子上限应不超过 4000，实际 ${QUALITY.fine.dustCount}`);
  assert(DUST_SIZE_MIN === 2 && DUST_SIZE_MAX === 5, `屏幕直径范围应为 2–5 像素，实际 ${DUST_SIZE_MIN}–${DUST_SIZE_MAX}`);
  assert(DUST_OPACITY_MAX <= 0.5, `单粒不透明度上限应不超过 0.5，实际 ${DUST_OPACITY_MAX}`);
  // 粒子画成顺风短条：短轴仍是 2–5 像素，长轴按拉伸倍数取
  assert(DUST_STRETCH >= 2 && DUST_STRETCH <= 4, `沿风向拉伸倍数应在 2–4 之间，实际 ${DUST_STRETCH}`);
});

check('尘埃：密度按风向成带，不是均匀铺满', () => {
  const STEP = 0.05;
  const N = Math.round(2 / STEP);
  for (const dirDeg of [0, 37, 215]) {
    const th = (dirDeg * Math.PI) / 180;
    const dx = Math.cos(th);
    const dy = Math.sin(th);
    let empty = 0;
    let dense = 0;
    let total = 0;
    let sum = 0;
    let along = 0;
    let across = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = -1 + (i + 0.5) * STEP;
        const y = -1 + (j + 0.5) * STEP;
        const d = dustDensity(x, y, dirDeg);
        assert(d >= 0 && d <= 1, `密度越界：${d}`);
        sum += d;
        if (d <= 0.001) empty++;
        if (d >= 0.999) dense++;
        total++;
        // 顺风走一格、横风走一格的密度变化量
        along += Math.abs(dustDensity(x + dx * STEP, y + dy * STEP, dirDeg) - d);
        across += Math.abs(dustDensity(x - dy * STEP, y + dx * STEP, dirDeg) - d);
      }
    }
    const mean = sum / total;
    assert(empty > total * 0.35, `风向 ${dirDeg}° 的带与带之间应有明显空隙，实际空白占 ${(empty / total * 100).toFixed(1)}%`);
    assert(dense > total * 0.15, `风向 ${dirDeg}° 应有成片的沙带，实际浓密区占 ${(dense / total * 100).toFixed(1)}%`);
    // 显形的粒子占比要够（浓度 0.7 时看得见），又不能铺满整个地表
    assert(mean > 0.3 && mean < 0.5, `风向 ${dirDeg}° 的平均密度权重应在 0.3–0.5：${mean.toFixed(3)}`);
    // 带沿风向拉长：横风方向的变化比顺风方向快
    assert(across > along * 1.5, `风向 ${dirDeg}° 的密度应沿风向拉长：顺风变化 ${along.toFixed(2)}，横风变化 ${across.toFixed(2)}`);
  }
  // 密度是连续的：相邻取样点的变化不超过平滑噪声应有的幅度
  const a = dustDensity(0.1, -0.2, 45);
  const b = dustDensity(0.1 + 0.001, -0.2, 45);
  assert(Math.abs(a - b) < 0.02, `密度应连续：${a} → ${b}`);
  assert(DUST_BAND_ACROSS > DUST_BAND_ALONG, '横风方向的噪声频率应高于顺风方向');
  assert(DUST_BAND_LO < DUST_BAND_HI, '密度升起的区间下限应低于上限');
});

check('尘埃：离地高度 0–120 m，贴地最密、往上渐稀，随时间轻微起伏', () => {
  assert(DUST_LAYER_MAX_M === 120, `离地高度上限应为 120 m，实际 ${DUST_LAYER_MAX_M}`);
  assert(DUST_LAYER_POWER > 1, `幂指数应大于 1，贴地一侧才最密：${DUST_LAYER_POWER}`);
  assert(DUST_BOB_M > 0 && DUST_BOB_M <= DUST_LAYER_MAX_M * 0.1, `起伏应是轻微的：${DUST_BOB_M} m`);

  // 任何随机数、任何时刻都落在 0–120 m
  const M = 2000;
  for (let i = 0; i < M; i++) {
    const s = (i + 0.5) / M;
    for (const t of [0, 1.3, 7.7, 33.1]) {
      const v = dustLiftM(s, t);
      assert(v >= 0 && v <= DUST_LAYER_MAX_M, `seed=${s}、t=${t} 的离地高度越界：${v}`);
    }
  }
  // 贴地最密、往上渐稀：均匀取随机数，落在下半层的粒子超过六成，30 m 以下的远多于 90 m 以上的
  for (const t of [0, 2.5, 9.1]) {
    let lower = 0;
    let low = 0;
    let high = 0;
    for (let i = 0; i < M; i++) {
      const v = dustLiftM((i + 0.5) / M, t);
      if (v <= DUST_LAYER_MAX_M / 2) lower++;
      if (v <= DUST_LAYER_MAX_M / 4) low++;
      if (v >= DUST_LAYER_MAX_M * 0.75) high++;
    }
    assert(lower > M * 0.6, `t=${t} 时下半层的粒子应超过六成，实际 ${((lower / M) * 100).toFixed(1)}%`);
    assert(low > high * 2, `t=${t} 时 30 m 以下的粒子应远多于 90 m 以上的：${low} / ${high}`);
  }
  // 起伏：同一粒子不同时刻的高度不同，偏离基础高度不超过起伏幅度
  for (const s of [0.1, 0.5, 0.9]) {
    const base = DUST_LAYER_MAX_M * Math.pow(s, DUST_LAYER_POWER);
    let lo = Infinity;
    let hi = -Infinity;
    for (let t = 0; t < 60; t += 0.05) {
      const v = dustLiftM(s, t);
      assert(Math.abs(v - base) <= DUST_BOB_M + 1e-9, `seed=${s}、t=${t} 偏离基础高度超过起伏幅度：${v - base}`);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    assert(hi - lo > 1, `seed=${s} 的粒子应随时间上下起伏：摆幅 ${hi - lo}`);
    assert(hi - lo <= 2 * DUST_BOB_M + 1e-9, `seed=${s} 的摆幅不应超过两倍起伏幅度：${hi - lo}`);
  }
  // 可复现
  assert(dustLiftM(0.37, 4.2) === dustLiftM(0.37, 4.2), '同样的输入应得到同样的离地高度');
  // 视觉高度与地形同一套换算：离地高度 × k；垂直夸张加倍，视觉厚度加倍
  const thick = DUST_LAYER_MAX_M * K;
  near(thick, 0.096, 1e-12, '默认垂直夸张下 120 m 的视觉厚度（世界单位）');
  assert(thick > 0.05 && thick < 0.25, `沙尘层的视觉厚度应看得出、又不至于淹没地形：${thick}`);
  near(dustLiftM(0.4, 1.5) * ((VE * 2) / WORLD.METERS_PER_UNIT), dustLiftM(0.4, 1.5) * K * 2, 1e-12, '垂直夸张加倍时视觉厚度加倍');

  // 着色器与纯函数共用同一组常量，离地高度与地表高程一起乘垂直夸张换算系数
  const fx = readFileSync(resolve(root, 'src/shell/render/effects.js'), 'utf8');
  for (const name of ['DUST_LAYER_MAX_M', 'DUST_LAYER_POWER', 'DUST_BOB_M']) {
    assert(fx.includes(name), `尘埃着色器应引用纯函数的常量 ${name}`);
  }
  assert(/\(h \+ liftM\)\s*\*\s*uK/.test(fx), '离地高度应与地表高程一起乘垂直夸张换算系数');
});

// ---------------------------------------------------------------- 5. 幅面
check('幅面：A4 / A3 / A2 的宽高比与正交视锥', () => {
  assert(SHEET_IDS.join(',') === 'A4,A3,A2', `幅面清单不对：${SHEET_IDS}`);
  assert(SHEET_DEFAULT === 'A3', '默认幅面应为 A3');
  assert(SHEET_SCALE_DENOM === 20000, `比例尺应为 1:20000，实际 1:${SHEET_SCALE_DENOM}`);
  const mmPerUnit = (WORLD.METERS_PER_UNIT * 1000) / SHEET_SCALE_DENOM;
  near(mmPerUnit, 100, 1e-9, '图上 1 mm 代表 20 m 时每个世界单位对应 100 mm（纸面 10 cm）');
  const expect = { A4: [297, 210], A3: [420, 297], A2: [594, 420] };
  const expectView = { A4: [2.97, 2.1], A3: [4.2, 2.97], A2: [5.94, 4.2] };
  let prevW = 0;
  for (const id of SHEET_IDS) {
    const s = sheetSpec(id);
    assert(s.id === id, `幅面 id 不对：${s.id}`);
    assert(s.widthMm === expect[id][0] && s.heightMm === expect[id][1], `${id} 的纸张尺寸不对：${s.widthMm}×${s.heightMm}`);
    near(s.aspect, expect[id][0] / expect[id][1], 1e-12, `${id} 的宽高比`);
    near(s.aspect, Math.SQRT2, 1e-3, `${id} 的宽高比应为 1:√2`);
    near(s.viewW, s.widthMm / mmPerUnit, 1e-12, `${id} 的视锥宽`);
    near(s.viewH, s.heightMm / mmPerUnit, 1e-12, `${id} 的视锥高`);
    near(s.viewW, expectView[id][0], 1e-9, `${id} 视锥宽`);
    near(s.viewH, expectView[id][1], 1e-9, `${id} 视锥高`);
    assert(s.viewW > prevW, `${id} 的视锥应比上一个幅面宽`);
    prevW = s.viewW;
    console.log(`     ${id}：纸张 ${s.widthMm}×${s.heightMm} mm，正交视锥 ${s.viewW.toFixed(3)}×${s.viewH.toFixed(3)} 世界单位`);
  }
  assert(sheetSpec('A5').id === 'A3', '未知幅面应回退到 A3');

  // 画布比纸宽：纸的短边撑满高度，左右露出背景
  const wide = orthoFrustum(sheetSpec('A3'), 16 / 9);
  near(wide.top - wide.bottom, sheetSpec('A3').viewH, 1e-12, '宽画布下的视锥高');
  near(wide.right - wide.left, sheetSpec('A3').viewH * (16 / 9), 1e-12, '宽画布下的视锥宽');
  near(wide.left + wide.right, 0, 1e-12, '视锥应居中');
  // 画布比纸窄：纸的长边撑满宽度
  const tall = orthoFrustum(sheetSpec('A3'), 1);
  near(tall.right - tall.left, sheetSpec('A3').viewW, 1e-12, '窄画布下的视锥宽');
  near(tall.top - tall.bottom, sheetSpec('A3').viewW, 1e-12, '窄画布下的视锥高');
});

check('默认视角：透视与正交同一朝向（俯角 45°、视线方位 45°），透视视距按块体占比标定', () => {
  const { grid } = build(129);
  const N = grid.N;
  const baseM = baseElevation(grid);
  // 透视相机的默认视角：俯角 45°、对着地形块的对角线看，视距按块体竖向跨度占视口高度 VIEW_FILL 标定
  const span = blockScreenSpan(grid.data, N, baseM, K, ORTHO_ELEV_DEG, VIEW_TARGET_Y, VIEW_AZ_DEG);
  const dist = viewDistanceForSpan(span.span, 42);
  const pos = defaultViewPosition(dist, ORTHO_ELEV_DEG, VIEW_TARGET_Y, VIEW_AZ_DEG);
  const d = Math.hypot(pos[0], pos[1] - VIEW_TARGET_Y, pos[2]);
  near(d, dist, 1e-9, '透视默认相机到目标点的距离');
  near((Math.asin((pos[1] - VIEW_TARGET_Y) / d) * 180) / Math.PI, ORTHO_ELEV_DEG, 1e-9, '透视默认相机的俯角');
  near((Math.atan2(-pos[0], pos[2]) * 180) / Math.PI, VIEW_AZ_DEG, 1e-9, '透视默认相机的视线方位角');
  // 与默认正交相机同一朝向：两个位置相对目标点的方向逐分量相同
  const ortho = defaultOrthoViewPosition(VIEW_DIST, VIEW_TARGET_Y, VIEW_AZ_DEG);
  const od = Math.hypot(ortho[0], ortho[1] - VIEW_TARGET_Y, ortho[2]);
  for (let i = 0; i < 3; i++) {
    const axis = i === 1 ? VIEW_TARGET_Y : 0;
    near((pos[i] - axis) / d, (ortho[i] - axis) / od, 1e-12, `透视与正交默认视角的方向（第 ${i} 个分量）`);
  }
  // 视距按占比标定：在目标点处视口高度 = 2 × 视距 × tan(视场角 / 2)，块体竖向跨度占 VIEW_FILL
  const visH = 2 * dist * Math.tan(21 * DEG);
  near(span.span / visH, VIEW_FILL, 1e-9, '块体竖向跨度占视口高度的比例');
  console.log(`     俯角 ${ORTHO_ELEV_DEG}°、方位 ${VIEW_AZ_DEG}°：块体竖向跨度 ${span.span.toFixed(3)}，透视视距 ${dist.toFixed(3)}，占视口高度 ${((span.span / visH) * 100).toFixed(1)}%`);
  // 跨度只与仰角有关：仰角越低，竖向跨度越小（受高度项影响）
  const flat = blockScreenSpan(grid.data, N, baseM, K, 30, VIEW_TARGET_Y, VIEW_AZ_DEG);
  assert(span.span > flat.span, '俯角降低后块体的竖向跨度应变小');
});

check('默认正交视角：俯角 45°、视线方位 45°（对着地形块的对角线），块体完整落在视区内', () => {
  const { grid } = build(129);
  const N = grid.N;
  const baseM = baseElevation(grid);
  const pos = defaultOrthoViewPosition();
  const dist = Math.hypot(pos[0], pos[1] - VIEW_TARGET_Y, pos[2]);
  near(dist, VIEW_DIST, 1e-9, '默认正交相机到目标点的距离');
  const elev = (Math.asin((pos[1] - VIEW_TARGET_Y) / dist) * 180) / Math.PI;
  near(elev, ORTHO_ELEV_DEG, 1e-9, '默认正交相机的俯角');
  // 视线方位角：相机落在目标的反方向，方位 0 = 正北、90 = 正东（three.z = -世界 y）
  const az = (Math.atan2(-pos[0], pos[2]) * 180) / Math.PI;
  near(az, VIEW_AZ_DEG, 1e-9, '默认正交相机的视线方位角');
  near(ORTHO_ELEV_DEG, 45, 1e-12, '首屏俯角 45°');
  near(VIEW_AZ_DEG, 45, 1e-12, '首屏方位角 45°');
  // 平地上的块体：竖向跨度 = 2 × √2 × sin(俯角)（对角线），正南看时是 2 × sin(俯角)
  const zeros = new Float32Array(9);
  const diagFlat = blockScreenSpan(zeros, 3, 0, K, ORTHO_ELEV_DEG, 0, VIEW_AZ_DEG);
  const southFlat = blockScreenSpan(zeros, 3, 0, K, ORTHO_ELEV_DEG, 0, 0);
  near(diagFlat.span, 2 * Math.SQRT2 * Math.SQRT1_2, 1e-12, '对角线方位下平地块体的竖向跨度');
  near(southFlat.span, 2 * Math.SQRT1_2, 1e-12, '正南方位下平地块体的竖向跨度');
  near(blockHalfWidth(VIEW_AZ_DEG), Math.SQRT2, 1e-12, '对角线方位下块体的横向半跨度');
  near(blockHalfWidth(0), 1, 1e-12, '正南方位下块体的横向半跨度');
  // A3 幅面下按默认占比标定的 zoom：上下沿、左右沿都完整落在视区内
  const a3 = sheetSpec('A3');
  const halfW = a3.viewW / 2;
  const halfH = a3.viewH / 2;
  const raw = blockScreenSpan(grid.data, N, baseM, K, ORTHO_ELEV_DEG, VIEW_TARGET_Y, VIEW_AZ_DEG);
  const ty = (raw.lo + raw.hi) / (2 * Math.cos((ORTHO_ELEV_DEG * Math.PI) / 180));
  const span = blockScreenSpan(grid.data, N, baseM, K, ORTHO_ELEV_DEG, ty, VIEW_AZ_DEG);
  const zoom = orthoZoomForSpan(span, halfW, halfH, VIEW_FILL, VIEW_AZ_DEG);
  assert(zoom > 0, '默认 zoom 为正');
  assert(span.above * zoom <= halfH + 1e-9 && span.below * zoom <= halfH + 1e-9, '块体上下沿完整落在视区内');
  assert(blockHalfWidth(VIEW_AZ_DEG) * 1.04 * zoom <= halfW + 1e-9, '块体左右沿完整落在视区内');
  console.log(`     方位 ${VIEW_AZ_DEG}°、俯角 ${ORTHO_ELEV_DEG}°：竖向跨度 ${span.span.toFixed(3)}，zoom ${zoom.toFixed(3)}，占视口高 ${((span.span * zoom) / a3.viewH * 100).toFixed(1)}%`);
});

// ---------------------------------------------------------------- 6. 光照
check('光照：方位角 → 指向光源的单位向量', () => {
  const el = (LIGHT_ELEV_DEG * Math.PI) / 180;
  const c = Math.cos(el);
  const s = Math.sin(el);
  near(lightDirection(0)[0], 0, 1e-12, '正北：x');
  near(lightDirection(0)[1], s, 1e-12, '正北：y');
  near(lightDirection(0)[2], -c, 1e-12, '正北：z（世界 y 正向）');
  near(lightDirection(90)[0], c, 1e-12, '正东：x');
  near(lightDirection(90)[2], 0, 1e-12, '正东：z');
  near(lightDirection(180)[2], c, 1e-12, '正南：z');
  near(lightDirection(270)[0], -c, 1e-12, '正西：x');
  const nw = lightDirection(LIGHT_AZ_DEFAULT);
  near(nw[0], -c * Math.SQRT1_2, 1e-12, '西北：x');
  near(nw[2], -c * Math.SQRT1_2, 1e-12, '西北：z');
  assert(nw[0] < 0 && nw[2] < 0 && nw[1] > 0, '默认 315° 应从西北上方打光');
  for (let az = 0; az < 360; az += 7) {
    const d = lightDirection(az);
    near(Math.hypot(d[0], d[1], d[2]), 1, 1e-12, `方位 ${az} 的光向量应是单位向量`);
    assert(d[1] > 0, `方位 ${az} 的光应从上方来`);
  }
  near(clampLightIntensity(0.05), 0.2, 1e-12, '强度下限');
  near(clampLightIntensity(5), 2, 1e-12, '强度上限');
  near(clampLightIntensity(1.3), 1.3, 1e-12, '强度原值');
  near(clampLightIntensity('abc'), 1, 1e-12, '非法强度回退到 1');
});

// ---------------------------------------------------------------- 7. 雾、画质、纸面、云团
check('雾：浓度 0–1 映射到密度，越界被夹住', () => {
  assert(fogDensity(0) === 0, '浓度 0 时不应有雾');
  near(fogDensity(1), FOG_DENSITY_MAX, 1e-12, '浓度 1 的密度');
  near(fogDensity(0.3), FOG_DENSITY_MAX * 0.3, 1e-12, '浓度 0.3 的密度');
  assert(fogDensity(2) === fogDensity(1) && fogDensity(-1) === 0, '越界浓度应被夹住');
  // 相机到块体最远边缘约 4.5 个单位：浓度 1 时约六成被雾盖住，浓度 0.3 时不到一成
  const far = 4.5;
  const f1 = 1 - Math.exp(-Math.pow(fogDensity(1) * far, 2));
  const f03 = 1 - Math.exp(-Math.pow(fogDensity(0.3) * far, 2));
  assert(f1 > 0.5 && f1 < 0.75, `浓度 1 时最远边缘雾化比例应约六成：${f1}`);
  assert(f03 > 0.03 && f03 < 0.12, `浓度 0.3 时最远边缘雾化比例应不到一成：${f03}`);
});

check('雾：透视按距离、正交按场景深度范围归一化', () => {
  // 透视（range = 0）：与指数平方雾一致
  for (const d of [0, 0.5, 3, 4.5, 9]) {
    for (const v of [0, 0.3, 0.9, 1]) {
      const k = fogDensity(v);
      near(fogFactor(d, k, 0, 0), 1 - Math.exp(-k * k * d * d), 1e-12, `透视 depth=${d} 浓度=${v}`);
    }
  }
  near(fogDepth(3.2, 0, 0), 3.2, 1e-12, '透视下等效距离就是到相机的距离');
  assert(fogDepth(-1, 0, 0) === 0, '负深度按 0 算');
  assert(fogFactor(3, 0, 0, 0) === 0 && fogFactor(3, 0, 2, 1.5) === 0, '密度为 0 时没有雾');

  // 正交（range > 0）：深度先在 [near, near + range] 内归一化成 0–1，再乘参考距离
  const near0 = 3.0;
  const range = 0.9;
  near(fogDepth(near0, near0, range), 0, 1e-12, '正交下近端归一化为 0');
  near(fogDepth(near0 + range, near0, range), FOG_REF_DEPTH, 1e-12, '正交下远端归一化到参考距离');
  near(fogDepth(near0 + range / 2, near0, range), FOG_REF_DEPTH / 2, 1e-12, '正交下中点归一化到一半');
  near(fogDepth(near0 - 0.4, near0, range), 0, 1e-12, '比近端更近的深度夹到 0');
  near(fogDepth(near0 + range * 3, near0, range), FOG_REF_DEPTH, 1e-12, '比远端更远的深度夹到参考距离');

  // 正交下浓度 0.9：近端完全清晰、远端被雾盖住，中间单调渐变
  const d09 = fogDensity(0.9);
  const fNear = fogFactor(near0, d09, near0, range);
  const fMid = fogFactor(near0 + range / 2, d09, near0, range);
  const fFar = fogFactor(near0 + range, d09, near0, range);
  assert(fNear === 0, `正交下近端应完全清晰：${fNear}`);
  assert(fFar > 0.5, `正交下远端应被雾盖住：${fFar}`);
  assert(fMid > 0.05 && fMid < fFar, `正交下中段应介于近端与远端之间：${fMid}`);
  let prev = -1;
  for (let t = 0; t <= 1.0001; t += 0.1) {
    const f = fogFactor(near0 + range * t, d09, near0, range);
    assert(f >= prev, `正交下雾化比例应随深度单调不减：t=${t.toFixed(1)}，${f} < ${prev}`);
    prev = f;
  }
  // 同样浓度下正交的远近差要明显大于透视（透视下这两个深度几乎一样远）
  const fPerspNear = fogFactor(near0, d09, 0, 0);
  const fPerspFar = fogFactor(near0 + range, d09, 0, 0);
  assert(fFar - fNear > (fPerspFar - fPerspNear) * 2, `正交的远近差应远大于透视：正交 ${(fFar - fNear).toFixed(3)}，透视 ${(fPerspFar - fPerspNear).toFixed(3)}`);
  assert(FOG_REF_DEPTH === 4.5, `参考距离应为 4.5，实际 ${FOG_REF_DEPTH}`);

  // 场景深度范围：包围盒八个角沿视线方向的最近深度与跨度
  const box = { minX: -1, maxX: 1, minY: -0.2, maxY: 0.5, minZ: -1, maxZ: 1 };
  const camPos = defaultViewPosition();
  const dir = [0, VIEW_TARGET_Y - camPos[1], 0 - camPos[2]];
  const len = Math.hypot(dir[0], dir[1], dir[2]);
  const unit = [dir[0] / len, dir[1] / len, dir[2] / len];
  const r = fogDepthRange(box, camPos, unit);
  // 视线朝正北（-z）俯视：南边（z = 1）最近、北边（z = -1）最远
  const depthOf = (x, y, z) => (x - camPos[0]) * unit[0] + (y - camPos[1]) * unit[1] + (z - camPos[2]) * unit[2];
  near(r.near, depthOf(0, box.maxY, 1), 1e-12, '最近深度');
  near(r.near + r.range, depthOf(0, box.minY, -1), 1e-12, '最远深度');
  assert(r.range > 0.5 && r.range < 2, `场景深度跨度应在 0.5–2 之间：${r.range}`);
  // 视线正对包围盒时跨度退化，调用方按透视处理
  const flat = fogDepthRange(box, [0, 0, 0], [0, 0, 0]);
  assert(flat.range === 0, '视线为零向量时跨度为 0');
});

check('画质两档：像素比上限、粒子量、云片、泛光', () => {
  const d = qualityPreset('default');
  const f = qualityPreset('fine');
  assert(d.id === 'default' && f.id === 'fine', '档位 id 不对');
  assert(d.pixelRatioMax === 2 && f.pixelRatioMax === 2, '像素比上限不对');
  assert(d.clouds === false && f.clouds === true, '云片开关不对');
  assert(d.bloom === false && f.bloom === true, '泛光开关不对');
  assert(f.dustCount > d.dustCount, '精致档粒子应更多');
  assert(f.samples >= d.samples && d.samples >= 2, '两档都要有多重采样');
  assert(qualityPreset('ultra').id === 'default', '未知档位应回退到默认档');
});

check('天空：日月沿同一条大圆东升西落，月亮与太阳相对；光照方向跟着日月走', () => {
  // 太阳：6 时在升起点（方位 135°、仰角 0°），12 时在最高点（方位 45°、仰角 66°），18 时在落点（方位 315°、仰角 0°）
  const rise = skyBodyAngles(skyBodyDir(6));
  near(rise.azDeg, SKY.RISE_AZ_DEG, 1e-9, '日出方位');
  near(rise.elevDeg, 0, 1e-9, '日出仰角');
  const apex = skyBodyAngles(skyBodyDir(12));
  near(apex.azDeg, SKY.APEX_AZ_DEG, 1e-9, '正午方位');
  near(apex.elevDeg, SKY.APEX_ELEV_DEG, 1e-9, '正午仰角');
  const set = skyBodyAngles(skyBodyDir(18));
  near(set.azDeg, (SKY.RISE_AZ_DEG + 180) % 360, 1e-9, '日落方位');
  near(set.elevDeg, 0, 1e-9, '日落仰角');
  // 方向始终是单位向量；月亮与太阳方向相反
  for (const h of [0, 3, 6, 9, 12, 15, 18, 21, 23.5]) {
    const s = skyBodyDir(h, 0);
    const m = skyBodyDir(h, 0.5);
    near(Math.hypot(s[0], s[1], s[2]), 1, 1e-12, `${h} 时太阳方向应为单位向量`);
    near(s[0] + m[0], 0, 1e-12, `${h} 时月亮与太阳方向相反（x）`);
    near(s[1] + m[1], 0, 1e-12, `${h} 时月亮与太阳方向相反（y）`);
    near(s[2] + m[2], 0, 1e-12, `${h} 时月亮与太阳方向相反（z）`);
  }
  // 上午仰角单调上升、下午单调下降
  let prev = -Infinity;
  for (let h = 6; h <= 12.0001; h += 0.25) {
    const e = skyBodyAngles(skyBodyDir(h)).elevDeg;
    assert(e >= prev - 1e-9, `上午仰角应单调上升：${h} 时 ${e} < ${prev}`);
    prev = e;
  }
  prev = Infinity;
  for (let h = 12; h <= 18.0001; h += 0.25) {
    const e = skyBodyAngles(skyBodyDir(h)).elevDeg;
    assert(e <= prev + 1e-9, `下午仰角应单调下降：${h} 时 ${e} > ${prev}`);
    prev = e;
  }
  // 正午用日光、午夜用月光；光照方向就是日月方向
  const noon = skyState(12);
  const midnight = skyState(0);
  assert(noon.useSun === true && noon.day === 1 && noon.night === 0, '正午是白天');
  assert(midnight.useSun === false && midnight.night === 1, '午夜用月光');
  assert(midnight.sun.elevDeg < -60 && midnight.moon.elevDeg > 60, '午夜太阳在地平线以下、月亮在最高点');
  near(noon.light.azDeg, SKY.APEX_AZ_DEG, 1e-9, '正午光照方位跟着太阳');
  near(noon.light.elevDeg, SKY.APEX_ELEV_DEG, 1e-9, '正午光照仰角跟着太阳');
  near(noon.light.level, 1, 1e-12, '正午日光满强度');
  near(midnight.light.level, SKY.MOON_LIGHT, 1e-12, '午夜月光强度');
  // 贴近地平线时光照仰角抬到下限、强度很弱：阴影先淡出，再从另一侧出现
  const dawn = skyState(6);
  near(dawn.light.elevDeg, SKY.LIGHT_MIN_ELEV_DEG, 1e-9, '日出时光照仰角取下限');
  assert(dawn.light.level > 0 && dawn.light.level < 0.2, `日出时日光很弱：${dawn.light.level}`);
  assert(dawn.sun.vis > 0 && dawn.sun.vis < 0.5, `日出时太阳刚露头：${dawn.sun.vis}`);
  const dusk = skyState(18.5);
  assert(dusk.useSun === false && dusk.sun.vis === 0 && dusk.moon.vis === 1, '日落后月亮接手');
  // 天空颜色：夜里暗、白天亮，日出时地平线泛暖色
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  assert(lum(midnight.sky.top) < 40 && lum(noon.sky.top) > 150, '天顶色夜里暗、白天亮');
  assert(lum(dawn.sky.bottom) > lum(midnight.sky.bottom) + 100, '日出时地平线比夜里亮得多');
  assert(dawn.sky.bottom[0] > dawn.sky.bottom[2] + 60, '日出时地平线偏暖');
  // 时刻折回 [0, 24)
  near(wrapHour(25.5), 1.5, 1e-12, '25.5 时折回 1.5 时');
  near(wrapHour(-1), 23, 1e-12, '−1 时折回 23 时');
  assert(wrapHour(NaN) === 0 && wrapHour('x') === 0, '非数字时刻按 0 处理');
});

// 相机基（right / up / fwd）：视线朝 azDeg、俯角 elevDeg，three 坐标
function viewBasis(azDeg, elevDeg) {
  const az = azDeg * DEG;
  const el = elevDeg * DEG;
  const fwd = [Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)];
  const right = [-fwd[2], 0, fwd[0]];
  const rl = Math.hypot(right[0], right[2]);
  right[0] /= rl;
  right[2] /= rl;
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  return { right, up, fwd };
}

check('天空：默认视角下日月全天在屏幕内、不被块体挡住（轨迹最高点落在块体上沿与屏幕上沿的正中）', () => {
  // 一块典型的块体：上沿距视角目标点 1.02、默认视角下视口半高 1.36（块体占视口高度七成半）
  const top = 1.02;
  const visH = 1.36;
  const aspect = 1046 / 558;
  const dome = skyScreenDome({ top, visH });
  const basis = viewBasis(VIEW_AZ_DEG, ORTHO_ELEV_DEG);
  const sunR = skyBodyRadius(SKY.SUN_ANG_DEG) * visH; // 换回世界单位
  // 屏幕位置（NDC）换回默认视角下的世界单位
  const sx = (d) => skyBodyNdc(d, basis, dome, aspect)[0] * visH * aspect;
  const sy = (d) => skyBodyNdc(d, basis, dome, aspect)[1] * visH;
  // 正午太阳在屏幕正中，高度落在留白正中
  near(sx(skyBodyDir(12)), 0, 1e-12, '正午太阳的屏幕横坐标');
  near(sy(skyBodyDir(12)), top + (visH - top) * SKY.GAP_FRAC, 1e-12, '正午太阳的屏幕高度');
  // 升起点在右、落点在左（默认视角的屏幕右方是东南）
  assert(sx(skyBodyDir(6)) > 1.5 && sx(skyBodyDir(18)) < -1.5, '太阳从右侧升起、左侧落下');
  // 逐时刻检查：轨迹点在块体轮廓（上下两个角在 (0, ±top)、左右两个角在 (±1.414, 0) 的菱形）之外，且不贴屏幕边
  const W = 1.414;
  const edges = [
    [W, 0, 0, top],
    [0, top, -W, 0],
    [-W, 0, 0, -top],
    [0, -top, W, 0],
  ];
  const dist = (x, y) => {
    let best = Infinity;
    for (const [x1, y1, x2, y2] of edges) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t)));
    }
    return best;
  };
  let minClear = Infinity;
  let maxAbsY = 0;
  let prevX = Infinity;
  for (let h = 6; h <= 18.0001; h += 0.125) {
    const d = skyBodyDir(h);
    const x = sx(d);
    const y = sy(d);
    assert(Math.abs(x) / W + Math.abs(y) / top > 1, `${h} 时太阳应在块体轮廓之外：(${x.toFixed(2)}, ${y.toFixed(2)})`);
    minClear = Math.min(minClear, dist(x, y));
    maxAbsY = Math.max(maxAbsY, Math.abs(y));
    assert(x <= prevX + 1e-9, `${h} 时太阳应继续向左走：${x} > ${prevX}`);
    prevX = x;
  }
  assert(minClear >= sunR + 0.05, `全天与块体的最小净距 ${minClear.toFixed(3)} 应不小于日轮半径加 0.05`);
  assert(maxAbsY <= visH - sunR, `轨迹不超出屏幕上沿：${maxAbsY.toFixed(3)} > ${(visH - sunR).toFixed(3)}`);
  // 月亮走同一条轨迹：18 时在升起点、午夜在最高点、6 时在落点
  near(sx(skyBodyDir(18, 0.5)), sx(skyBodyDir(6, 0)), 1e-12, '月亮 18 时在升起点');
  near(sy(skyBodyDir(0, 0.5)), sy(skyBodyDir(12, 0)), 1e-12, '月亮午夜在最高点');
  near(sx(skyBodyDir(6, 0.5)), sx(skyBodyDir(18, 0)), 1e-12, '月亮 6 时在落点');
});

check('天空：日月按方向摆放——位置只由相机朝向决定（平移、缩放都不动它），视直径按角度给定', () => {
  const dome = skyScreenDome({ top: 1.02, visH: 1.36 });
  const aspect = 1046 / 558;
  const basis = viewBasis(VIEW_AZ_DEG, ORTHO_ELEV_DEG);
  // 摆放函数只吃相机朝向与标定结果，不吃相机位置与缩放：同一朝向、同一标定，位置逐位相同
  const a = skyBodyNdc(skyBodyDir(8), basis, dome, aspect);
  const b = skyBodyNdc(skyBodyDir(8), { ...basis }, { ...dome }, aspect);
  eq(a, b, '平移、缩放后的屏幕位置');
  // 标定本身只跟默认视角的取景有关：k = DOME_R / 视口半高，oy 让最高点落在留白正中
  near(dome.k, SKY.DOME_R / 1.36, 1e-12, '轨迹半径');
  near(dome.k * (skyBodyDir(12)[1] * basis.up[1] + skyBodyDir(12)[0] * basis.up[0] + skyBodyDir(12)[2] * basis.up[2]) + dome.oy, 0.875, 1e-12, '最高点的屏幕高度');
  // 相机绕竖轴转，太阳在屏幕上的位置跟着变
  const turned = skyBodyNdc(skyBodyDir(8), viewBasis(VIEW_AZ_DEG + 90, ORTHO_ELEV_DEG), dome, aspect);
  assert(Math.hypot(turned[0] - a[0], turned[1] - a[1]) > 0.5, '相机转 90° 后太阳应明显挪位');
  // 视直径：按参考视场角换算成屏幕半径；正交下与缩放无关（函数不读缩放），透视下随视场角变
  const half = Math.tan((SKY.VIEW_FOV_DEG * DEG) / 2);
  near(skyBodyRadius(SKY.SUN_ANG_DEG), Math.tan((SKY.SUN_ANG_DEG * DEG) / 2) / half, 1e-12, '正交下的日轮半径');
  near(skyBodyRadius(SKY.SUN_ANG_DEG, half * 2), Math.tan((SKY.SUN_ANG_DEG * DEG) / 2) / (half * 2), 1e-12, '透视下的日轮半径');
  assert(skyBodyRadius(SKY.SUN_ANG_DEG) < 0.03, `日轮在屏幕上应当很小：${skyBodyRadius(SKY.SUN_ANG_DEG)}`);
  assert(skyBodyRadius(SKY.MOON_ANG_DEG) < skyBodyRadius(SKY.SUN_ANG_DEG), '月轮比日轮略小');
  // 透视：按方向投影；相机抬头朝太阳所在的方向看时太阳落在视口上方；相机背着太阳时没有屏幕位置
  const up30 = viewBasis(VIEW_AZ_DEG, -30);
  const persp = skyBodyNdc(skyBodyDir(12), up30, dome, aspect, half * aspect, half);
  assert(persp !== null && Math.abs(persp[0]) < 1e-9 && persp[1] > 1, `透视下正午太阳应在视口上方：${JSON.stringify(persp)}`);
  assert(skyBodyNdc(skyBodyDir(12), basis, dome, aspect, half * aspect, half) === null, '默认俯视方向下正午太阳在相机背后，不画');
  assert(skyBodyNdc([0, 0, 1], { right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1] }, dome, aspect, half * aspect, half) === null, '相机背后的天体不画');
});

check('天空：太阳周围的散射跟着时刻走——正午最强、夜晚熄灭；太阳越低散射圈越大、越暖', () => {
  const noon = skyState(12);
  const morning = skyState(8);
  const low = skyState(6.5);
  const dusk = skyState(18.5);
  const night = skyState(0);
  assert(noon.scatter.radius < morning.scatter.radius && morning.scatter.radius < low.scatter.radius, '太阳越低散射圈越大');
  assert(noon.scatter.strength > morning.scatter.strength && morning.scatter.strength > low.scatter.strength, '散射强度正午 > 上午 > 贴近地平线');
  const warm = (c) => c[0] - c[2];
  assert(warm(low.scatter.color) > warm(noon.scatter.color) + 80, '太阳越低散射越暖');
  assert(dusk.scatter.strength > 0 && dusk.scatter.strength < low.scatter.strength, '日落后散射渐弱');
  assert(night.scatter.strength === 0, '夜里没有散射');
});

check('光照强度联动：地表光照、太阳光强与散射强度共用同一条「天体仰角 → 强度」曲线，正午最强、夜晚最弱', () => {
  // skyStrength：地平线以下为 0；白天平台；到最高点正好 1；上午到正午单调上升
  assert(skyStrength(-10) === 0 && skyStrength(-4) === 0, '太阳在地平线以下时强度归零');
  near(skyStrength(SKY.APEX_ELEV_DEG), 1, 1e-12, '最高点满强度');
  near(skyStrength(NaN), 0, 1e-12, '非数字按 0 处理');
  let prev = -Infinity;
  for (let h = 6; h <= 12.0001; h += 0.25) {
    const k = skyStrength(skyState(h).sun.elevDeg);
    assert(k >= prev - 1e-12, `上午强度应单调上升：${h} 时 ${k} < ${prev}`);
    prev = k;
  }
  // 三项一起随时刻走：正午最强、夜晚最弱
  const noon = skyState(12);
  const morning = skyState(8);
  const dawn = skyState(6);
  const night = skyState(0);
  assert(noon.light.level > morning.light.level && morning.light.level > dawn.light.level, `太阳光强正午 > 上午 > 日出：${noon.light.level} / ${morning.light.level} / ${dawn.light.level}`);
  assert(noon.hemi.k > morning.hemi.k && morning.hemi.k > dawn.hemi.k, `地表光照正午 > 上午 > 日出：${noon.hemi.k} / ${morning.hemi.k} / ${dawn.hemi.k}`);
  assert(noon.scatter.strength > morning.scatter.strength && morning.scatter.strength > dawn.scatter.strength, `散射强度正午 > 上午 > 日出：${noon.scatter.strength} / ${morning.scatter.strength} / ${dawn.scatter.strength}`);
  // 夜里三项都明显弱于正午：散射熄灭、地表光照只剩夜里那一档、平行光只剩月光
  assert(noon.light.level > night.light.level && noon.hemi.k > night.hemi.k && noon.scatter.strength > night.scatter.strength, '夜晚三项都弱于正午');
  assert(night.hemi.k < dawn.hemi.k && night.scatter.strength < dawn.scatter.strength, '夜晚的地表光照与散射比日出时还弱');
  near(night.light.level, SKY.MOON_LIGHT, 1e-12, '午夜只剩月光');
  near(night.hemi.k, SKY.HEMI_NIGHT, 1e-12, '夜里地表光照保留的系数');
  // 白天上限：正午三项都在上限上，不会被放大到过曝
  assert(noon.light.level <= 1 && noon.hemi.k <= 1 && noon.scatter.strength <= SKY.SCATTER_MAX, '正午三项都不超过各自上限');
});

check('时刻：clockText 只写时分，按分钟向下取整，分数不会进到 60', () => {
  eq(clockText(8.25), '08:15', '8.25 时');
  eq(clockText(0), '00:00', '0 时');
  eq(clockText(24), '00:00', '24 时折回 0 时');
  eq(clockText(23.999), '23:59', '23.999 时');
  eq(clockText(12.9999), '12:59', '12.9999 时');
  eq(clockText(-0.5), '23:30', '负时刻折回');
  eq(clockText(NaN), '00:00', '非数字按 0 处理');
  eq(clockText(1.15), '01:09', '1.15 时（浮点误差不丢一分钟）');
  for (let h = 0; h < 24; h += 0.0013) assert(/^([01]\d|2[0-3]):[0-5]\d$/.test(clockText(h)), `${h} 时的写法不对：${clockText(h)}`);
});

check('方位指向：平面指北针——东南西北按相机的水平朝向摆在正圆上，相机绕竖轴转它跟着转，俯仰变化时不动', () => {
  // 默认视角（视线朝东北、俯角 45°）：北在左上、东在右上、南在右下、西在左下（相对视线方位各偏 45°）
  const def = viewBasis(VIEW_AZ_DEG, ORTHO_ELEV_DEG);
  const s2 = Math.SQRT1_2;
  near(compassPoint(0, def.right, def.up)[0], -s2, 1e-12, '默认视角下北的横坐标');
  near(compassPoint(0, def.right, def.up)[1], s2, 1e-12, '默认视角下北的纵坐标');
  near(compassPoint(90, def.right, def.up)[0], s2, 1e-12, '默认视角下东的横坐标');
  near(compassPoint(90, def.right, def.up)[1], s2, 1e-12, '默认视角下东的纵坐标');
  near(compassPoint(180, def.right, def.up)[0], s2, 1e-12, '默认视角下南的横坐标');
  near(compassPoint(180, def.right, def.up)[1], -s2, 1e-12, '默认视角下南的纵坐标');
  near(compassPoint(270, def.right, def.up)[0], -s2, 1e-12, '默认视角下西的横坐标');
  near(compassPoint(270, def.right, def.up)[1], -s2, 1e-12, '默认视角下西的纵坐标');
  // 相机绕竖轴转 90°（视线朝西北）：北转到左下、东转到左上
  const turned = viewBasis(VIEW_AZ_DEG + 90, ORTHO_ELEV_DEG);
  near(compassPoint(0, turned.right, turned.up)[0], -s2, 1e-12, '转 90° 后北的横坐标');
  near(compassPoint(0, turned.right, turned.up)[1], -s2, 1e-12, '转 90° 后北的纵坐标');
  near(compassPoint(90, turned.right, turned.up)[1], s2, 1e-12, '转 90° 后东的纵坐标');
  // 相机转 180°（视线朝西南）：北在右下
  const back = viewBasis(VIEW_AZ_DEG + 180, ORTHO_ELEV_DEG);
  near(compassPoint(0, back.right, back.up)[0], s2, 1e-12, '转 180° 后北的横坐标');
  near(compassPoint(0, back.right, back.up)[1], -s2, 1e-12, '转 180° 后北的纵坐标');
  // 俯仰变化时指针不动：同一视线方位下，俯角 5°–89° 的四个方位与 45° 时逐项相等
  for (const az of [0, 45, 120, 300]) {
    const ref = viewBasis(az, 45);
    for (const el of [5, 20, 45, 70, 89]) {
      const b = viewBasis(az, el);
      for (const a of [0, 90, 180, 270]) {
        const p = compassPoint(a, b.right, b.up);
        const q = compassPoint(a, ref.right, ref.up);
        near(p[0], q[0], 1e-12, `视线 ${az}°、俯角 ${el}° 时方位 ${a}° 的横坐标不应随俯仰变化`);
        near(p[1], q[1], 1e-12, `视线 ${az}°、俯角 ${el}° 时方位 ${a}° 的纵坐标不应随俯仰变化`);
      }
    }
  }
  // 任意朝向、任意俯角：四个方位都落在同一个正圆上（半径 1），不是压扁的椭圆
  for (const [az, el] of [[0, 45], [45, 45], [120, 20], [300, 80], [77, 5]]) {
    const b = viewBasis(az, el);
    for (const a of [0, 90, 180, 270]) {
      const [x, y] = compassPoint(a, b.right, b.up);
      near(x * x + y * y, 1, 1e-12, `视线 ${az}°、俯角 ${el}° 时方位 ${a}° 应在正圆上`);
    }
  }
  // 地面方向：0° 朝北（three 的 -z），90° 朝东（+x）
  near(groundDir(0)[2], -1, 1e-12, '正北是 -z');
  near(groundDir(90)[0], 1, 1e-12, '正东是 +x');
  // 太阳的方位角落在同一个方位圈上：日出（东南 135°）在默认视角的右侧
  const rise = skyState(6).sun;
  near(rise.azDeg, SKY.RISE_AZ_DEG, 1e-9, '日出时太阳的方位角');
  assert(compassPoint(rise.azDeg, def.right, def.up)[0] > 0.9, '日出方位在默认视角的右侧');
});

check('纸面：三种风格的表面颜色与等高线层线宽', () => {
  assert(PAPER_IDS.join(',') === 'atlas,pen,plaster', `纸面清单不对：${PAPER_IDS}`);
  assert(paperStyle('unknown').id === 'atlas', '未知纸面应回退到 atlas');
  const base = [0.1, 0.2, 0.3];
  const atlas = paperStyle('atlas');
  assert(atlas.surface === null && atlas.background === null, 'atlas 应沿用字段顶点色并保持画布透明');
  assert(surfaceColor(atlas, 'elevation', base) === base, 'atlas + 高程着色应沿用字段顶点色');
  assert(surfaceColor(atlas, 'slope', base) === base, 'atlas + 坡度着色应沿用字段顶点色');
  const mono = surfaceColor(atlas, 'mono', base);
  assert(mono !== base && mono.length === 3, '单色应覆盖字段顶点色');
  near(mono[0], hexToLinear(MONO_COLOR)[0], 1e-12, '单色 r');
  const mono2 = surfaceColor(atlas, 'mono', [0.9, 0.1, 0.5]);
  assert(mono[0] === mono2[0] && mono[1] === mono2[1] && mono[2] === mono2[2], '单色应对所有顶点取同一个颜色');
  assert(surfaceColor(atlas, 'elevation', null) === null, '没有字段颜色时应保留缓冲里已有的颜色');

  const pen = paperStyle('pen');
  const plaster = paperStyle('plaster');
  assert(pen.surface !== null && pen.background !== null, '针笔图版应有奶油纸底');
  assert(pen.contourIndex.width > pen.contourMid.width, '针笔图版的计曲线应比首曲线粗');
  assert(plaster.surface !== null && plaster.background !== null, '石膏白模应有单一颜色与无缝背景');
  assert(plaster.hemi < atlas.hemi, '石膏白模的环境光应更弱');
  const penColor = surfaceColor(pen, 'elevation', base);
  assert(penColor[0] === surfaceColor(pen, 'mono', base)[0], '针笔图版的表面颜色与着色模式无关');
  assert(plaster.wallTint === 1, '石膏白模的四壁应与顶面同色');
  assert(plaster.wallColor == null, '石膏白模保持单一哑光材质，不另设壁色');
  // 针笔图版：四壁与底面用纸色系（奶油色略深一档），棱线用墨线
  assert(pen.wallColor != null, '针笔图版应指定四壁与底面的纸色');
  const penSurface = hexToLinear(pen.surface);
  const penWall = hexToLinear(pen.wallColor);
  for (let c = 0; c < 3; c++) {
    assert(penWall[c] < penSurface[c], `针笔图版的壁色应比表面略深（通道 ${c}）：${penWall[c]} / ${penSurface[c]}`);
    assert(penWall[c] > penSurface[c] * 0.6, `针笔图版的壁色只略深一档（通道 ${c}）：${penWall[c]} / ${penSurface[c]}`);
  }
  assert(pen.edgeAlways === true, '针笔图版应始终勾棱线');
  const penEdge = hexToLinear(pen.edge.color);
  assert(penEdge[0] + penEdge[1] + penEdge[2] < 0.05, `针笔图版的棱线应是墨线：${JSON.stringify(penEdge)}`);
  // 网格线：线宽 1–1.5 像素；画布透明的纸面按主题取线色
  for (const id of PAPER_IDS) {
    const s = paperStyle(id);
    assert(s.grid.width >= 1 && s.grid.width <= 1.5, `${id} 的网格线宽应在 1–1.5 像素：${s.grid.width}`);
    assert(gridStyle(s, false) === s.grid, `${id} 浅色主题下应沿用纸面自带的网格线样式`);
    if (s.background === null) {
      assert(gridStyle(s, true) === GRID_DARK, `${id} 深色主题下应换成浅色网格线`);
    } else {
      assert(gridStyle(s, true) === s.grid, `${id} 自带纸底，网格线不随主题变`);
    }
  }
  assert(GRID_DARK.width >= 1 && GRID_DARK.width <= 1.5, `深色主题的网格线宽应在 1–1.5 像素：${GRID_DARK.width}`);
  const darkLine = hexToLinear(GRID_DARK.color);
  const lightLine = hexToLinear(atlas.grid.color);
  assert(darkLine[0] + darkLine[1] + darkLine[2] > 0.6, '深色主题的网格线应是浅色');
  assert(lightLine[0] + lightLine[1] + lightLine[2] < 0.1, '浅色主题的网格线应是深色');
});

check('降水云团：只在有降水的区块上产生云片', () => {
  const { grid } = build(129);
  const N = grid.N;
  const total = N * N;
  const B = cloudBlockSize(N);
  assert(B === 5, `129 栅格的云团区块应为 5 格，实际 ${B}`);
  assert(cloudBlockSize(257) === 11, `257 栅格的云团区块应为 11 格，实际 ${cloudBlockSize(257)}`);

  const dry = buildCloudQuads(new Float32Array(total), N, grid.data);
  assert(dry.count === 0, `不下雨处不应有云片，实际 ${dry.count}`);

  const below = new Float32Array(total).fill(CLOUD_MIN * 0.9);
  assert(buildCloudQuads(below, N, grid.data).count === 0, '低于阈值的降水强度不应画云');

  // 只在东北象限（x > 0、y > 0）下雨
  const ne = new Float32Array(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const [x, y] = grid.toWorld(i, j);
      if (x > 0 && y > 0) ne[j * N + i] = 0.8;
    }
  }
  const q = buildCloudQuads(ne, N, grid.data);
  const blocks = Math.ceil(N / B);
  assert(q.count > 0 && q.count <= (blocks * blocks) / 4 + blocks, `云片数应在东北象限的区块数以内：${q.count}`);
  assert(q.centers.length === q.count * 12 && q.corners.length === q.count * 8 && q.info.length === q.count * 8, '云片顶点属性长度不对');
  assert(q.indices.length === q.count * 6, '云片索引长度不对');
  near(q.size, B * (2 / (N - 1)) * CLOUD_OVERLAP, 1e-12, '云片半边长');
  for (let k = 0; k < q.count; k++) {
    const cx = q.centers[k * 12];
    const cz = q.centers[k * 12 + 2];
    const top = q.centers[k * 12 + 1];
    assert(cx > 0 && cz < 0, `云片 ${k} 出现在无降水区：(${cx}, ${cz})`);
    assert(top >= grid.min && top <= grid.max, `云片 ${k} 的云底高度应在当前栅格高程范围内：${top}`);
    near(q.info[k * 8], 0.8, 1e-6, `云片 ${k} 的降水强度`);
  }
  // 强度超过 1 时按 1 记
  const heavy = new Float32Array(total).fill(3);
  const hq = buildCloudQuads(heavy, N, grid.data);
  assert(hq.count === blocks * blocks, `全区降雨应铺满 ${blocks * blocks} 个区块，实际 ${hq.count}`);
  assert(hq.info[0] === 1, '降水强度应夹到 1');
  // 几何是确定的：同样的输入得到同样的云片
  const again = buildCloudQuads(ne, N, grid.data);
  assert(again.count === q.count && again.centers[0] === q.centers[0] && again.info[1] === q.info[1], '云片几何应可复现');
});

// ---------------------------------------------------------------- 软件渲染识别与自动降档判据
// 这一组是外壳真正调用的那两个纯函数的判据：真实软件渲染浏览器里跑不了，但判据本身可以在这里跑。
check('软件渲染识别：软件渲染器名拦住，GPU 渲染器名放行', () => {
  const software = [
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
    'llvmpipe (LLVM 15.0.6, 256 bits)',
    'softpipe',
    'Software Rasterizer',
    'Microsoft Basic Render Driver',
  ];
  const gpu = [
    'ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro, Unspecified Version)',
    'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'ANGLE (Intel, Intel(R) UHD Graphics 630 OpenGL Engine, OpenGL 4.1)',
    'Apple GPU',
    'Mesa Intel(R) Iris(R) Xe Graphics (TGL GT2)',
    '',
    null,
    undefined,
  ];
  for (const name of software) assert(isSoftwareRenderer(name) === true, `应识别为软件渲染：${name}`);
  for (const name of gpu) assert(isSoftwareRenderer(name) === false, `不应识别为软件渲染：${name}`);
  assert(SOFTWARE_RENDERER_RE.test('SWIFTSHADER') && SOFTWARE_RENDERER_RE.test('LLVMpipe'), '匹配不区分大小写');
});

check('自动降档判据：3D + 精致档连续 4 个低帧率窗口才降档，其余情况计数清零', () => {
  assert(LOW_FPS === 24 && LOW_FPS_WINDOWS === 4, '阈值 24 fps、连续 4 个窗口');
  const run = (list) => {
    let streak = 0;
    const fired = [];
    list.forEach((w, i) => {
      const step = autoDowngradeStep({ ...w, streak });
      streak = step.downgrade ? 0 : step.streak;
      if (step.downgrade) fired.push(i);
    });
    return { streak, fired };
  };
  const fine3d = { is2D: false, quality: 'fine' };

  // 该拦的：连续 4 个窗口都低于阈值 → 第 4 个窗口降档
  const slow = run([0, 1, 2, 3].map(() => ({ ...fine3d, fps: 12 })));
  assert(slow.fired.length === 1 && slow.fired[0] === 3, `连续 4 个低帧率窗口应在第 4 个降档，实际 ${JSON.stringify(slow.fired)}`);
  assert(slow.streak === 0, '降档后计数清零');

  // 不该拦的：只低 3 个窗口
  const three = run([0, 1, 2].map(() => ({ ...fine3d, fps: 12 })));
  assert(three.fired.length === 0 && three.streak === 3, '只连续 3 个窗口不应降档');
  // 不该拦的：中途有一个窗口回到阈值以上，计数清零
  const broken = run([{ ...fine3d, fps: 12 }, { ...fine3d, fps: 12 }, { ...fine3d, fps: 40 }, { ...fine3d, fps: 12 }, { ...fine3d, fps: 12 }]);
  assert(broken.fired.length === 0 && broken.streak === 2, '中途恢复后不应降档');
  // 不该拦的：2D 视图、默认档、帧率正好等于阈值、帧率读数无效
  assert(autoDowngradeStep({ is2D: true, quality: 'fine', fps: 12, streak: 3 }).downgrade === false, '2D 视图不降档');
  assert(autoDowngradeStep({ is2D: true, quality: 'fine', fps: 12, streak: 3 }).streak === 0, '2D 视图计数清零');
  assert(autoDowngradeStep({ is2D: false, quality: 'default', fps: 12, streak: 3 }).downgrade === false, '默认档不降档');
  assert(autoDowngradeStep({ is2D: false, quality: 'fine', fps: LOW_FPS, streak: 3 }).streak === 0, '帧率等于阈值不算低');
  assert(autoDowngradeStep({ is2D: false, quality: 'fine', fps: NaN, streak: 3 }).streak === 0, '帧率读数无效时不累计');
  // 拦得住的边界：第 4 个窗口刚好是阈值以下一点
  const edge = run([0, 1, 2, 3].map(() => ({ ...fine3d, fps: LOW_FPS - 0.1 })));
  assert(edge.fired.length === 1 && edge.fired[0] === 3, '略低于阈值的连续 4 个窗口应降档');
});

// ---------------------------------------------------------------- 汇总
console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

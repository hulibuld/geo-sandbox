// smoke-overlays.mjs —— overlays.js / view2d.js 里不依赖 DOM 的纯逻辑自测。
// 运行：node scripts/smoke-overlays.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { WORLD, D8, makeGrid } from '../src/core.js';
import { water, initWater, setLevel, addRain, waterStats } from '../src/water.js';
import {
  autoContourInterval,
  contourLevels,
  isIndexLevel,
  buildContourLayers,
  halfContourLevels,
  halfContourSegments,
  gridGradient,
  slopeTickSegments,
  formatLevel,
  indexLabelPoints,
  cutPlaneBaseMeters,
  cutPlaneGeometry,
  normalizePartLabels,
  partRingGeometry,
  partDotHeight,
  partPlateSlots,
  layoutPartPlates,
  PART_PLATE_GAP_PX,
  PART_PLATE_RINGS,
  createOverlays,
  HALF_MAX_SLOPE_DEG,
  LABEL_BOX_W,
  LABEL_BOX_H,
  LABEL_MARGIN,
  PART_DOT_LIFT,
  PART_DOT_REACH,
  PART_RING_R,
  PART_RING_INNER,
  PART_RING_SEG,
  landKind,
  writeSplash,
  splashCap,
  SPLASH_CAP_DEFAULT,
  SPLASH_MAX,
  SPLASH_SEG,
  SPLASH_CROWN,
  SPLASH_VERTS,
  SPLASH_R,
  SPLASH_H,
  SPLASH_LIFE,
  labelOccluded,
  LABEL_OCCLUSION_STEP,
  LABEL_OCCLUSION_EPS,
} from '../src/shell/overlays.js';
import { LANDFORMS, buildTerrain, streamPower, channelPaths, erodeStep } from '../src/modules/terrain.core.js';
import {
  parseCssColor,
  rgbaCss,
  mixRgb,
  partKindToken,
  resolvePaper,
  kmGridLines,
  waterLayerData,
  waterShade,
  hillshadeLayer,
  HILLSHADE_AZ_DEG,
  HILLSHADE_ALT_DEG,
  HILLSHADE_STRENGTH,
} from '../src/shell/view2d.js';

const here = dirname(fileURLToPath(import.meta.url));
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

// ---------------------------------------------------------------- 测试地形
// 斜面：h = 200 + 300x + 100y（米）。梯度恒为 (0.15, 0.05) 米/米，等高线是垂直于梯度的直线。
const planeGrid = makeGrid({ heightAt: (x, y) => 200 + 300 * x + 100 * y, N: 129 });
// 圆锥：h = 800(1 - r)，中心最高，等高线是一圈圈同心圆。
const coneGrid = makeGrid({ heightAt: (x, y) => 800 * (1 - Math.hypot(x, y)), N: 129 });
// 陡脊：h = 100 + 1500|x|，坡度约 36.9°，用来验证间曲线的坡度过滤。
const steepGrid = makeGrid({ heightAt: (x, y) => 100 + 1500 * Math.abs(x), N: 129 });
// 半幅压平在 0 m：西半幅（x < 0）整片贴着海平面，东半幅跨 0 m 上下起伏，0 m 这条等高线被切成很多段。
const seaGrid = makeGrid({
  heightAt: (x, y) => (x < 0 ? 0 : 300 * Math.sin(8 * x) * Math.cos(6 * y) + 60 * x - 30),
  N: 129,
});

const nodeIndex = (v, N) => {
  const i = Math.round((v + WORLD.HALF) * 0.5 * (N - 1));
  return i < 0 ? 0 : i > N - 1 ? N - 1 : i;
};

// ---------------------------------------------------------------- 0. 源码约束
check('两个文件不发起网络请求、不含外部地址与 emoji', () => {
  for (const rel of ['../src/shell/overlays.js', '../src/shell/view2d.js']) {
    const src = readFileSync(resolve(here, rel), 'utf8');
    assert(!/\bfetch\s*\(/.test(src), `${rel} 里出现了 fetch(`);
    assert(!/XMLHttpRequest/.test(src), `${rel} 里出现了 XMLHttpRequest`);
    assert(!/new\s+Worker/.test(src), `${rel} 里出现了 new Worker`);
    assert(!/https?:\/\//.test(src), `${rel} 里出现了 http(s) 地址`);
    assert(!/\p{Extended_Pictographic}/u.test(src), `${rel} 里出现了 emoji`);
  }
});

// ---------------------------------------------------------------- 1. 等高线分层
check('斜面 min/max 与自动等高距', () => {
  near(planeGrid.min, -200, 1e-3, '斜面最低高程');
  near(planeGrid.max, 600, 1e-3, '斜面最高高程');
  assert(autoContourInterval(planeGrid) > 0, '自动等高距应为正数');
});

check('等高距 50 m：落在 (min,max) 内的整数倍共 15 条', () => {
  const levels = contourLevels(planeGrid, 50);
  assert(levels.length === 15, `条数应为 15，实际 ${levels.length}`);
  near(levels[0], -150, 1e-6, '第一条');
  near(levels[levels.length - 1], 550, 1e-6, '最后一条');
  for (const lv of levels) {
    assert(lv > planeGrid.min && lv < planeGrid.max, `高程 ${lv} 应严格落在 (min, max) 内`);
    near(lv / 50, Math.round(lv / 50), 1e-9, `高程 ${lv} 应是 50 的整数倍`);
  }
});

check('indexEvery = 5：计曲线 3 条、首曲线 12 条，合计等于总条数', () => {
  const levels = contourLevels(planeGrid, 50);
  const index = levels.filter((lv) => isIndexLevel(lv, 50, 5));
  const mid = levels.filter((lv) => !isIndexLevel(lv, 50, 5));
  assert(index.length === 3, `计曲线应为 3 条（0 / 250 / 500 m），实际 ${index.length}`);
  assert(mid.length === 12, `首曲线应为 12 条，实际 ${mid.length}`);
  assert(index.length + mid.length === levels.length, '计曲线 + 首曲线应等于总条数');
  for (const lv of index) near(lv / 250, Math.round(lv / 250), 1e-9, `计曲线 ${lv} 应是 250 的整数倍`);
  for (const lv of mid) assert(Math.abs(lv / 250 - Math.round(lv / 250)) > 0.1, `首曲线 ${lv} 不应是 250 的整数倍`);
  assert(isIndexLevel(0, 50, 5), '0 m 应算计曲线');
  assert(!isIndexLevel(50, 50, 5), '50 m 不应算计曲线');
});

check('buildContourLayers：线段端点高程落在对应层的等高线上', () => {
  const layers = buildContourLayers(planeGrid, 50, 5);
  assert(layers.index && layers.index.length > 0, '计曲线线段不应为空');
  assert(layers.mid && layers.mid.length > 0, '首曲线线段不应为空');
  assert(layers.index.length % 4 === 0 && layers.mid.length % 4 === 0, '线段数组长度应是 4 的倍数');
  assert(layers.indexParts.length === 3, `计曲线分层应为 3 层，实际 ${layers.indexParts.length}`);
  for (let k = 0; k < layers.index.length; k += 4) {
    for (const [x, y] of [
      [layers.index[k], layers.index[k + 1]],
      [layers.index[k + 2], layers.index[k + 3]],
    ]) {
      const h = planeGrid.sample(x, y);
      near(h / 250, Math.round(h / 250), 2e-3, `计曲线端点高程 ${h} 应是 250 的整数倍`);
    }
  }
  for (let k = 0; k < layers.mid.length; k += 4) {
    const h = planeGrid.sample(layers.mid[k], layers.mid[k + 1]);
    near(h / 50, Math.round(h / 50), 2e-3, `首曲线端点高程 ${h} 应是 50 的整数倍`);
    const toIndex = Math.abs(h - Math.round(h / 250) * 250);
    assert(toIndex > 40, `首曲线端点高程 ${h} 距计曲线只有 ${toIndex} m，不应落在计曲线上`);
  }
});

check('等高距 0 或栅格为空时不产生任何线段', () => {
  const none = buildContourLayers(planeGrid, 0, 5);
  assert(none.index === null && none.mid === null && none.indexParts.length === 0, '等高距 0 应为空');
  assert(contourLevels(null, 50).length === 0, '栅格为空时应没有高程');
  assert(halfContourSegments(null, 50).length === 0, '栅格为空时不应有间曲线');
  assert(slopeTickSegments(null, null).length === 0, '栅格为空时不应有示坡线');
});

// ---------------------------------------------------------------- 2. 间曲线
check('间曲线高程是二分之一等高距的奇数倍（等高距 50 → 25 的奇数倍共 16 条）', () => {
  const levels = halfContourLevels(planeGrid, 50);
  assert(levels.length === 16, `应为 16 条，实际 ${levels.length}`);
  for (const lv of levels) {
    near(lv / 25, Math.round(lv / 25), 1e-9, `${lv} 应是 25 的整数倍`);
    assert(Math.round(lv / 25) % 2 !== 0, `${lv} 应是 25 的奇数倍`);
    assert(Math.abs(lv / 50 - Math.round(lv / 50)) > 0.4, `${lv} 不应与首曲线/计曲线重合`);
  }
});

check('间曲线线段端点落在二分之一等高距上，且不与首曲线重合', () => {
  const seg = halfContourSegments(planeGrid, 50);
  assert(seg.length > 0, '缓坡上应有间曲线');
  assert(seg.length % 4 === 0, '线段数组长度应是 4 的倍数');
  for (let k = 0; k < seg.length; k += 4) {
    for (const [x, y] of [
      [seg[k], seg[k + 1]],
      [seg[k + 2], seg[k + 3]],
    ]) {
      const h = planeGrid.sample(x, y);
      const q = h / 25;
      near(q, Math.round(q), 2e-3, `间曲线端点高程 ${h} 应是 25 的整数倍`);
      assert(Math.round(q) % 2 !== 0, `间曲线端点高程 ${h} 应是 25 的奇数倍`);
    }
  }
});

check('间曲线按坡度过滤：陡脊上默认阈值下基本不画，放宽阈值才画', () => {
  const strict = halfContourSegments(steepGrid, 50);
  const loose = halfContourSegments(steepGrid, 50, 90);
  assert(loose.length > 0, '放宽阈值后应有间曲线');
  assert(strict.length < loose.length, `默认阈值应过滤掉一部分（${strict.length} 应小于 ${loose.length}）`);
  const N = steepGrid.N;
  for (let k = 0; k < strict.length; k += 4) {
    const mx = (strict[k] + strict[k + 2]) / 2;
    const my = (strict[k + 1] + strict[k + 3]) / 2;
    const deg = steepGrid.slopeDeg(nodeIndex(mx, N), nodeIndex(my, N));
    assert(deg <= HALF_MAX_SLOPE_DEG + 0.5, `留下的间曲线坡度 ${deg} 应不超过 ${HALF_MAX_SLOPE_DEG}`);
  }
});

// ---------------------------------------------------------------- 3. 示坡线
check('gridGradient：斜面上梯度恒为 (0.15, 0.05) 米/米', () => {
  for (const [x, y] of [
    [0, 0],
    [-0.7, 0.3],
    [0.5, -0.8],
  ]) {
    const [gx, gy] = gridGradient(planeGrid, x, y);
    near(gx, 0.15, 1e-4, `x=${x} 处 dz/dx`);
    near(gy, 0.05, 1e-4, `x=${x} 处 dz/dy`);
  }
});

check('示坡线指向下坡、与等高线垂直、起点落在计曲线上', () => {
  const layers = buildContourLayers(planeGrid, 50, 5);
  const len = 0.03;
  const ticks = slopeTickSegments(planeGrid, layers.index, { spacing: 0.1, length: len });
  assert(ticks.length >= 8, `示坡线数量应不少于 8，实际 ${ticks.length / 4}`);
  assert(ticks.length % 4 === 0, '线段数组长度应是 4 的倍数');
  for (let k = 0; k < ticks.length; k += 4) {
    const x1 = ticks[k];
    const y1 = ticks[k + 1];
    const x2 = ticks[k + 2];
    const y2 = ticks[k + 3];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy);
    near(l, len, 1e-5, '示坡线长度');
    const [gx, gy] = gridGradient(planeGrid, x1, y1);
    const g = Math.hypot(gx, gy);
    // 方向与梯度反向（指向坡度降低的方向）
    const dot = (dx / l) * (gx / g) + (dy / l) * (gy / g);
    assert(dot < -0.999, `示坡线应与梯度反向，实际点积 ${dot}`);
    // 垂直于等高线：示坡线方向与梯度方向平行
    const cross = Math.abs((dx / l) * (gy / g) - (dy / l) * (gx / g));
    assert(cross < 1e-3, `示坡线应垂直于等高线，叉积 ${cross}`);
    // 沿示坡线确实在下坡
    assert(planeGrid.sample(x2, y2) < planeGrid.sample(x1, y1), '示坡线终点应低于起点');
    // 起点在计曲线上
    const h = planeGrid.sample(x1, y1);
    near(h / 250, Math.round(h / 250), 2e-3, `示坡线起点高程 ${h} 应是 250 的整数倍`);
    assert(Math.abs(x2) <= WORLD.HALF && Math.abs(y2) <= WORLD.HALF, '示坡线不应伸出域外');
  }
});

check('示坡线间距：任意两根示坡线的起点相距不小于设定间距', () => {
  const layers = buildContourLayers(coneGrid, 50, 4);
  const spacing = 0.2;
  const ticks = slopeTickSegments(coneGrid, layers.index, { spacing, length: 0.03 });
  assert(ticks.length >= 4, '应有示坡线');
  for (let a = 0; a < ticks.length; a += 4) {
    for (let b = a + 4; b < ticks.length; b += 4) {
      const d = Math.hypot(ticks[a] - ticks[b], ticks[a + 1] - ticks[b + 1]);
      assert(d >= spacing - 1e-9, `两根示坡线相距 ${d}，不应小于设定间距 ${spacing}`);
    }
  }
});

// ---------------------------------------------------------------- 4. 计曲线高程标注
check('计曲线标注取点：不重叠、不出图框、落在对应计曲线上', () => {
  const layers = buildContourLayers(coneGrid, 50, 4);
  assert(layers.indexParts.length === 5, `圆锥应有 5 层计曲线，实际 ${layers.indexParts.length}`);
  const labels = indexLabelPoints(coneGrid, layers.indexParts);
  assert(labels.length > 0, '应有标注');
  for (let a = 0; a < labels.length; a++) {
    const la = labels[a];
    assert(Math.abs(la.x) <= WORLD.HALF - LABEL_MARGIN + 1e-9, `标注中心离图框太近：x=${la.x}`);
    assert(Math.abs(la.y) <= WORLD.HALF - LABEL_MARGIN + 1e-9, `标注中心离图框太近：y=${la.y}`);
    assert(Math.abs(la.x) + LABEL_BOX_W / 2 <= WORLD.HALF + 1e-9, '标注包围盒不应出图框（x）');
    assert(Math.abs(la.y) + LABEL_BOX_H / 2 <= WORLD.HALF + 1e-9, '标注包围盒不应出图框（y）');
    near(coneGrid.sample(la.x, la.y), la.level, 0.5, '标注点应落在该计曲线上');
    near(la.level / 200, Math.round(la.level / 200), 1e-9, `计曲线高程 ${la.level} 应是 200 的整数倍`);
    assert(la.text === formatLevel(la.level), `标注文字 ${la.text} 应等于高程 ${la.level}`);
    for (let b = a + 1; b < labels.length; b++) {
      const lb = labels[b];
      const overlap = Math.abs(la.x - lb.x) < LABEL_BOX_W && Math.abs(la.y - lb.y) < LABEL_BOX_H;
      assert(!overlap, `标注 ${la.text}@(${la.x.toFixed(3)},${la.y.toFixed(3)}) 与 ${lb.text}@(${lb.x.toFixed(3)},${lb.y.toFixed(3)}) 重叠`);
    }
  }
});

check('计曲线标注避让：候选点很密时仍然互不重叠，且数量被压到可排下的水平', () => {
  const layers = buildContourLayers(coneGrid, 50, 4);
  let total = 0;
  for (const part of layers.indexParts) {
    for (let k = 0; k < part.seg.length; k += 4) {
      total += Math.hypot(part.seg[k + 2] - part.seg[k], part.seg[k + 3] - part.seg[k + 1]);
    }
  }
  const spacing = 0.02;
  const labels = indexLabelPoints(coneGrid, layers.indexParts, { spacing });
  const naive = Math.floor(total / spacing);
  assert(labels.length > 0, '应有标注');
  assert(labels.length < naive, `避让后数量 ${labels.length} 应少于候选点 ${naive}`);
  for (let a = 0; a < labels.length; a++) {
    for (let b = a + 1; b < labels.length; b++) {
      const overlap =
        Math.abs(labels[a].x - labels[b].x) < LABEL_BOX_W && Math.abs(labels[a].y - labels[b].y) < LABEL_BOX_H;
      assert(!overlap, '密集候选下仍不应重叠');
    }
  }
});

check('formatLevel：整数米，带负号，0 写 0', () => {
  assert(formatLevel(200) === '200', '200 应写成 200');
  assert(formatLevel(-150) === '-150', '-150 应写成 -150');
  assert(formatLevel(0) === '0', '0 应写成 0');
  assert(formatLevel(12.5) === '13', '12.5 应取整写成 13');
  assert(formatLevel(-12.5) === '-12', '-12.5 应取整写成 -12');
});

// ---------------------------------------------------------------- 5. 剖面切面
check('切面四角：上沿取地表、下沿取基底', () => {
  const a = [-0.6, -0.5];
  const b = [0.6, 0.5];
  const base = cutPlaneBaseMeters(planeGrid);
  near(base, -200, 1e-3, '默认基底取栅格最低点');
  const g = cutPlaneGeometry(planeGrid, a, b, base, 96);
  assert(g.n === 96, `取样列数应为 96，实际 ${g.n}`);
  near(g.x[0], a[0], 1e-6, '起点 x');
  near(g.y[0], a[1], 1e-6, '起点 y');
  near(g.x[g.n - 1], b[0], 1e-6, '终点 x');
  near(g.y[g.n - 1], b[1], 1e-6, '终点 y');
  // 斜面解析值：h = 200 + 300x + 100y
  near(g.top[0], 200 + 300 * a[0] + 100 * a[1], 0.05, 'A 端上沿高程');
  near(g.top[g.n - 1], 200 + 300 * b[0] + 100 * b[1], 0.05, 'B 端上沿高程');
  for (let k = 0; k < g.n; k++) {
    near(g.bottom[k], base, 1e-6, `第 ${k} 列下沿应为基底`);
    assert(g.bottom[k] <= g.top[k] + 1e-6, `第 ${k} 列基底不应高于地表`);
    near(g.top[k], planeGrid.sample(g.x[k], g.y[k]), 1e-4, `第 ${k} 列上沿应等于地表高程`);
  }
});

check('切面：指定基底时四边按指定值收口', () => {
  const g = cutPlaneGeometry(coneGrid, [0, 0], [0.8, 0], -400, 5);
  near(g.top[0], 800, 0.05, '圆锥顶高程');
  for (let k = 0; k < g.n; k++) near(g.bottom[k], -400, 1e-6, '下沿应等于指定基底');
  assert(g.top[g.n - 1] < g.top[0], '沿 +x 走出圆锥中心应下降');
});

// ---------------------------------------------------------------- 6. 公里格网
check('公里格网：4 km 域、步长 1 km 时共 5 条线，全部落在整公里处', () => {
  const g = kmGridLines(1000);
  assert(g.count === 5, `应为 5 条线，实际 ${g.count}`);
  assert(g.xs.length === 5 && g.ys.length === 5, 'x、y 两个方向各 5 条');
  near(g.xs[0], -1, 1e-12, '第一条线在西边界');
  near(g.xs[4], 1, 1e-12, '最后一条线在东边界');
  for (let k = 0; k < g.xs.length; k++) {
    const meters = g.xs[k] * WORLD.METERS_PER_UNIT;
    near(meters / 1000, Math.round(meters / 1000), 1e-9, `第 ${k} 条线应落在整公里处（${meters} m）`);
    assert(g.labels[k] === String(k), `第 ${k} 条线的公里数应为 ${k}，实际 ${g.labels[k]}`);
  }
});

// ---------------------------------------------------------------- 7. 2D 画水
check('2D 画水判定与 water.surface 一致', () => {
  // 洼地：h = 100 + 150x - 250·exp(-r²/0.04)，中心是封闭洼地（可蓄水），西侧有一道围堰
  const basinGrid = makeGrid({ heightAt: (x, y) => 100 + 150 * x - 250 * Math.exp(-(x * x + y * y) / 0.04), N: 129 });
  const N = basinGrid.N;
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const y = -1 + (2 * j) / (N - 1);
      if (Math.abs(y + 0.4) < 0.08) mask[j * N + i] = 1; // 沿 y = -0.4 的一条河
    }
  }
  initWater(basinGrid, { mask, level: 60 });
  const data = waterLayerData(basinGrid, water);
  assert(data !== null, '尺寸一致时不应返回 null');
  let wet = 0;
  for (let i = 0; i < N * N; i++) {
    const has = water.surface[i] !== -Infinity;
    assert(data.wet[i] === (has ? 1 : 0), `第 ${i} 格有水判定应与 water.surface 一致`);
    if (has) {
      wet++;
      near(data.depth[i], water.surface[i] - basinGrid.data[i], 1e-4, `第 ${i} 格水深`);
      assert(data.depth[i] > 0, '有水格子水深应为正');
    } else {
      assert(data.depth[i] === 0, '无水格子水深应为 0');
    }
  }
  assert(wet > 0, '应有有水格子');
  assert(wet === waterStats(basinGrid).wetCells, `有水格数 ${wet} 应等于 waterStats 的 ${waterStats(basinGrid).wetCells}`);
  near(data.maxDepth, waterStats(basinGrid).maxDepth, 1e-4, '最大水深应与 waterStats 一致');

  // 抬水位：version 变化，判定仍与 surface 一致
  const before = water.version;
  setLevel(120);
  assert(water.version > before, 'setLevel 应让 version 自增');
  const data2 = waterLayerData(basinGrid, water);
  let wet2 = 0;
  for (let i = 0; i < N * N; i++) {
    const has = water.surface[i] !== -Infinity;
    assert(data2.wet[i] === (has ? 1 : 0), '抬水位后判定仍应与 surface 一致');
    if (has) wet2++;
  }
  assert(wet2 >= wet, '抬水位后有水格数不应减少');

  // 降水蓄水：洼地里 cap > 0，掩膜外也会出现水面
  addRain(basinGrid, 3);
  const data3 = waterLayerData(basinGrid, water);
  let wet3 = 0;
  for (let i = 0; i < N * N; i++) {
    assert(data3.wet[i] === (water.surface[i] !== -Infinity ? 1 : 0), '降水后判定仍应与 surface 一致');
    if (data3.wet[i]) wet3++;
  }
  assert(wet3 > wet2, `降水后有水格数应增加（${wet2} -> ${wet3}）`);
});

check('2D 画水：尺寸与当前栅格不一致时整层跳过', () => {
  const small = makeGrid({ heightAt: (x, y) => 200 + 300 * x + 100 * y, N: 65 });
  assert(waterLayerData(small, water) === null, '栅格边长不同时应返回 null');
  assert(waterLayerData(planeGrid, { N: 65, surface: new Float32Array(65 * 65) }) === null, '水域边长与栅格不同时应返回 null');
  assert(waterLayerData(planeGrid, { N: 0, surface: null }) === null, '水域未初始化时应返回 null');
  assert(waterLayerData(null, water) === null, '栅格为空时应返回 null');
});

check('水深着色：浅 → 深，深度越大颜色越接近深水色、越不透明', () => {
  const shallow = [200, 220, 240];
  const deep = [20, 60, 140];
  const s0 = waterShade(0, shallow, deep);
  assert(s0[3] === 0, '无水应全透明');
  const s1 = waterShade(1, shallow, deep);
  const s2 = waterShade(20, shallow, deep);
  const s3 = waterShade(40, shallow, deep);
  const s4 = waterShade(400, shallow, deep);
  const dist = (c) => Math.hypot(c[0] - deep[0], c[1] - deep[1], c[2] - deep[2]);
  assert(dist(s1) > dist(s2) && dist(s2) > dist(s3), '深度越大越接近深水色');
  assert(s1[3] < s2[3] && s2[3] < s3[3], '深度越大越不透明');
  assert(s3[0] === s4[0] && s3[1] === s4[1] && s3[2] === s4[2], '超过参考深度后封顶为最深色');
});

// ---------------------------------------------------------------- 8. 纸面风格与颜色工具
check('纸面风格：state.view 不存在时按 atlas', () => {
  assert(resolvePaper(undefined) === 'atlas', '缺省应为 atlas');
  assert(resolvePaper(null) === 'atlas', 'null 应为 atlas');
  assert(resolvePaper({}) === 'atlas', '没有 paper 键应为 atlas');
  assert(resolvePaper({ paper: 'pen' }) === 'pen', 'pen 应原样返回');
  assert(resolvePaper({ paper: 'plaster' }) === 'plaster', 'plaster 应原样返回');
  assert(resolvePaper({ paper: 'unknown' }) === 'atlas', '不认识的风格按 atlas');
});

check('颜色解析与混合', () => {
  const a = parseCssColor('#1f6feb');
  assert(a && a[0] === 31 && a[1] === 111 && a[2] === 235 && a[3] === 1, `#1f6feb 解析错误：${a}`);
  const b = parseCssColor('rgba(0, 0, 0, 0.08)');
  assert(b && b[0] === 0 && b[1] === 0 && b[2] === 0 && Math.abs(b[3] - 0.08) < 1e-9, 'rgba 解析错误');
  const c = parseCssColor('#abc');
  assert(c && c[0] === 170 && c[1] === 187 && c[2] === 204, '#abc 解析错误');
  assert(parseCssColor('currentColor') === null, '认不出的写法应返回 null');
  const m = mixRgb([0, 0, 0], [100, 200, 50], 0.5);
  assert(m[0] === 50 && m[1] === 100 && m[2] === 25, `混合结果错误：${m}`);
  assert(mixRgb(null, [1, 2, 3], 0.5).join(',') === '1,2,3', '缺一个颜色时应返回另一个');
  assert(rgbaCss([1, 2, 3], 0.5) === 'rgba(1,2,3,0.5)', 'rgbaCss 输出错误');
  assert(rgbaCss(null, 1) === 'currentColor', '颜色缺失时应退回 currentColor');
});

check('部位标注归一化与种类颜色', () => {
  const list = normalizePartLabels([
    { x: 0.2, y: -0.3, text: '山顶 812 m', kind: '山顶' },
    { x: 2, y: -2, text: '鞍部 420 m', kind: '鞍部' },
    { x: 0.1, y: 0.1 },
    { x: NaN, y: 0, text: '无效' },
    null,
    { x: 0, y: 0, text: '无种类' },
  ]);
  assert(list.length === 3, `应保留 3 条，实际 ${list.length}`);
  assert(list[0].text === '山顶 812 m' && list[0].kind === '山顶', '第一条应原样保留');
  assert(list[1].x === 1 && list[1].y === -1, '越界坐标应夹到域内');
  assert(list[2].kind === '', '缺种类时按空串处理');
  assert(normalizePartLabels(null).length === 0, '非数组应返回空表');
  assert(partKindToken('山顶') === 'accent', '山顶应对应 accent');
  assert(partKindToken('陡崖') === 'bad', '陡崖应对应 bad');
  assert(partKindToken('不认识的种类') === 'text', '不认识的种类按正文色');
});

check('部位标注的贴地投影与圆点高度：投影逐点贴地且不伸出图块，圆点整颗在地表之上', () => {
  // 用陡脊地形（坡度约 37°）：地表在圆点脚下变化很大，圆点仍要整颗在地表之上
  const groundY = (x, y) => steepGrid.sample(x, y) / WORLD.METERS_PER_UNIT;
  const x = 0.3;
  const y = -0.2;
  const lift = 0.012;
  const g = partRingGeometry(groundY, x, y, { lift });
  const n = g.position.length / 3;
  assert(n === 1 + 4 * PART_RING_SEG, `投影顶点数 ${n} 应为 1 + 4×${PART_RING_SEG}`);
  for (let k = 0; k < n; k++) {
    const px = g.position[k * 3];
    const py = g.position[k * 3 + 1];
    const pz = g.position[k * 3 + 2];
    assert(Math.abs(px) <= WORLD.HALF && Math.abs(pz) <= WORLD.HALF, `顶点 ${k} 伸出了图块`);
    near(py, groundY(px, -pz) + lift, 1e-6, `顶点 ${k} 没有贴在地表上`);
  }
  // 中心点在标注点上；最外一圈离中心的距离是色环外半径
  near(g.position[0], x, 1e-6, '投影中心 x');
  near(g.position[2], -y, 1e-6, '投影中心 z');
  let far = 0;
  for (let s = 0; s < PART_RING_SEG; s++) {
    const k = (1 + 3 * PART_RING_SEG + s) * 3;
    far = Math.max(far, Math.hypot(g.position[k] - x, g.position[k + 2] + y));
  }
  near(far, PART_RING_R, 1e-6, '色环外半径');
  // 两组三角形：内圈色斑与外圈色环，各覆盖一整圈
  const cover = (idx) => {
    let maxR = 0;
    for (let t = 0; t < idx.length; t += 3) {
      for (let v = 0; v < 3; v++) {
        const k = idx[t + v] * 3;
        maxR = Math.max(maxR, Math.hypot(g.position[k] - x, g.position[k + 2] + y));
      }
    }
    return maxR;
  };
  near(cover(g.spot), PART_RING_INNER * PART_RING_R, 1e-6, '色斑外沿 = 色环内沿');
  near(cover(g.ring), PART_RING_R, 1e-6, '色环外沿');
  for (const idx of [g.spot, g.ring]) {
    for (let t = 0; t < idx.length; t++) assert(idx[t] < n, '三角形引用了不存在的顶点');
  }
  // 贴着图幅边角的标注：投影顶点夹在域内
  const edge = partRingGeometry(groundY, 1, 1, { lift });
  for (let k = 0; k < edge.position.length / 3; k++) assert(Math.abs(edge.position[k * 3]) <= WORLD.HALF && Math.abs(edge.position[k * 3 + 2]) <= WORLD.HALF, '边角处的投影伸出了图块');
  // 圆点高度：脚下半径内最高的地表 + 抬升量
  const dotY = partDotHeight(groundY, x, y);
  let top = -Infinity;
  for (let a = 0; a < 360; a++) {
    const th = (a * Math.PI) / 180;
    top = Math.max(top, groundY(x + PART_DOT_REACH * Math.cos(th), y + PART_DOT_REACH * Math.sin(th)));
  }
  assert(dotY >= top + PART_DOT_LIFT - 1e-9, `圆点高度 ${dotY.toFixed(4)} 应不低于脚下最高地表 ${top.toFixed(4)} + ${PART_DOT_LIFT}`);
  assert(dotY > groundY(x, y) + PART_DOT_LIFT - 1e-9, '圆点应高于标注点处的地表');
});

check('部位标注牌的屏幕避让：牌子互不压住、不压任何圆点、不出屏；牌子紧挨着自己的圆点，不画引线', () => {
  // 源码里没有牌子与圆点之间的引线
  const osrc = readFileSync(resolve(here, '../src/shell/overlays.js'), 'utf8');
  assert(!/makeLeader|leaderGeometry|PART_LEADER_PX/.test(osrc), '叠加层源码里不应再有牌子引线');
  // 候选位置：第一圈先正上，同一圈 8 个方位，第二圈起逐圈外推
  const slots = partPlateSlots(95, 29, 6.5);
  assert(slots.length === 8 * PART_PLATE_RINGS, `候选位置 ${slots.length} 个，应为 8 × ${PART_PLATE_RINGS}`);
  assert(slots[0][0] === 0 && slots[0][1] < 0, '第一个候选应是正上方');
  for (let k = 1; k < 8; k++) assert(Math.hypot(slots[k][0], slots[k][1]) > Math.hypot(slots[0][0], slots[0][1]) - 1e-9, `第 ${k} 个候选不应比正上方更近`);
  // 一组挤在一起的标注（三个圆点相距只有几像素）：牌子要各自错开
  const W = 1030;
  const H = 498;
  const items = [
    { x: 519, y: 222, w: 95, h: 29, dotR: 6.5, pri: 0.96 },
    { x: 514, y: 228, w: 95, h: 29, dotR: 6.5, pri: 0.59 },
    { x: 522, y: 226, w: 88, h: 29, dotR: 6.5, pri: 0.4 },
    { x: 40, y: 20, w: 95, h: 29, dotR: 6.5, pri: 0.3 }, // 贴着左上角：牌子不能出屏
    { x: 990, y: 480, w: 95, h: 29, dotR: 6.5, pri: 0.2 }, // 贴着右下角
  ];
  const out = layoutPartPlates(items, { w: W, h: H });
  for (let a = 0; a < out.length; a++) {
    const A = out[a];
    assert(A.l >= -1e-9 && A.t >= -1e-9 && A.r <= W + 1e-9 && A.b <= H + 1e-9, `牌子 ${a} 出屏：${[A.l, A.t, A.r, A.b].map((v) => v.toFixed(1))}`);
    for (let b = a + 1; b < out.length; b++) {
      const B = out[b];
      const w = Math.min(A.r, B.r) - Math.max(A.l, B.l);
      const h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
      assert(!(w > 1e-9 && h > 1e-9), `牌子 ${a} 与 ${b} 压住 ${(w * h).toFixed(0)} px²`);
    }
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const px = Math.min(A.r, Math.max(A.l, it.x));
      const py = Math.min(A.b, Math.max(A.t, it.y));
      const d = Math.hypot(it.x - px, it.y - py);
      assert(d >= it.dotR + PART_PLATE_GAP_PX - 1e-9, `牌子 ${a} 离圆点 ${k} 只有 ${d.toFixed(1)} px`);
    }
  }
  // 优先级最高的拿正上方；剩下的都让开
  assert(Math.abs(out[0].cx - items[0].x) < 1e-9 && out[0].b < items[0].y, '优先级最高的标注应拿正上方');
  // 确定性：同样的输入两次结果逐项相同
  const again = layoutPartPlates(items, { w: W, h: H });
  for (let k = 0; k < out.length; k++) assert(again[k].cx === out[k].cx && again[k].cy === out[k].cy, '排布结果不确定');
  // 牌子的位移有上限：候选位置最远一圈
  for (let k = 0; k < out.length; k++) {
    const far = Math.hypot(out[k].cx - items[k].x, out[k].cy - items[k].y);
    const max = slots[slots.length - 1][1] + items[k].h / 2;
    assert(far <= max + 1e-9, `牌子 ${k} 离圆点 ${far.toFixed(0)} px，超过最远候选`);
  }
});

function makeStub() {
  const seen = { half: undefined, ticks: undefined, labels: undefined, parts: undefined, hl: null, outline: null };
  const v2 = {
    setHalfContours(seg) {
      seen.half = seg;
    },
    setSlopeTicks(seg) {
      seen.ticks = seg;
    },
    setIndexLabels(list) {
      seen.labels = list;
    },
    setPartLabels(list) {
      seen.parts = list;
    },
    setPaths() {},
    setHighlight(mask, rgb, mask2, rgb2) {
      seen.hl = { mask: mask || null, rgb: rgb || null, mask2: mask2 || null, rgb2: rgb2 || null };
    },
    setOutline(seg, seg2) {
      seen.outline = { seg: seg || null, seg2: seg2 || null };
    },
  };
  const v3 = {
    ok: false,
    LIFT: 0.004,
    group: { add() {} },
    groundY: () => 0,
    setSettle() {},
    setHighlight() {},
    setOutline() {},
    setContours() {},
  };
  return { seen, v2, v3 };
}

check('叠加层接线：三个开关的默认值是 关 / 开 / 关，旧调用照常工作', () => {
  const { seen, v2, v3 } = makeStub();
  const ov = createOverlays({ v3, v2, getGrid: () => planeGrid, onChange: () => {} });
  const spec0 = ov.contourSpec();
  near(spec0.interval, autoContourInterval(planeGrid), 1e-9, '起步用自动等高距');
  assert(spec0.indexEvery === 5, '计曲线间隔默认 5');
  assert(spec0.half === false && spec0.indexLabels === true && spec0.slopeTicks === false, '默认开关应为 关 / 开 / 关');
  assert(seen.half === null && seen.ticks === null, '默认不画间曲线与示坡线');
  assert(Array.isArray(seen.labels) && seen.labels.length > 0, '默认应把计曲线标注推给 2D');
  assert(ov.quality() === 'fine', '缺省画质按 fine');

  // 旧式调用：只有 interval 与 indexEvery
  ov.contours({ interval: 50, indexEvery: 5 });
  const spec1 = ov.contourSpec();
  assert(spec1.interval === 50 && spec1.indexEvery === 5, '旧式调用应照常设置等高距与计曲线间隔');
  assert(spec1.half === false && spec1.indexLabels === true && spec1.slopeTicks === false, '旧式调用不应改动三个开关');
  assert(seen.half === null && seen.ticks === null, '旧式调用后仍不画间曲线与示坡线');
  const expectLabels = indexLabelPoints(planeGrid, buildContourLayers(planeGrid, 50, 5).indexParts);
  assert(seen.labels.length === expectLabels.length && expectLabels.length > 0, '计曲线标注数量应与纯函数一致');
  assert(ov.tick(0.016) === false, '没有动画路径时 tick 应返回 false');
});

check('叠加层接线：开关切换立即生效（间曲线、示坡线、等高距 0）', () => {
  const { seen, v2, v3 } = makeStub();
  const ov = createOverlays({ v3, v2, getGrid: () => planeGrid, onChange: () => {} });
  ov.contours({ interval: 50, indexEvery: 5 });
  assert(seen.half === null, '开间曲线前 2D 不应有间曲线');

  ov.contours({ interval: 50, indexEvery: 5, half: true });
  const halfExpect = halfContourSegments(planeGrid, 50);
  assert(halfExpect.length > 0, '纯函数应给出间曲线');
  assert(seen.half && seen.half.length === halfExpect.length, '开间曲线后 2D 应拿到间曲线');
  assert(seen.ticks === null, '示坡线仍应关闭');

  ov.contours({ interval: 50, indexEvery: 5, half: false, slopeTicks: true });
  assert(seen.half === null, '关间曲线后 2D 的间曲线应清空');
  const tickExpect = slopeTickSegments(planeGrid, buildContourLayers(planeGrid, 50, 5).index);
  assert(seen.ticks && seen.ticks.length === tickExpect.length && tickExpect.length > 0, '开示坡线后 2D 应拿到示坡线');

  ov.contours({ interval: 50, indexEvery: 5, indexLabels: false });
  assert(!seen.labels || seen.labels.length === 0, '关标注后 2D 不应有标注');

  ov.contours({ interval: 0 });
  assert(seen.half === null && seen.ticks === null && (!seen.labels || seen.labels.length === 0), '等高距 0 时附加层应全部清空');
});

check('叠加层接线：部位标注同步到 2D，clear 全部复位', () => {
  const { seen, v2, v3 } = makeStub();
  const ov = createOverlays({ v3, v2, getGrid: () => planeGrid, onChange: () => {} });
  ov.partLabels([
    { x: 0.1, y: 0.2, text: '山顶 812 m', kind: '山顶' },
    { x: 5, y: 5, text: '盆地 120 m', kind: '盆地' },
    { x: 0, y: 0 },
  ]);
  assert(seen.parts.length === 2, `2D 应拿到 2 条部位标注，实际 ${seen.parts.length}`);
  assert(seen.parts[0].text === '山顶 812 m' && seen.parts[1].x === 1, '标注内容与夹取后的坐标应正确');
  ov.clearPartLabels();
  assert(seen.parts.length === 0, 'clearPartLabels 后 2D 应清空');

  ov.contours({ interval: 50, half: true, slopeTicks: true, indexLabels: false });
  ov.partLabels([{ x: 0, y: 0, text: '鞍部 420 m', kind: '鞍部' }]);
  ov.cutPlane({});
  ov.clear();
  const spec = ov.contourSpec();
  near(spec.interval, autoContourInterval(planeGrid), 1e-9, 'clear 后等高距恢复自动');
  assert(spec.half === false && spec.indexLabels === true && spec.slopeTicks === false, 'clear 后开关恢复默认');
  assert(seen.half === null && seen.ticks === null && seen.labels.length > 0, 'clear 后附加层按默认开关重放');
  assert(seen.parts.length === 0, 'clear 后部位标注应清空');
});

check('叠加层接线：画质档取自 getQuality，默认档与精致档在叠加层这边不再有差别', () => {
  const { v2, v3 } = makeStub();
  let q = 'default';
  const ov = createOverlays({ v3, v2, getGrid: () => planeGrid, onChange: () => {}, getQuality: () => q });
  assert(ov.quality() === 'default', '应返回 getQuality 的值');
  q = 'fine';
  assert(ov.quality() === 'fine', 'getQuality 变化后应跟着变');
  assert(ov.tick(0.016) === false, '画质变化不应让 tick 报错');

  // 两个档位各建一个实例，打开三个开关后推给 2D 的附加层应完全一致
  const a = makeStub();
  const b = makeStub();
  const spec = { interval: 50, indexEvery: 5, half: true, slopeTicks: true };
  createOverlays({ v3: a.v3, v2: a.v2, getGrid: () => planeGrid, onChange: () => {}, getQuality: () => 'default' }).contours(spec);
  createOverlays({ v3: b.v3, v2: b.v2, getGrid: () => planeGrid, onChange: () => {}, getQuality: () => 'fine' }).contours(spec);
  assert(a.seen.half && b.seen.half && a.seen.half.length === b.seen.half.length && a.seen.half.length > 0, '两档的间曲线应一致');
  assert(a.seen.ticks && b.seen.ticks && a.seen.ticks.length === b.seen.ticks.length && a.seen.ticks.length > 0, '两档的示坡线应一致');
  assert(a.seen.labels.length === b.seen.labels.length && a.seen.labels.length > 0, '两档的计曲线标注应一致');
  assert(a.seen.labels.every((lab) => lab.text === formatLevel(lab.level)), '标注文字应是完整高程值');
});

check('叠加层接线：两路高亮都推给 2D（源区与堆积区各一个颜色、各自描边）', () => {
  const { seen, v2, v3 } = makeStub();
  const ov = createOverlays({ v3, v2, getGrid: () => planeGrid, onChange: () => {} });
  const N = planeGrid.N;
  const src = new Uint8Array(N * N);
  const dep = new Uint8Array(N * N);
  for (let j = 40; j < 60; j++) for (let i = 40; i < 60; i++) src[j * N + i] = 1;
  for (let j = 80; j < 100; j++) for (let i = 80; i < 100; i++) dep[j * N + i] = 1;

  ov.highlight(src, [232, 92, 40], dep, [214, 170, 60]);
  assert(seen.hl.mask === src && seen.hl.rgb.join(',') === '232,92,40', '2D 应拿到第一路（源区）的掩膜与颜色');
  assert(seen.hl.mask2 === dep && seen.hl.rgb2.join(',') === '214,170,60', '2D 应拿到第二路（堆积区）的掩膜与颜色');
  assert(seen.outline.seg && seen.outline.seg.length > 0, '2D 应拿到第一路的描边线段');
  assert(seen.outline.seg2 && seen.outline.seg2.length > 0, '2D 应拿到第二路的描边线段');

  // 只有第二路（泥石流只画下切区那一类）时 2D 也照常画
  ov.highlight(null, [232, 92, 40], dep, [214, 170, 60]);
  assert(seen.hl.mask === null && seen.hl.mask2 === dep, '只有第二路时 2D 仍拿到第二路');
  assert(seen.outline.seg === null && seen.outline.seg2 && seen.outline.seg2.length > 0, '只有第二路时 2D 只描第二路');

  // 尺寸与栅格对不上的第二路不进 2D；清除后两路都空
  ov.highlight(src, [232, 92, 40], new Uint8Array(16), [214, 170, 60]);
  assert(seen.hl.mask === src && seen.hl.mask2 === null, '尺寸不符的第二路不应推给 2D');
  ov.highlight(null, [226, 60, 28]);
  assert(seen.hl.mask === null && seen.hl.mask2 === null, '清除后两路都为空');
});

// ---------------------------------------------------------------- 9. 2D 晕渲
check('2D 晕渲：平地全透明；朝向光源的坡面提亮、背光坡面压暗；不透明度不超过设定值', () => {
  const N = 65;
  const flat = makeGrid({ heightAt: () => 300, N, smooth: false });
  const flatLayer = hillshadeLayer(flat);
  assert(flatLayer && flatLayer.length === N * N * 4, '晕渲层尺寸与栅格一致');
  for (let p = 3; p < flatLayer.length; p += 4) assert(flatLayer[p] === 0, '平地不改变底图');

  // 西北高、东南低的斜面：坡面朝东南，背向西北来的光 → 压暗
  const away = makeGrid({ heightAt: (x, y) => 300 - 150 * x + 150 * y, N, smooth: false });
  // 东南高、西北低的斜面：坡面朝西北，迎着光 → 提亮
  const toward = makeGrid({ heightAt: (x, y) => 300 + 150 * x - 150 * y, N, smooth: false });
  const dark = hillshadeLayer(away);
  const lit = hillshadeLayer(toward);
  for (let p = 0; p < dark.length; p += 4) {
    assert(dark[p] === 0 && dark[p + 1] === 0 && dark[p + 2] === 0, '背光坡面是黑色半透明');
    assert(lit[p] === 255 && lit[p + 1] === 255 && lit[p + 2] === 255, '迎光坡面是白色半透明');
    assert(dark[p + 3] > 0 && lit[p + 3] > 0, '坡面上不透明度为正');
    assert(dark[p + 3] <= Math.round(255 * HILLSHADE_STRENGTH) && lit[p + 3] <= Math.round(255 * HILLSHADE_STRENGTH), '不透明度不超过设定强度');
  }
  // 坡越陡明暗越强
  const steep = hillshadeLayer(makeGrid({ heightAt: (x, y) => 300 - 600 * x + 600 * y, N, smooth: false }));
  assert(steep[3] > dark[3] && dark[3] > 0, `陡坡比缓坡压得更暗：${steep[3]} > ${dark[3]}`);
  // 把光源转到对面（方位 +180°）：明暗互换，幅度与迎光面相同
  const flipped = hillshadeLayer(away, { azDeg: HILLSHADE_AZ_DEG + 180 });
  for (let p = 0; p < flipped.length; p += 4) {
    assert(flipped[p] === 255, '换到对面光源后同一坡面变成提亮');
    assert(flipped[p + 3] === lit[p + 3], '幅度与迎光面相同');
  }
  // 强度 0：整层透明；栅格不可用：没有层
  const none = hillshadeLayer(away, { strength: 0 });
  for (let p = 3; p < none.length; p += 4) assert(none[p] === 0, '强度 0 时整层透明');
  assert(hillshadeLayer(null) === null, '没有栅格时不产生晕渲层');
  assert(HILLSHADE_AZ_DEG === 315 && HILLSHADE_ALT_DEG === 45, '默认光源：西北 315°、高度角 45°');
});

check('2D 晕渲：外壳按 state.marks.hillshade 开关，2D 俯视图按开关整层画或不画（源码核对）', () => {
  const v2src = readFileSync(resolve(here, '../src/shell/view2d.js'), 'utf8');
  assert(/setHillshade\(on\) \{\s*hillshade = !!on;/.test(v2src), '俯视图有 setHillshade 开关');
  assert(v2src.includes('if (hillshade) {'), '绘制时按开关决定画不画');
  assert(v2src.includes('hillshade: () => hillshade'), '对外给出当前开关状态（验收句柄）');
  const shell = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(shell.includes('state.marks.hillshade === false'), '外壳读 state.marks.hillshade（没写过按开）');
  assert(shell.includes('v2.setHillshade(hillshadeOn())'), '外壳把开关状态传给 2D 俯视图');
  const global = readFileSync(resolve(here, '../src/shell/panel-global.js'), 'utf8');
  assert(global.includes("t('display.hillshade')"), '「显示」分组里有 2D 晕渲复选框');
});

// ---------------------------------------------------------------- 10. 雨落地：溅落与涟漪
check('雨落地：落点有水画涟漪、干地画溅落；涟漪半径随生命进度长大，溅落先升后落', () => {
  assert(landKind(120, 100) === 1, '水面高于地表：涟漪');
  assert(landKind(-Infinity, 100) === 0, '无水：溅落');
  assert(landKind(NaN, 100) === 0, '水面高度不是数：溅落');
  assert(landKind(100, 100) === 0, '水面与地表齐平：溅落');

  const out = new Float32Array(SPLASH_VERTS * 3);
  // 落点取二进制里能精确表示的数（0.25 / 0.5 / -0.75），逐顶点比较时不带浮点误差
  const CX = 0.25;
  const CY = 0.5;
  const CZ = -0.75;
  const ringRadius = (p) => {
    writeSplash(out, 0, 1, p, 0.3, CX, CY, CZ);
    let max = 0;
    for (let v = 0; v < SPLASH_SEG * 2; v++) {
      const x = out[v * 3] - CX;
      const z = out[v * 3 + 2] - CZ;
      assert(out[v * 3 + 1] === CY, '涟漪整圈在同一个高度上');
      max = Math.max(max, Math.hypot(x, z));
    }
    return max;
  };
  const r0 = ringRadius(0);
  const r1 = ringRadius(1);
  assert(r0 > 0 && r1 > r0, `涟漪半径随进度长大：${r0} → ${r1}`);
  near(r1, SPLASH_R, 1e-6, '走完时半径等于最大半径');
  near(ringRadius(0.5), SPLASH_R * 0.6, 1e-6, '半程半径在 0.2R 与 R 的正中');

  const crownTop = (p) => {
    writeSplash(out, 0, 0, p, 0, CX, CY, CZ);
    let max = 0;
    for (let k = 0; k < SPLASH_CROWN; k++) {
      const a = k * 2 * 3;
      const b = (k * 2 + 1) * 3;
      assert(out[a] === CX && out[a + 1] === CY && out[a + 2] === CZ, '每根短线从落点出发');
      max = Math.max(max, out[b + 1] - CY);
    }
    for (let v = SPLASH_CROWN * 2; v < SPLASH_VERTS; v++) {
      assert(out[v * 3] === CX && out[v * 3 + 1] === CY && out[v * 3 + 2] === CZ, '没用到的那几段写成落点本身（零长度线段）');
    }
    return max;
  };
  near(crownTop(0), 0, 1e-9, '刚落地时还没有溅起');
  near(crownTop(0.5), SPLASH_H, 1e-6, '半程时溅得最高');
  assert(crownTop(0.99) < SPLASH_H * 0.1, '快落地时落回地面');
  assert(SPLASH_MAX > 0 && SPLASH_LIFE > 0 && SPLASH_VERTS === SPLASH_SEG * 2, '槽位池的规格自洽');
});

check('雨落地：雨丝落到图幅内的地表才生成溅落 / 涟漪，槽位池跟着雨粒子建与清（源码核对）', () => {
  const src = readFileSync(resolve(here, '../src/shell/overlays.js'), 'utf8');
  assert(src.includes('landRain(i)'), '雨丝落地时调用 landRain');
  assert(src.includes('buildSplash()'), '雨粒子建好时建槽位池');
  assert(src.includes('updateSplash(dt)'), '每帧推进溅落 / 涟漪');
  assert(src.includes('waterSurfaceM(x, y)'), '落点处读水面高度（与积水衔接）');
  assert(src.includes('landKind(surfaceM, groundM)'), '按有无积水决定画涟漪还是溅落');
});

check('雨落地：槽位上限按画质档——默认档 120、精致档 360，默认档比精致档轻（第十二轮第 3 条）', () => {
  assert(splashCap('default') === SPLASH_CAP_DEFAULT, `默认档槽位上限是 ${SPLASH_CAP_DEFAULT}`);
  assert(splashCap('fine') === SPLASH_MAX, `精致档槽位上限是 ${SPLASH_MAX}`);
  assert(splashCap(undefined) === SPLASH_MAX, '不认识的档位按精致档');
  assert(SPLASH_CAP_DEFAULT > 0 && SPLASH_CAP_DEFAULT < SPLASH_MAX, '默认档比精致档少');
  const src = readFileSync(resolve(here, '../src/shell/overlays.js'), 'utf8');
  assert(src.includes('const cap = splashCap(quality())'), '槽位池按当前画质档取上限');
  assert(src.includes('splash.cap !== splashCap(quality())'), '画质档换了重建槽位池');
  assert(src.includes('splash.rate * dt'), '生成速率跟着池子大小走');
  assert(src.includes('for (let s = 0; s < cap; s++)'), '每帧只推进本档的槽位');
});

// ---------------------------------------------------------------- 11. 第十一轮第一批：标注遮挡、河网路径、侵蚀一步
check('标注遮挡判据：从标注点朝相机方向逐段取样，射线低于地表才算挡住，走出图块算没挡住', () => {
  // 一道坎：x > 0.3 的台面高 0.8，0.1 < x ≤ 0.3 的坎顶高 0.9，x ≤ 0.1 的平地高 0（世界单位）
  const groundY = (x) => (x > 0.3 ? 0.8 : x > 0.1 ? 0.9 : 0);
  // 标注在台面上（x = 0.4，离台面 0.05），相机在正左方平视：射线撞上坎顶
  assert(labelOccluded(groundY, 0.4, 0.85, 0, -1, 0, 0) === true, '平视时坎后的标注被挡住');
  // 相机在正上方：射线一路向上
  assert(labelOccluded(groundY, 0.4, 0.85, 0, 0, 1, 0) === false, '相机在正上方时不被挡住');
  // 相机在左上方 45°：射线升到 0.95，高过坎顶 0.9
  assert(labelOccluded(groundY, 0.4, 0.85, 0, -1, 1, 0) === false, '斜上方看得过坎顶时不被挡住');
  // 标注在坎前的平地上（x = 0.05，离地 0.05），相机在正左方：射线一直在平地上方
  assert(labelOccluded(groundY, 0.05, 0.05, 0, -1, 0, 0) === false, '坎前的标注不被挡住');
  // 标注点在台面上、相机在正右方：朝相机方向走出图块
  assert(labelOccluded(groundY, 0.95, 0.85, 0, 1, 0, 0) === false, '朝相机方向走出图块后不再判断');
  // 标注点本身在地表之下：第一个取样点就低于地表
  assert(labelOccluded(groundY, 0.4, 0.5, 0, 0, 1, 0) === true, '标注点在地表之下算被挡住');
  // 方向为零向量：按没挡住处理
  assert(labelOccluded(groundY, 0, 0, 0, 0, 0, 0) === false, '方向为零时按没挡住处理');
  assert(LABEL_OCCLUSION_STEP > 0 && LABEL_OCCLUSION_STEP <= 0.01, `取样步长 ${LABEL_OCCLUSION_STEP}`);
  assert(LABEL_OCCLUSION_EPS > 0 && LABEL_OCCLUSION_EPS < LABEL_OCCLUSION_STEP, `容差 ${LABEL_OCCLUSION_EPS} 应小于步长`);
});

check('标注与计曲线数字：关掉深度测试，被地形挡住时整块隐藏，数字让位给牌子（源码核对）', () => {
  const src = readFileSync(resolve(here, '../src/shell/overlays.js'), 'utf8');
  assert(src.includes('new SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true })'), '文字精灵关掉深度测试');
  assert(!/depthTest:\s*!alwaysOnTop/.test(src), '不再按 alwaysOnTop 切换深度测试');
  assert(src.includes('sp.visible = !held && !hiddenByTerrain(sp.position)'), '每帧按遮挡判断决定显示');
  assert(src.includes('labelOccluded(v3.groundY'), '遮挡判断走纯函数');
  assert(src.includes('hideIndexUnderPlates()'), '计曲线数字让位给部位标注牌');
  assert(/highlight\(mask, color, mask2, color2, \{ outline = true \} = \{\}\)/.test(src), '高亮可选不描边');
});

check('河网路径：整张沟道网络都画到、支流末端接上干流、短支剪掉、折线平滑', () => {
  const def = LANDFORMS[0];
  const spec = buildTerrain(def.id, { seed: def.seed, heightScale: 1, detail: 1 });
  const grid = makeGrid({ heightAt: spec.heightAt, N: spec.N, smooth: !!spec.smooth });
  const sp = streamPower(grid, { threshold: 80 });
  let maskCells = 0;
  for (let k = 0; k < sp.channel.length; k++) maskCells += sp.channel[k];
  // 不剪短支、不平滑：沟道格全部画到，每格只画一次
  const all = channelPaths(grid, sp);
  const seen = new Set();
  let dup = 0;
  const owners = new Map(); // 折线上的点 -> 画过它的路径下标
  all.forEach((p, idx) => {
    for (const c of p.cells) {
      if (seen.has(c)) dup++;
      seen.add(c);
    }
    for (const pt of p.points) {
      const key = `${pt[0].toFixed(6)}|${pt[1].toFixed(6)}`;
      if (!owners.has(key)) owners.set(key, []);
      owners.get(key).push(idx);
    }
  });
  assert(dup === 0, `沟道格重复画了 ${dup} 次`);
  assert(seen.size <= maskCells, `画到的格点 ${seen.size} 不应超过沟道格 ${maskCells}`);
  assert(all.length > 36, `不限条数后路径应多于旧的 36 条上限：${all.length}`);
  // 没画到的沟道格只可能是不足 3 格的零碎（沿流向最多两步就接到已画的沟道或出流口）
  const N = grid.N;
  const downOf = (k) => {
    const d = sp.dir[k];
    if (d < 0) return -1;
    const i = k % N;
    const j = (k / N) | 0;
    const ni = i + D8.dx[d];
    const nj = j + D8.dy[d];
    if (ni < 0 || nj < 0 || ni >= N || nj >= N) return -1;
    return nj * N + ni;
  };
  let stray = 0;
  for (let k = 0; k < sp.channel.length; k++) {
    if (!sp.channel[k] || seen.has(k)) continue;
    let c = k;
    let steps = 0;
    let ok = false;
    while (steps < 2) {
      c = downOf(c);
      steps++;
      if (c < 0 || !sp.channel[c]) {
        ok = true; // 出流口
        break;
      }
      if (seen.has(c)) {
        ok = true;
        break;
      }
    }
    if (!ok) stray++;
  }
  assert(stray === 0, `有 ${stray} 个沟道格没画到，且不属于不足 3 格的零碎`);
  // 支流末端接在干流上：带汇入点的路径，最后一点必须落在另一条路径的折线上
  let joined = 0;
  all.forEach((p, idx) => {
    if (p.points.length === p.cells.length) return; // 出流口：没有汇入点
    assert(p.points.length === p.cells.length + 1, '汇入点只多一个');
    const last = p.points[p.points.length - 1];
    const key = `${last[0].toFixed(6)}|${last[1].toFixed(6)}`;
    const who = owners.get(key) || [];
    assert(who.some((o) => o !== idx), '汇入点应落在另一条路径的折线上');
    joined++;
  });
  assert(joined > 0, '这张图应有汇入干流的支流');
  // 剪短支 + 平滑
  const net = channelPaths(grid, sp, { minBranchCells: 6, smooth: 2 });
  assert(net.length < all.length, `剪短支后路径条数应减少：${net.length} < ${all.length}`);
  const step = 2 / (N - 1);
  for (const p of net) {
    assert(p.cells.length >= 6, `剪短支后不应有短于 6 格的路径：${p.cells.length}`);
    assert(p.length > 0, '路径长度应为正');
    // 平滑后折线不比格心连线长（锯齿被抹平），两端不动
    let raw = 0;
    for (let i = 1; i < p.cells.length; i++) {
      const a = p.cells[i - 1];
      const b = p.cells[i];
      raw += Math.hypot((b % N) - (a % N), ((b / N) | 0) - ((a / N) | 0)) * step;
    }
    assert(p.length <= raw + 1e-9, `平滑后的长度 ${p.length} 不应超过格心连线 ${raw}`);
    const first = p.points[0];
    const i0 = p.cells[0] % N;
    const j0 = (p.cells[0] / N) | 0;
    near(first[0], -WORLD.HALF + i0 * step, 1e-9, '起点仍是源头格心');
    near(first[1], -WORLD.HALF + j0 * step, 1e-9, '起点仍是源头格心');
  }
});

check('侵蚀一步：按演示设定（系数 6、单步封顶 40 m）下切，受影响格点数与最大下切量都大于 0', () => {
  const def = LANDFORMS[0];
  const spec = buildTerrain(def.id, { seed: def.seed, heightScale: 1, detail: 1 });
  const grid = makeGrid({ heightAt: spec.heightAt, N: spec.N, smooth: !!spec.smooth });
  const sp = streamPower(grid, { threshold: 80 });
  const drop = erodeStep(grid, sp, { kStep: 6, maxDrop: 40 });
  let cells = 0;
  let max = 0;
  for (let k = 0; k < drop.length; k++) {
    if (drop[k] > 0) cells++;
    if (drop[k] > max) max = drop[k];
  }
  assert(cells > 0, '受影响格点数应大于 0');
  assert(max > 0 && max <= 40 + 1e-9, `最大下切量 ${max}`);
  // 默认口径不变：单步封顶仍是 8 m
  const base = erodeStep(grid, sp);
  let baseMax = 0;
  for (let k = 0; k < base.length; k++) if (base[k] > baseMax) baseMax = base[k];
  assert(baseMax > 0 && baseMax <= 8 + 1e-9, `默认单步封顶不变：${baseMax}`);
  // 源码核对：地形实验室按演示设定调用，并给下切沟道着色
  const src = readFileSync(resolve(here, '../src/modules/terrain.js'), 'utf8');
  assert(src.includes('erodeStep(grid, sp, { kStep: ERODE_KSTEP, maxDrop: ERODE_MAX_DROP })'), '侵蚀一步按演示设定传系数与封顶');
  assert(src.includes('applyErosionTint'), '被下切的沟道有着色');
  assert(src.includes('channelPaths(grid, sp, { minBranchCells: RIVER_MIN_BRANCH_CELLS, smooth: RIVER_SMOOTH })'), '河网按剪短支 + 平滑取路径');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed === 0) console.log('ALL PASS');
else process.exitCode = 1;

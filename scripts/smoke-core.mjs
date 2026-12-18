// smoke-core.mjs —— core.js 的 Node 单元测试（core.js 必须无 DOM、无 three）。
// 运行：node scripts/smoke-core.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  WORLD,
  D8,
  mulberry32,
  makeRng,
  makeNoise,
  makeGrid,
  gridIndex,
  state,
  setState,
  subscribe,
  setField,
  setActiveField,
  getActiveField,
  getField,
  clearField,
  contourSegments,
  sampleLine,
  d8Flow,
  hypsometricColor,
  slopeColor,
  lerpColor,
} from '../src/core.js';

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

const plane = (a, b) => (x, y) => (a * x + b * y) * WORLD.METERS_PER_UNIT; // 斜面（米）
const cone = (H, R) => (x, y) => H * (1 - Math.hypot(x, y) / R); // 圆锥（米）

// ---------------------------------------------------------------- 0. 源码约束
check('core.js 不依赖 DOM / three / 任何 import', () => {
  const src = readFileSync(resolve(here, '../src/core.js'), 'utf8');
  assert(!/^\s*import\s/m.test(src), 'core.js 里出现了 import 语句');
  assert(!/\bdocument\s*\./.test(src), 'core.js 里出现了 document.');
  assert(!/\bwindow\s*\./.test(src), 'core.js 里出现了 window.');
  assert(!/\bnavigator\s*\./.test(src), 'core.js 里出现了 navigator.');
  assert(!/from\s+['"]three['"]/.test(src), 'core.js 里出现了 three');
});

// ---------------------------------------------------------------- 1. 随机数
check('同一 seed 两次 makeRng 序列一致，不同 seed 不同', () => {
  const a = makeRng(2024);
  const b = makeRng(2024);
  const c = makeRng(2025);
  let same = true;
  let differs = false;
  for (let k = 0; k < 200; k++) {
    const va = a.next();
    const vb = b.next();
    const vc = c.next();
    if (va !== vb) same = false;
    if (va !== vc) differs = true;
    assert(va >= 0 && va < 1, `next() 越界：${va}`);
  }
  assert(same, '同一 seed 的两次序列不一致');
  assert(differs, '不同 seed 的序列完全相同');
  assert(makeRng(7).seed === 7, 'rng.seed 未回传');
});

check('mulberry32 固定 seed 可复现，且与 makeRng().next 同源', () => {
  const f = mulberry32(99);
  const g = mulberry32(99);
  const r = makeRng(99);
  for (let k = 0; k < 50; k++) {
    const v = f();
    assert(v === g(), 'mulberry32 两次序列不一致');
    assert(v === r.next(), 'makeRng 与 mulberry32 不同源');
  }
});

check('makeRng 各分布取值合法', () => {
  const r = makeRng(11);
  let sumN = 0;
  let sumG = 0;
  let sumE = 0;
  const n = 4000;
  for (let k = 0; k < n; k++) {
    const u = r.uniform(-2, 3);
    assert(u >= -2 && u < 3, `uniform 越界：${u}`);
    const i = r.int(5);
    assert(Number.isInteger(i) && i >= 0 && i < 5, `int 越界：${i}`);
    const e = r.exp(2);
    assert(e >= 0, `exp 为负：${e}`);
    const g = r.gamma(2, 1.5);
    assert(g >= 0, `gamma 为负：${g}`);
    sumN += r.normal();
    sumG += g;
    sumE += e;
  }
  near(sumN / n, 0, 0.1, 'normal 均值');
  near(sumG / n, 3, 0.3, 'gamma 均值');
  near(sumE / n, 0.5, 0.06, 'exp 均值');
  const arr = ['a', 'b', 'c'];
  for (let k = 0; k < 30; k++) assert(arr.includes(r.pick(arr)), 'pick 返回了数组外的元素');
  const r2 = makeRng(11);
  const r3 = makeRng(11);
  for (let k = 0; k < 20; k++) assert(r2.normal() === r3.normal(), 'normal 不可复现');
});

// ---------------------------------------------------------------- 2. 噪声
check('makeNoise 可复现且落在约定范围', () => {
  const n1 = makeNoise(5);
  const n2 = makeNoise(5);
  let maxAbs = 0;
  let minR = 1;
  let maxR = 0;
  for (let k = 0; k < 400; k++) {
    const x = (k % 20) * 0.37 - 3;
    const y = ((k / 20) | 0) * 0.41 - 4;
    const v = n1.noise2(x, y);
    assert(v === n2.noise2(x, y), '同一 seed 的 noise2 不一致');
    assert(v >= -1.0001 && v <= 1.0001, `noise2 越界：${v}`);
    maxAbs = Math.max(maxAbs, Math.abs(v));
    const f = n1.fbm(x, y, 5, 2, 0.5);
    assert(f >= -1.0001 && f <= 1.0001, `fbm 越界：${f}`);
    const r = n1.ridged(x, y, 4);
    assert(r >= 0 && r <= 1.0001, `ridged 越界：${r}`);
    minR = Math.min(minR, r);
    maxR = Math.max(maxR, r);
    const [f1, f2] = n1.worley(x, y);
    assert(f1 >= 0 && f2 >= f1, `worley 顺序错误：${f1}, ${f2}`);
  }
  assert(maxAbs > 0.2, `noise2 几乎是常数（最大绝对值 ${maxAbs}）`);
  assert(maxR > minR, 'ridged 几乎是常数');
  assert(makeNoise(6).noise2(0.3, 0.7) !== makeNoise(5).noise2(0.3, 0.7), '不同 seed 的噪声相同');
});

// ---------------------------------------------------------------- 3. 栅格
check('makeGrid 尺度：N=129 格距 31.25 m，N=257 约 15.6 m', () => {
  const g129 = makeGrid({ heightAt: plane(0.1, 0), N: 129 });
  const g257 = makeGrid({ heightAt: plane(0.1, 0), N: 257 });
  assert(g129.cellM === 31.25, `N=129 的 cellM = ${g129.cellM}`);
  near(g257.cellM, 15.625, 1e-9, 'N=257 的 cellM');
  near(g257.cellM, 15.6, 0.05, 'N=257 的 cellM（约 15.6）');
  assert(WORLD.cellMeters(129) === 31.25, 'WORLD.cellMeters(129)');
  assert(WORLD.N_DEFAULT === 129 && WORLD.N_DUNE === 257, 'WORLD 默认栅格边长');
  assert(WORLD.METERS_PER_UNIT === 2000 && WORLD.SIZE_M === 4000 && WORLD.HALF === 1, 'WORLD 尺度');
  assert(g129.data.length === 129 * 129 && g129.data instanceof Float32Array, 'data 尺寸或类型不对');
  assert(g257.data.length === 257 * 257, 'N=257 的 data 尺寸不对');
});

check('栅格布局与工具函数', () => {
  const g = makeGrid({ heightAt: plane(0.2, -0.1), N: 129 });
  assert(gridIndex(3, 5, 129) === 5 * 129 + 3, 'gridIndex');
  const [x0, y0] = g.toWorld(0, 0);
  const [x1, y1] = g.toWorld(128, 128);
  near(x0, -1, 1e-12, 'toWorld 起点 x');
  near(y0, -1, 1e-12, 'toWorld 起点 y');
  near(x1, 1, 1e-12, 'toWorld 终点 x');
  near(y1, 1, 1e-12, 'toWorld 终点 y');
  near(g.data[gridIndex(64, 64, 129)], plane(0.2, -0.1)(0, 0), 1e-3, '行主序取值');
  near(g.min, -600, 0.01, 'min');
  near(g.max, 600, 0.01, 'max');
  // 双线性插值：节点处精确、域外夹到边界
  near(g.sample(0.25, -0.5), plane(0.2, -0.1)(0.25, -0.5), 0.01, 'sample 节点');
  near(g.sample(0.25 + 1 / 128, -0.5 + 1 / 128), plane(0.2, -0.1)(0.25 + 1 / 128, -0.5 + 1 / 128), 0.01, 'sample 格内');
  near(g.sample(3, 3), plane(0.2, -0.1)(1, 1), 0.01, 'sample 域外应夹到边界角点');
  const sf = g.slopeField();
  assert(sf.length === 129 * 129 && sf instanceof Float32Array, 'slopeField 尺寸或类型不对');
  near(sf[gridIndex(40, 90, 129)], g.slopeDeg(40, 90), 1e-6, 'slopeField 与 slopeDeg 不一致');
});

check('smooth=true 做一次 3×3 高斯平滑并压低极值', () => {
  const h = (x, y) => (Math.abs(x) < 0.001 && Math.abs(y) < 0.001 ? 100 : 0); // 单根尖峰
  const raw = makeGrid({ heightAt: h, N: 129, smooth: false });
  const sm = makeGrid({ heightAt: h, N: 129, smooth: true });
  assert(raw.max === 100, `未平滑峰值 ${raw.max}`);
  assert(sm.max < raw.max && sm.max > 0, `平滑后峰值 ${sm.max}`);
  near(sm.data[gridIndex(64, 64, 129)], 25, 1e-4, '尖峰中心 4/16 权重');
  near(sm.data[gridIndex(65, 64, 129)], 12.5, 1e-4, '尖峰邻点 2/16 权重');
  near(sm.data[gridIndex(65, 65, 129)], 6.25, 1e-4, '尖峰对角 1/16 权重');
  near(sm.data[gridIndex(0, 0, 129)], 0, 1e-6, '远处不受影响');
});

// ---------------------------------------------------------------- 4. 坡度
check('人造斜面的 slopeDeg 与解析值一致', () => {
  const a = 0.2;
  const b = 0.1;
  const expect = (Math.atan(Math.hypot(a, b)) * 180) / Math.PI;
  const g = makeGrid({ heightAt: plane(a, b), N: 129 });
  for (const [i, j] of [
    [64, 64],
    [10, 100],
    [0, 0],
    [128, 128],
    [0, 64],
    [64, 128],
  ]) {
    near(g.slopeDeg(i, j), expect, 1e-3, `slopeDeg(${i},${j})`);
  }
  // 只沿 x 倾斜：坡度应等于 atan(a)，而不是归一化差
  const gx = makeGrid({ heightAt: plane(0.25, 0), N: 129 });
  near(gx.slopeDeg(64, 64), (Math.atan(0.25) * 180) / Math.PI, 1e-3, '单向斜面坡度');
  // 平地坡度为 0
  const flat = makeGrid({ heightAt: () => 123, N: 129 });
  assert(flat.slopeDeg(64, 64) === 0, '平地坡度不为 0');
  // 坡度随真实坡比变化：抬高 10 倍，坡度跟着变
  const g2 = makeGrid({ heightAt: plane(a * 10, b * 10), N: 129 });
  assert(g2.slopeDeg(64, 64) > g.slopeDeg(64, 64) + 30, '坡度没有随高差变化');
});

// ---------------------------------------------------------------- 5. 等高线
check('圆锥的 contourSegments 得到闭合线段且条数大于 0', () => {
  const H = 400;
  const R = 1;
  const g = makeGrid({ heightAt: cone(H, R), N: 129 });
  const level = 200; // 对应半径 0.5 的圆
  const seg = contourSegments(g, level);
  assert(seg instanceof Float32Array, '返回值不是 Float32Array');
  assert(seg.length % 4 === 0, '线段数组长度不是 4 的倍数');
  const count = seg.length / 4;
  assert(count > 0, '线段条数为 0');
  // 每条线段的两个端点都应落在半径 0.5 的圆上（误差不超过一格）
  for (let k = 0; k < seg.length; k += 2) {
    near(Math.hypot(seg[k], seg[k + 1]), 0.5, 0.03, '端点不在等高线上');
  }
  // 闭合判据：每个端点恰好被两条线段共用
  const key = (x, y) => `${Math.round(x * 1e4)},${Math.round(y * 1e4)}`;
  const deg = new Map();
  for (let k = 0; k < seg.length; k += 4) {
    for (const [x, y] of [
      [seg[k], seg[k + 1]],
      [seg[k + 2], seg[k + 3]],
    ]) {
      const kk = key(x, y);
      deg.set(kk, (deg.get(kk) || 0) + 1);
    }
  }
  let open = 0;
  for (const v of deg.values()) if (v !== 2) open++;
  assert(open === 0, `有 ${open} 个端点不是恰好两条线段共用（未闭合）`);
  // 圆周长 2π·0.5 ≈ 3.14，线段长度应明显小于圆周
  let len = 0;
  for (let k = 0; k < seg.length; k += 4) len += Math.hypot(seg[k + 2] - seg[k], seg[k + 3] - seg[k + 1]);
  near(len, Math.PI, 0.15, '闭合线总长');
  // 峰顶以上没有等高线
  assert(contourSegments(g, H + 50).length === 0, '高于峰顶的等高线应为空');
});

check('斜面的等高线是直线且位置正确', () => {
  const a = 0.2;
  const g = makeGrid({ heightAt: plane(a, 0), N: 129 });
  const seg = contourSegments(g, 200); // a*x*2000 = 200 -> x = 0.5
  assert(seg.length > 0, '线段条数为 0');
  for (let k = 0; k < seg.length; k += 4) {
    near(seg[k], 0.5, 1e-4, '端点 x');
    near(seg[k + 2], 0.5, 1e-4, '端点 x');
    assert(Math.abs(seg[k + 1] - seg[k + 3]) > 0, '线段退化成一个点');
  }
});

check('鞍点用四角均值消解', () => {
  // N=2 只有一格。行主序 [a, b, d, c]：a、c 高于 level，b、d 低于 level -> 鞍点
  // 四角均值 = (10 + 0 + 0 + 8) / 4 = 4.5 < 5：a、c 不连通，a 角被切一刀（左边与下边各一个交点）
  const seg = contourSegments({ N: 2, data: new Float32Array([10, 0, 0, 8]) }, 5);
  assert(seg.length === 8, `鞍点（均值低于 level）应得 2 条线段，实际 ${seg.length / 4}`);
  near(seg[0], -1, 1e-6, '第一段起点应在左边 a-d 上');
  near(seg[1], 0, 1e-6, '第一段起点应在左边 a-d 上');
  near(seg[2], 0, 1e-6, '第一段终点应在下边 a-b 上');
  near(seg[3], -1, 1e-6, '第一段终点应在下边 a-b 上');
  // 把 c 抬到 12：四角均值 = 5.5 > 5，a、c 连通，被切掉的是 b、d（下边与右边一个交点）
  const seg2 = contourSegments({ N: 2, data: new Float32Array([10, 0, 0, 12]) }, 5);
  assert(seg2.length === 8, `鞍点（均值高于 level）应得 2 条线段，实际 ${seg2.length / 4}`);
  near(seg2[0], 0, 1e-6, '第一段起点应在下边 a-b 上');
  near(seg2[1], -1, 1e-6, '第一段起点应在下边 a-b 上');
  near(seg2[2], 1, 1e-6, '第一段终点应在右边 b-c 上');
  assert(seg[0] !== seg2[0] || seg[1] !== seg2[1], '两种消解方式结果相同');
});

// ---------------------------------------------------------------- 6. 剖面采样
check('sampleLine 相邻点间距等于 31.25 m 的整数倍', () => {
  const g = makeGrid({ heightAt: plane(0.15, 0.05), N: 129 });
  const cell = 31.25;
  const cases = [
    { a: [-0.6, -0.5], b: [0.6, 0.5], n: undefined }, // 默认步长 = 一个格距
    { a: [-1, -1], b: [0, -1], n: undefined }, // 轴向
    { a: [-1, -1], b: [1, 1], n: undefined }, // 对角
    { a: [-1, -1], b: [0, -1], n: 65 }, // 2000 m / 64 = 31.25
    { a: [-1, 0], b: [0.5, 0], n: 49 }, // 3000 m / 48 = 62.5 = 2 × 31.25
  ];
  for (const c of cases) {
    const line = sampleLine(g, c.a, c.b, c.n);
    assert(line.n === line.dist.length && line.dist.length === line.h.length, '返回数组长度不一致');
    assert(line.i.length === line.n && line.j.length === line.n, 'i/j 长度不一致');
    assert(line.n >= 2, '采样点数不足 2');
    for (let k = 1; k < line.n; k++) {
      const d = line.dist[k] - line.dist[k - 1];
      const ratio = d / cell;
      near(ratio, Math.round(ratio), 1e-4, `相邻点间距 ${d} m 不是 ${cell} m 的整数倍`);
      assert(Math.round(ratio) >= 1, '相邻点间距小于一个格距');
    }
    near(line.dist[0], 0, 1e-6, '起点距离');
    const total = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) * WORLD.METERS_PER_UNIT;
    assert(line.dist[line.n - 1] <= total + 1e-3, '末点超出线段总长');
    if (c.n != null) near(line.dist[line.n - 1], total, 1e-3, '给定 n 时末点应落在 b');
    for (let k = 0; k < line.n; k++) {
      const s = total > 0 ? line.dist[k] / total : 0;
      const x = c.a[0] + (c.b[0] - c.a[0]) * s;
      const y = c.a[1] + (c.b[1] - c.a[1]) * s;
      near(line.h[k], g.sample(x, y), 1e-3, '采样高程与栅格不一致');
      assert(line.i[k] >= 0 && line.i[k] < 129 && line.j[k] >= 0 && line.j[k] < 129, 'i/j 越界');
    }
  }
  // 平地剖面高程恒定
  const flat = makeGrid({ heightAt: () => 80, N: 129 });
  const l2 = sampleLine(flat, [-0.3, 0.2], [0.4, -0.1]);
  for (let k = 0; k < l2.n; k++) near(l2.h[k], 80, 1e-4, '平地剖面高程');
});

// ---------------------------------------------------------------- 7. D8 汇流
check('d8Flow 的 acc 最大值等于 N*N', () => {
  const N = 129;
  // 沿 -x-y 倾斜的平面：最低点在 (+1,+1) 角，全部格点汇向该角
  const g = makeGrid({ heightAt: (x, y) => -(x + y) * 1000, N });
  const flow = d8Flow(g);
  assert(flow.dir instanceof Int8Array && flow.dir.length === N * N, 'dir 类型或长度不对');
  assert(flow.acc instanceof Float32Array && flow.acc.length === N * N, 'acc 类型或长度不对');
  assert(flow.order instanceof Int32Array && flow.order.length === N * N, 'order 类型或长度不对');
  let maxAcc = 0;
  for (let k = 0; k < flow.acc.length; k++) if (flow.acc[k] > maxAcc) maxAcc = flow.acc[k];
  assert(maxAcc === N * N, `acc 最大值 ${maxAcc}，期望 ${N * N}`);
  assert(flow.acc[N * N - 1] === N * N, '汇流角点的 acc 应等于 N*N');
  // order 按高程降序
  for (let k = 1; k < flow.order.length; k++) {
    assert(g.data[flow.order[k - 1]] >= g.data[flow.order[k]], 'order 不是按高程降序');
  }
  // 出流口只有最低角点
  let outlets = 0;
  for (let k = 0; k < flow.dir.length; k++) if (flow.dir[k] === -1) outlets++;
  assert(outlets === 1, `出流口数量 ${outlets}，期望 1`);
});

check('d8Flow 方向编码自洽且 acc 不小于 1', () => {
  const g = makeGrid({ heightAt: cone(400, 1), N: 129 });
  const flow = d8Flow(g);
  for (let j = 0; j < 129; j++) {
    for (let i = 0; i < 129; i++) {
      const idx = j * 129 + i;
      const d = flow.dir[idx];
      assert(flow.acc[idx] >= 1, 'acc 小于 1');
      if (d === -1) continue;
      const ni = i + D8.dx[d];
      const nj = j + D8.dy[d];
      assert(ni >= 0 && nj >= 0 && ni < 129 && nj < 129, '流向指向域外');
      assert(g.data[nj * 129 + ni] < g.data[idx], '流向没有指向更低处');
    }
  }
  // 圆锥：中心是最高点，不应成为出流口
  assert(flow.dir[64 * 129 + 64] !== -1, '圆锥峰顶不应是出流口');
});

// ---------------------------------------------------------------- 8. 配色
check('hypsometricColor 负高程偏蓝、高海拔偏白', () => {
  for (const h of [-400, -200, -50, -1]) {
    const [r, g, b] = hypsometricColor(h);
    assert(b > g && g > r, `h=${h} 应偏蓝，实际 rgb(${r},${g},${b})`);
  }
  const low = hypsometricColor(60);
  assert(low[1] > low[0] && low[1] > low[2], `h=60 应偏绿，实际 rgb(${low})`);
  const high = hypsometricColor(2000);
  assert(Math.min(...high) >= 245, `h=2000 应近白，实际 rgb(${high})`);
  const mid = hypsometricColor(1500);
  assert(Math.min(...mid) >= 195 && Math.max(...mid) - Math.min(...mid) <= 30, `h=1500 应偏白，实际 rgb(${mid})`);
  assert(hypsometricColor(400)[0] > hypsometricColor(400)[2], 'h=400 应偏黄褐（红高于蓝）');
  assert(hypsometricColor(3000).join() === hypsometricColor(1800).join(), '超高程应封顶为白色');
});

check('slopeColor 冷缓暖陡，lerpColor 两端夹取', () => {
  const gentle = slopeColor(0);
  const steep = slopeColor(45);
  assert(gentle[2] > gentle[0], `0° 应偏冷（蓝高于红），实际 rgb(${gentle})`);
  assert(steep[0] > steep[2], `45° 应偏暖（红高于蓝），实际 rgb(${steep})`);
  assert(slopeColor(80).join() === slopeColor(50).join(), '50° 以上应封顶');
  assert(lerpColor([], 0.5).join() === '0,0,0', '空色标应返回黑色');
  assert(lerpColor([[0, [0, 0, 0]]], 0.5).join() === '0,0,0', '单点色标');
  assert(lerpColor([[0, [10, 20, 30]], [1, [110, 120, 130]]], 0.5).join() === '60,70,80', '中点插值');
  assert(lerpColor([[0, [10, 20, 30]], [1, [110, 120, 130]]], 2).join() === '110,120,130', '超出上限应夹取');
  assert(lerpColor([[0, [10, 20, 30]], [1, [110, 120, 130]]], -1).join() === '10,20,30', '低于下限应夹取');
});

// ---------------------------------------------------------------- 9. 状态
check('state 初值与 setState 浅合并、subscribe 通知', () => {
  assert(state.terrain.type === 'alpine' && state.terrain.ve === 1.6, 'terrain 初值');
  assert(state.weather.rain === 0 && state.weather.t0 === 20, 'weather 初值');
  assert(state.ui.view === '3d' && state.ui.ab.a.join() === '-0.6,-0.5', 'ui 初值');
  const seen = [];
  const off = subscribe((keys) => seen.push(keys.slice()));
  const changed = setState({ weather: { rain: 50 } });
  assert(changed.join() === 'weather', `changedKeys = ${changed}`);
  assert(state.weather.rain === 50, 'rain 未更新');
  assert(state.weather.t0 === 20 && state.weather.windSpeed === 5, '同键其余字段被覆盖');
  assert(state.terrain.ve === 1.6, '其他顶层键被改动');
  assert(seen.length === 1 && seen[0].join() === 'weather', '订阅者未收到通知');
  // 无变化不通知
  setState({ weather: { rain: 50 } });
  assert(seen.length === 1, '无变化也触发了通知');
  // 深层对象整体替换
  setState({ ui: { ab: { a: [0, 0], b: [1, 1] } } });
  assert(state.ui.ab.a.join() === '0,0' && state.ui.ab.b.join() === '1,1', 'ui.ab 未替换');
  assert(state.ui.view === '3d', 'ui 其余字段被覆盖');
  assert(seen.length === 2 && seen[1].join() === 'ui', 'ui 变化未通知');
  // 恢复初值
  off();
  setState({ weather: { rain: 0 }, ui: { ab: { a: [-0.6, -0.5], b: [0.6, 0.5] } } });
  assert(seen.length === 2, '取消订阅后仍收到通知');
  assert(state.weather.rain === 0 && state.ui.ab.a.join() === '-0.6,-0.5', '初值未恢复');
});

// ---------------------------------------------------------------- 10. 字段
check('字段登记、激活、读取与清除', () => {
  const N = 129;
  const data = new Float32Array(N * N);
  for (let k = 0; k < data.length; k++) data[k] = k % 100;
  const legend = { title: '测试', unit: 'm', stops: [{ t: 0, label: '0', color: [0, 0, 0] }] };
  const f = setField('smoke-field', { data, min: 0, max: 100, color: (v, t) => [t * 255, 0, 0], legend });
  assert(getField('smoke-field') === f, 'getField 取不到刚登记的字段');
  assert(f.min === 0 && f.max === 100 && f.legend === legend, '字段内容不对');
  assert(f.color(50, 0.5).join() === '127.5,0,0', 'color(v,t) 调用约定');
  assert(setActiveField('smoke-field') === true, '激活存在的字段应返回 true');
  assert(getActiveField() === 'smoke-field', '激活字段未生效');
  assert(setActiveField('no-such-field') === false, '激活不存在的字段应返回 false');
  assert(getActiveField() === 'smoke-field', '激活失败不应改动当前字段');
  assert(clearField('smoke-field') === true, '清除存在的字段应返回 true');
  assert(getField('smoke-field') === undefined, '清除后仍能取到');
  assert(getActiveField() !== 'smoke-field', '清除后仍处于激活');
  assert(clearField('smoke-field') === false, '重复清除应返回 false');
  // min/max 省略时取极值；max<=min 时不除零
  const flat = setField('smoke-flat', { data: new Float32Array(4).fill(7), color: () => [1, 2, 3] });
  assert(flat.min === 7 && flat.max === 8, `min/max 兜底不对：${flat.min}, ${flat.max}`);
  clearField('smoke-flat');
  let threw = false;
  try {
    setField('smoke-bad', { data: null });
  } catch (e) {
    threw = true;
  }
  assert(threw, 'data 缺失时应抛错');
});

// ---------------------------------------------------------------- 汇总
console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

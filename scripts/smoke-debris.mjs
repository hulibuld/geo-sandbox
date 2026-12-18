// smoke-debris.mjs —— 04-C 泥石流起动纯计算部分（debris.core.js）的 Node 自测。
// 运行：node scripts/smoke-debris.mjs   通过时最后一行输出 ALL PASS
import { makeGrid, D8 } from '../src/core.js';
import { buildTerrain, LANDFORMS } from '../src/modules/terrain.core.js';
import { soilPhiDeg, rootCohesion, computeFoS } from '../src/modules/fos.core.js';
import { createDynamics, stepDynamics, dynamicsStats } from '../src/modules/fos.dynamics.js';
import {
  CRITERIA,
  DEMO,
  STATUS_COLORS,
  statusColor,
  criticalArea,
  qMin,
  unitDischarge,
  rainForDischarge,
  channelFields,
  supplyArea,
  sourceAmount,
  depositIncrement,
  rainForSource,
  evaluate,
  flowPaths,
  FLOW,
  flowDischarge,
  flowDepth,
  flowVelocity,
  bedShear,
  criticalShear,
  fanRadius,
  createFlow,
  stepFlow,
  resetFlow,
  flowStats,
  flowZones,
} from '../src/modules/debris.core.js';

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
const DEG = Math.PI / 180;

const alpineSpec = buildTerrain('alpine', { seed: LANDFORMS[0].seed, heightScale: 1, detail: 1 });
const alpine = makeGrid({ heightAt: alpineSpec.heightAt, N: alpineSpec.N, smooth: alpineSpec.smooth });
const volcanoSpec = buildTerrain('volcano', { seed: LANDFORMS[2].seed, heightScale: 1, detail: 1 });
const volcano = makeGrid({ heightAt: volcanoSpec.heightAt, N: volcanoSpec.N, smooth: volcanoSpec.smooth });
const duneSpec = buildTerrain('dune', {
  seed: LANDFORMS[6].seed,
  heightScale: 1,
  detail: 1,
  duneKind: 'barchan',
  windDeg: 0,
  duneA: 25,
});
const dune = makeGrid({ heightAt: duneSpec.heightAt, N: duneSpec.N, smooth: duneSpec.smooth });

function plane(fn, N = 129) {
  return makeGrid({ heightAt: fn, N, smooth: false });
}

// 04-A 的当前参数（不含雨强）：物源量由同一套 FoS 参数算出
const fosBase = { z: 2, phiDeg: soilPhiDeg('loam'), cr: rootCohesion(0.6), slopeGain: 1 };
const alpineFields = channelFields(alpine);
const alpineSupply = supplyArea(alpine);
const W1 = DEMO.wCells * alpine.cellM;
const BASE = { dM: 0.05, C: 0.5, W: W1 };
const alpineSourceRain = rainForSource(alpine, fosBase, DEMO.sourceThreshold, alpineSupply);
const autoSource = (rain) => sourceAmount(alpine, { ...fosBase, rain }, alpineSupply) >= DEMO.sourceThreshold;
function run(fields, p) {
  return evaluate(fields, { ...BASE, ...p });
}

check('公式核对：A_cr、q_min、q 与反解雨强', () => {
  // A_cr = 1790 · tanθ^(−1.84)，即 log A = 3.253 − 1.84 · log(tanθ)
  near(Math.log10(CRITERIA.aCrCoef), 3.253, 5e-4, 'log10(1790)');
  const t17 = Math.tan(17 * DEG);
  near(criticalArea(t17), 1790 * Math.pow(t17, -1.84), 1e-6, 'A_cr(17°)');
  near(criticalArea(t17), 15843, 5, 'A_cr(17°) 手算值');
  near(Math.log10(criticalArea(t17)), Math.log10(1790) - 1.84 * Math.log10(t17), 1e-9, '对数形式');
  near(Math.log10(criticalArea(t17)), 3.253 - 1.84 * Math.log10(t17), 5e-4, '对数形式（系数取 3.253）');
  // 坡度越陡，临界面积越小
  assert(criticalArea(Math.tan(30 * DEG)) < criticalArea(t17), 'A_cr 应随坡度增大而减小');
  assert(criticalArea(0) === Infinity, '平沟没有临界面积');
  // q_min = 0.78 · d_M^1.5 / tanθ^1.27
  const t25 = Math.tan(25 * DEG);
  near(qMin(0.05, t25), (0.78 * Math.pow(0.05, 1.5)) / Math.pow(t25, 1.27), 1e-12, 'q_min(0.05, 25°)');
  near(qMin(0.05, t25), 0.02298, 1e-4, 'q_min 手算值');
  near(qMin(0.05, Math.tan(30 * DEG)), 0.01752, 1e-4, 'q_min(0.05, 30°) 手算值');
  assert(qMin(0.02, t25) < qMin(0.05, t25), '粒径越小，q_min 越小');
  assert(qMin(0.05, Math.tan(30 * DEG)) < qMin(0.05, t25), '坡度越陡，q_min 越小');
  assert(qMin(0.05, 0) === Infinity && qMin(0, t25) === Infinity, '平沟与零粒径');
  // q = C · i · A / W，100 mm/d = 1.1574e-6 m/s
  near(unitDischarge(100, 1e5, 31.25, 0.5), 0.5 * (100 / 86400000) * 1e5 / 31.25, 1e-12, 'q');
  near(unitDischarge(100, 1e5, 31.25, 0.5), 1.8519e-3, 1e-6, 'q 手算值');
  // 反解：把 i_min 代回 q 公式应回到 q_min
  for (const [dM, th, A] of [
    [0.05, 25, 2e5],
    [0.02, 35, 5e5],
    [0.1, 18, 3e6],
  ]) {
    const q = qMin(dM, Math.tan(th * DEG));
    const i = rainForDischarge(q, A, 31.25, 0.5);
    near(unitDischarge(i, A, 31.25, 0.5), q, q * 1e-9, `反解 ${dM}/${th}°`);
  }
  assert(rainForDischarge(0.02, 0, 31.25, 0.5) === Infinity, '零汇水面积');
  assert(rainForDischarge(0.02, 1e5, 0, 0.5) === Infinity, '零沟宽');
  assert(rainForDischarge(0.02, 1e5, 31.25, 0) === Infinity, '零径流系数');
});

check('汇水面积：D8 汇流累积 × 单格面积，沿流向不减，出流口都在边界', () => {
  const f = alpineFields;
  const N = alpine.N;
  const total = N * N;
  const cellArea = alpine.cellM * alpine.cellM;
  let maxA = 0;
  let maxCell = -1;
  for (let k = 0; k < total; k++) {
    near(f.A[k], f.acc[k] * cellArea, f.acc[k] * cellArea * 1e-6, `A[${k}] = acc × 单格面积`);
    if (f.A[k] > maxA) {
      maxA = f.A[k];
      maxCell = k;
    }
    const n = f.next[k];
    if (n < 0) {
      const i = k % N;
      const j = (k / N) | 0;
      assert(i === 0 || j === 0 || i === N - 1 || j === N - 1, `出流口 ${k} 应在边界上`);
      continue;
    }
    assert(f.A[n] >= f.A[k], `下游汇水面积不应小于上游：${k} → ${n}`);
    const di = (n % N) - (k % N);
    const dj = ((n / N) | 0) - ((k / N) | 0);
    assert(Math.abs(di) <= 1 && Math.abs(dj) <= 1 && (di || dj), `下游格应是 8 邻域：${k} → ${n}`);
    assert(Math.abs(di) + Math.abs(dj) === 1 || (Math.abs(di) === 1 && Math.abs(dj) === 1), 'D8 一步');
  }
  assert(f.next[maxCell] === -1, '汇水面积最大的格子应是出流口');
  // 汇流累积守恒：每个格子恰好流进一个出流口，全部出流口的汇水面积之和 = 全域面积
  let outletSum = 0;
  for (let k = 0; k < total; k++) if (f.next[k] < 0) outletSum += f.acc[k];
  assert(outletSum === total, `出流口汇水格数之和 ${outletSum} 应等于总格数 ${total}`);
  // 每个格子沿流向都能走到出流口（填洼后没有内部洼地）
  for (let k = 0; k < total; k++) {
    let c = k;
    let steps = 0;
    while (f.next[c] >= 0 && steps++ <= total) c = f.next[c];
    assert(steps <= total, `格 ${k} 的流向在 ${steps} 步内没有走到出流口`);
  }
  // 候选沟道筛选：上游集水格数低于阈值的格子不算沟道
  for (let k = 0; k < total; k++) {
    assert((f.acc[k] >= DEMO.minCells) === (f.channel[k] === 1), `沟道掩膜 ${k}`);
  }
});

check('沟道纵比降：正向单格宽、斜向单格宽 × √2', () => {
  const p30 = plane((x) => x * 2000 * Math.tan(30 * DEG));
  const f = channelFields(p30);
  const mid = 64 * 129 + 64;
  near(f.S[mid], Math.tan(30 * DEG), 1e-4, '30° 斜面中点的纵比降');
  near(Math.atan(f.S[mid]) / DEG, 30, 0.01, '沟床坡度角');
  assert(D8.stepFactor[1] === Math.SQRT2 && D8.stepFactor[0] === 1, '步长系数');
  // 沿对角线倾斜 30° 的斜面：最陡下降方向是斜向，Δ水平 = 单格宽 × √2，比降 = tan30° / √2
  const pd = plane((x, y) => (x + y) * 1000 * Math.tan(30 * DEG));
  const fd = channelFields(pd);
  near(fd.S[64 * 129 + 64], Math.tan(30 * DEG) / Math.SQRT2, 1e-4, '对角斜面的纵比降');
  // 比降非负
  for (let k = 0; k < f.S.length; k++) assert(f.S[k] >= 0, `比降不应为负：${k}`);
});

check('四要素同时成立才判起动', () => {
  const p30 = plane((x) => x * 2000 * Math.tan(30 * DEG));
  const f30 = channelFields(p30);
  // 物源不足：前三要素全满足也只有 3 项
  const dry = run(f30, { rain: 100, sourceOK: false });
  assert(dry.counts.slope > 0 && dry.counts.area > 0, '30° 斜面应有坡度与面积达标的沟道');
  assert(dry.counts.start === 0, '物源不足时不应起动');
  // 降雨为零：水力不达标
  const noRain = run(f30, { rain: 0, sourceOK: true });
  assert(noRain.counts.start === 0 && noRain.counts.hydro === 0, '无降雨时不应起动');
  // 缓坡（10°）：坡度要素不达标
  const p10 = plane((x) => x * 2000 * Math.tan(10 * DEG));
  const f10 = channelFields(p10);
  const gentle = run(f10, { rain: 100, sourceOK: true });
  assert(gentle.counts.slope === 0 && gentle.counts.start === 0, '10° 缓坡不应起动');
  // 逐格核对：起动 ⟺ 四要素同时成立；k = 成立的要素个数
  for (const [fields, p] of [
    [alpineFields, { rain: 100, sourceOK: true }],
    [alpineFields, { rain: 60, sourceOK: false }],
    [f30, { rain: 100, sourceOK: true }],
    [f10, { rain: 100, sourceOK: true }],
  ]) {
    const ev = run(fields, p);
    let start = 0;
    for (let c = 0; c < fields.A.length; c++) {
      const isCh = fields.channel[c] === 1;
      const n = isCh ? ev.slopeOK[c] + ev.areaOK[c] + ev.hydroOK[c] + (ev.sourceOK ? 1 : 0) : 0;
      assert(ev.k[c] === n, `k[${c}] 应等于成立的要素个数 ${n}，实际 ${ev.k[c]}`);
      assert((ev.start[c] === 1) === (n === 4), `start[${c}] 与四要素不一致`);
      if (ev.start[c]) start++;
      if (isCh) {
        assert((ev.slopeOK[c] === 1) === (fields.S[c] >= Math.tan(CRITERIA.slopeMinDeg * DEG)), '坡度要素');
        assert((ev.areaOK[c] === 1) === (fields.A[c] >= criticalArea(fields.S[c])), '面积要素');
        assert((ev.hydroOK[c] === 1) === (p.rain >= ev.iMin[c]), '水力要素');
      } else {
        assert(ev.k[c] === 0 && ev.start[c] === 0, '候选沟道以外的格子不参与判定');
      }
    }
    assert(ev.counts.start === start, '起动计数');
  }
  // 30° 斜面上水量够的沟道：雨强 800 mm/d 时起动，100 mm/d 时不起动（水力要素是 100 mm/d 量程内的瓶颈）
  const wet = run(f30, { rain: 800, sourceOK: true });
  assert(wet.counts.start > 0, '30° 斜面在 800 mm/d 下应有沟道起动');
  assert(run(f30, { rain: 100, sourceOK: true }).counts.start === 0, '30° 斜面在 100 mm/d 下不应起动');
});

check('拉降雨：起动沟道数不减，由灰变红', () => {
  let prev = -1;
  const rows = [];
  for (let rain = 0; rain <= 100; rain += 10) {
    const ev = run(alpineFields, { rain, sourceOK: autoSource(rain), sourceRain: alpineSourceRain });
    assert(ev.counts.start >= prev, `降雨 ${rain} mm/d 时起动 ${ev.counts.start} 格，少于上一档 ${prev}`);
    prev = ev.counts.start;
    rows.push(`${rain}:${ev.counts.start}`);
  }
  assert(run(alpineFields, { rain: 0, sourceOK: autoSource(0), sourceRain: alpineSourceRain }).counts.start === 0, '无降雨时不应有沟道起动');
  assert(prev > 0, `满雨时应有沟道起动（各档起动格数 ${rows.join(' ')}）`);
  // 逐毫米核对：物源充足时，起动集合随雨强只增不减
  let prevSet = new Set();
  for (let rain = 0; rain <= 100; rain++) {
    const ev = run(alpineFields, { rain, sourceOK: true, sourceRain: 0 });
    const set = new Set();
    for (let c = 0; c < alpineFields.A.length; c++) if (ev.start[c]) set.add(c);
    for (const c of prevSet) assert(set.has(c), `雨强 ${rain} mm/d 时沟道 ${c} 不应停止起动`);
    prevSet = set;
  }
  // 物源量随降雨不减
  let prevAmount = -1;
  for (let rain = 0; rain <= 100; rain += 20) {
    const a = sourceAmount(alpine, { ...fosBase, rain }, alpineSupply);
    assert(a >= prevAmount, `降雨 ${rain} mm/d 时物源量 ${a} 小于上一档`);
    prevAmount = a;
  }
});

check('汇水面积大的沟道先起动', () => {
  // 同一坡度下 i_min 与汇水面积成反比
  const q = qMin(0.05, Math.tan(30 * DEG));
  const a1 = rainForDischarge(q, 1e5, W1, 0.5);
  const a2 = rainForDischarge(q, 4e5, W1, 0.5);
  near(a1 / a2, 4, 1e-9, '面积大 4 倍，起动所需雨强降到 1/4');
  // 高山峡谷：坡度与面积都达标的沟道里，最先起动的那一格汇水面积排在前 5%
  const ev = run(alpineFields, { rain: 100, sourceOK: true, sourceRain: 0 });
  const ok = [];
  for (let c = 0; c < alpineFields.A.length; c++) {
    if (alpineFields.channel[c] && ev.slopeOK[c] && ev.areaOK[c]) ok.push(c);
  }
  assert(ok.length > 50, `达标沟道太少：${ok.length}`);
  const byA = ok.slice().sort((a, b) => alpineFields.A[b] - alpineFields.A[a]);
  const rank = byA.indexOf(ev.first.cell);
  assert(rank >= 0 && rank < ok.length * 0.05, `最先起动的沟道汇水面积排第 ${rank + 1} / ${ok.length}，应在前 5%`);
  // 刚有沟道起动的雨强下：起动的沟道汇水面积都不小于达标沟道的中位数
  const sortedA = ok.map((c) => alpineFields.A[c]).sort((a, b) => a - b);
  const median = sortedA[Math.floor(sortedA.length / 2)];
  const firstRain = ev.first.rain;
  const just = run(alpineFields, { rain: firstRain, sourceOK: true, sourceRain: 0 });
  let started = 0;
  for (let c = 0; c < alpineFields.A.length; c++) {
    if (!just.start[c]) continue;
    started++;
    assert(alpineFields.A[c] >= median, `刚起动的沟道 ${c} 汇水面积 ${alpineFields.A[c]} 小于中位数 ${median}`);
  }
  assert(started > 0, '刚起动的雨强下应有起动沟道');
  // 每一档雨强下：已起动沟道的平均汇水面积都大于未起动候选沟道的平均汇水面积，
  // 已起动沟道里面积最小的一格也大于未起动候选沟道的中位数
  let levels = 0;
  for (let rain = firstRain; rain <= 100; rain += 2) {
    const e = run(alpineFields, { rain, sourceOK: true, sourceRain: 0 });
    const st = ok.filter((c) => e.start[c]);
    const un = ok.filter((c) => !e.start[c]);
    if (!st.length || !un.length) continue;
    levels++;
    const mean = (list) => list.reduce((a, c) => a + alpineFields.A[c], 0) / list.length;
    const unSorted = un.map((c) => alpineFields.A[c]).sort((a, b) => a - b);
    const unMedian = unSorted[Math.floor(unSorted.length / 2)];
    const stMin = Math.min(...st.map((c) => alpineFields.A[c]));
    assert(mean(st) > mean(un), `雨强 ${rain} mm/d：已起动沟道平均面积 ${mean(st)} 不大于未起动的 ${mean(un)}`);
    assert(stMin > unMedian, `雨强 ${rain} mm/d：已起动沟道的最小面积 ${stMin} 不大于未起动沟道的中位数 ${unMedian}`);
  }
  assert(levels >= 20, `有效雨强档数 ${levels}`);
});

check('拉物源：起动所需降雨阈值下降', () => {
  const auto = run(alpineFields, { rain: 0, sourceOK: false, sourceRain: alpineSourceRain });
  const over = run(alpineFields, { rain: 0, sourceOK: true, sourceRain: 0 });
  assert(Number.isFinite(auto.first.rain) && Number.isFinite(over.first.rain), '两种情形都应有最先起动的沟道');
  assert(over.first.rain < auto.first.rain, `物源充足时阈值 ${over.first.rain} 应低于自动映射时的 ${auto.first.rain}`);
  near(auto.first.rain, Math.max(over.first.rain, alpineSourceRain), 1e-9, '自动映射时的阈值 = max(水力反解, 物源达标雨强)');
  near(over.first.rain, Math.min(...Array.from(over.iMin).filter((v, c) => alpineFields.channel[c] && over.slopeOK[c] && over.areaOK[c])), 1e-3, '物源充足时的阈值 = 达标沟道里 i_min 的最小值');
  // 物源不足：没有沟道能起动，阈值记为无穷
  const short = run(alpineFields, { rain: 100, sourceOK: false, sourceRain: Infinity });
  assert(short.counts.start === 0 && short.first.rain === Infinity, '物源不足时阈值应为无穷');
});

check('物源量映射与物源达标雨强的二分', () => {
  const N = alpine.N;
  let cells = 0;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const deg = alpine.slopeDeg(i, j);
      if (deg >= 25 && deg <= 45) cells++;
    }
  }
  near(alpineSupply, cells * alpine.cellM * alpine.cellM, 1e-3, '供源面积 = 25°–45° 坡度格数 × 单格面积');
  assert(alpineSupply > 0, '高山峡谷应有 25°–45° 的坡面');
  assert(sourceAmount(alpine, { ...fosBase, rain: 0 }, alpineSupply) === 0, '无降雨时没有滑区');
  const full = sourceAmount(alpine, { ...fosBase, rain: 100 }, alpineSupply);
  assert(full > 0 && full <= 1, `满雨时物源量 ${full}`);
  assert(sourceAmount(alpine, { ...fosBase, rain: 0 }, 0) === 0, '供源面积为 0 时物源量记 0');
  // 二分结果：略低于它不达标，达到它达标
  assert(alpineSourceRain > 0 && alpineSourceRain < DEMO.rainMax, `物源达标雨强 ${alpineSourceRain}`);
  assert(sourceAmount(alpine, { ...fosBase, rain: alpineSourceRain - 0.5 }, alpineSupply) < DEMO.sourceThreshold, '阈值下方 0.5 mm/d 不应达标');
  assert(sourceAmount(alpine, { ...fosBase, rain: alpineSourceRain }, alpineSupply) >= DEMO.sourceThreshold, '阈值处应达标');
  assert(rainForSource(alpine, fosBase, 0, alpineSupply) === 0, '阈值为 0 时 0 mm/d 就达标');
  // 火山锥：量程内滑区达不到阈值
  const vSupply = supplyArea(volcano);
  assert(rainForSource(volcano, fosBase, DEMO.sourceThreshold, vSupply) === Infinity, '火山锥在 100 mm/d 内物源不达标');
  assert(sourceAmount(volcano, { ...fosBase, rain: DEMO.rainMax }, vSupply) < DEMO.sourceThreshold, '火山锥满雨时物源量低于阈值');
});

check('下泄路径：沿 D8 流向，止于出流口或汇入已画出的路径', () => {
  const ev = run(alpineFields, { rain: 100, sourceOK: true });
  assert(ev.counts.start > 0, '满雨时应有起动沟道');
  const paths = flowPaths(alpine, alpineFields, ev.start);
  assert(paths.length > 0 && paths.length <= DEMO.maxPaths, `路径条数 ${paths.length}`);
  const owner = new Int32Array(alpineFields.A.length).fill(-1);
  paths.forEach((p, idx) => {
    assert(p.cells[0] === p.head, '路径起点应是源头');
    assert(p.cells.length === p.points.length && p.cells.length >= 2, '路径点数');
    for (let k = 1; k < p.cells.length; k++) {
      assert(alpineFields.next[p.cells[k - 1]] === p.cells[k], `路径 ${idx} 第 ${k} 步应沿 D8 流向`);
      assert(alpineFields.A[p.cells[k]] >= alpineFields.A[p.cells[k - 1]], '沿程汇水面积不减');
    }
    const last = p.cells[p.cells.length - 1];
    const n = alpineFields.next[last];
    assert(n < 0 || owner[n] >= 0, `路径 ${idx} 的终点应是出流口或汇入已画出的路径`);
    // 源头没有上游起动格
    const N = alpine.N;
    for (let d = 0; d < 8; d++) {
      const i = (p.head % N) + D8.dx[d];
      const j = ((p.head / N) | 0) + D8.dy[d];
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const up = j * N + i;
      if (alpineFields.next[up] === p.head) assert(!ev.start[up], `源头 ${p.head} 不应有上游起动格`);
    }
    for (const c of p.cells) {
      assert(owner[c] === -1, '路径之间不重叠');
      owner[c] = idx;
    }
    const [x0, y0] = p.points[0];
    near(x0, -1 + (p.head % N) * (2 / (N - 1)), 1e-9, '起点域坐标 x');
    near(y0, -1 + ((p.head / N) | 0) * (2 / (N - 1)), 1e-9, '起点域坐标 y');
  });
  // 按汇水面积从大到小取
  for (let k = 1; k < paths.length; k++) {
    assert(alpineFields.A[paths[k - 1].head] >= alpineFields.A[paths[k].head], '路径应按源头汇水面积降序');
  }
  // 条数上限
  assert(flowPaths(alpine, alpineFields, ev.start, { maxPaths: 2 }).length === 2, 'maxPaths 上限');
  // 没有起动沟道时没有路径
  assert(flowPaths(alpine, alpineFields, run(alpineFields, { rain: 0, sourceOK: false }).start).length === 0, '无起动沟道时无路径');
});

check('状态配色与数值保护', () => {
  assert(STATUS_COLORS.length === 5, '五档状态色');
  assert(statusColor(0)[0] === statusColor(0)[1] || Math.abs(statusColor(0)[0] - statusColor(0)[1]) < 10, '0 项为灰');
  assert(statusColor(4)[0] > 180 && statusColor(4)[1] < 80 && statusColor(4)[2] < 80, '4 项为红');
  assert(statusColor(9) === STATUS_COLORS[4] && statusColor(-1) === STATUS_COLORS[0] && statusColor(NaN) === STATUS_COLORS[0], '越界夹取');
  for (const [grid, label] of [
    [alpine, '高山峡谷'],
    [dune, '沙丘 257×257'],
  ]) {
    const f = channelFields(grid);
    assert(f.A.length === grid.N * grid.N, `${label}：数组长度`);
    for (let k = 0; k < f.A.length; k++) {
      assert(Number.isFinite(f.A[k]) && f.A[k] > 0, `${label}：汇水面积非有限或非正 ${k}`);
      assert(Number.isFinite(f.S[k]) && f.S[k] >= 0, `${label}：纵比降 ${k}`);
      assert(f.next[k] === -1 || (f.next[k] >= 0 && f.next[k] < f.A.length), `${label}：下游下标 ${k}`);
    }
  }
  // 非法参数不抛错、不起动
  for (const p of [
    { rain: NaN, sourceOK: true },
    { rain: 100, dM: 0, sourceOK: true },
    { rain: 100, C: 0, sourceOK: true },
    { rain: 100, W: 0, sourceOK: true },
    { rain: -5, sourceOK: true },
  ]) {
    const ev = run(alpineFields, p);
    assert(ev.counts.start === 0, `非法参数 ${JSON.stringify(p)} 不应起动`);
  }
});

// ---------------------------------------------------------------- 一维流动（起动后的冲刷与堆积）
check('流动公式：手算核对', () => {
  // Q = C·I·A：100 mm/d = 1.1574e-6 m/s，A = 2 km²，C = 0.5 → 1.157 m³/s
  near(flowDischarge(100, 2e6, 0.5), 0.5 * (100 / 86400000) * 2e6, 1e-12, '流量 Q = C·I·A');
  assert(flowDischarge(100, 2e6, 0) === 0 && flowDischarge(0, 2e6, 0.5) === 0, '系数或雨强为 0 时流量为 0');
  // h_f = (n·Q/(W·√S))^(3/5)：n = 0.05，Q = 1.157 m³/s，W = 31.25 m，S = 0.3 → 0.0329 m
  const Q = flowDischarge(100, 2e6, 0.5);
  near(flowDepth(Q, 0.3, 31.25), Math.pow((0.05 * Q) / (31.25 * Math.sqrt(0.3)), 0.6), 1e-12, '泥深 h_f');
  near(flowDepth(Q, 0.3, 31.25), 0.0329, 5e-4, '泥深手算值 0.0329 m');
  // v = (1/n)·h_f^(2/3)·√S
  const hf = flowDepth(Q, 0.3, 31.25);
  near(flowVelocity(hf, 0.3), (Math.pow(hf, 2 / 3) * Math.sqrt(0.3)) / 0.05, 1e-12, '流速 v');
  // τ = ρ·g·h_f·S：2000 × 9.8 × 0.0329 × 0.3 → 193.6 Pa
  near(bedShear(hf, 0.3), 2000 * 9.8 * hf * 0.3, 1e-9, '沟底剪应力 τ');
  near(bedShear(hf, 0.3), 193.6, 1, '剪应力手算值约 194 Pa');
  // τ_c = θ_c·(ρ_s − ρ)·g·d_M：0.047 × 650 × 9.8 × 0.05 → 14.96 Pa
  near(criticalShear(0.05), 0.047 * 650 * 9.8 * 0.05, 1e-9, '临界剪应力 τ_c');
  near(criticalShear(0.05), 14.96, 0.01, '临界剪应力手算值 14.96 Pa');
  // 非法输入不抛错
  assert(flowDepth(0, 0.3, 31.25) === 0 && flowDepth(Q, 0, 31.25) === 0 && flowDepth(Q, 0.3, 0) === 0, '非法输入泥深记 0');
  assert(flowVelocity(0, 0.3) === 0 && bedShear(0, 0.3) === 0 && bedShear(hf, 0) === 0, '非法输入流速、剪应力记 0');
  assert(criticalShear(0) === Infinity, '粒径为 0 时临界剪应力记无穷');
  // 扇体半径：方量越大越宽，夹在 [fanRMin, fanRMax]
  assert(fanRadius(0, 31.25) === FLOW.fanRMin, '方量为 0 时取最小半径');
  assert(fanRadius(1e12, 31.25) === FLOW.fanRMax, '方量极大时取最大半径');
  const r1 = fanRadius(2e5, 31.25);
  const r2 = fanRadius(8e5, 31.25);
  assert(r2 > r1 && r1 >= FLOW.fanRMin && r2 <= FLOW.fanRMax, `扇体半径应随方量增大：${r1} → ${r2}`);
});

// 满雨时的流动：沿高山峡谷的起动沟道跑到底，核对推进、下切、堆积与守恒
const flowParams = { rain: 100, C: 0.5, W: DEMO.wCells * alpine.cellM, dM: 0.05 };
const flowEv = run(alpineFields, { rain: 100, sourceOK: true, sourceRain: 0 });
const flowPathList = flowPaths(alpine, alpineFields, flowEv.start);

function runToEnd(flow, params, maxSteps = 400) {
  const trace = [];
  let idle = 0;
  for (let s = 0; s < maxSteps; s++) {
    const res = stepFlow(flow, params);
    trace.push({ ...res, fronts: flow.paths.map((p) => p.front), steps: flow.steps });
    const moved = res.erodedM3 + res.depositedM3;
    const total = flow.erodedM3 + flow.depositedM3;
    idle = res.arrived && moved < total * 0.005 ? idle + 1 : 0;
    if (idle >= 3) break;
  }
  return trace;
}

check('流动：前缘沿沟道连续推进到沟口', () => {
  const flow = createFlow(alpine, alpineFields, flowPathList);
  assert(flow.paths.length === flowPathList.length, '流动的沟道条数与下泄路径一致');
  for (const p of flow.paths) assert(p.front === 0, '开始流动前前缘在沟头');
  const trace = runToEnd(flow, flowParams);
  assert(trace.length >= 30, `流动步数 ${trace.length}：应是连续过程，不是一步到位`);
  // 前缘只增不减，且每步前进不超过几格（连续推进，不是瞬变）
  let maxAdvance = 0;
  let prev = flow.paths.map(() => 0);
  for (const t of trace) {
    t.fronts.forEach((f, k) => {
      assert(f >= prev[k], `沟道 ${k} 前缘回退：${prev[k]} → ${f}`);
      maxAdvance = Math.max(maxAdvance, f - prev[k]);
      assert(f <= flow.paths[k].cells.length, '前缘不超过沟道终点');
    });
    prev = t.fronts;
  }
  assert(maxAdvance <= 4, `单步前缘最多前进 ${maxAdvance.toFixed(2)} 格，应不超过 4 格`);
  // 逐步推进：第 1 步时主沟道前缘还没到沟口
  const main = flow.paths[0];
  assert(trace[0].fronts[0] < main.cells.length, '第 1 步前缘不应已到沟口');
  const mid = trace[Math.floor(trace.length / 2)];
  assert(mid.fronts[0] > 0 && mid.fronts[0] < main.cells.length, `中途前缘应在沟道中间：${mid.fronts[0]}`);
  // 全部前缘最后都走到沟道终点（出流口或汇入点）
  const s = flowStats(flow);
  assert(s.arrived && s.progress === 1, `全部前缘应到位：进度 ${s.progress}`);
  assert(trace[trace.length - 1].arrived, '最后一步应已全部到位');
});

check('流动：陡沟段冲刷下切，沟口堆积成扇，方量守恒', () => {
  const flow = createFlow(alpine, alpineFields, flowPathList);
  const trace = runToEnd(flow, flowParams);
  const s = flowStats(flow);
  const z = flowZones(flow);
  const N = alpine.N;
  // 冲刷下切：下切格全在冲刷段内，且高程确实降低
  assert(s.cutCells > 0 && s.maxCutM > 0, `应有冲刷下切：${s.cutCells} 格，最大 ${s.maxCutM.toFixed(2)} m`);
  assert(s.maxCutM <= FLOW.maxCutM + 1e-6, `下切不应超过上限 ${FLOW.maxCutM} m：${s.maxCutM}`);
  let cutInZone = 0;
  for (let c = 0; c < z.cut.length; c++) {
    if (!z.cut[c]) continue;
    assert(flow.erodeZone[c], `下切格 ${c} 不在冲刷段内`);
    assert(flow.h[c] < flow.h0[c], '下切格高程应低于流动前');
    cutInZone++;
  }
  assert(cutInZone === s.cutCells, '下切掩膜与统计一致');
  // 沟口堆积扇：每个扇顶都堆高了，扇体格数与厚度都够看
  const fans = flow.paths.filter((p) => p.apex >= 0);
  assert(fans.length >= 1, '至少有一个沟口（扇顶）');
  for (const p of fans) {
    const c = p.cells[p.apex];
    const fill = flow.h[c] - flow.h0[c];
    assert(fill > 1, `扇顶（${c % N},${(c / N) | 0}）应堆高，实际 ${fill.toFixed(2)} m`);
    assert(z.deposit[c], '扇顶应在堆积掩膜内');
  }
  assert(s.fillCells >= 20 && s.maxFillM > 1, `堆积扇应成片：${s.fillCells} 格，最厚 ${s.maxFillM.toFixed(2)} m`);
  // 每个堆积格都在某个扇顶的扇体半径内，且原始高程不超过该扇顶的门槛（不往沟壁上堆）
  let depositChecked = 0;
  for (let q = 0; q < z.deposit.length; q++) {
    if (!z.deposit[q]) continue;
    assert(!flow.erodeZone[q], `堆积格 ${q} 在冲刷段内`);
    const qi = q % N;
    const qj = (q / N) | 0;
    let ok = false;
    for (const p of fans) {
      const c = p.cells[p.apex];
      const d = Math.hypot((c % N) - qi, ((c / N) | 0) - qj);
      if (d <= FLOW.fanRMax + 1e-6 && flow.h0[q] <= flow.h0[c] + FLOW.fanClimbM + 1e-6) ok = true;
    }
    assert(ok, `堆积格（${qi},${qj}）原始高程 ${flow.h0[q].toFixed(1)} 不在任一扇顶的范围内`);
    depositChecked++;
  }
  assert(depositChecked === s.fillCells, `堆积掩膜 ${depositChecked} 格与统计 ${s.fillCells} 格不一致`);
  // 方量守恒：冲刷 = 堆积 + 悬移
  assert(s.erodedM3 > 0 && s.depositedM3 > 0, '冲刷与堆积方量都应大于 0');
  const balance = Math.abs(s.erodedM3 - s.depositedM3 - s.poolM3) / s.erodedM3;
  assert(balance < 1e-4, `方量守恒误差 ${(balance * 100).toExponential(2)}% 应小于 0.01%`);
  assert(s.poolM3 >= 0, '悬移质不应为负');
  assert(s.poolM3 < s.erodedM3 * 0.05, `流动停止时悬移质应基本沉积完：${(s.poolM3 / s.erodedM3 * 100).toFixed(2)}%`);
  // 流动过程：冲刷与堆积是逐步累积的
  assert(trace[0].erodedM3 > 0, '第 1 步就应开始冲刷');
  assert(trace[Math.floor(trace.length / 2)].erodedM3 > 0, '中途仍在冲刷');
});

check('流动：重置恢复地形与前缘', () => {
  const flow = createFlow(alpine, alpineFields, flowPathList);
  runToEnd(flow, flowParams);
  const s = flowStats(flow);
  assert(s.erodedM3 > 0 && s.depositedM3 > 0, '流动应已改动地形');
  resetFlow(flow);
  for (let k = 0; k < flow.h.length; k++) assert(flow.h[k] === flow.h0[k], `重置后第 ${k} 格高程应恢复`);
  const after = flowStats(flow);
  assert(after.erodedM3 === 0 && after.depositedM3 === 0 && after.poolM3 === 0, '重置后方量应清零');
  assert(after.cutCells === 0 && after.fillCells === 0 && after.steps === 0, '重置后统计应清零');
  assert(after.progress === 0, '重置后前缘回到沟头');
});

check('流动：参数保护与无起动沟道', () => {
  // 没有起动沟道：没有流动可建
  const none = flowPaths(alpine, alpineFields, run(alpineFields, { rain: 0, sourceOK: false }).start);
  assert(none.length === 0, '无起动沟道时没有路径');
  const empty = createFlow(alpine, alpineFields, none);
  const r = stepFlow(empty, flowParams);
  assert(r.erodedM3 === 0 && r.depositedM3 === 0 && r.active === 0 && r.arrived, '没有沟道时推进一步不改动任何格点');
  // 非法参数：雨强为 0、粒径为 0、沟宽为 0 都不冲刷也不堆积
  for (const bad of [
    { ...flowParams, rain: 0 },
    { ...flowParams, dM: 0 },
    { ...flowParams, W: 0 },
    { ...flowParams, C: 0 },
    { ...flowParams, rain: NaN },
  ]) {
    const flow = createFlow(alpine, alpineFields, flowPathList);
    let moved = 0;
    for (let s = 0; s < 5; s++) {
      const res = stepFlow(flow, bad);
      moved += res.erodedM3 + res.depositedM3;
    }
    assert(moved === 0, `非法参数 ${JSON.stringify(bad)} 不应改动地形`);
  }
});

// ---------------------------------------------------------------- 垮塌堆积并入物源
check('垮塌堆积区与方量作为物源增量并入：垮塌后物源量不下降', () => {
  const grid = makeGrid({ heightAt: alpineSpec.heightAt, N: alpineSpec.N, smooth: alpineSpec.smooth });
  // 取一个物源量没封顶的雨强：满雨时滑区面积已经超过供源面积，物源量封顶 1，看不出增量
  const rain = 50;
  const before = sourceAmount(grid, { ...fosBase, rain }, alpineSupply);
  assert(before > 0 && before < 0.6, `垮塌前物源量应在 0 与 0.6 之间（雨强 ${rain} mm/d，${before}）`);
  // 按边坡稳定模块的做法跑垮塌动态：只有 FoS < 1 或坡度 ≥ 60° 的格点允许失稳
  const dyn = createDynamics(grid, { reg: 20, m: rain / 100 });
  const res = computeFoS(grid, { ...fosBase, rain });
  const gate = new Uint8Array(grid.N * grid.N);
  for (let k = 0; k < gate.length; k++) gate[k] = res.slide[k] || res.collapse[k] ? 1 : 0;
  let moved = 0;
  for (let s = 0; s < 30; s++) moved += stepDynamics(dyn, { cr: fosBase.cr, gate }).movedM3;
  assert(moved > 0, '垮塌动态应搬运了物质');
  grid.data.set(dyn.h); // 地形换成垮塌后的高程
  const st = dynamicsStats(dyn);
  const area = grid.cellM * grid.cellM;
  const deposit = { areaM2: st.depositCells * area, volumeM3: st.depositVolumeM3, cells: st.depositCells };
  assert(deposit.areaM2 > 0 && deposit.volumeM3 > 0, `垮塌后应有堆积区与堆积方量（${deposit.areaM2} m²，${deposit.volumeM3} m³）`);
  // 增量口径：堆积区面积 + 堆积方量 ÷ 演示设定的等效厚度
  near(depositIncrement(deposit), deposit.areaM2 + deposit.volumeM3 / DEMO.depositEqM, 1e-6, '堆积增量');
  near(depositIncrement(null), 0, 1e-12, '没有堆积时增量为 0');
  near(depositIncrement({ areaM2: -1, volumeM3: NaN }), 0, 1e-12, '非法堆积值按 0 处理');
  // 垮塌后：不并入堆积时物源量按冲小后的滑区算；并入后不低于垮塌前
  const noDeposit = sourceAmount(grid, { ...fosBase, rain }, alpineSupply);
  const withDeposit = sourceAmount(grid, { ...fosBase, rain }, alpineSupply, deposit);
  near(sourceAmount(grid, { ...fosBase, rain }, alpineSupply, null), noDeposit, 1e-12, '不传堆积时与旧口径一致');
  assert(withDeposit > noDeposit, `并入堆积后物源量 ${withDeposit} 应大于不并入的 ${noDeposit}`);
  assert(withDeposit >= before, `垮塌后物源量 ${withDeposit} 不应低于垮塌前的 ${before}`);
  // 物源达标所需雨强：并入堆积后不高于不并入
  const r1 = rainForSource(grid, fosBase, DEMO.sourceThreshold, alpineSupply);
  const r2 = rainForSource(grid, fosBase, DEMO.sourceThreshold, alpineSupply, DEMO.rainMax, deposit);
  assert(r2 <= r1, `并入堆积后达标雨强 ${r2} 不应高于不并入的 ${r1}`);
  // 增量过大时封顶 1
  assert(
    sourceAmount(grid, { ...fosBase, rain }, alpineSupply, { areaM2: alpineSupply * 10, volumeM3: 1e12 }) === 1,
    '增量过大时物源量封顶 1',
  );
  // 供源面积为 0 时仍记 0
  assert(sourceAmount(grid, { ...fosBase, rain }, 0, deposit) === 0, '供源面积为 0 时物源量记 0');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

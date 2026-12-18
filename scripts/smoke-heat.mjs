// smoke-heat.mjs —— 06 城市热岛纯计算部分（heat.core.js）的 Node 自测。
// 运行：node scripts/smoke-heat.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { makeGrid, state } from '../src/core.js';
import { buildTerrain, LANDFORMS } from '../src/modules/terrain.core.js';
import { tempColor } from '../src/modules/weather.core.js';
import {
  COVER,
  COVER_KEYS,
  COVER_RULES,
  GREEN_SPLIT,
  BENCH,
  DEFAULT_SEED,
  coverSum,
  greenShare,
  otherShare,
  greenPatch,
  clampCover,
  coverOrders,
  coverOrdersFor,
  classifyCover,
  classifyCounts,
  heatField,
  heatStats,
  heatRange,
  heatLegendStops,
  benchmarks,
  greenToTarget,
  heatProfile,
} from '../src/modules/heat.core.js';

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

const N = 129;
const n = N * N;
const DEFAULT_COVER = { forest: 0.6, grass: 0.1, built: 0.1, water: 0.05 };
const P = { tBase: 20, a: 5, b: 2, c: 3 };
const orders = coverOrders(N);

// 固定种子的伪随机数（自测用，不进产物）
let seed = 12345;
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  return (seed >>> 0) / 4294967296;
};

check('加总约束：写入的覆被项压到剩余额度内，四项之和不超过 1', () => {
  near(coverSum(DEFAULT_COVER), 0.85, 1e-12, '默认覆被之和');
  near(greenShare(DEFAULT_COVER), 0.7, 1e-12, '绿地 = 林地 + 草地');
  near(otherShare(DEFAULT_COVER), 0.15, 1e-12, '其他 = 1 − 四项之和');
  // 建成区想写 50%，其余 75% 不动 → 只能写 25%
  const a = clampCover({ built: 0.5 }, DEFAULT_COVER);
  near(a.built, 0.25, 1e-12, '建成区被压到 25%');
  // 植被想写 90% → 压到 75%
  const b = clampCover({ forest: 0.9 }, DEFAULT_COVER);
  near(b.forest, 0.75, 1e-12, '林地被压到 75%');
  // 不超额度时原样写入
  const c = clampCover({ built: 0.2 }, DEFAULT_COVER);
  near(c.built, 0.2, 1e-12, '不超额度时原样写入');
  // 绿地拆分：林地 + 草地 = 绿地，且压到额度内
  const d = clampCover(greenPatch(0.95), { forest: 0, grass: 0, built: 0.1, water: 0.05 });
  near(d.forest + d.grass, 0.85, 1e-12, '绿地被压到 85%');
  near(d.forest / d.grass, GREEN_SPLIT.forest / GREEN_SPLIT.grass, 1e-9, '林地与草地保持 6 : 1');
  // 随机抽查：任何写入都不让四项之和超过 1，其余项不动
  for (let r = 0; r < 3000; r++) {
    const cover = {};
    let total = 0;
    for (const k of COVER_KEYS) {
      cover[k] = rnd() * 0.4;
      total += cover[k];
    }
    if (total > 1) for (const k of COVER_KEYS) cover[k] /= total; // 现有覆被本身必须合法（初始值与每次写入都满足）
    const keys = COVER_KEYS.filter(() => rnd() < 0.5);
    if (!keys.length) continue;
    const patch = {};
    for (const k of keys) patch[k] = rnd() * 1.2 - 0.1;
    const before = { ...cover };
    const out = clampCover(patch, cover);
    const next = { ...cover, ...out };
    assert(coverSum(next) <= 1 + 1e-12, `四项之和 ${coverSum(next)} 超过 1（写入 ${keys.join(',')}）`);
    for (const k of COVER_KEYS) {
      assert(next[k] >= 0 && next[k] <= 1, `${k} = ${next[k]} 越界`);
      if (!keys.includes(k)) assert(next[k] === before[k], `未写入的 ${k} 被改动`);
    }
    assert(otherShare(next) >= 0, '其他不为负');
  }
  // 不改动传入的对象
  const cover = { ...DEFAULT_COVER };
  const patch = { built: 0.9 };
  clampCover(patch, cover);
  assert(cover.built === 0.1 && patch.built === 0.9, 'clampCover 不改动入参');
});

check('覆被分布：占比与滑块一致（精确到一格），顺序固定，斑块成片', () => {
  const shares = { built: 0.3, green: 0.4, water: 0.1 };
  const cls = classifyCover(N, shares, orders);
  assert(cls.counts.built === Math.round(0.3 * n), `建成区格数 ${cls.counts.built}`);
  assert(cls.counts.green === Math.round(0.4 * n), `绿地格数 ${cls.counts.green}`);
  assert(cls.counts.water === Math.round(0.1 * n), `水体格数 ${cls.counts.water}`);
  assert(cls.counts.built + cls.counts.green + cls.counts.water + cls.counts.other === n, '四类格数之和 = 总格数');
  for (let k = 0; k < n; k++) assert(cls.marks[k] <= 3, `类别越界 ${k}`);
  // 逐格核对计数
  const cnt = [0, 0, 0, 0];
  for (let k = 0; k < n; k++) cnt[cls.marks[k]]++;
  assert(cnt[1] === cls.counts.built && cnt[2] === cls.counts.water && cnt[3] === cls.counts.green && cnt[0] === cls.counts.other, '计数与标记一致');
  // 三项合计 100%：没有「其他」
  const full = classifyCover(N, { built: 0.5, green: 0.3, water: 0.2 }, orders);
  assert(full.counts.other === 0, '合计 100% 时其他为 0');
  // 同一 N 与种子给出同一份顺序；换种子顺序不同
  assert(coverOrders(N) === orders, '同一种子复用同一份顺序');
  const other = coverOrders(N, DEFAULT_SEED + 1);
  let diff = 0;
  for (let k = 0; k < n; k++) if (other.built[k] !== orders.built[k]) diff++;
  assert(diff > n * 0.9, `换种子后顺序应不同（${diff} 格不同）`);
  for (const key of ['built', 'water', 'green']) {
    const seen = new Uint8Array(n);
    for (let s = 0; s < n; s++) {
      const k = orders[key][s];
      assert(k >= 0 && k < n && !seen[k], `${key} 顺序不是排列：${k}`);
      seen[k] = 1;
    }
  }
  // 斑块成片：建成区的四邻里同为建成区的比例明显高于全图占比
  let same = 0;
  let total = 0;
  for (let j = 1; j < N - 1; j++) {
    for (let i = 1; i < N - 1; i++) {
      const k = j * N + i;
      if (cls.marks[k] !== COVER.BUILT) continue;
      for (const q of [k - 1, k + 1, k - N, k + N]) {
        total++;
        if (cls.marks[q] === COVER.BUILT) same++;
      }
    }
  }
  const rate = same / total;
  assert(rate > 0.3 + 0.15, `建成区应成片：四邻同类的比例 ${rate.toFixed(3)} 应明显高于 0.3`);
  // 调大建成区比例：原来的建成区格子仍然是建成区
  const small = classifyCover(N, { built: 0.2, green: 0.4, water: 0.1 }, orders);
  const big = classifyCover(N, { built: 0.4, green: 0.4, water: 0.1 }, orders);
  for (let k = 0; k < n; k++) {
    if (small.marks[k] === COVER.BUILT) assert(big.marks[k] === COVER.BUILT, `建成区比例调大后格 ${k} 不应退出`);
  }
});

check('地表温度：T = T_base + a·建成 − b·绿地 − c·水体，其他等于 T_base', () => {
  const cls = classifyCover(N, { built: 0.3, green: 0.4, water: 0.1 }, orders);
  const temp = heatField(cls.marks, P);
  for (let k = 0; k < n; k++) {
    const m = cls.marks[k];
    const want = m === COVER.BUILT ? P.tBase + P.a : m === COVER.GREEN ? P.tBase - P.b : m === COVER.WATER ? P.tBase - P.c : P.tBase;
    near(temp[k], want, 1e-6, `格 ${k} 的温度`);
  }
  const st = heatStats(temp, cls.counts);
  near(st.minT, P.tBase - Math.max(P.b, P.c), 1e-6, '最低温 = 水体');
  near(st.maxT, P.tBase + P.a, 1e-6, '最高温 = 建成区');
  // 平均温度 = T_base + a·占比 − b·占比 − c·占比
  near(st.meanT, P.tBase + P.a * st.shares.built - P.b * st.shares.green - P.c * st.shares.water, 1e-4, '平均温度');
  near(st.shares.built + st.shares.green + st.shares.water + st.shares.other, 1, 1e-12, '占比之和为 1');
});

check('建成区↑变红、绿地水体↑变蓝：平均温度按系数线性变化', () => {
  const meanOf = (shares) => {
    const cls = classifyCover(N, shares, orders);
    return heatStats(heatField(cls.marks, P), cls.counts);
  };
  const base = meanOf({ built: 0.3, green: 0.2, water: 0.1 });
  const moreBuilt = meanOf({ built: 0.5, green: 0.2, water: 0.1 });
  near(moreBuilt.meanT - base.meanT, P.a * (moreBuilt.shares.built - base.shares.built), 1e-4, '建成区增加 → 升温 a·Δp');
  assert(moreBuilt.meanT > base.meanT && moreBuilt.maxT > moreBuilt.minT, '建成区增加应升温');
  const moreGreen = meanOf({ built: 0.3, green: 0.5, water: 0.1 });
  near(moreGreen.meanT - base.meanT, -P.b * (moreGreen.shares.green - base.shares.green), 1e-4, '绿地增加 → 降温 b·Δp');
  const moreWater = meanOf({ built: 0.3, green: 0.2, water: 0.3 });
  near(moreWater.meanT - base.meanT, -P.c * (moreWater.shares.water - base.shares.water), 1e-4, '水体增加 → 降温 c·Δp');
  // 只有建成区：全场 T_base + a；只有绿地：全场 T_base − b
  const allBuilt = meanOf({ built: 1, green: 0, water: 0 });
  near(allBuilt.meanT, P.tBase + P.a, 1e-6, '全是建成区');
  const allGreen = meanOf({ built: 0, green: 1, water: 0 });
  near(allGreen.meanT, P.tBase - P.b, 1e-6, '全是绿地');
});

check('色带范围与图例刻度', () => {
  const r = heatRange(P);
  near(r.lo, 17, 1e-12, '范围下限 = T_base − max(b, c)');
  near(r.hi, 25, 1e-12, '范围上限 = T_base + a');
  const flat = heatRange({ tBase: 20, a: 0, b: 0, c: 0 });
  near(flat.lo, 19.5, 1e-12, '系数全为 0 时退回 T_base − 0.5');
  near(flat.hi, 20.5, 1e-12, '系数全为 0 时退回 T_base + 0.5');
  const cls = classifyCover(N, { built: 0.3, green: 0.4, water: 0.1 }, orders);
  const stops = heatLegendStops(P, cls.counts);
  assert(stops.length === 4, '四类覆被都存在时有 4 个刻度');
  assert(stops.map((s) => s.key).join() === 'water,green,other,built', `按温度从低到高：${stops.map((s) => s.key).join()}`);
  for (const s of stops) {
    assert(s.t >= 0 && s.t <= 1, '刻度位置在 0–1');
    assert(s.color.join() === tempColor(s.t).join(), '刻度颜色取自色带');
  }
  near(stops[0].t, 0, 1e-12, '最冷的一类在色带底端');
  near(stops[3].t, 1, 1e-12, '最热的一类在色带顶端');
  // 没有水体时图例不列水体
  const noWater = classifyCover(N, { built: 0.3, green: 0.4, water: 0 }, orders);
  const two = heatLegendStops(P, noWater.counts);
  assert(two.map((s) => s.key).join() === 'green,other,built', `没有水体时只列三类：${two.map((s) => s.key).join()}`);
});

check('读数数值：绿地 20%→70% 降温约 1.0℃、建成区 30%→80% 升温约 2.5℃、水体 10%→50% 降温约 1.2℃', () => {
  const b = benchmarks(P);
  near(b.green, 1.0, 1e-12, '绿地 20%→70%');
  near(b.built, 2.5, 1e-12, '建成区 30%→80%');
  near(b.water, 1.2, 1e-12, '水体 10%→50%');
  near(benchmarks({ a: 5, b: 3, c: 3 }).green, 1.5, 1e-12, '随 b 变化');
  near(benchmarks({ a: 8, b: 2, c: 3 }).built, 4.0, 1e-12, '随 a 变化');
  near(benchmarks({ a: 5, b: 2, c: 5 }).water, 2.0, 1e-12, '随 c 变化');
  assert(BENCH.greenFrom === 0.2 && BENCH.greenTo === 0.7 && BENCH.builtFrom === 0.3 && BENCH.builtTo === 0.8 && BENCH.waterFrom === 0.1 && BENCH.waterTo === 0.5, '起止比例');
  // 当前绿地比例 → 70% 的降温量
  near(greenToTarget(2, 0.3), 0.8, 1e-12, '当前 30% 提到 70%');
  near(greenToTarget(2, 0.7), 0, 1e-12, '当前已是 70%');
  near(greenToTarget(2, 0.8), -0.2, 1e-12, '当前 80% 降到 70% 为负');
});

check('热岛剖面：沿 A–B 每格一个点（31.25 m），取最近格点的温度', () => {
  const spec = buildTerrain('alpine', { seed: LANDFORMS[0].seed, heightScale: 1, detail: 1 });
  const grid = makeGrid({ heightAt: spec.heightAt, N: spec.N, smooth: spec.smooth });
  near(grid.cellM, 31.25, 1e-9, '单格水平间距');
  const cls = classifyCover(grid.N, { built: 0.3, green: 0.4, water: 0.1 }, coverOrders(grid.N));
  const temp = heatField(cls.marks, P);
  const ab = state.ui.ab;
  const line = heatProfile(grid, temp, ab.a, ab.b);
  const total = Math.hypot(ab.b[0] - ab.a[0], ab.b[1] - ab.a[1]) * 2000;
  assert(line.n === Math.floor(total / grid.cellM + 1e-9) + 1, `点数 ${line.n} 应为 floor(总长/格距)+1`);
  near(line.dist[0], 0, 1e-9, '起点距离为 0');
  for (let k = 1; k < line.n; k++) near(line.dist[k] - line.dist[k - 1], grid.cellM, 1e-3, `第 ${k} 步的间距`);
  assert(line.dist[line.n - 1] <= total + 1e-6, '末点不超过 B');
  const allowed = [P.tBase, P.tBase + P.a, P.tBase - P.b, P.tBase - P.c];
  for (let k = 0; k < line.n; k++) {
    assert(allowed.some((v) => Math.abs(v - line.temp[k]) < 1e-6), `剖面第 ${k} 点的温度 ${line.temp[k]} 应是某类覆被的温度`);
  }
  // 两点重合时不崩
  const same = heatProfile(grid, temp, [0, 0], [0, 0]);
  assert(same.n >= 2 && same.dist[0] === 0, 'A、B 重合时仍返回至少 2 个点');
});

// ---------------------------------------------------------------- 覆被看地形
const DEG = Math.PI / 180;

check('覆被看地形：建成区按高程与坡度排权重，陡坡与水面不铺建成区，水体类取真实水面格', () => {
  const N = 129;
  const n = N * N;
  // 地形：右半边是 30° 斜坡（陡），左半边是 100 m 的平地；真实水面是左半边靠下的一条
  const grid = makeGrid({ heightAt: (x) => 100 + Math.max(0, x) * 2000 * Math.tan(30 * DEG), N, smooth: false });
  const waterMask = new Uint8Array(n);
  let realWater = 0;
  for (let j = 0; j < Math.floor(N * 0.25); j++) {
    for (let i = 0; i < Math.floor(N / 2); i++) {
      waterMask[j * N + i] = 1;
      realWater++;
    }
  }
  const terrain = { grid, waterMask };
  const orders = coverOrdersFor(grid);
  const slope = grid.slopeField();
  const shares = { built: 0.4, green: 0.3, water: 0.1 };
  const cls = classifyCover(N, shares, orders, terrain);
  // 可铺建成区的格子：坡度低于阈值且不是真实水面格
  let eligible = 0;
  for (let k = 0; k < n; k++) if (!waterMask[k] && slope[k] < COVER_RULES.builtMaxSlopeDeg) eligible++;
  assert(eligible > 0 && eligible < n, `可铺建成区的格子 ${eligible} 应在 0 与 ${n} 之间`);
  for (let k = 0; k < n; k++) {
    if (cls.marks[k] === COVER.BUILT) {
      assert(!waterMask[k], `建成区铺在真实水面格 ${k} 上`);
      assert(slope[k] < COVER_RULES.builtMaxSlopeDeg, `建成区铺在 ${slope[k].toFixed(1)}° 的陡坡格 ${k} 上`);
    }
    if (cls.marks[k] === COVER.GREEN) assert(!waterMask[k], `绿地铺在真实水面格 ${k} 上`);
    if (cls.marks[k] === COVER.WATER) assert(waterMask[k], `水体格 ${k} 不是真实水面格`);
  }
  // 建成区取不满时停在可铺格数上（陡坡与水面不铺）
  assert(cls.counts.built === Math.min(Math.round(shares.built * n), eligible), `建成区格数 ${cls.counts.built}`);
  // 水体类直接取真实水面格：格数 = min(目标, 真实水面格数)
  const wantWater = Math.round(shares.water * n);
  assert(cls.counts.water === Math.min(wantWater, realWater), `水体格数 ${cls.counts.water}（目标 ${wantWater}，真实 ${realWater}）`);
  // 真实水面格不够时不再用噪声补齐
  const full = classifyCover(N, { built: 0.2, green: 0.2, water: 0.9 }, orders, terrain);
  assert(full.counts.water === realWater, `水面格不够时水体类停在真实水面格数 ${realWater}（实际 ${full.counts.water}）`);
  // 建成区偏好低而平的地形、绿地偏好高处：两类的平均归一化高程一低一高
  const span = grid.max - grid.min || 1;
  let sumB = 0;
  let cntB = 0;
  let sumG = 0;
  let cntG = 0;
  for (let k = 0; k < n; k++) {
    const e = (grid.data[k] - grid.min) / span;
    if (cls.marks[k] === COVER.BUILT) {
      sumB += e;
      cntB++;
    } else if (cls.marks[k] === COVER.GREEN) {
      sumG += e;
      cntG++;
    }
  }
  assert(cntB > 0 && cntG > 0, '建成区与绿地都应有格子');
  assert(sumB / cntB < 0.05, `建成区应铺在低而平的格子上（平均归一化高程 ${(sumB / cntB).toFixed(3)}）`);
  assert(sumG / cntG > 0.5, `绿地应铺在高处的格子上（平均归一化高程 ${(sumG / cntG).toFixed(3)}）`);
  // 比例调大：原来的建成区格子仍然是建成区（顺序固定）
  const big = classifyCover(N, { built: 0.6, green: 0.2, water: 0.1 }, orders, terrain);
  for (let k = 0; k < n; k++) if (cls.marks[k] === COVER.BUILT) assert(big.marks[k] === COVER.BUILT, `格 ${k} 不应退出建成区`);
  // 不给地形时与旧口径一致
  const legacy = classifyCover(N, shares, coverOrders(N));
  const legacyNull = classifyCover(N, shares, coverOrders(N), null);
  for (let k = 0; k < n; k++) assert(legacy.marks[k] === legacyNull.marks[k], '不给地形时与旧口径一致');
  // 水面掩膜尺寸对不上时按没有水面格处理
  const noMask = classifyCover(N, shares, orders, { grid, waterMask: null });
  const bad = classifyCover(N, shares, orders, { grid, waterMask: new Uint8Array(10) });
  for (let k = 0; k < n; k++) assert(bad.marks[k] === noMask.marks[k], '水面掩膜尺寸不对时按没有水面格处理');
});

check('逐批落格：按给定格数划分，格数变大时沿顺序多铺一批，不跳变', () => {
  const N = 129;
  const n = N * N;
  const grid = makeGrid({ heightAt: (x, y) => 200 + 60 * Math.sin(x * 3) * Math.cos(y * 2), N, smooth: false });
  const orders = coverOrdersFor(grid);
  const terrain = { grid, waterMask: null };
  const a = classifyCounts(N, { [COVER.BUILT]: 1000, [COVER.WATER]: 0, [COVER.GREEN]: 0 }, orders, terrain);
  const b = classifyCounts(N, { [COVER.BUILT]: 2000, [COVER.WATER]: 0, [COVER.GREEN]: 0 }, orders, terrain);
  assert(a.counts.built === 1000 && b.counts.built === 2000, `按给定格数划分：${a.counts.built} / ${b.counts.built}`);
  for (let k = 0; k < n; k++) if (a.marks[k] === COVER.BUILT) assert(b.marks[k] === COVER.BUILT, `格 ${k} 不应退出建成区`);
  // 过渡的每一帧：格数夹在两端之间、单调不减，沿顺序多铺一批
  const from = 2000;
  const to = 5000;
  let prev = from;
  for (let s = 1; s <= 8; s++) {
    const c = Math.round(from + (to - from) * (s / 8));
    const cls = classifyCounts(N, { [COVER.BUILT]: c, [COVER.WATER]: 0, [COVER.GREEN]: 0 }, orders, terrain);
    assert(cls.counts.built === c, `第 ${s} 帧建成区格数 ${cls.counts.built} 应为 ${c}`);
    assert(c >= prev && c - prev <= Math.ceil((to - from) / 8), `第 ${s} 帧格数 ${c} 应在 ${prev} 之后、不超过每帧一批`);
    prev = c;
  }
});

const here = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- 热岛剖面的版面与悬停读数（源码核对）
check('热岛剖面：版面走剖面那套排布（量字、碰撞检测、放不下丢弃），不再用硬编码边距；指针悬停有读数', () => {
  const src = readFileSync(resolve(here, '../src/modules/heat.js'), 'utf8');
  assert(
    src.includes("import { registerModule, registerMessages, layoutProfile, nearestSampleIndex, fmtRead } from '../shell/index.js'"),
    '从外壳的共用实例引入剖面那套排布（分块里不重复打包 profile.js）',
  );
  assert(src.includes('const layout = layoutProfile({'), '剖面用 layoutProfile 排版');
  assert(src.includes('const area = layout.plot;'), '绘图区取排布结果');
  assert(!/const (left|right|top|bottom) = \d+ \* fs/.test(src), '不再有硬编码的左 / 右 / 上 / 下边距');
  assert(!src.includes('Math.max(40, w - left'), '不再用硬编码边距算绘图区宽度');
  assert(src.includes("el.addEventListener('pointermove'"), '剖面画布监听 pointermove');
  assert(src.includes("el.addEventListener('pointerleave'"), '剖面画布监听 pointerleave');
  assert(src.includes("t('heat.profile.readout')"), '读数文案走词典 heat.profile.readout');
  assert(src.includes('nearestSampleIndex(line.dist'), '按横轴位置取最近的采样点');
  const dict = readFileSync(resolve(here, '../src/modules/heat.i18n.js'), 'utf8');
  for (const key of ["'heat.profile.readout'", "'heat.profile.series'"]) assert(dict.includes(key), `词典里有 ${key}`);
  // 外壳把剖面那套排布开放给后续分块
  const shell = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(/export \{[^}]*layoutProfile[^}]*nearestSampleIndex[^}]*fmtRead[^}]*\};/.test(shell), '外壳导出 layoutProfile / nearestSampleIndex / fmtRead');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

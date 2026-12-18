// smoke-water.mjs —— water.js 的 Node 自测（water.js 必须无 DOM、无 three、无网络请求）。
// 运行：node scripts/smoke-water.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { WORLD, makeGrid } from '../src/core.js';
import { water, initWater, setLevel, addRain, fillTo, infiltrate, resetWater, waterStats } from '../src/water.js';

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
// 台地：|x| <= 0.5 且 |y| <= 0.5 的方形台面，高 600 m；台地外是 300 m 的平地。
// 洼地：台地中心半径 0.25 的碗，底高 500 m，碗壁按半径平方升到台面。
// 河道：y = -0.75 的一条沟槽，从 x = -0.5 向东通到东边界（x = 1），河床由 280 m 单调降到 260 m。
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
  if (inTrench(x, y)) {
    return TRENCH_BED0 + ((TRENCH_BED1 - TRENCH_BED0) * (x - TRENCH_X0)) / (1 - TRENCH_X0);
  }
  const r = Math.hypot(x, y);
  if (r < BOWL_R) {
    const t = r / BOWL_R;
    return BOWL_FLOOR + (PLATEAU - BOWL_FLOOR) * t * t;
  }
  if (Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5) return PLATEAU;
  return LOWLAND;
}

// 造栅格与河道掩膜（掩膜按域坐标独立判定，不读栅格数据）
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

const countMask = (mask) => {
  let n = 0;
  for (let i = 0; i < mask.length; i++) n += mask[i];
  return n;
};

// ---------------------------------------------------------------- 0. 源码约束
check('water.js 只 import core.js，不碰 DOM / three / 网络', () => {
  const src = readFileSync(resolve(here, '../src/water.js'), 'utf8');
  const imports = src.match(/^\s*import\s.*$/gm) || [];
  assert(imports.length === 1 && /from\s+['"]\.\/core\.js['"]/.test(imports[0]), `import 不符合预期：${imports.join(' | ')}`);
  assert(!/\bdocument\s*\./.test(src), 'water.js 里出现了 document.');
  assert(!/\bwindow\s*\./.test(src), 'water.js 里出现了 window.');
  assert(!/\bnavigator\s*\./.test(src), 'water.js 里出现了 navigator.');
  assert(!/\bfetch\s*\(/.test(src), 'water.js 里出现了 fetch(');
  assert(!/XMLHttpRequest|WebSocket|\bWorker\b/.test(src), 'water.js 里出现了网络或线程接口');
  assert(!/from\s+['"]three['"]/.test(src), 'water.js 里出现了 three');
});

// ---------------------------------------------------------------- 1. 洼地填平
check('cap：洼地等于填平高程减原始高程，通到边界外的河道为 0', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  initWater(grid, { mask: null, level: 0 });
  assert(water.N === N, `water.N 应为 ${N}，实际 ${water.N}`);
  assert(water.cap.length === N * N, 'cap 长度不对');

  let bowlCells = 0;
  let trenchCells = 0;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const idx = j * N + i;
      const [x, y] = grid.toWorld(i, j);
      const c = water.cap[idx];
      assert(c >= 0, `cap 为负：格 (${i},${j}) = ${c}`);
      if (Math.hypot(x, y) < BOWL_R) {
        bowlCells++;
        // 碗壁最高 600 m，溢流口就是台面，所以填平高程 = 600 m
        near(c, PLATEAU - h[idx], 1e-3, `洼地格 (${i},${j}) 的 cap`);
        if (PLATEAU - h[idx] > 1e-3) assert(c > 0, `洼地格 (${i},${j}) 的 cap 应大于 0`);
      } else {
        assert(c === 0, `非洼地格 (${i},${j}) 的 cap 应为 0，实际 ${c}`);
      }
      if (mask[idx] === 1) {
        trenchCells++;
        assert(c === 0, `河道格 (${i},${j}) 的 cap 应为 0，实际 ${c}`);
        assert(h[idx] < LOWLAND, `河道格 (${i},${j}) 应低于两岸，实际高程 ${h[idx]}`);
      }
    }
  }
  assert(bowlCells > 100, `洼地格数太少：${bowlCells}`);
  assert(trenchCells > 100, `河道格数太少：${trenchCells}`);

  // 碗底：原始高程 500 m，填平高程 600 m，cap = 100 m
  const mid = (N - 1) / 2;
  const cIdx = mid * N + mid;
  near(h[cIdx], BOWL_FLOOR, 1e-4, '碗底原始高程');
  near(water.cap[cIdx], PLATEAU - BOWL_FLOOR, 1e-3, '碗底 cap');
  // 河道在东边界的出口格：河床 260 m，cap = 0
  let exitIdx = -1;
  for (let i = 0; i < N * N; i++) {
    if (mask[i] === 1 && (exitIdx < 0 || h[i] < h[exitIdx])) exitIdx = i;
  }
  assert(exitIdx >= 0, '没找到河道格');
  near(h[exitIdx], TRENCH_BED1, 1e-3, '河道最低处高程');
  assert(water.cap[exitIdx] === 0, '河道出口 cap 应为 0');
});

// ---------------------------------------------------------------- 2. 初始化
check('initWater：mask / level / surface 与传入一致', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  const LEVEL = 270;
  const dataBefore = h.slice();
  initWater(grid, { mask, level: LEVEL });

  assert(water.N === N, `water.N 应为 ${N}`);
  for (const key of ['mask', 'baseMask', 'rain', 'cap', 'surface']) {
    assert(water[key] && water[key].length === total, `water.${key} 长度应为 ${total}`);
  }
  assert(water.mask instanceof Uint8Array, 'mask 应为 Uint8Array');
  assert(water.rain instanceof Float32Array && water.cap instanceof Float32Array, 'rain / cap 应为 Float32Array');
  assert(water.surface instanceof Float32Array, 'surface 应为 Float32Array');
  assert(water.level === LEVEL, `level 应为 ${LEVEL}，实际 ${water.level}`);
  assert(water.baseLevel === LEVEL, `baseLevel 应为 ${LEVEL}，实际 ${water.baseLevel}`);

  let maskCells = 0;
  let wet = 0;
  for (let i = 0; i < total; i++) {
    assert(water.mask[i] === mask[i], `mask 第 ${i} 格与传入不一致`);
    assert(water.baseMask[i] === mask[i], `baseMask 第 ${i} 格与传入不一致`);
    assert(water.rain[i] === 0, `rain 第 ${i} 格应为 0`);
    if (mask[i] === 1) maskCells++;
    if (mask[i] === 1 && LEVEL > h[i]) {
      wet++;
      assert(water.surface[i] === LEVEL, `有水格 ${i} 的水面应为 ${LEVEL}，实际 ${water.surface[i]}`);
    } else {
      assert(water.surface[i] === -Infinity, `无水格 ${i} 的水面应为 -Infinity，实际 ${water.surface[i]}`);
    }
  }
  // 河道格：河床 280 m（西端）降到 260 m（东端），270 m 水位只淹东段
  assert(maskCells === 679, `河道格数应为 679，实际 ${maskCells}`);
  assert(wet === 336, `有水格数应为 336，实际 ${wet}`);
  // 西端河床 280 m 高于水位，无水；东端出口 260 m 低于水位，有水
  const west = 16 * N + 32;
  const east = 16 * N + (N - 1);
  assert(mask[west] === 1 && mask[east] === 1, '河道两端都应在掩膜里');
  near(h[west], TRENCH_BED0, 1e-3, '西端河床高程');
  near(h[east], TRENCH_BED1, 1e-3, '东端河床高程');
  assert(water.surface[west] === -Infinity, '西端高于水位，不应有水');
  assert(water.surface[east] === LEVEL, '东端低于水位，应有水');
  // 水面不写回高程栅格
  for (let i = 0; i < total; i++) assert(h[i] === dataBefore[i], `高程栅格第 ${i} 格被改写`);
});

check('initWater：mask 长度不等于 N*N 时按无水处理并把 level 置 0', () => {
  const { grid } = build(129);
  const total = grid.N * grid.N;
  initWater(grid, { mask: new Uint8Array(10), level: 500 });
  assert(water.level === 0 && water.baseLevel === 0, `level 应被置 0，实际 ${water.level} / ${water.baseLevel}`);
  let any = 0;
  for (let i = 0; i < total; i++) {
    if (water.mask[i] !== 0 || water.baseMask[i] !== 0) any++;
    assert(water.surface[i] === -Infinity, `无水地貌第 ${i} 格不应有水`);
  }
  assert(any === 0, '长度不符的 mask 不应被采用');
});

check('water 对象字段与接口约定一致', () => {
  const keys = Object.keys(water).sort().join(',');
  assert(
    keys === 'N,baseLevel,baseMask,cap,level,mask,rain,surface,version',
    `water 字段不符：${keys}`
  );
});

// ---------------------------------------------------------------- 3. 全局水位
check('setLevel：抬高后只有 mask=1 且低于水位的格子有水，mask 不动', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  initWater(grid, { mask, level: 270 });
  const maskBefore = water.mask.slice();

  setLevel(290); // 高于全部河床（最高 280 m）
  assert(water.level === 290, 'level 应为 290');
  let wet = 0;
  for (let i = 0; i < total; i++) {
    assert(water.mask[i] === maskBefore[i], `setLevel 改动了 mask 第 ${i} 格`);
    if (mask[i] === 1 && 290 > h[i]) {
      wet++;
      assert(water.surface[i] === 290, `有水格 ${i} 水面应为 290，实际 ${water.surface[i]}`);
    } else {
      assert(water.surface[i] === -Infinity, `无水格 ${i} 不应有水，实际 ${water.surface[i]}`);
    }
  }
  assert(wet === countMask(mask), `抬高到 290 m 后全部河道格应有水：${wet} / ${countMask(mask)}`);
});

check('setLevel：mask 全 0 的地形拖到 900 m 也不凭空造水', () => {
  const { grid } = build(129);
  const total = grid.N * grid.N;
  initWater(grid, { mask: null, level: 0 });
  setLevel(900);
  assert(water.level === 900, 'level 应为 900');
  for (let i = 0; i < total; i++) {
    assert(water.mask[i] === 0, `mask 第 ${i} 格应为 0`);
    assert(water.surface[i] === -Infinity, `mask 全 0 时第 ${i} 格不应有水，实际 ${water.surface[i]}`);
  }
  // 传全 0 掩膜与传 null 等价
  initWater(grid, { mask: new Uint8Array(total), level: 0 });
  setLevel(900);
  for (let i = 0; i < total; i++) assert(water.surface[i] === -Infinity, `全 0 掩膜第 ${i} 格不应有水`);
});

check('setLevel：降到地表以下该格不再有水；水位等于地表时也不算有水', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  initWater(grid, { mask, level: 270 });
  const east = 16 * N + (N - 1); // 东端出口，河床 260 m
  near(h[east], TRENCH_BED1, 1e-3, '东端河床高程');
  assert(water.surface[east] === 270, '前置：东端应有水');

  setLevel(260); // 水位等于河床：有水判定是 level > h，严格大于
  assert(water.surface[east] === -Infinity, `水位等于地表时不应有水，实际 ${water.surface[east]}`);
  setLevel(259); // 低于河床
  assert(water.surface[east] === -Infinity, '水位低于地表时不应有水');
  let wet = 0;
  for (let i = 0; i < N * N; i++) if (water.surface[i] !== -Infinity) wet++;
  assert(wet === 0, `水位低于全部河床时不应有水，实际 ${wet} 格`);
  assert(water.mask[east] === 1, 'setLevel 不应改动 mask');

  setLevel(260.5);
  assert(water.surface[east] === 260.5, `水位高于河床时水面应为 260.5，实际 ${water.surface[east]}`);
});

// ---------------------------------------------------------------- 4. 降水蓄水
check('addRain：只在 cap>0 的格子累积、不超过 cap，返回值等于实际新增量', () => {
  const { grid } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  const cellM = WORLD.cellMeters(N);
  const area = cellM * cellM;
  initWater(grid, { mask: null, level: 0 }); // 无初始水域，只有洼地能蓄水
  assert(Math.abs(cellM - 31.25) < 1e-9, `129 栅格单格间距应为 31.25 m，实际 ${cellM}`);

  // 第一次：每格加 5 m
  let expectAdded = 0;
  for (let i = 0; i < total; i++) expectAdded += Math.min(water.cap[i], 5);
  const v1 = addRain(grid, 5);
  assert(v1 > 0, '新增蓄水量应大于 0');
  near(v1, expectAdded * area, expectAdded * area * 1e-5, '第一次新增蓄水量（立方米）');
  let rainCells = 0;
  let sum = 0;
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) {
      rainCells++;
      near(water.rain[i], Math.min(water.cap[i], 5), 1e-5, `格 ${i} 的 rain`);
      assert(water.rain[i] <= water.cap[i], `格 ${i} 的 rain 超过 cap`);
      // 局部水面 = h + min(rain, cap)
      near(water.surface[i], h[i] + Math.min(water.rain[i], water.cap[i]), 1e-4, `格 ${i} 的局部水面`);
    } else {
      assert(water.rain[i] === 0, `cap=0 的格 ${i} 不应蓄水，实际 ${water.rain[i]}`);
      assert(water.surface[i] === -Infinity, `cap=0 的格 ${i} 不应有水`);
    }
    sum += water.rain[i];
  }
  assert(rainCells > 100, `能蓄水的格数太少：${rainCells}`);
  near(v1, sum * area, sum * area * 1e-5, '返回值应等于 rain 增量之和乘单格面积');

  // 第二次：加 1000 m，全部顶到 cap，返回值等于剩余容量
  let expectAdded2 = 0;
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) expectAdded2 += water.cap[i] - Math.min(water.cap[i], 5);
  }
  const v2 = addRain(grid, 1000);
  near(v2, expectAdded2 * area, expectAdded2 * area * 1e-5, '第二次新增蓄水量（立方米）');
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) assert(water.rain[i] === water.cap[i], `格 ${i} 应蓄满到 cap`);
    else assert(water.rain[i] === 0, `cap=0 的格 ${i} 不应蓄水`);
  }
  // 蓄满后再加，新增量为 0
  const v3 = addRain(grid, 10);
  assert(v3 === 0, `蓄满后新增量应为 0，实际 ${v3}`);
  // 碗底：h = 500，cap = 100，蓄满后水面 = 600
  const mid = (N - 1) / 2;
  const cIdx = mid * N + mid;
  assert(water.rain[cIdx] === 100, `碗底 rain 应为 100，实际 ${water.rain[cIdx]}`);
  near(water.surface[cIdx], PLATEAU, 1e-4, '碗底蓄满后的水面');
});

check('fillTo：把 cap>0 的格子补到指定水深，不减已有积水，重复调用不叠加', () => {
  const { grid } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  const area = WORLD.cellMeters(N) ** 2;
  initWater(grid, { mask: null, level: 0 }); // 无初始水域，只有洼地能蓄水
  // 第一次：注到 0.15 m。cap 不足 0.15 m 的格子注到 cap
  let expectAdded = 0;
  for (let i = 0; i < total; i++) expectAdded += Math.min(water.cap[i], 0.15);
  const v1 = fillTo(grid, 0.15);
  assert(v1 > 0, '新增蓄水量应大于 0');
  near(v1, expectAdded * area, expectAdded * area * 1e-5, '第一次新增蓄水量（立方米）');
  let sum = 0;
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) {
      near(water.rain[i], Math.min(water.cap[i], 0.15), 1e-5, `格 ${i} 的 rain`);
      near(water.surface[i], h[i] + Math.min(water.cap[i], 0.15), 1e-4, `格 ${i} 的局部水面`);
    } else {
      assert(water.rain[i] === 0, `cap=0 的格 ${i} 不应蓄水，实际 ${water.rain[i]}`);
      assert(water.surface[i] === -Infinity, `cap=0 的格 ${i} 不应有水`);
    }
    sum += water.rain[i];
  }
  near(v1, sum * area, v1 * 1e-5, '返回值应等于 rain 增量之和乘单格面积');
  // 第二次：同样的水深，新增量为 0（不叠加）
  const v2 = fillTo(grid, 0.15);
  assert(v2 === 0, `重复注水新增量应为 0，实际 ${v2}`);
  // 已有更深的积水不减：先加 5 m，再注到 0.15 m
  addRain(grid, 5);
  const before = water.rain.slice();
  const v3 = fillTo(grid, 0.15);
  assert(v3 === 0, `已有积水更深时新增量应为 0，实际 ${v3}`);
  for (let i = 0; i < total; i++) assert(water.rain[i] === before[i], `格 ${i} 的 rain 被 fillTo 改动`);
});

check('addRain：全局水面与局部水面同时成立时取较高者', () => {
  const { grid } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  // 掩膜只盖洼地，水位 550 m：碗底 500 m 在水位以下，有全局水面
  const bowlMask = new Uint8Array(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const [x, y] = grid.toWorld(i, j);
      if (Math.hypot(x, y) < BOWL_R) bowlMask[j * N + i] = 1;
    }
  }
  initWater(grid, { mask: bowlMask, level: 550 });
  const mid = (N - 1) / 2;
  const cIdx = mid * N + mid;
  near(h[cIdx], BOWL_FLOOR, 1e-4, '碗底高程');
  assert(water.surface[cIdx] === 550, `前置：碗底应有全局水面 550，实际 ${water.surface[cIdx]}`);

  addRain(grid, 5); // 局部水面 = 500 + 5 = 505，低于全局水面 550
  assert(water.surface[cIdx] === 550, `两者都成立时取较高者 550，实际 ${water.surface[cIdx]}`);

  setLevel(502); // 全局水面 502，局部水面 505，局部更高
  assert(water.surface[cIdx] === 505, `局部水面更高时应取 505，实际 ${water.surface[cIdx]}`);
  // 洼地外：mask=0 且 cap=0，不受任何影响
  const outside = 0;
  assert(water.surface[outside] === -Infinity, '洼地外不应有水');
});

// ---------------------------------------------------------------- 5. 下渗
check('infiltrate：逐步衰减到 0，衰减完返回 false；level 与 baseMask 不受影响', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const total = N * N;
  initWater(grid, { mask, level: 270 });
  addRain(grid, 5);
  const baseBefore = water.baseMask.slice();
  const levelBefore = water.level;
  const mid = (N - 1) / 2;
  const cIdx = mid * N + mid;
  assert(water.rain[cIdx] === 5, '前置：碗底 rain 应为 5');

  const still1 = infiltrate();
  assert(still1 === true, '第一次下渗后应仍有积水');
  near(water.rain[cIdx], 5 * 0.92, 1e-5, '下渗一步后的 rain');
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) {
      const want = Math.min(water.cap[i], 5) * 0.92;
      if (want < 0.005) assert(water.rain[i] === 0, `格 ${i} 小于 0.005 m 应归零`);
      else near(water.rain[i], want, 1e-5, `格 ${i} 下渗一步后的 rain`);
    }
  }

  let steps = 1;
  let still = true;
  while (still && steps < 500) {
    still = infiltrate();
    steps++;
  }
  assert(still === false, '衰减完应返回 false');
  assert(steps > 10 && steps < 200, `衰减步数应在合理范围：${steps}`);
  for (let i = 0; i < total; i++) assert(water.rain[i] === 0, `衰减完格 ${i} 的 rain 应为 0，实际 ${water.rain[i]}`);
  // 洼地不再有水；河道仍由全局水位决定
  assert(water.surface[cIdx] === -Infinity, '衰减完后洼地不应有水');
  assert(water.surface[16 * N + (N - 1)] === 270, '河道水面不应受下渗影响');
  // level 与 baseMask 不受影响
  assert(water.level === levelBefore, `level 被改动：${water.level} / ${levelBefore}`);
  for (let i = 0; i < total; i++) assert(water.baseMask[i] === baseBefore[i], `baseMask 第 ${i} 格被改动`);
  assert(countMask(water.baseMask) === countMask(mask), 'baseMask 不应变化');
  // 没有积水时再调一次，仍返回 false
  assert(infiltrate() === false, '无积水时应返回 false');
});

// ---------------------------------------------------------------- 6. 复位
check('resetWater：回到初始状态', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  const LEVEL = 270;
  initWater(grid, { mask, level: LEVEL });
  const surface0 = water.surface.slice();
  const mask0 = water.mask.slice();

  setLevel(590);
  addRain(grid, 30);
  assert(water.level === 590, '前置：level 已被改动');
  assert(water.rain.some((v) => v > 0), '前置：rain 已被改动');

  resetWater();
  assert(water.level === LEVEL, `level 应回到 ${LEVEL}，实际 ${water.level}`);
  assert(water.baseLevel === LEVEL, 'baseLevel 不应变化');
  for (let i = 0; i < total; i++) {
    assert(water.mask[i] === mask0[i], `mask 第 ${i} 格未复位`);
    assert(water.mask[i] === water.baseMask[i], `mask 第 ${i} 格应等于 baseMask`);
    assert(water.rain[i] === 0, `rain 第 ${i} 格未清零`);
    if (mask0[i] === 1 && LEVEL > h[i]) assert(water.surface[i] === LEVEL, `有水格 ${i} 水面未复位`);
    else assert(water.surface[i] === -Infinity, `无水格 ${i} 不应有水`);
  }
  for (let i = 0; i < total; i++) assert(water.surface[i] === surface0[i], `surface 第 ${i} 格与初始不一致`);
  // 复位后统计回到初始值
  const st = waterStats(grid);
  assert(st.wetCells === 336, `复位后有水格数应为 336，实际 ${st.wetCells}`);
});

// ---------------------------------------------------------------- 7. 版本号
check('六个修改函数每次调用都让 version 自增', () => {
  const { grid, mask } = build(129);
  let v = water.version;
  initWater(grid, { mask, level: 270 });
  assert(water.version === v + 1, `initWater 后 version 应为 ${v + 1}，实际 ${water.version}`);
  v = water.version;
  setLevel(280);
  assert(water.version === v + 1, `setLevel 后 version 应为 ${v + 1}，实际 ${water.version}`);
  v = water.version;
  addRain(grid, 3);
  assert(water.version === v + 1, `addRain 后 version 应为 ${v + 1}，实际 ${water.version}`);
  v = water.version;
  fillTo(grid, 0.15);
  assert(water.version === v + 1, `fillTo 后 version 应为 ${v + 1}，实际 ${water.version}`);
  v = water.version;
  infiltrate();
  assert(water.version === v + 1, `infiltrate 后 version 应为 ${v + 1}，实际 ${water.version}`);
  v = water.version;
  resetWater();
  assert(water.version === v + 1, `resetWater 后 version 应为 ${v + 1}，实际 ${water.version}`);
  // 只读统计不动 version
  v = water.version;
  waterStats(grid);
  assert(water.version === v, 'waterStats 不应改动 version');
});

// ---------------------------------------------------------------- 8. 统计
check('waterStats：只统计有水的格子', () => {
  const { grid, mask } = build(129);
  const N = grid.N;
  const h = grid.data;
  const total = N * N;
  const cellM = WORLD.cellMeters(N);
  const area = cellM * cellM;
  const LEVEL = 270;
  initWater(grid, { mask, level: LEVEL });

  // 独立重算期望值
  let wet = 0;
  let sum = 0;
  let maxD = 0;
  for (let i = 0; i < total; i++) {
    if (mask[i] === 1 && LEVEL > h[i]) {
      const d = LEVEL - h[i];
      wet++;
      sum += d;
      if (d > maxD) maxD = d;
    }
  }
  assert(wet === 336, `期望有水格数 336，实际 ${wet}`);
  const st = waterStats(grid);
  assert(st.wetCells === wet, `wetCells 应为 ${wet}，实际 ${st.wetCells}`);
  near(st.areaM2, wet * area, 1e-6, 'areaM2');
  near(st.meanDepth, sum / wet, 1e-6, 'meanDepth');
  near(st.maxDepth, maxD, 1e-6, 'maxDepth');
  near(st.maxDepth, LEVEL - TRENCH_BED1, 1e-3, 'maxDepth 应等于水位减最低河床');
  near(st.volume, sum * area, sum * area * 1e-9, 'volume');
  assert(Object.keys(st).sort().join(',') === 'areaM2,maxDepth,meanDepth,volume,wetCells', 'waterStats 字段不符');

  // 无水时全为 0
  initWater(grid, { mask: null, level: 0 });
  const dry = waterStats(grid);
  assert(
    dry.wetCells === 0 && dry.areaM2 === 0 && dry.meanDepth === 0 && dry.maxDepth === 0 && dry.volume === 0,
    `无水时统计应全为 0：${JSON.stringify(dry)}`
  );

  // 只有降水积水时：洼地有水，其余无水
  addRain(grid, 4);
  let wet2 = 0;
  let sum2 = 0;
  let max2 = 0;
  for (let i = 0; i < total; i++) {
    if (water.cap[i] > 0) {
      const d = Math.min(water.cap[i], 4);
      wet2++;
      sum2 += d;
      if (d > max2) max2 = d;
    }
  }
  const st2 = waterStats(grid);
  assert(st2.wetCells === wet2, `降水后 wetCells 应为 ${wet2}，实际 ${st2.wetCells}`);
  near(st2.meanDepth, sum2 / wet2, 1e-5, '降水后 meanDepth');
  near(st2.maxDepth, max2, 1e-5, '降水后 maxDepth');
  near(st2.volume, sum2 * area, sum2 * area * 1e-9, '降水后 volume');
});

// ---------------------------------------------------------------- 9. 两种栅格尺寸
check('N=129 与 N=257 都能算通；257 的 initWater 耗时', () => {
  for (const N of [129, 257]) {
    const { grid, mask } = build(N);
    const total = N * N;
    const h = grid.data;
    const mid = (N - 1) / 2;
    const cIdx = mid * N + mid;
    near(h[cIdx], BOWL_FLOOR, 1e-4, `N=${N} 碗底高程`);

    const t0 = performance.now();
    initWater(grid, { mask, level: 270 });
    const ms = performance.now() - t0;
    console.log(`     N=${N}（${total} 格）initWater 耗时 ${ms.toFixed(1)} ms`);

    assert(water.N === N, `water.N 应为 ${N}`);
    for (const key of ['mask', 'baseMask', 'rain', 'cap', 'surface']) {
      assert(water[key].length === total, `N=${N} 时 water.${key} 长度应为 ${total}，实际 ${water[key].length}`);
    }
    // 洼地：填平高程 600 m，cap = 600 − h；其余为 0
    let bowl = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const idx = j * N + i;
        const [x, y] = grid.toWorld(i, j);
        if (Math.hypot(x, y) < BOWL_R) {
          bowl++;
          near(water.cap[idx], PLATEAU - h[idx], 1e-3, `N=${N} 洼地格 (${i},${j}) 的 cap`);
        } else {
          assert(water.cap[idx] === 0, `N=${N} 非洼地格 (${i},${j}) 的 cap 应为 0，实际 ${water.cap[idx]}`);
        }
        if (mask[idx] === 1) assert(water.cap[idx] === 0, `N=${N} 河道格 (${i},${j}) 的 cap 应为 0`);
      }
    }
    assert(bowl > 100, `N=${N} 洼地格数太少：${bowl}`);
    near(water.cap[cIdx], PLATEAU - BOWL_FLOOR, 1e-3, `N=${N} 碗底 cap`);

    // 统计与复位在两种尺寸下都成立
    const st = waterStats(grid);
    let wet = 0;
    for (let i = 0; i < total; i++) if (mask[i] === 1 && 270 > h[i]) wet++;
    assert(st.wetCells === wet && wet > 0, `N=${N} 有水格数不对：${st.wetCells} / ${wet}`);
    addRain(grid, 5);
    assert(infiltrate() === true, `N=${N} 下渗一步后应仍有积水`);
    resetWater();
    for (let i = 0; i < total; i++) assert(water.rain[i] === 0, `N=${N} 复位后 rain 第 ${i} 格未清零`);
    assert(waterStats(grid).wetCells === wet, `N=${N} 复位后有水格数应回到 ${wet}`);
  }
  // 切换尺寸后数组按新的 N 重新分配：先 129 再 257
  const a = build(129);
  initWater(a.grid, { mask: a.mask, level: 270 });
  const cap129 = water.cap;
  const b = build(257);
  initWater(b.grid, { mask: b.mask, level: 270 });
  assert(water.N === 257 && water.cap.length === 257 * 257, '切到 257 后数组未按新尺寸重新分配');
  assert(water.cap !== cap129, '切到 257 后 cap 应重新分配');
});

// ---------------------------------------------------------------- 汇总
console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

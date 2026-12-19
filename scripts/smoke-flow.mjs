// smoke-flow.mjs —— C1 坡面水流浅水内核（flow.core.js）的 Node 自测。不依赖 DOM。
// 运行：node scripts/smoke-flow.mjs   通过时最后一行输出 ALL PASS
import {
  FLOW,
  MMH_TO_MS,
  createFlowState,
  stepFlow,
  stepFlowN,
  flowStats,
  flowCenterOfMass,
  upsampleFlow,
  sampleGridToBed,
  depthColor,
} from '../src/modules/flow.core.js';
import { makeGrid } from '../src/core.js';

let failed = 0;
let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`[ok] ${name}`);
  } catch (err) {
    failed++;
    console.log(`[FAIL] ${name}：${err && err.message ? err.message : err}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg}：期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}`);
}
function flatBed(n, z0 = 100) {
  return new Float64Array(n * n).fill(z0);
}

check('平平的床、不下雨：水深全 0，跑 10 步仍为 0', () => {
  const n = 8;
  const s = createFlowState({ n, dx: 31.25, z: flatBed(n), rainRate: 0, rainDuration: 0 });
  eq(flowStats(s).totalWater, 0, '初始无积水');
  stepFlowN(s, 10);
  const st = flowStats(s);
  eq(st.totalWater, 0, '不下雨 10 步后仍无积水');
  eq(st.wetCount, 0, '湿润格数 0');
  for (const v of s.h) if (v !== 0) throw new Error(`出现非零水深 ${v}`);
});

check('平平的床、下了 10 步雨：总水量 = rain_rate · dt · 步数 · 面积（相对误差 < 1e-6）', () => {
  const n = 8;
  const dx = 31.25;
  const rainRate = 60; // mm/h
  const s = createFlowState({ n, dx, z: flatBed(n), rainRate, rainDuration: 60, boundary: 'closed' });
  stepFlowN(s, 10);
  const st = flowStats(s);
  const dtSum = s.t; // 每步 dt 之和
  const expected = rainRate * MMH_TO_MS * dtSum * dx * dx * n * n;
  const rel = Math.abs(st.totalWater - expected) / expected;
  assert(rel < 1e-6, `总水量与理论值相对误差 ${rel}`);
  assert(Math.abs(st.cumOutflow) < 1e-15, '闭环且水平床不应有出流');
  assert(st.massRelErr < 1e-6, `守恒误差 ${st.massRelErr}`);
  eq(s.steps, 10, '步数');
  assert(s.lastDt <= FLOW.DT_CAP + 1e-12, `单步 dt 不超过封顶：${s.lastDt}`);
  // 水平床降雨均匀：各格水深相等
  const h0 = s.h[0];
  for (const v of s.h) assert(Math.abs(v - h0) < 1e-12, '水平床降雨后各格水深一致');
});

check('倾斜床面：水从高处向低处净迁移（质量重心沿坡向下）', () => {
  const n = 16;
  const z = new Float64Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) z[j * n + i] = 80 - (i / (n - 1)) * 60; // i 越大越低
  }
  // 干格阈值 1e-4 m：120 mm/h 下 15 s 雨量约 5e-4 m，超过阈值后才启流
  const s = createFlowState({ n, dx: 31.25, z, rainRate: 120, rainDuration: 15, manning: 0.04, boundary: 'closed' });
  stepFlowN(s, 320);
  const c0 = flowCenterOfMass(s);
  stepFlowN(s, 600);
  const c1 = flowCenterOfMass(s);
  assert(c1.weight > 0, '应当有水');
  assert(c1.x > c0.x + 0.05, `重心应沿坡向下（i 增大方向）：${c0.x.toFixed(3)} → ${c1.x.toFixed(3)}`);
});

check('无负水深、无 NaN；闭合边界总水量守恒', () => {
  const n = 12;
  const z = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) z[j * n + i] = 200 - i * 3 + Math.sin(j * 0.5) * 4;
  const s = createFlowState({ n, dx: 25, z, rainRate: 80, rainDuration: 6, manning: 0.035, boundary: 'closed' });
  stepFlowN(s, 150);
  const st = flowStats(s);
  eq(st.hasNaN, false, '无 NaN');
  assert(st.minDepth >= 0, `无负水深：最小 ${st.minDepth}`);
  for (const v of s.h) assert(Number.isFinite(v) && v >= 0, '每格水深有限且非负');
  assert(st.massRelErr < 1e-6, `闭环质量守恒误差 ${st.massRelErr}`);
  assert(Math.abs(st.cumOutflow) < 1e-15, '闭环出流为 0');
  assert(st.totalWater > 0, '下雨后应有水');
});

check('开放边界：水满即流走（总水量下降、累计出流 > 0 且守恒）', () => {
  const n = 10;
  const dx = 20;
  const s = createFlowState({ n, dx, z: flatBed(n), rainRate: 0, rainDuration: 0, boundary: 'open' });
  for (let k = 0; k < s.h.length; k++) s.h[k] = 0.02; // 初始均匀 2 cm 深
  const w0 = flowStats(s).totalWater;
  stepFlowN(s, 30);
  const st = flowStats(s);
  assert(st.cumOutflow > 0, `开放边界应有出流：${st.cumOutflow}`);
  assert(st.totalWater < w0 - 1e-9, `总水量应下降：${w0} → ${st.totalWater}`);
  // 守恒：当前水量 + 累计出流 = 初始水量
  const rel = Math.abs(st.totalWater + st.cumOutflow - w0) / w0;
  assert(rel < 1e-6, `开放边界守恒误差 ${rel}`);
});

check('入渗：时步入渗量与守恒（线性库）', () => {
  const n = 6;
  const s = createFlowState({ n, dx: 10, z: flatBed(n), rainRate: 50, rainDuration: 5, infil: 20, boundary: 'closed' });
  stepFlowN(s, 40);
  const st = flowStats(s);
  assert(st.cumInfil > 0, `累计入渗应 > 0：${st.cumInfil}`);
  assert(st.massRelErr < 1e-6, `带入渗守恒误差 ${st.massRelErr}`);
  assert(st.cumRain > st.totalWater, '部分降雨入渗后水量小于累计降雨');
});

check('upsampleFlow / sampleGridToBed / depthColor 基础行为', () => {
  const n = 4;
  const h = new Float64Array(16);
  h.fill(0.5);
  const up = upsampleFlow(h, n, 9);
  assert(up instanceof Float32Array, '升采样结果为 Float32Array');
  eq(up.length, 81, '升采样长度为 N²');
  for (const v of up) assert(Math.abs(v - 0.5) < 1e-6, '常值场升采样仍为常值');
  const same = upsampleFlow(h, 4, 4);
  eq(same[0], 0.5, '同尺寸直接拷贝');

  const grid = makeGrid({ heightAt: (x, y) => 100 + 200 * x + 50 * y, N: 33, smooth: false });
  const bed = sampleGridToBed(grid, 16);
  eq(bed.n, 16, '降采样边长');
  eq(bed.z.length, 256, '降采样长度');
  assert(bed.dx > 0, `dx 为正：${bed.dx}`);
  assert(Math.abs(bed.dx - (grid.cellM * (grid.N - 1)) / 16) < 1e-9, 'dx 保持计算域边长');
  let zMin = Infinity;
  let zMax = -Infinity;
  for (const v of bed.z) {
    assert(Number.isFinite(v), '床面高程有限');
    if (v < zMin) zMin = v;
    if (v > zMax) zMax = v;
  }
  assert(zMax - zMin > 300, `床面高程范围合理：${zMin}..${zMax}`);

  const c0 = depthColor(-1);
  const c1 = depthColor(2);
  eq(c0.join(','), '232,242,252', '深度色带下界');
  eq(c1.join(','), '198,58,46', '深度色带上界');
});

check('第一步 dt 的计算与封顶：水深不大时 dt = 0.05', () => {
  const n = 4;
  const s = createFlowState({ n, dx: 31.25, z: flatBed(n), rainRate: 30, rainDuration: 10 });
  const dt = stepFlow(s);
  assert(dt <= FLOW.DT_CAP + 1e-12 && dt > 0, `dt=${dt}`);
  eq(dt, FLOW.DT_CAP, '浅水时步长由封顶决定');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

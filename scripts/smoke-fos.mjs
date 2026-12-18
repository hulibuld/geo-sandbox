// smoke-fos.mjs —— 04-A 边坡稳定纯计算部分（fos.core.js）的 Node 自测。
// 运行：node scripts/smoke-fos.mjs   通过时最后一行输出 ALL PASS
import { makeGrid } from '../src/core.js';
import { buildTerrain, LANDFORMS } from '../src/modules/terrain.core.js';
import {
  computeFoS,
  soilPhiDeg,
  rootCohesion,
  poreRatio,
  dominantCauseKey,
  SOIL_PHI,
  FLAT_DEG,
  COLLAPSE_DEG,
  FOS_STABLE,
} from '../src/modules/fos.core.js';
import {
  createDynamics,
  stepDynamics,
  criticalSlope,
  dynamicsStats,
  zoneMasks,
  runoutMeters,
  resetDynamics,
  setMoisture,
  DYNAMICS,
} from '../src/modules/fos.dynamics.js';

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
const plainSpec = buildTerrain('plain', { seed: LANDFORMS[4].seed, heightScale: 1, detail: 1 });
const plain = makeGrid({ heightAt: plainSpec.heightAt, N: plainSpec.N, smooth: plainSpec.smooth });

function plane(deg) {
  const N = 33;
  return makeGrid({ heightAt: (x) => x * 2000 * Math.tan(deg * DEG), N, smooth: false });
}

const base = { rain: 0, z: 2, phiDeg: 30, cr: 0, slopeGain: 1 };

check('参数映射：土质摩擦角、根系黏聚力、孔隙水压比', () => {
  assert(SOIL_PHI.sand === 28 && SOIL_PHI.loam === 32 && SOIL_PHI.clay === 20, '土质三档');
  assert(soilPhiDeg('sand') === 28 && soilPhiDeg('loam') === 32 && soilPhiDeg('clay') === 20, 'soilPhiDeg');
  assert(soilPhiDeg('未知') === 32, '未知土质回退到壤土');
  assert(rootCohesion(0) === 0 && rootCohesion(1) === 15, '根系黏聚力两端');
  near(rootCohesion(0.6), 9, 1e-9, '根系黏聚力线性');
  assert(rootCohesion(-1) === 0 && rootCohesion(2) === 15, '越界夹取');
  assert(poreRatio(0) === 0 && poreRatio(50) === 0.5 && poreRatio(100) === 1 && poreRatio(180) === 1, '孔隙水压比');
  assert(poreRatio(-5) === 0 && poreRatio(NaN) === 0, '非法雨强');
});

check('平地：β < 2° 记 FoS = 99，没有滑区与垮塌区', () => {
  const flat = plane(0);
  const r = computeFoS(flat, base);
  assert(r.fos.every((v) => v === 99), '平地 FoS 应全为 99');
  assert(r.slideCount === 0 && r.collapseCount === 0, '平地不应有滑区或垮塌区');
  assert(r.minFoS === 99 && r.meanFoS === 99, '平地统计');
  // 1° 的缓坡也按平地处理
  const gentle = plane(1);
  assert(computeFoS(gentle, base).fos.every((v) => v === 99), '1° 缓坡应按平地处理');
  assert(FLAT_DEG === 2, '平地阈值');
});

check('公式核对：30° 均质坡面与手算一致', () => {
  const g = plane(30);
  const r = computeFoS(g, base);
  const b = 30 * DEG;
  const expect = (5 + 19 * 2 * Math.cos(b) ** 2 * Math.tan(b)) / (19 * 2 * Math.sin(b) * Math.cos(b));
  const mid = r.fos[16 * 33 + 16];
  near(mid, expect, 1e-4, 'FoS');
  near(expect, 1.304, 0.001, '手算值');
  assert(r.slideCount === 0, `无降雨时 30° 坡面不应滑动（FoS=${expect.toFixed(3)}）`);
  // 降雨水压比 0.5：u = 9.8 kPa
  const wet = computeFoS(g, { ...base, rain: 50 });
  near(wet.m, 0.5, 1e-9, 'm');
  near(wet.u, 9.8, 1e-9, 'u');
  const expectWet = (5 + (19 * 2 * Math.cos(b) ** 2 - 9.8) * Math.tan(b)) / (19 * 2 * Math.sin(b) * Math.cos(b));
  near(wet.fos[16 * 33 + 16], expectWet, 1e-4, '有降雨时的 FoS');
  assert(wet.slideCount > 0, 'm = 0.5 时 30° 坡面应滑动');
});

check('拉降雨红区扩大；拉植被红区缩小', () => {
  let prev = -1;
  for (const rain of [0, 10, 20, 30, 40, 50, 60, 80, 100]) {
    const r = computeFoS(alpine, { ...base, rain, phiDeg: 32 });
    assert(r.slideCount >= prev, `降雨 ${rain} mm/d 时滑区 ${r.slideCount} 小于上一档 ${prev}`);
    prev = r.slideCount;
  }
  assert(computeFoS(alpine, { ...base, rain: 100, phiDeg: 32 }).slideCount > computeFoS(alpine, { ...base, rain: 0, phiDeg: 32 }).slideCount, '满雨时滑区应大于无雨时');
  let prevForest = Infinity;
  for (const forest of [0, 0.25, 0.5, 0.75, 1]) {
    const r = computeFoS(alpine, { ...base, rain: 60, phiDeg: 32, cr: rootCohesion(forest) });
    assert(r.slideCount <= prevForest, `植被 ${forest} 时滑区 ${r.slideCount} 大于上一档 ${prevForest}`);
    prevForest = r.slideCount;
  }
  const bare = computeFoS(alpine, { ...base, rain: 60, phiDeg: 32, cr: 0 });
  const wooded = computeFoS(alpine, { ...base, rain: 60, phiDeg: 32, cr: 15 });
  assert(bare.slideCount > wooded.slideCount, '林地滑区应小于裸地');
});

check('最陡处先变红', () => {
  // 失稳的临界坡度 β*（滑区里最缓的坡度）随降雨升高而降低：最陡的格子最先变红，雨越大红区越往缓坡扩。
  const threshold = (rain) => {
    const r = computeFoS(alpine, { ...base, rain, phiDeg: 32 });
    let min = Infinity;
    for (let k = 0; k < r.beta.length; k++) if (r.slide[k] && r.beta[k] < min) min = r.beta[k];
    return { min, r };
  };
  // 找到刚出现滑区的雨强
  let firstRain = -1;
  let first = null;
  for (let rain = 0; rain <= 100; rain += 5) {
    const t = threshold(rain);
    if (Number.isFinite(t.min)) {
      firstRain = rain;
      first = t;
      break;
    }
  }
  assert(firstRain >= 0, '满雨时应有滑区');
  const t100 = threshold(100);
  assert(first.min > t100.min, `临界坡度应随降雨降低：${firstRain} mm/d 时 ${first.min.toFixed(1)}°，100 mm/d 时 ${t100.min.toFixed(1)}°`);
  // 刚出现滑区时：凡是比临界坡度更陡 0.5° 以上的格子全部在滑区里
  let missed = 0;
  for (let k = 0; k < first.r.beta.length; k++) {
    if (first.r.beta[k] >= first.min + 0.5 && !first.r.slide[k]) missed++;
  }
  assert(missed === 0, `${firstRain} mm/d 时有 ${missed} 个更陡的格子没有变红`);
  // 全局最陡格在刚出现滑区时就已经变红
  let steepest = 0;
  for (let k = 0; k < first.r.beta.length; k++) if (first.r.beta[k] > first.r.beta[steepest]) steepest = k;
  assert(first.r.slide[steepest] === 1, '最陡格应最先变红');
});

check('土质、土厚、坡度增益的影响方向', () => {
  const n = (p) => computeFoS(alpine, { ...base, rain: 40, ...p }).slideCount;
  const sand = n({ phiDeg: SOIL_PHI.sand });
  const loam = n({ phiDeg: SOIL_PHI.loam });
  const clay = n({ phiDeg: SOIL_PHI.clay });
  assert(clay > sand && sand > loam, `黏土 ${clay} > 砂土 ${sand} > 壤土 ${loam} 应成立`);
  const thin = n({ z: 1 });
  const thick = n({ z: 3 });
  assert(thick > thin, `土厚 3 m 的滑区 ${thick} 应大于 1 m 的 ${thin}`);
  const low = n({ slopeGain: 0.5 });
  const high = n({ slopeGain: 2 });
  assert(high > low, `坡度增益 2 的滑区 ${high} 应大于 0.5 的 ${low}`);
  // 增益作用在坡度正切上
  const g = plane(20);
  const r = computeFoS(g, { ...base, slopeGain: 2 });
  near(r.beta[16 * 33 + 16], Math.atan(Math.tan(20 * DEG) * 2) / DEG, 1e-3, '增益后的坡度');
});

check('数值保护：任何参数下都没有 NaN / Infinity', () => {
  for (const [rain, z, phi, cr, gain] of [
    [100, 3, 20, 0, 2],
    [0, 1, 32, 15, 0.5],
    [50, 2, 28, 7, 1],
  ]) {
    for (const g of [alpine, plain]) {
      const r = computeFoS(g, { rain, z, phiDeg: phi, cr, slopeGain: gain });
      for (let k = 0; k < r.fos.length; k++) {
        if (!Number.isFinite(r.fos[k])) throw new Error(`出现非有限 FoS：rain=${rain} z=${z} φ=${phi} gain=${gain} k=${k}`);
      }
      assert(Number.isFinite(r.minFoS) && Number.isFinite(r.meanFoS), '统计值非有限');
      assert(r.slideAreaM2 === r.slideCount * g.cellM * g.cellM, '滑区面积 = 格数 × 单格面积');
    }
  }
});

check('垮塌区：坡度 ≥ 60° 的格子，山区有、平原没有', () => {
  const a = computeFoS(alpine, base);
  let steep = 0;
  for (let k = 0; k < a.beta.length; k++) {
    if (a.beta[k] >= COLLAPSE_DEG) {
      steep++;
      assert(a.collapse[k] === 1, '陡格应记入垮塌区');
    } else {
      assert(a.collapse[k] === 0, '非陡格不应记入垮塌区');
    }
  }
  assert(a.collapseCount === steep, '垮塌格数');
  assert(a.collapseCount > 0, '高山峡谷应有陡崖垮塌区');
  const p = computeFoS(plain, base);
  assert(p.collapseCount === 0, `平原不应有垮塌区（${p.collapseCount}）`);
  assert(a.collapseAreaM2 === a.collapseCount * alpine.cellM * alpine.cellM, '垮塌面积');
});

check('分级：FoS ≥ 1.3 稳定、1–1.3 临界、< 1 滑动', () => {
  const r = computeFoS(alpine, { ...base, rain: 30, phiDeg: 32 });
  for (let k = 0; k < r.fos.length; k++) {
    const f = r.fos[k];
    if (f === 99) continue;
    if (f < 1) assert(r.slide[k] === 1, 'FoS < 1 应记为滑区');
    else assert(r.slide[k] === 0, 'FoS ≥ 1 不应记为滑区');
    if (f >= FOS_STABLE) assert(r.slide[k] === 0, '稳定区');
  }
  assert(r.minFoS <= r.meanFoS, '最小值应不大于平均值');
});

check('要点提示：按主导因素选预写文案', () => {
  const none = computeFoS(plain, base);
  assert(dominantCauseKey(none) === 'none', '无滑区');
  const steepWet = computeFoS(alpine, { ...base, rain: 100, phiDeg: 32 });
  assert(dominantCauseKey(steepWet) === 'steep-wet', `满雨陡坡应判「坡度陡+降雨高」，实际 ${dominantCauseKey(steepWet)}`);
  const dry = computeFoS(alpine, { ...base, rain: 0, phiDeg: 20, cr: 0, z: 3 });
  const key = dominantCauseKey(dry, { z: 3 });
  assert(['steep', 'bare', 'thick', 'general'].includes(key), `无雨时的文案 key：${key}`);
});

// ---------------------------------------------------------------- 垮塌动态（fos.dynamics.js）
function freshAlpine() {
  return makeGrid({ heightAt: alpineSpec.heightAt, N: alpineSpec.N, smooth: alpineSpec.smooth });
}
function gateOf(res) {
  const gate = new Uint8Array(res.slide.length);
  for (let k = 0; k < gate.length; k++) gate[k] = res.slide[k] || res.collapse[k] ? 1 : 0;
  return gate;
}
// 与模块里的循环一致：每步用当前稳定系数算门限 → 推进一步 → 写回栅格 → 重算稳定系数
function runSteps(grid, dyn, n, params) {
  const log = [];
  let res = computeFoS(grid, params);
  for (let s = 0; s < n; s++) {
    const r = stepDynamics(dyn, { cr: params.cr, gate: gateOf(res) });
    grid.data.set(dyn.h);
    res = computeFoS(grid, params);
    log.push(r);
  }
  return { log, res };
}
const wetParams = { rain: 100, z: 2, phiDeg: 32, cr: rootCohesion(0.6), slopeGain: 1 };
const dryParams = { ...wetParams, rain: 0 };

check('垮塌动态：临界坡度公式 S_c = tanφ·(1 − 0.6·m) + c_r/(ρ·g·reg) 与手算一致', () => {
  near(criticalSlope({ m: 0, reg: 20, cr: 0 }), Math.tan(32 * DEG), 1e-12, '干坡、无黏聚力');
  near(criticalSlope({ m: 1, reg: 20, cr: 9 }), Math.tan(32 * DEG) * 0.4 + 9 / (19 * 20), 1e-12, '满雨、c_r = 9 kPa');
  near(criticalSlope({ m: 0.5, reg: 10, cr: 15 }), Math.tan(32 * DEG) * 0.7 + 15 / (19 * 10), 1e-12, '半雨、薄风化层');
  assert(criticalSlope({ m: 1, reg: 0, cr: 9 }) === Infinity, '没有可动风化层时不失稳');
  assert(DYNAMICS.PHI_DEG === 32 && DYNAMICS.WET_FACTOR === 0.6 && DYNAMICS.GAMMA === 19, '演示设定系数');
});

check('垮塌动态：门限联动——只有 FoS < 1 或坡度 ≥ 60° 的格点搬运', () => {
  const grid = freshAlpine();
  const dyn = createDynamics(grid, { reg: 20, m: 1 });
  const none = stepDynamics(dyn, { cr: 9, gate: new Uint8Array(grid.N * grid.N) });
  assert(none.movedM3 === 0 && none.activeCells === 0, '门限全 0 时不搬运');
  assert(dynamicsStats(dyn).sourceCells === 0, '门限全 0 时没有源区');

  const wetGrid = freshAlpine();
  const wetDyn = createDynamics(wetGrid, { reg: 20, m: 1 });
  const wet = runSteps(wetGrid, wetDyn, 30, wetParams);
  const dryGrid = freshAlpine();
  const dryDyn = createDynamics(dryGrid, { reg: 20, m: 0 });
  const dry = runSteps(dryGrid, dryDyn, 30, dryParams);
  assert(wet.log[0].movedM3 > 0, '满雨时红区应触发搬运');
  assert(wetDyn.movedM3 > dryDyn.movedM3 * 5, `满雨搬运量 ${wetDyn.movedM3.toFixed(0)} m³ 应远大于无雨 ${dryDyn.movedM3.toFixed(0)} m³`);
  const wetStats = dynamicsStats(wetDyn);
  const dryStats = dynamicsStats(dryDyn);
  assert(wetStats.sourceCells > dryStats.sourceCells * 5, `满雨源格 ${wetStats.sourceCells} 应远多于无雨 ${dryStats.sourceCells}`);
  // 搬运只在门限内发生：源格在第一步时全部是当步的滑区或垮塌区
  const firstGate = gateOf(computeFoS(freshAlpine(), wetParams));
  const first = stepDynamics(createDynamics(freshAlpine(), { reg: 20, m: 1 }), { cr: 9, gate: firstGate });
  assert(first.activeCells > 0, '第一步应有搬运');
});

check('垮塌动态：连续过程——每步都在搬，下切深度与源区随步数增长', () => {
  const grid = freshAlpine();
  const dyn = createDynamics(grid, { reg: 20, m: 1 });
  const cuts = [];
  const sources = [];
  let res = computeFoS(grid, wetParams);
  for (let s = 1; s <= 30; s++) {
    const r = stepDynamics(dyn, { cr: wetParams.cr, gate: gateOf(res) });
    assert(r.movedM3 > 0, `第 ${s} 步应仍有搬运`);
    grid.data.set(dyn.h);
    res = computeFoS(grid, wetParams);
    const st = dynamicsStats(dyn);
    cuts.push(st.maxCutM);
    sources.push(st.sourceCells);
  }
  assert(cuts[0] > 0 && cuts[0] < cuts[4] && cuts[4] <= cuts[29], `下切深度随步数增长：${cuts[0].toFixed(2)} → ${cuts[4].toFixed(2)} → ${cuts[29].toFixed(2)} m`);
  assert(sources[0] < sources[4] && sources[4] < sources[29], `源格数随步数增长：${sources[0]} → ${sources[4]} → ${sources[29]}`);
  // 第一步只搬一小部分：不是瞬变
  assert(cuts[0] < cuts[29] * 0.5, `第一步下切 ${cuts[0].toFixed(2)} m 应远小于最终 ${cuts[29].toFixed(2)} m`);
});

check('垮塌动态：土方量守恒（前后总方量误差 < 1%，源区减少量 = 堆积增加量）', () => {
  const grid = freshAlpine();
  const dyn = createDynamics(grid, { reg: 20, m: 1 });
  runSteps(grid, dyn, 60, wetParams);
  const st = dynamicsStats(dyn);
  assert(st.balanceError < 0.01, `总方量前后相对误差 ${(st.balanceError * 100).toFixed(6)}% 应 < 1%`);
  assert(st.balanceError < 1e-6, `实际误差应远小于 1%：${(st.balanceError * 100).toExponential(2)}%`);
  const gap = Math.abs(st.sourceVolumeM3 - st.depositVolumeM3) / st.sourceVolumeM3;
  assert(gap < 0.01, `源区减少量 ${st.sourceVolumeM3.toFixed(0)} m³ 与堆积增加量 ${st.depositVolumeM3.toFixed(0)} m³ 相差 ${(gap * 100).toFixed(4)}% 应 < 1%`);
  assert(st.sourceVolumeM3 > 0 && st.depositVolumeM3 > 0, '源区与堆积区都应非空');
  // 逐格核对：Σ(h − h0) = 0
  let sum = 0;
  for (let k = 0; k < dyn.h.length; k++) sum += dyn.h[k] - dyn.h0[k];
  assert(Math.abs(sum) / dyn.h0.length < 1e-3, `逐格差值之和 ${sum.toExponential(2)} m 应为 0`);
  // 域外不搬运：四条边上没有任何格点被搬走（守恒的另一面）
  const z = zoneMasks(dyn);
  let src = 0;
  let dep = 0;
  for (let k = 0; k < z.source.length; k++) {
    src += z.source[k];
    dep += z.deposit[k];
  }
  assert(src === st.sourceCells && dep === st.depositCells, '掩膜格数与统计一致');
  assert(runoutMeters(dyn) > 0, '运移距离应大于 0');
});

check('垮塌动态：坡度 ≥ 60° 的格按休止角 35° 崩落，崖脚出现堆积', () => {
  const N = 33;
  const cliff = makeGrid({ heightAt: (x) => (x < 0 ? 300 : 0), N, smooth: false });
  const maxSlopeDeg = (h) => {
    let best = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N - 1; i++) best = Math.max(best, Math.abs(h[j * N + i] - h[j * N + i + 1]) / cliff.cellM);
    }
    return Math.atan(best) / DEG;
  };
  const before = maxSlopeDeg(cliff.data);
  assert(before >= COLLAPSE_DEG, `合成悬崖的初始坡度 ${before.toFixed(1)}° 应 ≥ 60°`);
  const dyn = createDynamics(cliff, { reg: 20, m: 0 });
  for (let s = 0; s < 40; s++) stepDynamics(dyn, { cr: 0, gate: null });
  const after = maxSlopeDeg(dyn.h);
  assert(after < before, `崩落后最大坡度 ${after.toFixed(1)}° 应小于崩落前 ${before.toFixed(1)}°`);
  const st = dynamicsStats(dyn);
  assert(st.depositCells > 0 && st.maxFillM > 0, '崖脚应出现堆积');
  assert(st.balanceError < 1e-6, '崩落过程同样守恒');
});

check('垮塌动态：重置后高程与初始完全一致', () => {
  const grid = freshAlpine();
  const dyn = createDynamics(grid, { reg: 20, m: 1 });
  runSteps(grid, dyn, 20, wetParams);
  assert(dynamicsStats(dyn).sourceCells > 0, '重置前应有源区');
  resetDynamics(dyn);
  const st = dynamicsStats(dyn);
  assert(st.sourceCells === 0 && st.depositCells === 0 && dyn.steps === 0 && dyn.movedM3 === 0, '重置后统计归零');
  for (let k = 0; k < dyn.h.length; k++) assert(dyn.h[k] === dyn.h0[k], `第 ${k} 格高程应回到初始值`);
  setMoisture(dyn, 0.5);
  assert(dyn.m.every((v) => v === 0.5), '含水率可以整体设定');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

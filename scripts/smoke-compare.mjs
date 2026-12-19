// smoke-compare.mjs —— B1 同条件基线对比内核（compare.core.js）的 Node 自测。
// 运行：node scripts/smoke-compare.mjs   通过时最后一行输出 ALL PASS
import { makeGrid } from '../src/core.js';
import {
  COMPARE_MODULES,
  supportsCompare,
  gridFingerprint,
  collectMetrics,
  captureBaseline,
  diffMetric,
} from '../src/modules/compare.core.js';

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
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg}：期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}`);
}

const grid = makeGrid({ heightAt: (x, y) => 200 + 400 * x + 150 * y, N: 33, smooth: false });
const grid2 = makeGrid({ heightAt: (x, y) => 200 + 400 * x + 150 * y + 1, N: 33, smooth: false });

function freshState() {
  return {
    weather: { rain: 30, t0: 20, windDirDeg: 0, windSpeed: 5 },
    cover: { forest: 0.6, grass: 0.1, built: 0.1, water: 0.05 },
    hazard: { z: 2, soil: 'loam', slopeGain: 1, reg: 20 },
    debris: { dM: 0.05, C: 0.5, sourceOverride: null },
    heat: { a: 5, b: 2, c: 3 },
    terrain: { type: 'test', coloring: 'elevation', edit: new Float32Array(8), erosion: [1, 2, 3] },
    view: { paper: 'atlas', sheet: 'A3', lightAz: 315, lightInt: 1 },
  };
}

check('模块白名单：四个模块支持，其余返回空数组且不抛错', () => {
  eq(COMPARE_MODULES.join(','), 'fos,debris,weather,heat', '支持对比的模块清单');
  assert(supportsCompare('fos') && supportsCompare('debris') && supportsCompare('weather') && supportsCompare('heat'), '四个模块都在');
  assert(!supportsCompare('terrain-lab') && !supportsCompare('rainlab') && !supportsCompare('nope'), '其余模块不支持');
  const st = freshState();
  eq(collectMetrics(st, grid, 'terrain-lab').length, 0, '不支持的模块返回空数组');
  eq(collectMetrics(st, grid, 'nope').length, 0, '未知模块返回空数组');
  eq(diffMetric([], [], 'nope').length, 0, 'diffMetric 对不支持模块返回空数组');
  eq(diffMetric(null, null, 'heat').length, 0, 'diffMetric 基线缺失返回空数组');
  eq(collectMetrics(st, null, 'heat').length, 0, '没有栅格时返回空数组');
});

check('栅格指纹：同栅格稳定、改一格就变、格式为 8 位十六进制', () => {
  const a = gridFingerprint(grid);
  const b = gridFingerprint(grid);
  const c = gridFingerprint(grid2);
  assert(/^[0-9a-f]{8}$/.test(a), `指纹格式：${a}`);
  eq(a, b, '同一栅格两次指纹一致');
  assert(a !== c, `不同栅格指纹不同：${a} / ${c}`);
  eq(gridFingerprint(null), '00000000', '空栅格给占位指纹');
});

check('四个模块都能取到指标，id 与单位齐全', () => {
  const st = freshState();
  const ids = [];
  for (const mod of COMPARE_MODULES) {
    const ms = collectMetrics(st, grid, mod);
    assert(ms.length > 0, `${mod} 应当至少有一项指标`);
    for (const m of ms) {
      assert(typeof m.id === 'string' && m.id, `${mod} 指标缺 id`);
      assert(typeof m.labelKey === 'string' && m.labelKey.startsWith('compare.metric.'), `${mod} 指标缺 labelKey`);
      assert(Number.isFinite(m.value), `${mod} 指标 ${m.id} 不是有限数`);
      assert(typeof m.unit === 'string', `${mod} 指标 ${m.id} 缺单位字段`);
      ids.push(m.id);
    }
  }
  eq(ids.join(','), 'fos.minFoS,fos.slideArea,fos.collapseCount,debris.start,debris.channel,weather.precipWindward,weather.precipLeeward,weather.foehnMax,weather.tempRange,heat.meanT,heat.tempRange', '全部指标 id 顺序');
});

check('captureBaseline 深拷贝：之后改 state 不影响基线，且去掉 edit / erosion', () => {
  const st = freshState();
  const base = captureBaseline(st, grid, 'heat');
  eq(base.moduleId, 'heat', '记录模块');
  eq(base.gridHash, gridFingerprint(grid), '记录栅格指纹');
  eq(base.metrics.length, 2, '基线带两项热岛指标');
  st.cover.built = 0.5;
  st.weather.t0 = 35;
  eq(base.state.cover.built, 0.1, '基线里的 cover.built 不被后续修改影响');
  eq(base.state.weather.t0, 20, '基线里的 weather.t0 不被后续修改影响');
  assert(!('edit' in base.state.terrain), '基线里的 terrain 不含 edit');
  assert(!('erosion' in base.state.terrain), '基线里的 terrain 不含 erosion');
  eq(base.state.terrain.coloring, 'elevation', 'terrain 的其余键保留');
  assert(JSON.parse(JSON.stringify(base.state)) !== null, '基线 state 可再序列化');
});

check('diffMetric：同名指标对齐，delta = 当前 − 基线', () => {
  const st = freshState();
  const base = captureBaseline(st, grid, 'fos');
  const before = collectMetrics(st, grid, 'fos');
  eq(before.length, base.metrics.length, '前后指标数一致');
  st.hazard.z = 3;
  st.weather.rain = 80;
  const cur = collectMetrics(st, grid, 'fos');
  const d = diffMetric(base.metrics, cur, 'fos');
  eq(d.length, 3, '三项指标都有对照');
  for (const row of d) {
    assert(Math.abs(row.delta - (row.cur - row.base)) < 1e-12, `${row.id} 的差值等于当前减基线`);
  }
  const minRow = d.find((r) => r.id === 'fos.minFoS');
  assert(minRow.cur < minRow.base, '雨大土层厚后最少滑动面系数下降');
  assert(minRow.delta < 0, '差值记为负');
});

check('热岛对照：只改 built，平均地表温度出现差值、极差不变', () => {
  const st = freshState();
  const base = captureBaseline(st, grid, 'heat');
  st.cover.built = 0.35;
  const cur = collectMetrics(st, grid, 'heat');
  const d = diffMetric(base.metrics, cur, 'heat');
  const mean = d.find((r) => r.id === 'heat.meanT');
  const range = d.find((r) => r.id === 'heat.tempRange');
  assert(mean.delta > 0, `built 增大后平均地表温度上升：${mean.delta}`);
  assert(diffMetric(base.metrics, cur, 'heat').length === 2, '热岛两项指标都有对照');
  eq(range.delta, 0, '温度极差不变');
  eq(d.length, base.metrics.length, '行数一致');
});

check('Weather / Debris 对照同样跟着参数变化', () => {
  const st = freshState();
  const cone = makeGrid({ heightAt: (x, y) => 2500 * (1 - Math.hypot(x, y)), N: 33, smooth: false });
  const wb = captureBaseline(st, cone, 'weather');
  st.weather.rain = 80;
  const wd = diffMetric(wb.metrics, collectMetrics(st, cone, 'weather'), 'weather');
  const wRow = wd.find((r) => r.id === 'weather.precipWindward');
  assert(wRow.cur > wRow.base, `雨强增大后迎风坡平均降水上升：${wRow.base} → ${wRow.cur}`);

  const db = captureBaseline(st, grid, 'debris');
  st.weather.rain = 0;
  const dd = diffMetric(db.metrics, collectMetrics(st, grid, 'debris'), 'debris');
  assert(dd.length === 2, '泥石流两项指标对上');
  const startRow = dd.find((r) => r.id === 'debris.start');
  assert(startRow.delta <= 0, '雨强降为零后达到四条件的起动格数不增');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

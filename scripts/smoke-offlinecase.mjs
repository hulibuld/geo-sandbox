// smoke-offlinecase.mjs —— C3 外部算例包与参考输出对照（offlinecase.core.js）的 Node 自测。
// 运行：node scripts/smoke-offlinecase.mjs   通过时最后一行输出 ALL PASS
import { buildCaseBundle, validateReference, compareWithLocal, REFERENCE_PRODUCER } from '../src/modules/offlinecase.core.js';
import { createFlowState, stepFlowN } from '../src/modules/flow.core.js';
import { REFERENCE_CASE, REFERENCE_CASE_SETUP } from '../src/data/reference-case.js';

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

check('导出对象字段齐全且可 JSON 序列化', () => {
  const n = 4;
  const z = new Array(n * n).fill(0).map((_, k) => 100 + k * 0.5);
  const rain = [
    { t: 0, mmH: 80 },
    { t: 20, mmH: 0 },
  ];
  const landcover = new Array(n * n).fill(0).map((_, k) => k % 4);
  const bundle = buildCaseBundle({
    n,
    dx: 31.25,
    z,
    rain,
    manning: 0.04,
    duration: 20,
    boundary: 'open',
    landcover,
    caseId: 'unit-test',
  });
  const c = bundle.caseJson;
  for (const key of ['version', 'caseId', 'n', 'dx', 'manning', 'duration', 'boundary', 'rain', 'z']) {
    assert(key in c, `case.json 缺字段 ${key}`);
  }
  eq(c.n, n, 'n');
  eq(c.dx, 31.25, 'dx');
  eq(c.boundary, 'open', '边界');
  eq(c.z.length, n * n, '高程数组长度');
  eq(c.rain.length, 2, '雨强序列长度');
  assert(c.rain[0].t === 0 && c.rain[0].mmH === 80, '雨强序列首项');
  const text = JSON.stringify(c);
  const back = JSON.parse(text);
  eq(back.caseId, 'unit-test', 'JSON 往返 caseId');
  eq(back.z.length, n * n, 'JSON 往返高程长度');
  eq(bundle.files.map((f) => f.name).join('|'), 'case.json|rain.csv|landcover.txt|README.txt', '四个文件齐全');
  for (const f of bundle.files) assert(typeof f.text === 'string' && f.text.length > 0, `${f.name} 内容非空`);
  assert(bundle.rainCsv.startsWith('time_s,rain_mm_h\n'), 'rain.csv 表头');
  assert(bundle.rainCsv.includes('0,80') && bundle.rainCsv.includes('20,0'), 'rain.csv 数据行');
  const lc = bundle.landcoverTxt.trim().split('\n');
  eq(lc.length, n * n, 'landcover.txt 每行一个整数码');
  assert(/^[0-3]$/.test(lc[1]), `landcover 码合法：${lc[1]}`);
  for (const key of ['version', 'caseId', 'n', 'dx', 'manning', 'duration', 'boundary', 'rain', 'z']) {
    assert(bundle.readmeTxt.includes(key), `README 解释字段 ${key}`);
  }
  assert(bundle.readmeTxt.includes('landcover.txt') && bundle.readmeTxt.includes('rain.csv'), 'README 提及各文件');
  assert(!/https?:\/\//.test(bundle.readmeTxt), 'README 不出现网址');
  assert(!/https?:\/\//.test(text), 'case.json 不出现网址');
});

check('buildCaseBundle 对错尺寸高程抛错', () => {
  let threw = false;
  try {
    buildCaseBundle({ n: 4, dx: 10, z: new Array(9).fill(0), rain: [] });
  } catch (err) {
    threw = true;
  }
  assert(threw, '高程长度不是 n×n 时应抛错');
});

check('内置示意档案校验通过，标注示意、producedBy 正确', () => {
  const res = validateReference(REFERENCE_CASE);
  assert(res.ok, `内置档案应通过校验：${res.reason || ''}`);
  const c = res.case;
  eq(c.producedBy, REFERENCE_PRODUCER, 'producedBy');
  assert(c.producedBy === 'offline-reference', 'producedBy 字面量');
  eq(c.n, 32, '内置档案 N=32');
  assert(c.times.length === 2 && c.depth.length === 2, '内置档案两帧');
  assert(c.note.includes('示意'), 'note 标注示意');
  assert(c.depth[0].length === 32 * 32 && c.depth[1].length === 32 * 32, '每帧长度为 n×n');
  // 也接受 JSON 文本形式
  const fromText = validateReference(JSON.stringify(REFERENCE_CASE));
  assert(fromText.ok, 'JSON 文本形式应通过校验');
});

check('内置档案与本地同一 CPU 算例帧做差：最大差 ≤ 1e-6（同源）', () => {
  const res = validateReference(REFERENCE_CASE);
  assert(res.ok, '内置档案通过校验');
  const ref = res.case;
  const setup = REFERENCE_CASE_SETUP;
  const s = createFlowState({
    n: setup.n,
    dx: setup.dx,
    z: setup.z,
    rainRate: setup.rainRate,
    rainDuration: setup.rainDuration,
    manning: setup.manning,
    infil: setup.infil,
    boundary: setup.boundary,
  });
  let cur = 0;
  for (let f = 0; f < ref.times.length; f++) {
    stepFlowN(s, setup.steps[f] - cur);
    cur = setup.steps[f];
    const diff = compareWithLocal(s.h, ref.depth[f]);
    assert(diff.maxDepthDiff <= 1e-6, `第 ${f} 帧最大差 ${diff.maxDepthDiff} 应 ≤ 1e-6`);
    assert(diff.rms <= 1e-6, `第 ${f} 帧 RMS ${diff.rms} 应 ≤ 1e-6`);
    eq(diff.wetAreaLocal, diff.wetAreaRef, `第 ${f} 帧湿润格数一致`);
    // 帧内确有水深，不是全 0 的空档
    let mx = 0;
    for (const v of s.h) if (v > mx) mx = v;
    assert(mx > 1e-4, `第 ${f} 帧应有水（最大水深 ${mx}）`);
  }
});

check('错尺寸 / 缺字段被拒（ok:false 且带 reason）', () => {
  const base = () => JSON.parse(JSON.stringify(REFERENCE_CASE));
  const cases = [
    ['非 JSON 文本', '{bad json'],
    ['缺 caseId', (() => { const o = base(); delete o.caseId; return o; })()],
    ['producedBy 不对', (() => { const o = base(); o.producedBy = 'other'; return o; })()],
    ['n 非法', (() => { const o = base(); o.n = 1; return o; })()],
    ['dx 非法', (() => { const o = base(); o.dx = 0; return o; })()],
    ['缺 times', (() => { const o = base(); delete o.times; return o; })()],
    ['times 与 depth 帧数不一致', (() => { const o = base(); o.times = [0, 1, 2]; return o; })()],
    ['depth 帧尺寸不对', (() => { const o = base(); o.depth[0] = o.depth[0].slice(0, 10); return o; })()],
    ['depth 负数', (() => { const o = base(); o.depth[0][0] = -1; return o; })()],
    ['顶层不是对象', [1, 2, 3]],
  ];
  for (const [name, input] of cases) {
    const r = validateReference(input);
    assert(r.ok === false, `${name} 应被拒`);
    assert(typeof r.reason === 'string' && r.reason.length > 0, `${name} 应给出 reason`);
  }
});

check('compareWithLocal 指标：同帧全 0、改一格能看到差值、湿润格数正确', () => {
  const n = 4;
  const a = new Float64Array(n * n);
  a[5] = 0.01;
  a[6] = 0.00005; // 低于湿润阈值
  const same = compareWithLocal(a, Float64Array.from(a));
  eq(same.maxDepthDiff, 0, '同帧最大差');
  eq(same.meanDepthDiff, 0, '同帧平均差');
  eq(same.rms, 0, '同帧 RMS');
  eq(same.wetAreaLocal, 1, '湿润格数（阈值 1e-4）');
  eq(same.wetAreaRef, 1, '参考湿润格数');
  const b = Float64Array.from(a);
  b[5] = 0.02;
  b[9] = 0.0002;
  const diff = compareWithLocal(a, b);
  assert(Math.abs(diff.maxDepthDiff - 0.01) < 1e-12, `最大差 ${diff.maxDepthDiff}`);
  assert(diff.meanDepthDiff > 0, '平均差 > 0');
  assert(diff.rms > 0, 'RMS > 0');
  eq(diff.wetAreaLocal, 1, '本地湿润格数');
  eq(diff.wetAreaRef, 2, '参考湿润格数');
  let threw = false;
  try {
    compareWithLocal([1, 2], [1, 2, 3]);
  } catch (err) {
    threw = true;
  }
  assert(threw, '长度不一致应抛错');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

// smoke-worldsource.mjs —— B2 世界源管线（worldsource.core.js）的 Node 自测。
// 运行：node scripts/smoke-worldsource.mjs   通过时最后一行输出 ALL PASS
import { makeGrid, setWorldMetersPerUnit } from '../src/core.js';
import { buildTerrain } from '../src/modules/terrain.core.js';
import { canonicalSpec, specHash, specJson, buildWorld, quantizeHeight, dequantizeHeight } from '../src/modules/worldsource.core.js';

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
function sameData(a, b) {
  if (a.length !== b.length) return false;
  for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false;
  return true;
}

const specAlpine = { type: 'alpine', seed: 11, heightScale: 1, detail: 1 };
const specDune = { type: 'dune', seed: 71, heightScale: 1, detail: 1, duneKind: 'barchan', windDeg: 0, duneA: 25, duneShow: 90 };

check('buildWorld：同 spec 两次逐格相等，改 seed 不等', () => {
  const a = buildWorld(specAlpine);
  const b = buildWorld(specAlpine);
  eq(a.N, b.N, 'N 一致');
  eq(a.metersPerUnit, b.metersPerUnit, '每单位米数一致');
  eq(a.data.length, b.data.length, '栅格长度一致');
  assert(sameData(a.data, b.data), '同 spec 两次逐格相等');
  const c = buildWorld({ ...specAlpine, seed: 12 });
  assert(!sameData(a.data, c.data), '改 seed 后栅格不同');
});

check('canonicalSpec：键按字典序、去掉 edit / erosion / 展示项', () => {
  const st = {
    terrain: {
      type: 'dune',
      seed: 71,
      heightScale: 1,
      detail: 1,
      duneKind: 'barchan',
      windDeg: 0,
      duneA: 25,
      duneShow: 90,
      ve: 1.6,
      wire: false,
      coloring: 'elevation',
      edit: { version: 1, key: 'x', N: 33, data: new Float32Array(1) },
      erosion: [1, 2, 3],
    },
  };
  const spec = canonicalSpec(st);
  const keys = Object.keys(spec);
  eq(keys.join(','), keys.slice().sort().join(','), '键按字典序');
  assert(!('edit' in spec) && !('erosion' in spec) && !('ve' in spec) && !('wire' in spec) && !('coloring' in spec), '展示项与 edit / erosion 被去掉');
  eq(spec.type, 'dune', 'type 保留');
  eq(specJson(spec), JSON.stringify(spec), 'specJson 与规范对象一致');
});

check('specHash：稳定且随 spec 变化；键顺序不同不影响哈希', () => {
  const h1 = specHash(specDune);
  const h2 = specHash({ ...specDune });
  assert(/^[0-9a-f]{8}$/.test(h1), `哈希格式：${h1}`);
  eq(h1, h2, '同 spec 哈希稳定');
  assert(h1 !== specHash({ ...specDune, seed: 72 }), '改 seed 哈希变化');
  const reordered = {};
  for (const k of Object.keys(specDune).reverse()) reordered[k] = specDune[k];
  eq(specHash(reordered), h1, '键顺序不同哈希一致');
});

check('与 terrain.core.js 现有构造链逐格相等（多个地貌 + N 规则）', () => {
  for (const spec of [
    specAlpine,
    specDune,
    { type: 'coast', seed: 41, heightScale: 1, detail: 1 },
    { type: 'terrace', seed: 67, heightScale: 1, detail: 1 },
    { type: 'plain', seed: 53, heightScale: 1, detail: 1 },
  ]) {
    const w = buildWorld(spec);
    const terr = buildTerrain(spec.type, spec, null);
    const g = makeGrid({ heightAt: terr.heightAt, N: terr.N, smooth: !!terr.smooth });
    eq(w.N, g.N, `${spec.type} 的 N`);
    eq(w.N, terr.N, `${spec.type} 的 N 与构造器一致`);
    eq(w.metersPerUnit, g.metersPerUnit, `${spec.type} 的每单位米数`);
    eq(w.cellM, g.cellM, `${spec.type} 的单格间距`);
    eq(w.min, g.min, `${spec.type} 的最低高程`);
    eq(w.max, g.max, `${spec.type} 的最高高程`);
    assert(sameData(w.data, g.data), `${spec.type} 逐格相等`);
  }
  eq(buildWorld(specDune).N, 257, '沙丘用 257 栅格');
  eq(buildWorld(specAlpine).N, 129, '高山峡谷用 129 栅格');
});

check('不读全局 METERS_PER_UNIT：把它改成别的值结果仍一致', () => {
  const before = buildWorld(specDune);
  setWorldMetersPerUnit(999);
  try {
    const after = buildWorld(specDune);
    eq(after.metersPerUnit, before.metersPerUnit, '每单位米数不受全局值影响');
    assert(sameData(after.data, before.data), '栅格逐格不受全局值影响');
  } finally {
    setWorldMetersPerUnit(2000);
  }
});

check('高程量化 / 逆变换往返误差 ≤ 1 个量化步', () => {
  const w = buildWorld(specAlpine);
  const values = quantizeHeight(w);
  assert(values instanceof Uint16Array, '量化输出 Uint16Array');
  for (const v of values) assert(v >= 0 && v <= 65535, '量化值在 0–65535');
  const back = dequantizeHeight(values, w.min, w.max);
  const step = (w.max - w.min) / 65535;
  for (let k = 0; k < w.data.length; k++) {
    assert(Math.abs(back[k] - w.data[k]) <= step, `第 ${k} 格逆变换误差超过一个量化步`);
  }
  const flat = { N: 3, data: new Float32Array([5, 5, 5, 5, 5, 5, 5, 5, 5]), min: 5, max: 5 };
  const q = quantizeHeight(flat);
  eq(q.every((v) => v === 0), true, 'min = max 时量化全 0');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

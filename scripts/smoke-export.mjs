// smoke-export.mjs —— B2 导出链路（png.core.js / svg.core.js / 世界 JSON 往返）的 Node 自测。
// 运行：node scripts/smoke-export.mjs   通过时最后一行输出 ALL PASS
import { encodeGray16, decodeGray16, crc32, adler32 } from '../src/modules/png.core.js';
import { buildWorld, canonicalSpec, specHash, quantizeHeight, dequantizeHeight } from '../src/modules/worldsource.core.js';
import { contoursToSvg, autoLevels } from '../src/modules/svg.core.js';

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
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

check('校验和：crc32 与 adler32 已知向量', () => {
  const enc = (s) => new TextEncoder().encode(s);
  eq(crc32(enc('123456789')), 0xcbf43926, 'CRC32("123456789")');
  eq(adler32(enc('Wikipedia')), 0x11e60398, 'Adler32("Wikipedia")');
});

check('encodeGray16：签名、IHDR、每块 CRC 正确', () => {
  const width = 4;
  const height = 3;
  const values = Uint16Array.from([0, 1, 255, 256, 257, 1000, 65534, 65535, 12345, 54321, 32768, 42]);
  const png = encodeGray16({ width, height, values });
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i++) eq(png[i], sig[i], `签名第 ${i} 字节`);
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  eq(dv.getUint32(8, false), 13, 'IHDR 长度 13');
  eq(String.fromCharCode(png[12], png[13], png[14], png[15]), 'IHDR', '第一块类型 IHDR');
  eq(dv.getUint32(16, false), width, 'IHDR width');
  eq(dv.getUint32(20, false), height, 'IHDR height');
  eq(png[24], 16, 'bitDepth=16');
  eq(png[25], 0, 'colorType=0');
  eq(png[26], 0, 'compression=0');
  eq(png[27], 0, 'filter=0');
  eq(png[28], 0, 'interlace=0');
  // 逐块检查 CRC
  let off = 8;
  const seen = [];
  while (off + 8 <= png.length) {
    const len = dv.getUint32(off, false);
    const type = String.fromCharCode(png[off + 4], png[off + 5], png[off + 6], png[off + 7]);
    const dataStart = off + 8;
    const crcPos = dataStart + len;
    const stored = dv.getUint32(crcPos, false);
    const calc = crc32(png.subarray(off + 4, crcPos));
    eq(stored, calc, `${type} 块 CRC`);
    seen.push(type);
    off = crcPos + 4;
  }
  eq(seen.join(','), 'IHDR,IDAT,IEND', '块顺序 IHDR, IDAT, IEND');
});

check('decodeGray16：16 位值无损往返（含跨多个存储块）', () => {
  const width = 300;
  const height = 200;
  const values = new Uint16Array(width * height);
  for (let k = 0; k < values.length; k++) values[k] = (k * 7919) & 0xffff;
  const png = encodeGray16({ width, height, values });
  const back = decodeGray16(png);
  eq(back.width, width, '解出的宽');
  eq(back.height, height, '解出的高');
  eq(back.values.length, values.length, '解出的像素数');
  for (let k = 0; k < values.length; k++) if (back.values[k] !== values[k]) throw new Error(`第 ${k} 个样本不一致：${back.values[k]} vs ${values[k]}`);
});

check('decodeGray16：坏签名 / 坏 CRC 被拒绝', () => {
  const values = Uint16Array.from([1, 2, 3, 4]);
  const png = encodeGray16({ width: 2, height: 2, values });
  const badSig = png.slice();
  badSig[0] = 0;
  let threw = false;
  try {
    decodeGray16(badSig);
  } catch (e) {
    threw = true;
  }
  assert(threw, '坏签名应报错');
  const badCrc = png.slice();
  badCrc[png.length - 5] ^= 0xff; // 改 IDAT 数据 / CRC 的邻近字节
  let threw2 = false;
  try {
    decodeGray16(badCrc);
  } catch (e) {
    threw2 = true;
  }
  assert(threw2, '坏块应报错');
});

check('同 spec 两次导出字节完全相同（PNG 与 SVG）', () => {
  const spec = { type: 'alpine', seed: 11, heightScale: 1, detail: 1 };
  const a = buildWorld(spec);
  const b = buildWorld(spec);
  const qa = quantizeHeight(a);
  const qb = quantizeHeight(b);
  const pa = encodeGray16({ width: a.N, height: a.N, values: qa });
  const pb = encodeGray16({ width: b.N, height: b.N, values: qb });
  assert(sameBytes(pa, pb), '同 spec 两次 PNG 字节完全相同');
  const sa = contoursToSvg(a);
  const sb = contoursToSvg(b);
  eq(sa, sb, '同 spec 两次 SVG 字符串完全相同');
  assert(sa.includes('<svg') && sa.includes('<path'), 'SVG 至少含 <svg 与一条 <path');
  assert(sa.includes('xmlns="http://www.w3.org/2000/svg"'), 'SVG 命名空间');
});

check('等高线 SVG：等高线层数合理、坐标落在 viewBox 内', () => {
  const g = buildWorld({ type: 'alpine', seed: 11, heightScale: 1, detail: 1 });
  const lv = autoLevels(g, 10);
  assert(lv.length >= 3 && lv.length <= 16, `自动层数：${lv.length}`);
  const svg = contoursToSvg(g, lv);
  const paths = (svg.match(/<path /g) || []).length;
  assert(paths >= 1 && paths <= lv.length, `path 条数：${paths}`);
  const nums = svg.match(/M (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g) || [];
  assert(nums.length > 0, '至少有坐标');
  const N = g.N;
  for (const m of nums.slice(0, 200)) {
    const [, xs, ys] = /M (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/.exec(m);
    const x = Number(xs);
    const y = Number(ys);
    assert(x >= -0.01 && x <= N - 0.99 && y >= -0.01 && y <= N - 0.99, `坐标越界：${x},${y}`);
  }
});

check('高度图逆变换往返误差 ≤ 1 个量化步（与 PNG 往返一致）', () => {
  const g = buildWorld({ type: 'dune', seed: 71, heightScale: 1, detail: 1, duneKind: 'barchan', windDeg: 0, duneA: 25, duneShow: 90 });
  const values = quantizeHeight(g);
  const png = encodeGray16({ width: g.N, height: g.N, values });
  const decoded = decodeGray16(png);
  for (let k = 0; k < values.length; k++) if (decoded.values[k] !== values[k]) throw new Error(`PNG 往返样本不一致：${k}`);
  const back = dequantizeHeight(decoded.values, g.min, g.max);
  const step = (g.max - g.min) / 65535;
  for (let k = 0; k < g.data.length; k++) {
    assert(Math.abs(back[k] - g.data[k]) <= step, `第 ${k} 格逆变换误差超限`);
  }
});

check('世界 JSON 往返：导出 → 解析 → 重新导入字段一致', () => {
  const state = { terrain: { type: 'alpine', seed: 11, heightScale: 1, detail: 1, ve: 1.6, wire: false, coloring: 'elevation', edit: { version: 1, key: 'k', N: 2, data: new Float32Array(4) } } };
  const spec = canonicalSpec(state);
  const g = buildWorld(spec);
  const hash = specHash(spec);
  const params = {};
  for (const k of Object.keys(spec)) if (k !== 'type') params[k] = spec[k];
  const doc = { app: 'geo-sandbox', formatVersion: 2, kind: 'world', type: spec.type, seed: Number(spec.seed), params, heightmap: { N: g.N, min: g.min, max: g.max, file: `geo-world-${hash}.png` } };
  const parsed = JSON.parse(JSON.stringify(doc));
  eq(parsed.app, 'geo-sandbox', 'app');
  eq(parsed.formatVersion, 2, 'formatVersion');
  eq(parsed.kind, 'world', 'kind');
  eq(parsed.type, 'alpine', 'type');
  eq(parsed.seed, 11, 'seed');
  eq(parsed.params.heightScale, 1, 'params.heightScale');
  eq(parsed.heightmap.N, g.N, 'heightmap.N');
  eq(parsed.heightmap.min, g.min, 'heightmap.min');
  eq(parsed.heightmap.max, g.max, 'heightmap.max');
  assert(parsed.heightmap.file === `geo-world-${hash}.png`, 'heightmap.file 带 specHash');
  const rebuilt = buildWorld({ type: parsed.type, ...parsed.params });
  assert(rebuilt.N === g.N && rebuilt.data[0] === g.data[0] && rebuilt.data[g.data.length - 1] === g.data[g.data.length - 1], '由导入 JSON 重建的世界与导出前一致');
  assert(!JSON.stringify(doc).includes('http'), '世界 JSON 不含任何网址');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

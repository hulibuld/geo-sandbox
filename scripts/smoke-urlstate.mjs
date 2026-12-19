// smoke-urlstate.mjs —— B3 URL 状态 v2 与工程包（urlstate.core.js）的 Node 自测。
// 运行：node scripts/smoke-urlstate.mjs   通过时最后一行输出 ALL PASS
import {
  URL_VERSION,
  encodeUrlState,
  decodeUrlState,
  parseUrlPayload,
  migrateV1,
  shareState,
  buildUrlPayload,
  serializeProject,
  parseProject,
  bytesToBase64Url,
  base64UrlToBytes,
} from '../src/modules/urlstate.core.js';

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
function deepEq(a, b, msg) {
  const sa = JSON.stringify(sortDeep(a));
  const sb = JSON.stringify(sortDeep(b));
  if (sa !== sb) throw new Error(`${msg}：期望 ${String(sb).slice(0, 160)}，实际 ${String(sa).slice(0, 160)}`);
}
function sortDeep(v) {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = sortDeep(v[k]);
    return out;
  }
  return v;
}

function freshState() {
  return {
    terrain: {
      type: 'alpine',
      seed: 11,
      heightScale: 1,
      detail: 1,
      ve: 1.6,
      wire: false,
      coloring: 'elevation',
      edit: { version: 1, key: 'alpine|11|1|1||||', N: 2, data: new Float32Array([0, 1, 2, 3]) },
      erosion: { key: 'alpine|11|1|1||||', N: 2, data: new Float32Array([0.1, 0.2, 0.3, 0.4]) },
    },
    weather: { rain: 35, t0: 21, windDirDeg: 90, windSpeed: 8 },
    cover: { forest: 0.5, grass: 0.2, built: 0.2, water: 0.05 },
    hazard: { z: 2, soil: 'loam', slopeGain: 1, reg: 20 },
    debris: { dM: 0.05, C: 0.5, sourceOverride: null },
    heat: { a: 5, b: 2, c: 3 },
    lab: { source: 'A', years: 20, seed: 2024, window: 'full', alpha: 0.8, estimator: 'ols', split: 'demo' },
    ui: { view: '3d', ab: { a: [-0.6, -0.5], b: [0.6, 0.5] } },
    view: { paper: 'atlas', sheet: 'A3', lightAz: 315, lightInt: 1, autoRotate: false, bloom: false, fog: 0.3, dust: 0, xray: false, labels: true },
    tiles: { N: 4, codes: [0, 1, 2, 3] },
  };
}
const settings = { quality: 'default', view: '3d', fps: 'off', colorblind: 'on', locale: 'zh-CN', theme: 'auto', motion: 'auto', wheel: 'zoom' };

check('URL_VERSION 为 2；base64url 逐字节往返', () => {
  eq(URL_VERSION, 2, 'URL_VERSION');
  const bytes = Uint8Array.from([0, 1, 2, 250, 251, 252, 253, 254, 255, 128, 127]);
  const code = bytesToBase64Url(bytes);
  assert(/^[A-Za-z0-9_-]+$/.test(code), `base64url 字符集：${code}`);
  deepEq(Array.from(base64UrlToBytes(code)), Array.from(bytes), '解码后字节一致');
  let threw = false;
  try {
    base64UrlToBytes('@@@非法@@@');
  } catch (e) {
    threw = true;
  }
  assert(threw, '非法字符应报错');
});

check('encodeUrlState → decodeUrlState 往返：v=2、state 与设置等价', () => {
  const st = freshState();
  const code = encodeUrlState(st, settings);
  assert(/^[A-Za-z0-9_-]+$/.test(code), '编码结果是 base64url');
  const back = decodeUrlState(code);
  eq(back.ok, true, '解码成功');
  eq(back.v, 2, '版本为 2');
  eq(back.migrated, undefined, '不是旧格式迁移');
  const want = JSON.parse(JSON.stringify(st));
  delete want.terrain.edit;
  delete want.terrain.erosion;
  delete want.tiles;
  deepEq(back.state, want, '读回的 state 去掉 edit / erosion / tiles 后等价');
  deepEq(back.settings, settings, '设置往返一致');
  assert(!JSON.stringify(back.state).includes('"edit"'), '不带 edit');
  assert(!JSON.stringify(back.state).includes('"erosion"'), '不带 erosion');
  assert(!JSON.stringify(back.state).includes('"tiles"'), '不带 tiles');
});

check('v2 payload 结构：v / kind 正确；恶意混入 edit / erosion 也会被去掉；未知字段忽略', () => {
  const st = freshState();
  const payload = buildUrlPayload(st, settings);
  eq(payload.v, 2, 'payload.v');
  eq(payload.kind, 'urlstate', 'payload.kind');
  const dirty = JSON.parse(JSON.stringify(payload));
  dirty.state.terrain.edit = { version: 1, key: 'k', N: 2, data: [1, 2, 3, 4] };
  dirty.state.terrain.erosion = [1, 2];
  dirty.state.tiles = { codes: [1] };
  dirty.extra = 'ignored';
  const parsed = parseUrlPayload(dirty);
  eq(parsed.ok, true, '带多余字段仍可解析');
  assert(!('edit' in parsed.state.terrain) && !('erosion' in parsed.state.terrain), 'edit / erosion 被去掉');
  assert(!('tiles' in parsed.state), 'tiles 被去掉');
  assert(!('extra' in parsed), '未知字段忽略');
});

check('旧 v1 payload 迁移：嵌套 state 与平铺两种形状都能迁移', () => {
  const legacyNested = {
    app: 'geo-sandbox',
    version: 1,
    state: { terrain: { type: 'alpine', seed: 5150, ve: 1.6 }, weather: { rain: 20 } },
    settings: { quality: 'default' },
  };
  const m = migrateV1(legacyNested);
  assert(m !== null, '嵌套形状迁移成功');
  eq(m.v, 2, '迁移结果标 v2');
  eq(m.state.terrain.seed, 5150, '保留 state');
  eq(m.settings.quality, 'default', '保留设置');

  const flat = { terrain: { type: 'dune', seed: 71 }, weather: { rain: 0 }, settings: { quality: 'high' } };
  const m2 = migrateV1(flat);
  assert(m2 !== null, '平铺形状迁移成功');
  eq(m2.state.terrain.type, 'dune', '平铺的 terrain 进入 state');
  eq(m2.settings.quality, 'high', '平铺的 settings 保留');

  eq(migrateV1(null), null, 'null 拒绝');
  eq(migrateV1({ app: '别的应用', state: { terrain: {} } }), null, '别的应用拒绝');

  const code = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(legacyNested)));
  const decoded = decodeUrlState(code);
  eq(decoded.ok, true, '旧链接解码成功');
  eq(decoded.v, 1, '标成旧版本迁移');
  eq(decoded.migrated, true, 'migrated 标记');
  eq(decoded.state.terrain.seed, 5150, '旧链接的 state 恢复');
});

check('坏输入：乱码、版本不对、state 非对象、超大伪 payload 都返回 ok:false 不崩', () => {
  for (const bad of ['', 'abc', '@@@不是编码@@@', bytesToBase64Url(new TextEncoder().encode('{'))]) {
    const r = decodeUrlState(bad);
    eq(r.ok, false, `bad 输入应失败：${bad.slice(0, 12)}`);
    eq(r.reason, 'bad', 'reason=bad');
  }
  const enc = (obj) => bytesToBase64Url(new TextEncoder().encode(JSON.stringify(obj)));
  eq(decodeUrlState(enc({ v: 3, state: {} })).ok, false, 'v=3 拒绝');
  eq(decodeUrlState(enc({ v: 2, kind: 'urlstate', state: [] })).ok, false, 'state 为数组拒绝');
  eq(decodeUrlState(enc({ v: 2, kind: 'urlstate', state: null })).ok, false, 'state 为 null 拒绝');
  eq(decodeUrlState(enc({ v: 2, kind: 'urlstate' })).ok, false, '缺 state 拒绝');
  const huge = 'A'.repeat(200000);
  const r = decodeUrlState(huge);
  eq(r.ok, false, '超大噪声不崩');
  eq(r.reason, 'bad', '超大噪声返回 bad');
});

check('工程包：序列化 / 解析往返一致，保留 shaping 修正层与 tiles', () => {
  const st = freshState();
  const doc = serializeProject(st, settings, 1700000000000);
  eq(doc.app, 'geo-sandbox', 'app');
  eq(doc.formatVersion, 2, 'formatVersion');
  eq(doc.kind, 'project', 'kind');
  eq(doc.savedAt, 1700000000000, 'savedAt');
  assert(Array.isArray(doc.state.terrain.edit.data), '修正层 data 转成普通数组');
  deepEq(doc.state.tiles, st.tiles, 'tiles 保留');
  const text = JSON.stringify(doc);
  const parsed = parseProject(text);
  eq(parsed.ok, true, '解析成功');
  deepEq(parsed.state, JSON.parse(JSON.stringify(doc.state)), 'state 字段一致（edit 为数组）');
  deepEq(parsed.state.terrain.edit.data, [0, 1, 2, 3], '修正层数值保留');
  deepEq(parsed.settings, settings, 'settings 一致');
  eq(parsed.savedAt, 1700000000000, 'savedAt 保留');
  const restoredEdit = new Float32Array(parsed.state.terrain.edit.data);
  deepEq(Array.from(restoredEdit), [0, 1, 2, 3], '修正层可还原回 Float32Array');
});

check('工程包拒绝：错版本、缺 state、null、非对象、坏 JSON 都返回 ok:false', () => {
  const bads = [
    null,
    'not json',
    '[]',
    {},
    { app: 'geo-sandbox', formatVersion: 1, state: {} },
    { app: 'geo-sandbox', formatVersion: 2 },
    { app: 'geo-sandbox', formatVersion: 2, state: null },
    { app: 'geo-sandbox', formatVersion: 2, state: [] },
    { app: 'geo-sandbox', formatVersion: 2, kind: 'world', state: {} },
    { app: 'other', formatVersion: 2, state: {} },
  ];
  for (const bad of bads) {
    const r = parseProject(bad);
    eq(r.ok, false, `应拒绝：${JSON.stringify(bad)}`);
  }
  eq(parseProject(JSON.stringify({ app: 'geo-sandbox', formatVersion: 2, kind: 'project', state: { terrain: {} }, settings: {} })).ok, true, '合法工程包通过');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

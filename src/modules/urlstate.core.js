// urlstate.core.js —— URL 状态 v2（base64url JSON）与工程包（Project Bundle）的纯函数内核。
// 约束：纯函数，不碰 DOM、不碰 three、不发起网络请求；Node 与浏览器都能跑（不用 Buffer）。
export const URL_VERSION = 2;
const APP = 'geo-sandbox';
const FORMAT_VERSION = 2;

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64_MAP = (() => {
  const m = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64.length; i++) m[B64.charCodeAt(i)] = i;
  return m;
})();

export function bytesToBase64Url(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[b0 >>> 2];
    out += B64[((b0 & 3) << 4) | (b1 >>> 4)];
    if (i + 1 < bytes.length) out += B64[((b1 & 15) << 2) | (b2 >>> 6)];
    if (i + 2 < bytes.length) out += B64[b2 & 63];
  }
  return out;
}

export function base64UrlToBytes(code) {
  if (typeof code !== 'string') throw new Error('base64url 必须是字符串');
  const len = code.length;
  if (len % 4 === 1) throw new Error('base64url 长度不合法');
  const outLen = Math.floor((len * 3) / 4);
  const out = new Uint8Array(outLen);
  let o = 0;
  for (let i = 0; i < len; i += 4) {
    const c0 = code.charCodeAt(i);
    const c1 = code.charCodeAt(i + 1);
    const c2 = i + 2 < len ? code.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < len ? code.charCodeAt(i + 3) : -1;
    const v0 = c0 < 128 ? B64_MAP[c0] : -1;
    const v1 = c1 < 128 ? B64_MAP[c1] : -1;
    const v2 = c2 < 0 ? -2 : c2 < 128 ? B64_MAP[c2] : -1;
    const v3 = c3 < 0 ? -2 : c3 < 128 ? B64_MAP[c3] : -1;
    if (v0 < 0 || v1 < 0 || v2 === -1 || v3 === -1) throw new Error('base64url 含非法字符');
    out[o++] = (v0 << 2) | (v1 >>> 4);
    if (v2 >= 0) out[o++] = ((v1 & 15) << 4) | (v2 >>> 2);
    if (v3 >= 0) out[o++] = ((v2 & 3) << 6) | v3;
  }
  return out.subarray(0, o);
}

const utf8Encode = (str) => new TextEncoder().encode(str);
const utf8Decode = (bytes) => new TextDecoder().decode(bytes);

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// 分享口径的 state 深拷贝：去掉高程修正层 edit 与侵蚀下切量 erosion（以及瓦片涂改 tiles），类型化数组转普通数组
export function shareState(state) {
  const src = isPlain(state) ? state : {};
  return JSON.parse(
    JSON.stringify(src, function replacer(k, v) {
      if (k === 'edit' && this === src.terrain && v) return undefined;
      if (k === 'erosion' && this === src.terrain && v) return undefined;
      if (k === 'tiles' && this === src && v) return undefined;
      return ArrayBuffer.isView(v) ? Array.from(v) : v;
    }),
  );
}

function cleanSettings(settings) {
  if (!isPlain(settings)) return {};
  const out = {};
  for (const k of Object.keys(settings)) out[k] = settings[k];
  return out;
}

// 组装 v2 payload：{ v:2, kind:'urlstate', state, settings }
export function buildUrlPayload(state, settings) {
  return { v: URL_VERSION, kind: 'urlstate', state: shareState(state), settings: cleanSettings(settings) };
}

// encodeUrlState(state, settings?) → base64url 字符串（UTF-8 JSON 编码）
export function encodeUrlState(state, settings) {
  return bytesToBase64Url(utf8Encode(JSON.stringify(buildUrlPayload(state, settings))));
}

// migrateV1(plain)：旧平铺 payload → { v:2, state, settings }
// 兼容两种旧形状：{ app, version, state:{…}, settings } 与直接把 state 键（terrain / weather / …）摊平的形状。
export function migrateV1(plain) {
  if (!isPlain(plain)) return null;
  if (plain.app !== undefined && plain.app !== APP) return null; // 不是本应用写的旧 payload
  let rawState = null;
  if (isPlain(plain.state)) rawState = plain.state;
  else {
    const flat = {};
    const KEYS = ['terrain', 'weather', 'cover', 'hazard', 'debris', 'heat', 'lab', 'ui', 'view', 'contour', 'flow', 'marks', 'profile', 'settings'];
    for (const k of KEYS) {
      if (k !== 'settings' && plain[k] !== undefined) flat[k] = plain[k];
    }
    if (Object.keys(flat).length) rawState = flat;
  }
  if (!isPlain(rawState)) return null;
  return {
    v: URL_VERSION,
    state: shareState(rawState),
    settings: cleanSettings(plain.settings),
  };
}

// parseUrlPayload(data)：解析已经是对象的 payload（v2 或旧格式）→ { ok, v, state, settings } | { ok:false, reason }
export function parseUrlPayload(data) {
  if (!isPlain(data)) return { ok: false, reason: 'bad' };
  if (data.v === undefined) {
    const migrated = migrateV1(data);
    if (!migrated) return { ok: false, reason: 'bad' };
    return { ok: true, v: 1, state: migrated.state, settings: migrated.settings, migrated: true };
  }
  if (data.v !== URL_VERSION) return { ok: false, reason: 'bad' };
  if (data.kind != null && data.kind !== 'urlstate') return { ok: false, reason: 'bad' };
  if (!isPlain(data.state)) return { ok: false, reason: 'bad' };
  // 未知字段忽略；state 深拷贝并去掉 edit / erosion / tiles
  let state;
  try {
    state = shareState(data.state);
  } catch (e) {
    return { ok: false, reason: 'bad' };
  }
  return { ok: true, v: URL_VERSION, state, settings: cleanSettings(data.settings) };
}

// decodeUrlState(code) → { ok:true, v, state, settings } | { ok:false, reason:'bad' }
export function decodeUrlState(code) {
  try {
    if (typeof code !== 'string' || !code) return { ok: false, reason: 'bad' };
    if (code.length > 4 * 1024 * 1024) return { ok: false, reason: 'bad' };
    const json = utf8Decode(base64UrlToBytes(code));
    return parseUrlPayload(JSON.parse(json));
  } catch (e) {
    return { ok: false, reason: 'bad' };
  }
}

// ------------------------------------------------------------ 工程包（Project Bundle）
// 内容：{ app:'geo-sandbox', formatVersion:2, kind:'project', savedAt, state, settings }
// 与分享口径不同：保留 terrain.edit（修正层）与 tiles 涂改；类型化数组成普通数组（还原时再转 Float32Array）。
export function serializeProject(state, settings, savedAt) {
  const src = isPlain(state) ? state : {};
  const snap = JSON.parse(
    JSON.stringify(src, function replacer(k, v) {
      return ArrayBuffer.isView(v) ? Array.from(v) : v;
    }),
  );
  return {
    app: APP,
    formatVersion: FORMAT_VERSION,
    kind: 'project',
    savedAt: Number.isFinite(Number(savedAt)) ? Number(savedAt) : Date.now(),
    state: snap,
    settings: cleanSettings(settings),
  };
}

// parseProject(input) → { ok:true, state, settings, savedAt } | { ok:false, reason }
// input 可以是 JSON 文本或已解析对象；app / formatVersion / state 不对、null、非对象一律拒绝。
export function parseProject(input) {
  let data = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input);
    } catch (e) {
      return { ok: false, reason: 'bad' };
    }
  }
  if (!isPlain(data)) return { ok: false, reason: 'bad' };
  if (data.app !== APP || data.formatVersion !== FORMAT_VERSION) return { ok: false, reason: 'bad' };
  if (data.kind != null && data.kind !== 'project') return { ok: false, reason: 'bad' };
  if (!isPlain(data.state)) return { ok: false, reason: 'bad' };
  return {
    ok: true,
    state: data.state,
    settings: cleanSettings(data.settings),
    savedAt: Number(data.savedAt) || 0,
  };
}

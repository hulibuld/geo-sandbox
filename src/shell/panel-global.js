// shell/panel-global.js —— 外壳固定的「显示」分组：纸面 / 幅面 / 着色 / 线框 / 光照 / 雾 / 尘埃 / 导出截图 / 收藏与方案库。
// 这个分组不属于任何模块：永远排在面板最上面，模块切换时不清除；语言切换后由 refresh() 重建文字。
import { t, getLocale, registerMessages } from './i18n.js';
import { settingsSnapshot } from './settings.js';
import { skyState } from './render/atmosphere.js';
import { subscribe } from '../core.js';
import { terrain } from './state.js';
import { dict as compareDict } from '../modules/compare.i18n.js';
import { captureBaseline, collectMetrics, diffMetric, gridFingerprint, supportsCompare } from '../modules/compare.core.js';
import { canonicalSpec, specHash, quantizeHeight } from '../modules/worldsource.core.js';
import { encodeGray16 } from '../modules/png.core.js';
import { contoursToSvg } from '../modules/svg.core.js';
import { encodeUrlState, decodeUrlState, buildUrlPayload, parseUrlPayload, serializeProject, parseProject } from '../modules/urlstate.core.js';

registerMessages('compare', compareDict);

const STORE_KEY = 'geo-sandbox.schemes';
const SECTION_KEY = 'display'; // 记展开状态用的键，不随语言变
const FILE_APP = 'geo-sandbox'; // 导出文件与分享链接里的应用标识
const FILE_VERSION = 1;
const SHARE_PREFIX = '#s='; // 分享链接把状态写进地址栏的片段里
const SESSION_KEY = 'geo-sandbox.share.session'; // 本标签页的会话存档：调整记在 sessionStorage 里（标签页关掉即失效），刷新时按它恢复
const TERRAIN_NUM_KEYS = ['seed', 'heightScale', 'detail', 've', 'duneA', 'duneShow', 'windDeg'];

function readSchemes() {
  try {
    const list = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]');
    if (!Array.isArray(list)) return [];
    return list.filter((s) => s && typeof s === 'object' && typeof s.name === 'string' && s.state);
  } catch (e) {
    return [];
  }
}

function writeSchemes(list) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch (e) {
    // 写入失败（如 file:// 下被禁用）时不报错：本次会话内仍然可以调出刚保存的方案
  }
}

function timeStamp(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function options(prefix, values) {
  return values.map((value) => ({ value, label: t(`${prefix}.${value}`) }));
}

// 存档用的 state 深拷贝：类型化数组（如侵蚀下切量）按普通数组存，调出后仍是可读的数值序列；
// 高程修正层（地形塑造）不进存档：它绑定生成时的地形几何，调出别的几何后不再适用。
function snapshotState(state) {
  return JSON.parse(
    JSON.stringify(state, function replacer(k, v) {
      if (k === 'edit' && this === state.terrain && v) return undefined;
      return ArrayBuffer.isView(v) ? Array.from(v) : v;
    }),
  );
}

// 分享链接里的 state：与存档同口径，另外不带侵蚀下切量（整幅数组放进链接会过长）。
function shareState(state) {
  const snap = snapshotState(state);
  if (snap.terrain && typeof snap.terrain === 'object') delete snap.terrain.erosion;
  return snap;
}

// 文本与地址栏片段互转用的编码：UTF-8 字节转 base64url（不含 + / =，放进片段里不用再转义）
function encodeShare(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeShare(code) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

// 一条方案是否可用：名字是非空字符串、state 是普通对象
function validEntry(s) {
  return !!s && typeof s === 'object' && typeof s.name === 'string' && s.name.trim() !== '' && !!s.state && typeof s.state === 'object' && !Array.isArray(s.state);
}

// 下载任意字节或文本：优先用 Blob（本地对象，不发起网络请求），拿不到 Blob 时文本退回 data URI
function downloadBlob(name, data, mime) {
  const a = document.createElement('a');
  let url = '';
  let revoke = null;
  try {
    const blob = new Blob([data], { type: mime });
    url = URL.createObjectURL(blob);
    revoke = () => URL.revokeObjectURL(url);
  } catch (e) {
    const text = typeof data === 'string' ? data : '';
    url = `data:${mime};charset=utf-8,${encodeURIComponent(text)}`;
  }
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (revoke) setTimeout(revoke, 1000);
}

// 下载文本文件：优先用 Blob（本地对象，不发起网络请求），拿不到 Blob 时退回 data URI
function downloadText(name, text) {
  downloadBlob(name, text, 'application/json');
}

// 时刻滑块的数值文字：8.25 → 08:15，24 → 00:00
function clockText(v) {
  const h = Math.floor(v + 1e-9);
  const m = Math.round((v - h) * 60);
  const hh = h >= 24 ? 0 : h;
  return `${String(hh).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// createGlobalSection({ panel, state, setState, onExportPNG, onApplyScheme, onResetView, sky, onSky, onHint })：在面板最上面挂一个固定分组，
// 返回 { refresh(), syncSkyHour(hour), exportFile(), importText(text), shareLink(), linkPayload(), sessionSave(), sessionLoad() }。
// refresh() 把控件显示同步到当前 state；语言变了会先重建控件文字。
// sky 是外壳手里的天空状态 { cycle, follow, hour }：cycle 是昼夜流转（时刻自动往前走），follow 是光照跟着日月走；
// follow 为假时「光照方位」恢复手动。两者互不影响：关掉流转只是时刻停住，光照仍跟着停住的那一轮日月。
// 方案库存 localStorage，每条 = { name, savedAt, state, settings }：state 是当前 state 的 JSON 深拷贝，settings 是六项设置的当前值。
// onHint(text)：把结果写进提示条（导出 / 导入 / 复制链接的结果）。
export function createGlobalSection({ panel, state, setState, onExportPNG, onApplyScheme, onResetView, sky, onSky, onHint, getModule, getGrid }) {
  let section = null;
  let ctl = null;
  let nameInput = null;
  let listEl = null;
  let fileInput = null;
  let worldFileInput = null;
  let projectFileInput = null;
  let builtLocale = null;
  let shownHour = -1;
  let shownLight = '';
  let schemes = readSchemes();

  // 此刻的方位：光照跟着日月走时就是天体此刻的方位，否则是手动覆盖的那个值
  function azNow(s) {
    return sky.follow ? s.light.azDeg : state.view.lightAz;
  }

  // 光照方位滑块的数值文字：先写「跟随时间轴」还是「手动」，一眼看得出当前是哪种
  function azText(v) {
    return `${t(sky.follow ? 'display.lightAz.follow' : 'display.lightAz.manual')} ${Math.round(v)}°`;
  }

  // 三项随时刻联动的强度：地表光照、太阳 / 月亮平行光、太阳周围的散射
  function linkText(s) {
    return t('display.lightLink.value')
      .replace('{surface}', (sky.follow ? s.hemi.k : 1).toFixed(2))
      .replace('{sun}', (sky.follow ? s.light.level : 1).toFixed(2))
      .replace('{scatter}', s.scatter.strength.toFixed(2));
  }

  // 把光照方位滑块与联动读数同步到当前时刻；数值与模式都没变就不碰 DOM
  function syncLight() {
    if (!ctl || !ctl.lightAz || !ctl.lightLink) return;
    const s = skyState(sky.hour);
    const az = Math.round(azNow(s));
    const link = linkText(s);
    const key = `${sky.follow ? 'follow' : 'manual'}|${az}|${link}`;
    if (key === shownLight) return;
    shownLight = key;
    ctl.lightAz.set(az);
    ctl.lightLink.set(link);
  }

  const say = (text) => {
    if (onHint) onHint(text);
  };

  function renderList() {
    listEl.textContent = '';
    if (!schemes.length) {
      const empty = document.createElement('div');
      empty.className = 'ctl ctl-text';
      empty.textContent = t('display.schemeEmpty');
      listEl.appendChild(empty);
      return;
    }
    for (const s of schemes) {
      const row = document.createElement('div');
      row.className = 'scheme-row';
      const name = document.createElement('span');
      name.className = 'scheme-name';
      name.textContent = s.name;
      const apply = document.createElement('button');
      apply.type = 'button';
      apply.className = 'btn scheme-btn';
      apply.textContent = t('display.schemeApply');
      apply.addEventListener('click', () => {
        if (onApplyScheme) onApplyScheme(s);
      });
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn scheme-btn';
      del.textContent = t('display.schemeDelete');
      del.addEventListener('click', () => deleteScheme(s.name));
      row.append(name, apply, del);
      listEl.appendChild(row);
    }
  }

  function saveScheme() {
    const name = nameInput.get().trim() || timeStamp(new Date());
    const entry = {
      name,
      savedAt: Date.now(),
      state: snapshotState(state),
      settings: settingsSnapshot(),
    };
    const i = schemes.findIndex((s) => s.name === name);
    if (i >= 0) schemes[i] = entry; // 同名方案覆盖
    else schemes.push(entry);
    writeSchemes(schemes);
    nameInput.set('');
    renderList();
  }

  function deleteScheme(name) {
    schemes = schemes.filter((s) => s.name !== name);
    writeSchemes(schemes);
    renderList();
  }

  // ------------------------------------------------------------ 导出 / 导入 / 分享链接
  // 导出：把方案库整份写成一个 JSON 文件下载（{ app, version, exportedAt, schemes }）。
  function exportFile() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    const name = `sandbox-schemes-${stamp}.json`;
    const text = JSON.stringify({ app: FILE_APP, version: FILE_VERSION, exportedAt: Date.now(), schemes });
    downloadText(name, text);
    say(t('display.schemeExport.done').replace('{n}', String(schemes.length)));
    return { name, count: schemes.length, text };
  }

  // 导入：读一段 JSON 文本（导出文件的内容、单个方案条目或方案数组），合进方案库；同名覆盖。
  // 结果写提示条；返回 { ok, count }：ok 为假时 count 为 0，方案库不变。
  function importText(text) {
    const fail = () => {
      say(t('display.schemeImport.bad'));
      return { ok: false, count: 0 };
    };
    let data = null;
    try {
      data = JSON.parse(String(text));
    } catch (e) {
      return fail();
    }
    // 三种写法都收：方案数组、导出文件（必须带本应用标识）、单个方案条目
    const list = Array.isArray(data) ? data : data && Array.isArray(data.schemes) ? (data.app === FILE_APP ? data.schemes : null) : validEntry(data) ? [data] : null;
    if (!list) return fail();
    let count = 0;
    for (const s of list) {
      if (!validEntry(s)) continue;
      const entry = {
        name: s.name.trim().slice(0, 80),
        savedAt: Number(s.savedAt) || Date.now(),
        state: s.state,
        settings: s.settings && typeof s.settings === 'object' && !Array.isArray(s.settings) ? s.settings : {},
      };
      const i = schemes.findIndex((x) => x.name === entry.name);
      if (i >= 0) schemes[i] = entry;
      else schemes.push(entry);
      count++;
    }
    if (!count) return fail();
    writeSchemes(schemes);
    renderList();
    say(t('display.schemeImport.done').replace('{n}', String(count)));
    return { ok: true, count };
  }

  // 导入按钮：选一个文件读成文本再交给 importText；读文件只用 FileReader / file.text()，不发起网络请求
  function onImportFile() {
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) return;
    const read =
      typeof file.text === 'function'
        ? file.text()
        : new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result || ''));
            fr.onerror = () => reject(fr.error);
            fr.readAsText(file);
          });
    read
      .then((text) => {
        importText(text);
      })
      .catch(() => {
        say(t('display.schemeImport.bad'));
      })
      .then(() => {
        if (fileInput) fileInput.value = ''; // 同一个文件可以再选一次
      });
  }

  // ------------------------------------------------------------ 世界源导出 / 导入（B2）
  // 导出都读当前预览的同一份栅格（getGrid）；世界 JSON 只带几何参数与高度图元信息，不带 edit / erosion。
  const WORLD_FORMAT = 2;

  function worldParts() {
    const spec = canonicalSpec(state);
    const hash = specHash(spec);
    const grid = getGrid ? getGrid() : null;
    return { spec, hash, grid };
  }

  function exportWorldJSON() {
    const { spec, hash, grid } = worldParts();
    if (!grid) {
      say(t('world.export.fail'));
      return { ok: false };
    }
    const params = {};
    for (const k of Object.keys(spec)) if (k !== 'type') params[k] = spec[k];
    const doc = {
      app: FILE_APP,
      formatVersion: WORLD_FORMAT,
      kind: 'world',
      type: spec.type,
      seed: Number(spec.seed),
      params,
      heightmap: { N: grid.N, min: grid.min, max: grid.max, file: `geo-world-${hash}.png` },
    };
    const text = JSON.stringify(doc, null, 2);
    const name = `geo-world-${hash}.json`;
    downloadBlob(name, text, 'application/json');
    say(t('world.export.json.done').replace('{hash}', hash));
    return { ok: true, name, text, doc, hash };
  }

  function exportHeightmapPNG() {
    const { hash, grid } = worldParts();
    if (!grid) {
      say(t('world.export.fail'));
      return { ok: false };
    }
    const values = quantizeHeight(grid);
    const bytes = encodeGray16({ width: grid.N, height: grid.N, values });
    const name = `geo-world-${hash}.png`;
    downloadBlob(name, bytes, 'image/png');
    say(t('world.export.png.done').replace('{hash}', hash).replace('{N}', String(grid.N)));
    return { ok: true, name, bytes, values, hash };
  }

  function exportContoursSVG() {
    const { hash, grid } = worldParts();
    if (!grid) {
      say(t('world.export.fail'));
      return { ok: false };
    }
    const svg = contoursToSvg(grid);
    const name = `geo-world-${hash}.svg`;
    downloadBlob(name, svg, 'image/svg+xml;charset=utf-8');
    say(t('world.export.svg.done').replace('{hash}', hash));
    return { ok: true, name, svg, hash };
  }

  function exportHeightMeta() {
    const { hash, grid } = worldParts();
    if (!grid) {
      say(t('world.export.fail'));
      return { ok: false };
    }
    const meta = {
      app: FILE_APP,
      formatVersion: WORLD_FORMAT,
      kind: 'heightmap-meta',
      hash,
      file: `geo-world-${hash}.png`,
      N: grid.N,
      min: grid.min,
      max: grid.max,
      quantization: 65535,
    };
    const text = JSON.stringify(meta, null, 2);
    const name = `geo-world-${hash}.meta.json`;
    downloadBlob(name, text, 'application/json');
    say(t('world.export.meta.done').replace('{hash}', hash));
    return { ok: true, name, text, meta, hash };
  }

  // 导入世界 JSON：校验 app / formatVersion / 字段类型 → 把几何 spec 应用到 state.terrain（不带 edit）；
  // 失败只给静态提示、返回 { ok:false }，绝不抛未捕获异常。
  function importWorldText(text) {
    const bad = () => {
      say(t('world.import.bad'));
      return { ok: false, reason: 'bad' };
    };
    let data = null;
    try {
      data = JSON.parse(String(text));
    } catch (e) {
      return bad();
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return bad();
    if (data.app !== FILE_APP || data.formatVersion !== WORLD_FORMAT) return bad();
    if (data.kind != null && data.kind !== 'world') return bad();
    if (typeof data.type !== 'string' || !data.type) return bad();
    const def = terrain.types().find((tp) => tp.id === data.type);
    if (!def) {
      say(t('world.import.unknownType').replace('{type}', data.type));
      return { ok: false, reason: 'type' };
    }
    const src = data.params && typeof data.params === 'object' && !Array.isArray(data.params) ? data.params : {};
    const spec = {};
    const seedRaw = data.seed !== undefined ? data.seed : src.seed;
    if (seedRaw !== undefined) {
      const n = Number(seedRaw);
      if (Number.isFinite(n)) spec.seed = n;
    }
    for (const key of ['heightScale', 'detail', 'windDeg', 'duneA', 'duneShow']) {
      if (src[key] === undefined) continue;
      const n = Number(src[key]);
      if (Number.isFinite(n)) spec[key] = n;
    }
    if (typeof src.duneKind === 'string') spec.duneKind = src.duneKind;
    const next = { ...def.defaults, ...spec, type: data.type };
    next.ve = state.terrain.ve;
    next.wire = state.terrain.wire;
    next.coloring = state.terrain.coloring;
    terrain.clearEdit();
    next.edit = null;
    setState({ terrain: next });
    say(t('world.import.done').replace('{type}', data.type).replace('{seed}', String(next.seed)));
    return { ok: true, type: data.type, seed: next.seed };
  }

  function onWorldFile() {
    const file = worldFileInput && worldFileInput.files && worldFileInput.files[0];
    if (!file) return;
    const read =
      typeof file.text === 'function'
        ? file.text()
        : new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result || ''));
            fr.onerror = () => reject(fr.error);
            fr.readAsText(file);
          });
    read
      .then((text) => {
        importWorldText(text);
      })
      .catch(() => {
        say(t('world.import.readFail'));
      })
      .then(() => {
        if (worldFileInput) worldFileInput.value = '';
      });
  }

  // 分享链接与会话存档的同一份内容：v2 payload（当前 state 去 edit / erosion / tiles + 当前设置）
  function sharePayload() {
    return buildUrlPayload(state, settingsSnapshot());
  }

  // 分享链接：把当前配置（state + 设置）编码进地址栏片段（#s=…，v2 payload），再把整条链接复制到剪贴板。
  // 沿用 #s= 前缀：旧链接不用改前缀，v 字段区分版本。返回 Promise<{ ok, copied, length, long }>。
  function shareLink() {
    const code = encodeUrlState(state, settingsSnapshot());
    const hash = `${SHARE_PREFIX}${code}`;
    const long = hash.length > 2000; // 仅提示，不拦复制
    let wrote = false;
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', hash);
        wrote = true;
      }
    } catch (e) {
      wrote = false;
    }
    if (!wrote) {
      try {
        window.location.hash = hash;
        wrote = true;
      } catch (e) {
        wrote = false;
      }
    }
    const href = (window.location && window.location.href) || hash;
    const done = (copied) => {
      if (long && copied) say(t('display.schemeShare.long'));
      else say(t(copied ? 'display.schemeShare.done' : 'display.schemeShare.manual'));
      return { ok: wrote, copied, length: href.length, long };
    };
    const clip = typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function' ? navigator.clipboard : null;
    if (!clip) return Promise.resolve(done(false));
    return clip.writeText(href).then(
      () => done(true),
      () => done(false),
    );
  }

  // 数值字段（几何参数）读出来不是有限数就丢掉，免得把地貌生成带偏；旧版 / v2 共用。
  function normalizeTerrainState(state) {
    const next = { ...state };
    if (next.terrain && typeof next.terrain === 'object' && !Array.isArray(next.terrain)) {
      const tn = { ...next.terrain };
      delete tn.edit;
      delete tn.erosion;
      for (const key of TERRAIN_NUM_KEYS) {
        if (!(key in tn)) continue;
        const n = Number(tn[key]);
        if (Number.isFinite(n)) tn[key] = n;
        else delete tn[key];
      }
      next.terrain = tn;
    }
    return next;
  }

  // 把一份读回来的内容（链接片段或会话存档）整理成 { state, settings }：
  // 不是本页面写的返回 null。
  function parsePayload(data) {
    if (!data || data.app !== FILE_APP || !data.state || typeof data.state !== 'object' || Array.isArray(data.state)) return null;
    return { state: normalizeTerrainState(data.state), settings: data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings : null };
  }

  // 读地址栏里的分享状态：没有、读不出来或不是本页面写的内容时返回 null。
  function linkPayload() {
    const hash = window.location && typeof window.location.hash === 'string' ? window.location.hash : '';
    const m = /[#&]s=([A-Za-z0-9_-]+)/.exec(hash);
    if (!m) return null;
    const decoded = decodeUrlState(m[1]);
    if (decoded.ok) {
      return { state: normalizeTerrainState(decoded.state), settings: decoded.settings || null };
    }
    // 兼容兜底：旧版分享串
    try {
      const data = JSON.parse(decodeShare(m[1]));
      return parsePayload(data);
    } catch (e) {
      return null;
    }
  }

  // 会话存档：把当前配置（v2 payload）写进本标签页的 sessionStorage（读不到 / 写不进去就当没有）。
  function sessionSave() {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(buildUrlPayload(state, settingsSnapshot())));
      return true;
    } catch (e) {
      return false;
    }
  }

  // 读本标签页里记下的会话状态：先按 v2 解析，不行再回退旧形状；没有或读不出来时返回 null。
  function sessionLoad() {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const parsed = parseUrlPayload(data);
      if (parsed.ok) {
        return { state: normalizeTerrainState(parsed.state), settings: parsed.settings || null };
      }
      return parsePayload(data);
    } catch (e) {
      return null;
    }
  }

  // ------------------------------------------------------------ 工程包（B3）
  // 保存：把当前完整 state（保留 terrain.edit 修正层与 tiles 涂改）和设置写成工程文件。
  function saveProject() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    const doc = serializeProject(state, settingsSnapshot(), Date.now());
    const text = JSON.stringify(doc, null, 2);
    const name = `geo-sandbox-project-${stamp}.json`;
    downloadText(name, text);
    say(t('project.saved'));
    return { ok: true, name, text, doc };
  }

  // 打开工程文件文本：解析校验 → 还原塑造层（Float32Array）→ 应用 state 与设置。
  function openProjectText(text) {
    const parsed = parseProject(text);
    if (!parsed.ok) {
      say(t('project.bad'));
      return { ok: false };
    }
    const st = parsed.state;
    let editDropped = false;
    if (st.terrain && typeof st.terrain === 'object' && st.terrain.edit && typeof st.terrain.edit === 'object') {
      const ed = st.terrain.edit;
      const merged = { ...state.terrain, ...st.terrain };
      const expectedKey = [merged.type, merged.seed, merged.heightScale, merged.detail, merged.duneKind, merged.windDeg, merged.duneA, merged.duneShow].join('|');
      const N = Number(ed.N);
      const arr = Array.isArray(ed.data) ? ed.data : Array.from(ed.data || []);
      if (ed.key === expectedKey && Number.isInteger(N) && N > 1 && arr.length === N * N) {
        const data = new Float32Array(N * N);
        let allFinite = true;
        for (let k = 0; k < data.length; k++) {
          const v = Number(arr[k]);
          if (!Number.isFinite(v)) {
            allFinite = false;
            break;
          }
          data[k] = v;
        }
        st.terrain.edit = allFinite ? { version: Number(ed.version) || 1, key: ed.key, N, data } : null;
        if (!allFinite) editDropped = true;
      } else {
        st.terrain.edit = null;
        editDropped = true;
      }
    }
    // 手涂覆被瓦片：工程文件里是普通数组，校验尺寸与码值后还原成 Uint8Array
    if (st.tiles && typeof st.tiles === 'object') {
      const tN = Number(st.tiles.N);
      const codes = Array.isArray(st.tiles.codes) ? st.tiles.codes : null;
      if (Number.isInteger(tN) && tN > 0 && codes && codes.length === tN * tN) {
        let ok = true;
        const arr = new Uint8Array(tN * tN);
        for (let k = 0; k < arr.length; k++) {
          const c = Number(codes[k]);
          if (!(c === 0 || c === 1 || c === 2 || c === 3)) {
            ok = false;
            break;
          }
          arr[k] = c;
        }
        st.tiles = ok ? { version: 1, N: tN, codes: arr } : null;
      } else {
        st.tiles = null;
      }
    }
    if (onApplyScheme) onApplyScheme({ state: st, settings: parsed.settings });
    say(t(editDropped ? 'project.editDropped' : 'project.opened'));
    return { ok: true, editDropped };
  }

  function onProjectFile() {
    const file = projectFileInput && projectFileInput.files && projectFileInput.files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      say(t('project.tooLarge'));
      if (projectFileInput) projectFileInput.value = '';
      return;
    }
    const read =
      typeof file.text === 'function'
        ? file.text()
        : new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result || ''));
            fr.onerror = () => reject(fr.error);
            fr.readAsText(file);
          });
    read
      .then((text) => {
        openProjectText(text);
      })
      .catch(() => {
        say(t('project.readFail'));
      })
      .then(() => {
        if (projectFileInput) projectFileInput.value = '';
      });
  }

  let resetBtn = null;

  function build() {
    builtLocale = getLocale();
    if (section) {
      section.setTitle(t('display.title'));
      section.clear();
    } else {
      section = panel.section(t('display.title'), { pinned: true, key: SECTION_KEY });
      if (typeof section.headerAction === 'function') {
        resetBtn = section.headerAction({
          label: t('panel.reset'),
          ariaLabel: t('panel.reset'),
          onClick: () => {
            if (typeof panel.resetOpenState === 'function') panel.resetOpenState();
          },
        });
      }
    }
    if (resetBtn) {
      resetBtn.textContent = t('panel.reset');
      resetBtn.setAttribute('aria-label', t('panel.reset'));
    }
    panel.inSection(section, () => {
      // 导出截图 / 收藏与方案库 / 分享这一簇排在本分组最前面；其余显示项排在后面
      panel.button({
        label: t('display.export'),
        primary: true,
        onClick: () => {
          if (onExportPNG) onExportPNG();
        },
      });

      const sub = document.createElement('div');
      sub.className = 'panel-subtitle';
      sub.textContent = t('display.schemes');
      section.body.appendChild(sub);

      nameInput = panel.input({
        label: t('display.schemeName'),
        value: '',
        placeholder: t('display.schemeName.placeholder'),
      });
      panel.button({ label: t('display.schemeSave'), onClick: saveScheme });

      listEl = document.createElement('div');
      listEl.className = 'scheme-list';
      section.body.appendChild(listEl);

      // 方案库的携带方式：整份导出成文件、从文件导入、复制一条带状态的分享链接
      panel.button({ label: t('display.schemeExport'), onClick: exportFile });
      panel.button({
        label: t('display.schemeImport'),
        onClick: () => {
          if (fileInput) fileInput.click();
        },
      });
      panel.button({ label: t('display.schemeShare'), onClick: shareLink });
      fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'application/json,.json';
      fileInput.hidden = true;
      fileInput.setAttribute('aria-hidden', 'true');
      fileInput.addEventListener('change', onImportFile);
      section.body.appendChild(fileInput);
      panel.text(t('display.schemeNote'));
      // 工程文件：保存 / 打开（保留塑造成果与设置，8 MB 上限在读取时检查）
      panel.button({ label: t('display.projectSave'), onClick: saveProject });
      panel.button({
        label: t('display.projectOpen'),
        onClick: () => {
          if (projectFileInput) projectFileInput.click();
        },
      });
      projectFileInput = document.createElement('input');
      projectFileInput.type = 'file';
      projectFileInput.accept = 'application/json,.json';
      projectFileInput.hidden = true;
      projectFileInput.setAttribute('aria-hidden', 'true');
      projectFileInput.addEventListener('change', onProjectFile);
      section.body.appendChild(projectFileInput);

      // 世界源导出 / 导入：四种导出（世界 JSON、16 位高度图 PNG、等高线 SVG、高度图元信息）与导入世界 JSON
      const worldSub = document.createElement('div');
      worldSub.className = 'panel-subtitle';
      worldSub.textContent = t('world.export.title');
      section.body.appendChild(worldSub);
      panel.text(t('world.export.note'));
      panel.button({ label: t('world.export.json'), onClick: exportWorldJSON });
      panel.button({ label: t('world.export.png'), onClick: exportHeightmapPNG });
      panel.button({ label: t('world.export.svg'), onClick: exportContoursSVG });
      panel.button({ label: t('world.export.meta'), onClick: exportHeightMeta });
      panel.button({
        label: t('world.import.btn'),
        onClick: () => {
          if (worldFileInput) worldFileInput.click();
        },
      });
      worldFileInput = document.createElement('input');
      worldFileInput.type = 'file';
      worldFileInput.accept = 'application/json,.json';
      worldFileInput.hidden = true;
      worldFileInput.setAttribute('aria-hidden', 'true');
      worldFileInput.addEventListener('change', onWorldFile);
      section.body.appendChild(worldFileInput);

      const v = state.view;
      ctl = {
        paper: panel.select({
          label: t('display.paper'),
          options: options('display.paper', ['atlas', 'pen', 'plaster']),
          value: v.paper,
          onChange: (val) => setState({ view: { paper: val } }),
        }),
        sheet: panel.select({
          label: t('display.sheet'),
          options: options('display.sheet', ['A4', 'A3', 'A2']),
          value: v.sheet,
          onChange: (val) => setState({ view: { sheet: val } }),
        }),
        coloring: panel.select({
          label: t('display.coloring'),
          options: options('display.coloring', ['elevation', 'slope', 'mono']),
          value: state.terrain.coloring,
          onChange: (val) => setState({ terrain: { coloring: val } }),
        }),
        wire: panel.checkbox({
          label: t('display.wire'),
          value: state.terrain.wire,
          onChange: (val) => setState({ terrain: { wire: val } }),
        }),
        xray: panel.checkbox({
          label: t('display.xray'),
          value: v.xray,
          onChange: (val) => setState({ view: { xray: val } }),
        }),
        lightAz: panel.slider({
          label: t('display.lightAz'),
          min: 0,
          max: 360,
          step: 1,
          value: Math.round(azNow(skyState(sky.hour))),
          unit: '°',
          format: azText,
          // 光照跟着日月走时滑块显示此刻的方位；拖动即改成手动覆盖（勾上「手动光照方位」）
          onInput: (val) => {
            if (sky.follow) onSky({ follow: false });
            setState({ view: { lightAz: val } });
          },
        }),
        lightInt: panel.slider({
          label: t('display.lightInt'),
          min: 0.2,
          max: 2,
          step: 0.05,
          value: v.lightInt,
          onInput: (val) => setState({ view: { lightInt: val } }),
        }),
        autoRotate: panel.checkbox({
          label: t('display.autoRotate'),
          value: v.autoRotate,
          onChange: (val) => setState({ view: { autoRotate: val } }),
        }),
        bloom: panel.checkbox({
          label: t('display.bloom'),
          value: v.bloom,
          onChange: (val) => setState({ view: { bloom: val } }),
        }),
        fog: panel.slider({
          label: t('display.fog'),
          min: 0,
          max: 1,
          step: 0.01,
          value: v.fog,
          onInput: (val) => setState({ view: { fog: val } }),
        }),
        dust: panel.slider({
          label: t('display.dust'),
          min: 0,
          max: 1,
          step: 0.01,
          value: v.dust,
          onInput: (val) => setState({ view: { dust: val } }),
        }),
        // 公里格网是全局显示项：效果在任何模块的 2D 视图里都保留，所以开关放在这里
        kmGrid: panel.checkbox({
          label: t('display.kmGrid'),
          value: !!(state.marks && state.marks.kmGrid),
          onChange: (val) => setState({ marks: { kmGrid: val } }),
        }),
        // 2D 晕渲：同样是全局显示项（只作用于 2D 俯视图），默认开；写回时把同命名空间里的其余键一并带上，免得把别的开关冲掉
        hillshade: panel.checkbox({
          label: t('display.hillshade'),
          value: !(state.marks && state.marks.hillshade === false),
          onChange: (val) => setState({ marks: { partLabels: true, kmGrid: true, ...(state.marks || {}), hillshade: val } }),
        }),
        // 昼夜流转：打开时时刻自动往前走；关掉只是时刻停住，光照仍跟着停住的那一轮日月
        skyCycle: panel.checkbox({
          label: t('display.skyCycle'),
          value: sky.cycle,
          onChange: (val) => onSky({ cycle: val }),
        }),
        skyHour: panel.slider({
          label: t('display.skyHour'),
          min: 0,
          max: 24,
          step: 0.25,
          value: sky.hour,
          format: clockText,
          onInput: (val) => onSky({ hour: val }),
        }),
        // 手动光照方位：勾选后光照不再跟着日月走，「光照方位」改回手动值；取消勾选又跟着日月走
        skyManual: panel.checkbox({
          label: t('display.skyManual'),
          value: !sky.follow,
          onChange: (val) => onSky({ follow: !val }),
        }),
        // 三项随时刻联动的强度读数：地表光照、太阳 / 月亮平行光、太阳周围的散射
        lightLink: panel.readout({ label: t('display.lightLink'), value: linkText(skyState(sky.hour)) }),
      };
      panel.text(t('display.skyNote'));

      // 复位视角：把 3D 相机拉回默认的 45° 俯角对角线视角（用户自己拖过相机后用它回到默认）
      panel.button({
        label: t('display.resetView'),
        onClick: () => {
          if (onResetView) onResetView();
        },
      });
    });
    renderList();
    shownLight = ''; // 控件刚重建：下一轮 syncLight() 一定写一次
  }

  function refresh() {
    if (getLocale() !== builtLocale) build();
    const v = state.view;
    ctl.paper.set(v.paper);
    ctl.sheet.set(v.sheet);
    ctl.coloring.set(state.terrain.coloring);
    ctl.wire.set(state.terrain.wire);
    ctl.xray.set(v.xray);
    ctl.lightInt.set(v.lightInt);
    ctl.autoRotate.set(v.autoRotate);
    ctl.bloom.set(v.bloom);
    ctl.fog.set(v.fog);
    ctl.dust.set(v.dust);
    ctl.kmGrid.set(!!(state.marks && state.marks.kmGrid));
    ctl.hillshade.set(!(state.marks && state.marks.hillshade === false));
    ctl.skyCycle.set(sky.cycle);
    ctl.skyHour.set(sky.hour);
    ctl.skyManual.set(!sky.follow);
    shownHour = Math.round(sky.hour * 4) / 4;
    syncLight(); // 光照方位与三项联动读数按当前时刻与当前模式写
  }

  // 昼夜流转时时刻每帧在走：滑块按 0.25 小时的步长跟着走，落在同一步上就不碰 DOM
  function syncSkyHour(hour) {
    if (!ctl || !ctl.skyHour) return;
    const q = Math.round(hour * 4) / 4;
    if (q === shownHour) return;
    shownHour = q;
    ctl.skyHour.set(q);
    syncLight(); // 时刻变了：光照方位与三项联动读数跟着走
  }

  // ------------------------------------------------------------ 同条件基线对比（A/B 实验）
  // 基线只存在内存（刷新丢失可接受）；指标全部来自现有纯内核，不新增公式。
  let compareSection = null;
  let compareCtl = null;
  let compareBase = null;
  let compareLock = true;
  let compareTimer = 0;
  let compareLocale = null;
  let enforcing = false;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtNum = (v, unit) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
    const abs = Math.abs(n);
    const d = unit === 'm²' ? (abs >= 100 ? 0 : 1) : abs >= 100 ? 1 : 2;
    return `${n.toFixed(d)}${unit ? ` ${unit}` : ''}`;
  };
  const fmtDelta = (v, unit) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
    const abs = Math.abs(n);
    const d = unit === 'm²' ? (abs >= 100 ? 0 : 1) : abs >= 100 ? 1 : 2;
    return `${n > 0 ? '+' : ''}${n.toFixed(d)}${unit ? ` ${unit}` : ''}`;
  };
  const stamp = (at) => {
    const d = new Date(at);
    const p = (n) => String(n).padStart(2, '0');
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
  const activeMod = () => (getModule ? getModule() : '');
  const activeGrid = () => (getGrid ? getGrid() : null);

  function differentFields(a, b) {
    if (!a || !b) return false;
    for (const k of Object.keys(b)) if (a[k] !== b[k]) return true;
    return false;
  }

  // 锁定天气与光照：把 weather / view 写回基线值（只针对对照，不阻止切模块）
  function enforceLock() {
    if (!compareLock || !compareBase || enforcing) return;
    const bw = compareBase.state.weather;
    const bv = compareBase.state.view;
    const patch = {};
    if (bw && differentFields(state.weather, bw)) patch.weather = { ...bw };
    if (bv && differentFields(state.view, bv)) patch.view = { ...bv };
    if (!Object.keys(patch).length) return;
    enforcing = true;
    try {
      setState(patch);
    } finally {
      enforcing = false;
    }
  }

  function scheduleCompare() {
    if (compareTimer) clearTimeout(compareTimer);
    compareTimer = setTimeout(() => {
      compareTimer = 0;
      updateCompare();
    }, 250);
  }

  function doCapture() {
    const mod = activeMod();
    const grid = activeGrid();
    if (!grid || !supportsCompare(mod)) return;
    compareBase = captureBaseline(state, grid, mod);
    say(t('compare.captured'));
    updateCompare();
  }

  function doApply() {
    const mod = activeMod();
    const grid = activeGrid();
    if (!compareBase || compareBase.moduleId !== mod) return;
    const sameTerrain = !!grid && gridFingerprint(grid) === compareBase.gridHash;
    const patch = {};
    for (const key of Object.keys(compareBase.state)) {
      if (key === 'terrain' && !sameTerrain) continue; // 地形已变：不应用 terrain，避免重建地形
      patch[key] = compareBase.state[key];
    }
    enforcing = true;
    try {
      setState(patch);
    } finally {
      enforcing = false;
    }
    say(t('compare.applied'));
    updateCompare();
  }

  function doClear() {
    compareBase = null;
    say(t('compare.cleared'));
    updateCompare();
  }

  function makeBlock(cls) {
    const el = document.createElement('div');
    el.className = cls;
    compareSection.body.appendChild(el);
    return el;
  }

  function buildCompare() {
    compareLocale = getLocale();
    if (compareSection) {
      compareSection.setTitle(t('compare.title'));
      compareSection.clear();
    } else {
      compareSection = panel.section(t('compare.title'), { pinned: true, key: 'compare', order: 500 });
    }
    panel.inSection(compareSection, () => {
      panel.text(esc(t('compare.note')));
      const lockBox = panel.checkbox({
        label: t('compare.lock'),
        value: compareLock,
        onChange: (v) => {
          compareLock = !!v;
          if (compareLock) enforceLock();
          updateCompare();
        },
      });
      const captureBtn = panel.button({ label: t('compare.capture'), primary: true, onClick: doCapture });
      const applyBtn = panel.button({ label: t('compare.apply'), onClick: doApply });
      const clearBtn = panel.button({ label: t('compare.clear'), onClick: doClear });
      const lockNoteEl = makeBlock('ctl ctl-text compare-lock-note');
      lockNoteEl.textContent = t('compare.lock.note');
      const infoEl = makeBlock('ctl ctl-text compare-info');
      const warnEl = makeBlock('ctl ctl-text compare-warn');
      const tableEl = makeBlock('compare-table-wrap');
      compareCtl = { lockBox, captureBtn, applyBtn, clearBtn, lockNoteEl, infoEl, warnEl, tableEl };
    });
    updateCompare();
  }

  function updateCompare() {
    if (!compareCtl) return;
    const mod = activeMod();
    const grid = activeGrid();
    const supported = !!grid && supportsCompare(mod);
    compareCtl.captureBtn.disabled = !supported;
    compareCtl.applyBtn.disabled = !compareBase || compareBase.moduleId !== mod;
    compareCtl.clearBtn.disabled = !compareBase;
    compareCtl.lockNoteEl.hidden = !(compareLock && compareBase);
    if (!compareBase) {
      compareCtl.infoEl.textContent = t('compare.baseline.none');
      compareCtl.warnEl.hidden = true;
      compareCtl.warnEl.textContent = '';
      compareCtl.tableEl.innerHTML = '';
      return;
    }
    const name = t(`module.${compareBase.moduleId}`);
    if (compareBase.moduleId !== mod) {
      compareCtl.infoEl.textContent = t('compare.baseline.mismatch').replace('{module}', name);
      compareCtl.warnEl.hidden = true;
      compareCtl.warnEl.textContent = '';
      compareCtl.tableEl.innerHTML = '';
      return;
    }
    compareCtl.infoEl.textContent = t('compare.baseline.info').replace('{module}', name).replace('{time}', stamp(compareBase.at));
    const changedTerrain = !!grid && gridFingerprint(grid) !== compareBase.gridHash;
    compareCtl.warnEl.hidden = !changedTerrain;
    compareCtl.warnEl.textContent = changedTerrain ? t('compare.terrainChanged') : '';
    const cur = grid ? collectMetrics(state, grid, mod) : [];
    const rows = diffMetric(compareBase.metrics, cur, mod);
    const h = [];
    h.push('<table class="compare-table"><thead><tr>');
    h.push(`<th>${esc(t('compare.col.metric'))}</th><th>${esc(t('compare.col.base'))}</th><th>${esc(t('compare.col.cur'))}</th><th>${esc(t('compare.col.delta'))}</th>`);
    h.push('</tr></thead><tbody>');
    for (const r of rows) {
      h.push(`<tr><td>${esc(t(r.labelKey))}</td><td>${esc(fmtNum(r.base, r.unit))}</td><td>${esc(fmtNum(r.cur, r.unit))}</td><td>${esc(fmtDelta(r.delta, r.unit))}</td></tr>`);
    }
    h.push('</tbody></table>');
    compareCtl.tableEl.innerHTML = h.join('');
  }

  // 状态变化：锁定天气与光照写回基线；其余变化节流 250 ms 刷新读数
  subscribe((keys) => {
    if (!compareBase) return;
    if (compareLock && (keys.includes('weather') || keys.includes('view'))) enforceLock();
    if (keys.some((k) => ['cover', 'heat', 'weather', 'hazard', 'debris', 'terrain'].includes(k))) scheduleCompare();
  });

  build();
  buildCompare();
  return {
    refresh() {
      if (getLocale() !== builtLocale) {
        build();
        buildCompare();
      } else {
        refresh();
        updateCompare();
      }
    },
    syncSkyHour,
    exportFile,
    importText,
    shareLink,
    linkPayload,
    sessionSave,
    sessionLoad,
    exportWorldJSON,
    exportHeightmapPNG,
    exportContoursSVG,
    exportHeightMeta,
    importWorldText,
    saveProject,
    openProjectText,
    clearCompareBaseline() {
      compareBase = null;
      updateCompare();
    },
    refreshCompare() {
      if (getLocale() !== compareLocale) buildCompare();
      else updateCompare();
    },
  };
}

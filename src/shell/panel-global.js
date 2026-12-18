// shell/panel-global.js —— 外壳固定的「显示」分组：纸面 / 幅面 / 着色 / 线框 / 光照 / 雾 / 尘埃 / 导出截图 / 收藏与方案库。
// 这个分组不属于任何模块：永远排在面板最上面，模块切换时不清除；语言切换后由 refresh() 重建文字。
import { t, getLocale } from './i18n.js';
import { settingsSnapshot } from './settings.js';
import { skyState } from './render/atmosphere.js';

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

// 下载文本文件：优先用 Blob（本地对象，不发起网络请求），拿不到 Blob 时退回 data URI
function downloadText(name, text) {
  const a = document.createElement('a');
  let url = '';
  let revoke = null;
  try {
    const blob = new Blob([text], { type: 'application/json' });
    url = URL.createObjectURL(blob);
    revoke = () => URL.revokeObjectURL(url);
  } catch (e) {
    url = `data:application/json;charset=utf-8,${encodeURIComponent(text)}`;
  }
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (revoke) setTimeout(revoke, 1000);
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
export function createGlobalSection({ panel, state, setState, onExportPNG, onApplyScheme, onResetView, sky, onSky, onHint }) {
  let section = null;
  let ctl = null;
  let nameInput = null;
  let listEl = null;
  let fileInput = null;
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

  // 分享链接与会话存档的同一份内容：当前 state（不带塑造改动与侵蚀下切量）+ 当前设置
  function sharePayload() {
    return { app: FILE_APP, version: FILE_VERSION, state: shareState(state), settings: settingsSnapshot() };
  }

  // 分享链接：把当前配置（state + 六项设置）编码进地址栏片段（#s=…），再把整条链接复制到剪贴板。
  // 界面不显示链接本身；地址栏里那一条就是可以发出去的链接。返回 Promise<{ ok, copied, length }>。
  function shareLink() {
    const payload = sharePayload();
    const hash = `${SHARE_PREFIX}${encodeShare(JSON.stringify(payload))}`;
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
      say(t(copied ? 'display.schemeShare.done' : 'display.schemeShare.manual'));
      return { ok: wrote, copied, length: href.length };
    };
    const clip = typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function' ? navigator.clipboard : null;
    if (!clip) return Promise.resolve(done(false));
    return clip.writeText(href).then(
      () => done(true),
      () => done(false),
    );
  }

  // 把一份读回来的内容（链接片段或会话存档）整理成 { state, settings }：
  // 不是本页面写的返回 null；数值字段（几何参数）读出来不是有限数就丢掉，免得把地貌生成带偏。
  function parsePayload(data) {
    if (!data || data.app !== FILE_APP || !data.state || typeof data.state !== 'object' || Array.isArray(data.state)) return null;
    const next = { ...data.state };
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
    return { state: next, settings: data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings : null };
  }

  // 读地址栏里的分享状态：没有、读不出来或不是本页面写的内容时返回 null。
  function linkPayload() {
    const hash = window.location && typeof window.location.hash === 'string' ? window.location.hash : '';
    const m = /[#&]s=([A-Za-z0-9_-]+)/.exec(hash);
    if (!m) return null;
    let data = null;
    try {
      data = JSON.parse(decodeShare(m[1]));
    } catch (e) {
      return null;
    }
    return parsePayload(data);
  }

  // 会话存档：把当前配置写进本标签页的 sessionStorage（读不到 / 写不进去就当没有）。
  function sessionSave() {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sharePayload()));
      return true;
    } catch (e) {
      return false;
    }
  }

  // 读本标签页里记下的会话状态：没有或读不出来时返回 null。
  function sessionLoad() {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return parsePayload(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }

  function build() {
    builtLocale = getLocale();
    if (section) {
      section.setTitle(t('display.title'));
      section.clear();
    } else {
      section = panel.section(t('display.title'), { pinned: true, key: SECTION_KEY });
    }
    panel.inSection(section, () => {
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

      panel.button({
        label: t('display.export'),
        primary: true,
        onClick: () => {
          if (onExportPNG) onExportPNG();
        },
      });

      // 复位视角：把 3D 相机拉回默认的 45° 俯角对角线视角（用户自己拖过相机后用它回到默认）
      panel.button({
        label: t('display.resetView'),
        onClick: () => {
          if (onResetView) onResetView();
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

  build();
  return { refresh, syncSkyHour, exportFile, importText, shareLink, linkPayload, sessionSave, sessionLoad };
}

// shell/index.js —— 外壳汇总：对外注册接口 + 装配面板 / 3D / 2D / 剖面 / 叠加层 + 状态监听 + 渲染循环。
import {
  WORLD,
  state,
  setState,
  subscribe,
  makeGrid,
  sampleLine,
  d8Flow,
  contourSegments,
  hypsometricColor,
  slopeColor,
  lerpColor,
  makeRng,
  makeNoise,
  setField,
  setActiveField,
  getActiveField,
  getField,
  clearField,
  setWorldMetersPerUnit,
} from '../core.js';
import { registerTerrainType, registerGroup, registerModule, registerLazyModule, terrain, registry } from './state.js';
import { createPanel, makeCanvasHandle, PANEL_ANIM_MS } from './panel.js';
import { createGlobalSection } from './panel-global.js';
import { createViewport3D } from './viewport3d.js';
import { createView2D } from './view2d.js';
import { createSoft3D } from './soft3d.js';
import { createProfile, filterLegendLabels, layoutProfile, profilePlotRect, nearestSampleIndex, fmtRead } from './profile.js';
import { createCompass } from './compass.js';
import { createOverlays } from './overlays.js';
import { registerMessages, t } from './i18n.js';
import { createSettings, FONT_SCALE, fontScaleOf, SETTINGS_ANIM_MS, SETTINGS_KEYS } from './settings.js';
import { baseElevation } from './render/block.js';
import { LOW_FPS_WINDOWS, autoDowngradeStep, SKY, wrapHour, clockText } from './render/atmosphere.js';
import { MONO_COLOR, paperStyle, hexToCss } from './render/paper.js';
import { syncRainSound, rainSoundState } from './rainSound.js';
import * as water from '../water.js';
import { POND_TICK_MS, INFILTRATE_STEP, INFILTRATE_TICK_MS, rainDepthPerTick } from '../modules/weather.core.js';
import { SHAPE, brushMean, shapeAmount, shapeStamp } from '../modules/terrain.core.js';
import { resampleTiles } from '../modules/tiles.core.js';
import { CITATIONS } from '../modules/citations.js';

// 剖面那套文字排布（量字、碰撞检测、放不下丢弃）对外也开放：后续分块里的模块（热岛剖面、阈值图）经外壳共用这一份，
// 不在各自的分块里重复打包 profile.js。
export { registerTerrainType, registerGroup, registerModule, registerLazyModule, registerMessages, t, terrain, layoutProfile, profilePlotRect, nearestSampleIndex, fmtRead };

const LEGEND_BODY_PX = 132; // 图例色带高度（与模板里 .legend-body 的 height 一致；读不到布局时用它）
const LEGEND_LABEL_PX = 11; // 图例刻度标签字号（与模板里 .legend-labels span 的 font-size 一致）
const MORPH_MS = 600; // 切换地形时高程插值过渡的时长
const MORPH_GEOM_MS = 300; // 同地貌的几何变化（随机再造）的高程插值过渡时长：更短，不动相机
const MONO_RGB = [(MONO_COLOR >> 16) & 255, (MONO_COLOR >> 8) & 255, MONO_COLOR & 255]; // 单色着色的 sRGB 值，2D 底图与 3D 用同一个颜色
// 「下渗」主操作只给确有积水 / 下渗的模块补：地形实验室（地貌 id 为 terrain-lab）、气象、边坡、泥石流；热岛与降雨阈值实验室不在内
const INFILTRATE_ALLOW = new Set(['terrain-lab', 'weather', 'fos', 'debris']);
// 模块自带的叠加图层名：切模块时统一清掉，避免上一模块的着色残留
const MODULE_FIELDS = ['heat', 'weather', 'debris', 'fos', 'flow', 'flowDepth', 'terrace'];

// 取词；词典里没有这个键时用 fallback（外壳不认识的 id 不会撞上外壳自己的键）
function tr(key, fallback) {
  const v = t(key);
  return v === key ? fallback : v;
}

// resolveView：当前设置 → 应该显示哪个视口。纯函数，自测直接断言。
// setting 是设置项 view 的值（'3d' / '2d'）；拿不到 WebGL2 时 3D 走 Canvas 2D 软件渲染兜底，不再强制降回 2D。
export function resolveView(setting, webglOk) {
  return setting === '2d' ? '2d' : '3d';
}

// stripShareHash(loc, hist)：把地址栏里的分享片段（#s=…）清掉，只留路径与查询串。
// 分享链接恢复后调用：之后刷新不再按链接里的旧快照恢复。改不了地址栏（没有 history、跨域被拒）时返回 false。
export function stripShareHash(loc, hist) {
  const l = loc || (typeof window !== 'undefined' ? window.location : null);
  const h = hist || (typeof window !== 'undefined' ? window.history : null);
  if (!l || !h || typeof h.replaceState !== 'function') return false;
  try {
    h.replaceState(null, '', `${l.pathname || ''}${l.search || ''}`);
    return true;
  } catch (e) {
    return false;
  }
}

// mountShell(root)：装配整个外壳并启动渲染循环。root 是模板里的 #app 元素。
export function mountShell(root) {
  const $ = (sel) => root.querySelector(sel);
  const titleEl = $('#topbar h1');
  const topbarEl = $('#topbar');
  const topScrollEl = $('#top-scroll');
  const terrainButtonsEl = $('#terrain-buttons');
  const compactBtn = $('#btn-terrain-menu'); // 中等宽度（769–1024px）下开合地貌弹层的按钮；其余宽度不显示
  const randomBtn = $('#btn-random');
  const shapeBtn = $('#btn-shape');
  const fpsEl = $('#fps');
  const settingsBtn = $('#btn-settings');
  const labelsBtn = $('#btn-labels');
  const viewportEl = $('#viewport');
  const view3dEl = $('#view3d');
  const view2dEl = $('#view2d');
  const viewSoftEl = $('#view-soft3d');
  const legendEl = $('#legend');
  const noticeEl = $('#notice');
  const profileCanvas = $('#profile-canvas');
  const profileEl = $('#profile');
  const compassCanvas = $('#compass');
  const timeBtn = $('#btn-time');
  const timeNowEl = $('#time-now');
  const timeTrackEl = $('#time-axis-track');
  const timeMarkEl = $('#time-axis-mark');
  const timeFillEl = $('#time-axis-fill');
  const stageEl = $('#stage');
  const panelEl = $('#panel');
  const settingsEl = $('#settings');
  const mainTabsEl = $('#main-tabs');
  const subTabsEl = $('#sub-tabs');
  const hintEl = $('#hint');
  // 窄屏（≤768px）才显示的底部导航与地貌选择条（桌面端只是不参与布局，节点一直在）
  const bottomNavEl = $('#bottom-nav');
  const navMainEl = $('#nav-main');
  const navTerrainBtn = $('#nav-terrain');
  const navPanelBtn = $('#nav-panel');
  const navSettingsBtn = $('#nav-settings');
  const terrainSheetEl = $('#terrain-sheet');
  // 首访引导卡：不在 #app 里（盖在整页上），所以按 id 从文档里取
  const guideEl = document.getElementById('guide');
  const guideTitleEl = document.getElementById('guide-title');
  const guideWhatEl = document.getElementById('guide-what');
  const guideListEl = document.getElementById('guide-list');
  const guideCloseBtn = document.getElementById('guide-close');
  const guideBtn = $('#btn-guide');
  // 「公式与出处」弹层：只列 citations.js 已登记的文献，不改各模块说明文案
  const formulasEl = document.getElementById('formulas');
  const formulasTitleEl = document.getElementById('formulas-title');
  const formulasBodyEl = document.getElementById('formulas-body');
  const formulasCloseBtn = document.getElementById('formulas-close');
  const formulasBtn = $('#btn-formulas');

  // ------------------------------------------------------------ 设置与主题取值
  const settings = createSettings({
    panelEl: settingsEl,
    buttonEl: settingsBtn,
    onChange: (key) => onSettingsChange(key),
  });

  // ctx.theme：从 :root 的 CSS 变量读当前主题下的颜色；外观切换时清缓存
  let themeCache = {};
  const theme = {
    get(name) {
      if (!(name in themeCache)) {
        themeCache[name] = window
          .getComputedStyle(document.documentElement)
          .getPropertyValue(`--${name}`)
          .trim();
      }
      return themeCache[name];
    },
    fontScale() {
      return fontScaleOf(settings.state);
    },
  };

  // ------------------------------------------------------------ 各部件
  const panel = createPanel(panelEl);
  // 设置页与面板的先后顺序：打开时面板先收起（宽度过渡走完），设置页再从右侧滑入；
  // 关闭时设置页先滑回右侧，面板再展开。自动收起期间不写存储，关闭后回到打开之前的状态。
  // 在 settings 实例的 open / close 上包一层（设置页内部与按钮都走这两个方法）。
  const settingsOpen = settings.open.bind(settings);
  const settingsClose = settings.close.bind(settings);
  let seqTimer = 0;
  const cancelSeq = () => {
    if (seqTimer) {
      clearTimeout(seqTimer);
      seqTimer = 0;
    }
  };
  settings.open = () => {
    cancelSeq();
    const wait = panel.isCollapsed() ? 0 : PANEL_ANIM_MS; // 面板本来就收着就不用等
    panel.setAutoCollapsed(true);
    if (wait > 0) {
      seqTimer = setTimeout(() => {
        seqTimer = 0;
        settingsOpen();
      }, wait);
    } else {
      settingsOpen();
    }
  };
  settings.close = () => {
    cancelSeq();
    settingsClose();
    seqTimer = setTimeout(() => {
      seqTimer = 0;
      panel.setAutoCollapsed(false);
    }, SETTINGS_ANIM_MS);
  };
  const v3 = createViewport3D(view3dEl, {
    onAB: (a, b) => setState({ ui: { ab: { a, b } } }),
    // 相机拖动 / 旋转 / 缩放期间：3D 的标注文字先收起，停手后恢复（A/B 字母由 viewport3d 自己管）
    onInteract: (on) => overlays.setInteracting(on),
  });
  // 软件 3D 兜底：没有 WebGL2 时用 Canvas 2D 画斜视地形，保证老旧浏览器与无 GPU 的自动化浏览器也能看 3D
  const soft3d = viewSoftEl ? createSoft3D(viewSoftEl) : null;
  const v2 = createView2D(view2dEl, {
    theme,
    onAB: (a, b) => setState({ ui: { ab: { a, b } } }),
  });
  const profile = createProfile(profileCanvas, { theme, getQuality: () => settings.state.quality });
  const profileApi = { setSeries: profile.setSeries, clearSeries: profile.clearSeries, readout: profile.readout };
  // 方位指向：浮在 3D 画布一角，随相机朝向转动，标出东南西北与太阳此刻的方位
  const compass = createCompass(compassCanvas, { theme });
  // 提示条：文字放在 .hint-text 里；面板整体收起时右侧多一个「展开参数面板」按钮，
  // 免得提示里说的按钮此刻看不见（主操作按钮另外浮在画布上，见 placeActions）
  const hintTextEl = document.createElement('span');
  hintTextEl.className = 'hint-text';
  const hintMore = document.createElement('button');
  hintMore.type = 'button';
  hintMore.className = 'btn hint-more';
  hintMore.hidden = true;
  hintMore.addEventListener('click', () => panel.setCollapsed(false));
  hintEl.append(hintTextEl, hintMore);

  // 提示条：模块与外壳写进来的原文记在 hintBase；塑造模式期间在原文后面并上塑造说明，
  // 不再把模块的关键提示整条盖掉（批判记录第二轮第 15 条）。
  let hintBase = '';

  function renderHint() {
    const extra = shaping.on ? t('shape.hint') : '';
    hintTextEl.textContent = hintBase && extra ? `${hintBase} ${extra}` : hintBase || extra;
  }

  const hint = {
    set(text) {
      hintBase = text == null ? '' : String(text);
      renderHint();
    },
  };

  function syncHintMore() {
    // 只在手动收起时出现：设置页打开期间的自动收起由设置页自己占着右侧，不需要这个按钮
    const show = panel.isCollapsed() && !panel.isAutoCollapsed();
    hintMore.hidden = !show;
    hintMore.textContent = show ? t('hint.expandPanel') : '';
  }

  // ------------------------------------------------------------ 首访引导
  // 第一次打开（或从没关过）时盖一张说明卡：一句话说清这页是干嘛的，再列四条基本操作。
  // 点「开始使用」或按 Esc 关闭，关闭后记在 localStorage 里不再自动弹；顶栏「说明」随时再打开。
  const GUIDE_KEY = 'geo-sandbox.guide.seen';

  function guideSeen() {
    try {
      return window.localStorage.getItem(GUIDE_KEY) === '1';
    } catch (e) {
      return false; // 读不到存储：当作没看过，每次打开都引导一次
    }
  }

  function markGuideSeen() {
    try {
      window.localStorage.setItem(GUIDE_KEY, '1');
    } catch (e) {
      // 写不进去就不记：下次打开还会再引导一次
    }
  }

  function renderGuideText() {
    guideTitleEl.textContent = t('guide.title');
    guideWhatEl.textContent = t('guide.what');
    guideListEl.textContent = '';
    for (const key of ['guide.item1', 'guide.item2', 'guide.item3', 'guide.item4']) {
      const li = document.createElement('li');
      li.textContent = t(key);
      guideListEl.appendChild(li);
    }
    guideCloseBtn.textContent = t('guide.close');
    guideBtn.textContent = t('btn.guide');
  }

  function openGuide() {
    guideEl.hidden = false;
    if (typeof guideCloseBtn.focus === 'function') guideCloseBtn.focus();
  }

  function closeGuide() {
    if (guideEl.hidden) return;
    guideEl.hidden = true;
    markGuideSeen();
    if (typeof guideBtn.focus === 'function') guideBtn.focus();
  }

  guideCloseBtn.addEventListener('click', closeGuide);
  guideBtn.addEventListener('click', () => (guideEl.hidden ? openGuide() : closeGuide()));

  // 「公式与出处」弹层：两栏，左栏只列 citations.js 已登记的文献（规范式 + 论文名称链接），右栏是静态说明
  function renderFormulasText() {
    formulasTitleEl.textContent = t('formulas.title');
    formulasCloseBtn.textContent = t('formulas.close');
    formulasBtn.textContent = t('btn.formulas');
    formulasBodyEl.textContent = '';
    const grid = document.createElement('div');
    grid.className = 'formulas-grid';
    const left = document.createElement('section');
    left.className = 'formulas-col';
    const listTitle = document.createElement('h3');
    listTitle.className = 'formulas-subtitle';
    listTitle.textContent = t('formulas.listTitle');
    left.appendChild(listTitle);
    const list = document.createElement('ul');
    list.className = 'formulas-list';
    for (const c of Object.values(CITATIONS)) {
      const li = document.createElement('li');
      li.className = 'formulas-item';
      const ref = document.createElement('span');
      ref.className = 'formulas-ref';
      ref.textContent = `${c.authors}（${c.year}）${c.journal}`;
      const link = document.createElement('a');
      link.setAttribute('href', c.url);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
      link.textContent = c.title;
      li.appendChild(ref);
      li.appendChild(link);
      list.appendChild(li);
    }
    left.appendChild(list);
    const right = document.createElement('section');
    right.className = 'formulas-col';
    const noteTitle = document.createElement('h3');
    noteTitle.className = 'formulas-subtitle';
    noteTitle.textContent = t('formulas.noteTitle');
    const note = document.createElement('p');
    note.className = 'formulas-note';
    note.textContent = t('formulas.note');
    right.appendChild(noteTitle);
    right.appendChild(note);
    grid.appendChild(left);
    grid.appendChild(right);
    formulasBodyEl.appendChild(grid);
  }

  function openFormulas() {
    formulasEl.hidden = false;
    if (typeof formulasCloseBtn.focus === 'function') formulasCloseBtn.focus();
  }

  function closeFormulas() {
    if (formulasEl.hidden) return;
    formulasEl.hidden = true;
    if (typeof formulasBtn.focus === 'function') formulasBtn.focus();
  }

  formulasCloseBtn.addEventListener('click', closeFormulas);
  formulasBtn.addEventListener('click', () => (formulasEl.hidden ? openFormulas() : closeFormulas()));
  // 一键关 / 开图上所有文字：模块面板与分享链接、方案库共用同一个状态键
  labelsBtn.addEventListener('click', () => setState({ view: { labels: !(state.view.labels !== false) } }));

  // 焦点陷阱：对话框开着时 Tab / Shift+Tab 只在卡内可聚焦的元素之间循环，焦点跑不到遮罩后面；
  // 焦点此刻不在卡内（被别的操作挪走了）时，Tab 先把它拉回卡里。
  const GUIDE_FOCUSABLE = ['button', 'a[href]', 'input', 'select', 'textarea', '[tabindex]'];
  function dialogFocusables(dialogEl) {
    const out = [];
    for (const sel of GUIDE_FOCUSABLE) {
      for (const el of dialogEl.querySelectorAll(sel)) if (!el.disabled && !el.hidden) out.push(el);
    }
    return out;
  }
  function trapTab(e, dialogEl) {
    const items = dialogFocusables(dialogEl);
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const inside = items.includes(active);
    const next = e.shiftKey ? (inside && active !== first ? null : last) : inside && active !== last ? null : first;
    if (!next) return; // 卡内还有下一个可聚焦元素：交给浏览器自己走
    e.preventDefault();
    if (typeof next.focus === 'function') next.focus();
  }
  window.addEventListener('keydown', (e) => {
    if (!e || guideEl.hidden) return;
    if (e.key === 'Escape') {
      closeGuide();
      return;
    }
    if (e.key !== 'Tab') return;
    trapTab(e, guideEl);
  });
  window.addEventListener('keydown', (e) => {
    if (!e || formulasEl.hidden) return;
    if (e.key === 'Escape') {
      closeFormulas();
      return;
    }
    if (e.key !== 'Tab') return;
    trapTab(e, formulasEl);
  });

  const flags = { terrain: true, ve: false, colors: true, contours: true, ab: true, legend: true, v2: true };

  // 2D 晕渲开关：记在 state.marks.hillshade（与公里格网同一个命名空间，随方案保存与调出）；没写过时默认开
  function hillshadeOn() {
    return !(state.marks && state.marks.hillshade === false);
  }

  // 动画期间（侵蚀过程、泥石流流动）的降负载状态：on 为真时 refresh() 只重传 3D 网格与着色；
  // lines 为真时等高线、剖面与 2D 照常跟着走。depth 是嵌套计数（模块与外壳各调一次也算一层）。
  const stream = { on: false, lines: false, depth: 0 };

  const overlays = createOverlays({
    v3,
    v2,
    getGrid: () => terrain.grid(),
    rainScale: () => (settings.state.quality === 'fine' ? 1 : 0.25), // 默认档：雨粒子用基础量的一半
    theme,
    getQuality: () => settings.state.quality,
    onChange: (what) => {
      if (what === 'contours' || what === 'all') {
        flags.contours = true;
        flags.legend = true; // 等高线开了没有：线型图例跟着显隐
        syncCanvasText(); // 等高距变了：2D 画布的文字说明里写着等高距
      }
      if (what !== 'settle') flags.v2 = true; // 滑体下沉只动 3D 网格，2D 不必重绘
    },
  });

  // 「图上文字」总开关：部位标注、等高线数字、A/B 字母与图例一起跟随 state.view.labels。
  // 拖动 / 旋转 / 缩放期间的临时收起不走这里，由 viewport3d 的 onInteract 直接调 overlays。
  function applyLabelsVisible(on) {
    const show = on !== false;
    overlays.setLabelsVisible(show);
    v3.setLabelsVisible(show);
    document.documentElement.dataset.labels = show ? 'on' : 'off';
    labelsBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
    flags.v2 = true;
  }
  applyLabelsVisible(state.view.labels);

  // 面板最顶上的主操作条：模块把「开始泥石流」这类主操作放进来，排在「显示」分组之上，
  // 面板内容再长也不用滚动就能看到。模块用 ctx.panel.inSection(ctx.actions, () => { ... }) 往里挂控件；
  // 切模块时由 enterModule 清空；没挂控件时它不占高度。
  // 它不是面板自己的固定分组，模块调 panel.clear()（例如换地形类型时整块重画）会把它一起摘掉，
  // 所以给 clear 包一层：清完把主操作条补回最上面。
  // 面板整体收起时（手动收起，或设置页打开期间自动收起）整条浮到画布右上角：提示里说的主操作按钮始终看得见。
  const panelContent = panel.el.querySelector('.panel-content');
  const actionsEl = document.createElement('div');
  actionsEl.className = 'panel-actions';

  function placeActions() {
    const floating = panel.isShownCollapsed();
    actionsEl.classList.toggle('stage-actions', floating);
    if (floating) viewportEl.appendChild(actionsEl);
    else panelContent.prepend(actionsEl);
    syncHintMore();
    syncNavState();
  }

  const panelClear = panel.clear;
  panel.clear = function clearPanel() {
    panelClear.call(this);
    placeActions();
  };
  panel.onCollapsedChange = placeActions;
  placeActions();

  // 外壳固定的「显示」分组：永远在面板最上面，切模块时保留
  // 天空：cycle 为真时时刻按 SKY.HOURS_PER_SEC 自动往前走；follow 为真时光照方向跟着日月走，否则用手动方位；首屏从上午 8 时开始。
  // 昼夜流转默认关闭：首屏时刻停在 8 时，用户手动点「继续」才开始流转（与泥石流的「暂停」区分开）。
  const sky = { cycle: false, follow: true, hour: SKY.START_HOUR };
  function onSky(patch) {
    if (patch.cycle != null) sky.cycle = !!patch.cycle;
    if (patch.follow != null) sky.follow = !!patch.follow;
    if (patch.hour != null && Number.isFinite(Number(patch.hour))) sky.hour = wrapHour(patch.hour);
    v3.setSky({ hour: sky.hour, on: sky.follow });
    globalSection.refresh();
    syncTimebar();
    syncRunning(); // 昼夜流转开着：时间轴按键换成「运行中」
  }
  let activeId = ''; // 当前模块 id（同条件基线对比的分组需要读它）
  let tilesTerrainType = state.terrain.type; // 上次同步手涂瓦片时的地貌类型（用于判断保留还是重采样）

  // 手涂覆被瓦片跟随栅格变化：N 相同且地貌类型相同 → 保留涂改与历史；否则按最近邻重采样（历史由热岛侧清空）
  function syncTilesToGrid(grid) {
    if (!grid) return;
    const type = state.terrain.type;
    const cur = state.tiles;
    if (!cur || !cur.codes) {
      tilesTerrainType = type;
      return;
    }
    if (cur.N === grid.N && tilesTerrainType === type && cur.version === 1) return;
    const next = cur.N === grid.N ? { version: 1, N: grid.N, codes: new Uint8Array(cur.codes) } : resampleTiles(cur, grid.N);
    tilesTerrainType = type;
    setState({ tiles: next });
  }
  const globalSection = createGlobalSection({
    panel,
    state,
    setState,
    onExportPNG: exportPNG,
    onApplyScheme: applyScheme,
    onResetView: () => v3.resetView(),
    sky,
    onSky,
    onHint: (text) => hint.set(text),
    getModule: () => activeId,
    getGrid: () => terrain.grid(),
  });

  // ------------------------------------------------------------ 剖面区的时间轴
  // 显示网页里的当前时刻（只写时分）、一条 0–24 时的轴和游标；按键暂停 / 继续：暂停后时刻停住。
  // 暂停与面板里的「昼夜流转」是同一件事：按下暂停就是关掉流转，再按继续就是打开。
  // 轴可以拖：按住游标（或轴上任意位置）拖到某一时刻，拖动中昼夜光照与阴影跟着变，松开后时刻停在那里。
  let shownClock = '';
  function syncTimebar() {
    const text = clockText(sky.hour);
    if (text !== shownClock) {
      shownClock = text;
      timeNowEl.textContent = text;
      const p = `${((sky.hour / SKY.HOURS) * 100).toFixed(2)}%`;
      timeMarkEl.style.left = p;
      timeFillEl.style.width = p;
    }
    timeTrackEl.setAttribute('aria-valuenow', String(Number(sky.hour.toFixed(2))));
    timeTrackEl.setAttribute('aria-valuetext', text);
    timeTrackEl.setAttribute('aria-label', t('time.axis'));
    const label = sky.cycle ? t('time.pause') : t('time.resume');
    if (timeBtn.textContent !== label) {
      timeBtn.textContent = label;
      timeBtn.setAttribute('aria-pressed', String(!sky.cycle));
    }
  }
  timeBtn.addEventListener('click', () => onSky({ cycle: !sky.cycle }));
  syncTimebar();

  // 时间轴键盘操作：方向键 ±0.5 时，PageUp/PageDown ±1 时，Home / End 到两端
  timeTrackEl.addEventListener('keydown', (ev) => {
    let hour = null;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') hour = sky.hour + 0.5;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') hour = sky.hour - 0.5;
    else if (ev.key === 'PageUp') hour = sky.hour + 1;
    else if (ev.key === 'PageDown') hour = sky.hour - 1;
    else if (ev.key === 'Home') hour = 0;
    else if (ev.key === 'End') hour = SKY.HOURS - 0.1;
    if (hour == null) return;
    ev.preventDefault();
    onSky({ cycle: false, hour: Math.min(SKY.HOURS - 0.1, Math.max(0, hour)) });
  });

  // 时间轴拖动：指针按在轴上就定到那一刻，按住拖动时时刻跟着指针走；拖动期间关掉昼夜流转，松开后时刻停在该处。
  let timeDragging = false;
  function hourAtPointer(ev) {
    const rect = timeTrackEl.getBoundingClientRect();
    if (!(rect.width > 0) || !Number.isFinite(Number(ev.clientX))) return null;
    const t = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
    return Math.min(0.9999, t) * SKY.HOURS; // 最右端不到 24 时：避免折回 0 时游标跳回左边
  }
  timeTrackEl.addEventListener('pointerdown', (ev) => {
    if (ev.button != null && ev.button !== 0) return;
    const hour = hourAtPointer(ev);
    if (hour == null) return;
    timeDragging = true;
    if (typeof timeTrackEl.setPointerCapture === 'function' && ev.pointerId != null) timeTrackEl.setPointerCapture(ev.pointerId);
    onSky({ cycle: false, hour });
    if (typeof ev.preventDefault === 'function') ev.preventDefault();
  });
  timeTrackEl.addEventListener('pointermove', (ev) => {
    if (!timeDragging) return;
    const hour = hourAtPointer(ev);
    if (hour != null) onSky({ hour });
  });
  const endTimeDrag = () => {
    timeDragging = false;
  };
  timeTrackEl.addEventListener('pointerup', endTimeDrag);
  timeTrackEl.addEventListener('pointercancel', endTimeDrag);

  // ------------------------------------------------------------ 主视区大画布
  // 大画布挂在 #viewport 内、盖在 3D / 2D 画布之上；挂载期间隐藏这两个画布、图例与剖面区，#notice 留在最上层。
  function createStage() {
    let holder = null;
    let entries = [];
    return {
      isActive: () => holder !== null,
      canvas({ height, width }) {
        if (!holder) {
          holder = document.createElement('div');
          holder.className = 'stage-layer';
          viewportEl.insertBefore(holder, noticeEl); // 排在 #notice 之前，提示条保持在最上层
          view3dEl.hidden = true;
          view2dEl.hidden = true;
          legendEl.hidden = true;
          profileEl.hidden = true; // 不用剖面的模块：剖面区整块收起，主视区占满
          stageEl.classList.add('no-profile');
        }
        const el = document.createElement('canvas');
        el.className = 'stage-canvas';
        el.style.height = `${height}px`;
        el.style.width = width ? `${width}px` : '100%';
        holder.appendChild(el);
        const entry = makeCanvasHandle(el, { height, width });
        entries.push(entry);
        return entry.handle;
      },
      clear() {
        if (!holder) return;
        for (const e of entries) e.cancel();
        entries = [];
        holder.remove();
        holder = null;
        profileEl.hidden = false;
        stageEl.classList.remove('no-profile');
        flags.ab = true; // 剖面区回来了：按当前栅格重新采样一遍
        applyView();
        legendSig = null; // 强制重建图例并恢复显示
        refreshLegend();
      },
      resize() {
        if (!holder) return;
        for (const e of entries) {
          const w = e.handle.el.clientWidth;
          if (w > 0 && w !== e.handle.width) {
            e.handle.width = w;
            e.handle.el.width = Math.max(1, Math.round(w * e.dpr));
            e.handle.redrawNow();
          }
        }
      },
    };
  }
  const stage = createStage();

  // 字段接口：与 core 同名同义，额外保证视图重绘。模块一律用 ctx 里的这一套。
  const fields = {
    setField(name, spec) {
      const f = setField(name, spec);
      flags.colors = true;
      flags.legend = true;
      return f;
    },
    setActiveField(name) {
      const ok = setActiveField(name);
      if (ok) {
        flags.colors = true;
        flags.legend = true;
      }
      return ok;
    },
    getActiveField,
    getField,
    clearField(name) {
      const had = clearField(name);
      if (had) {
        flags.colors = true;
        flags.legend = true;
      }
      return had;
    },
  };

  let rngCache = null;
  let noiseCache = null;

  // 积水深度之和（米）：判断重建后积水是不是全没了
  function pondingDepth() {
    const rain = water.water.rain;
    if (!rain) return 0;
    let sum = 0;
    for (let i = 0; i < rain.length; i++) sum += rain[i];
    return sum;
  }

  // ------------------------------------------------------------ 地貌尺度与标注基准
  // 沙丘地貌的高程标注改写相对沙床的净高：图例色带与数字都按「高程 − 基准」给，色带颜色仍按绝对高程取。
  // 刻度只取 0–25 m 里的整 5 m（两端极值落在 0–25 m 之外，不进图例），读数落在 0–25 m。
  const REL_MARKS = [0, 5, 10, 15, 20, 25];
  function installRelativeElevation(grid, datum) {
    const data = new Float32Array(grid.data.length);
    for (let k = 0; k < data.length; k++) data[k] = grid.data[k] - datum;
    const min = grid.min - datum;
    const max = grid.max - datum;
    const span = max - min || 1;
    const hs = REL_MARKS.filter((h) => h > min && h < max);
    setField('elevation', {
      data,
      min,
      max,
      color: (v, t, out) => hypsometricColor(v + datum, out),
      legend: {
        title: tr('terrain.legend.relElevation', '相对沙床的净高'),
        titleKey: 'terrain.legend.relElevation',
        datumM: datum, // 外壳在标题后补「，基准 X m」
        unit: 'm',
        stops: hs.map((h) => ({ t: (h - min) / span, label: `${Math.round(h)}`, color: hypsometricColor(h + datum) })),
      },
    });
  }

  // 每次重建栅格后同步地貌尺度：当前地貌的每单位米数（只给视口用：视觉高度换算、尘埃速度、公里格网）、
  // 高程标注基准（沙丘标相对沙床的净高）、公里格网步长。
  // 地形构造器不读这个全局值（每单位米数由 buildTerrain 显式传进各 makeXxx），所以写在重建之后也不影响地形生成。
  function syncLandformScale(grid) {
    if (!grid) return;
    const spec = terrain.spec();
    setWorldMetersPerUnit(grid.metersPerUnit);
    const datum = spec && Number.isFinite(spec.datumM) ? spec.datumM : 0;
    overlays.setDatum(datum);
    v2.setKmGrid(!!(state.marks && state.marks.kmGrid), spec && spec.kmStepM);
    if (datum > 0) {
      installRelativeElevation(grid, datum);
      flags.colors = true;
      flags.legend = true;
    }
    syncAbsoluteLabels();
  }

  // 口径标注（批判记录第二轮第 6 条）：沙丘地貌的图例、等高线与剖面标的是相对沙床的净高，
  // 气象沙盘的水位滑块与蓄水读数却是绝对高程。同屏两套口径时给水位滑块标题补「（绝对高程）」；
  // 值域与读数不变，其余地貌不加后缀。
  function syncAbsoluteLabels() {
    const spec = terrain.spec();
    const datum = spec && Number.isFinite(spec.datumM) ? spec.datumM : 0;
    const base = t('weather.level');
    if (base === 'weather.level') return; // 气象模块还没登记词典：面板里不会有这个标题
    const suffix = t('label.absElevation');
    const want = datum > 0 ? `${base}${suffix}` : base;
    for (const row of panelContent.querySelectorAll('.ctl-slider')) {
      const name = row.querySelector('.ctl-label');
      if (!name) continue;
      const text = name.textContent;
      if (text !== base && text !== `${base}${suffix}`) continue; // 只认水位滑块这一行
      if (text !== want) name.textContent = want;
    }
  }

  let pondingLost = false; // 重建后积水全没了：等模块的 onState 跑完再写提示条，免得被模块自己的提示盖掉

  function flushPondingNotice() {
    if (!pondingLost) return;
    pondingLost = false;
    hint.set(t('hint.waterReset'));
  }

  // 初始水域：地形类型的 build 规格给出 waterLevel（米）时，高程低于水位的格子入水；否则初始无水。
  // 这条规则对所有地形类型通用，模块不必自己接线；每次栅格重建后都重做一遍。
  // keepRain：栅格重建（随机再造、切换地形、侵蚀一步）时把已有积水带到新栅格上，按新 cap 夹取；
  // 新地形上无处可蓄（夹取后一点不剩）时写提示条，不让积水静默消失。
  function initWaterFor(grid, keepRain = false) {
    if (!grid) return;
    const had = keepRain ? pondingDepth() : 0;
    const spec = terrain.spec();
    const level = spec && Number.isFinite(spec.waterLevel) ? spec.waterLevel : null;
    if (level === null) {
      water.initWater(grid, { mask: null, level: 0, keepRain });
    } else {
      const mask = new Uint8Array(grid.data.length);
      for (let k = 0; k < mask.length; k++) mask[k] = grid.data[k] < level ? 1 : 0;
      water.initWater(grid, { mask, level, keepRain });
    }
    if (had > 0 && pondingDepth() === 0) pondingLost = true;
  }

  // 降水蓄水：降雨强度是共享状态，蓄水定时器挂在外壳上，任何模块里拉高降雨都会积水（不只在气象沙盘）。
  // 每加一次水后调用当前模块的 onWater（可选），让模块自己的积水读数跟着刷新。
  let pondTimer = 0;

  // 让当前模块的积水读数跟着刷新（模块没实现 onWater 就什么都不做）
  function callOnWater() {
    const mod = registry.modules.find((m) => m.id === activeId);
    if (!mod || !mod.onWater) return;
    try {
      mod.onWater();
    } catch (err) {
      console.error(`模块 ${mod.id} 的 onWater 出错`, err);
    }
  }

  function syncPond() {
    const raining = state.weather.rain > 0;
    syncRainSound(state.weather.rain); // 降水状态下有雨声，雨停后静音
    if (raining && !pondTimer) {
      pondTimer = setInterval(() => {
        const grid = terrain.grid();
        if (!grid || !(state.weather.rain > 0)) return;
        water.addRain(grid, rainDepthPerTick(state.weather.rain));
        callOnWater();
      }, POND_TICK_MS);
    } else if (!raining && pondTimer) {
      clearInterval(pondTimer);
      pondTimer = 0;
    }
  }

  // 主操作条里的「下渗」（批判记录第二轮第 11 条）：降水蓄水由外壳按共享雨强驱动，任何模块里拉高雨强都会积水；
  // 模块自己没带下渗入口时（边坡、泥石流），外壳往主操作条里补一个：反复下渗直到没有积水，下渗期间下雨的话雨水会继续补进来。
  let pondInfTimer = 0;
  let infiltrateBtn = null; // 外壳补进主操作条的那个「下渗」按钮（模块自带的不归外壳管）

  // ------------------------------------------------------------ 「运行中」状态
  // 三种语义各走各的颜色：选中 = 墨色实底，主操作 = 蓝色实底，运行中 = 绿色实底 + 呼吸点。
  // 动画期间（侵蚀过程、泥石流流动、垮塌）主操作条整体换成运行中；下渗进行中、昼夜流转中同理。
  function syncRunning() {
    actionsEl.classList.toggle('is-running', stream.on);
    actionsEl.setAttribute('data-running', stream.on ? '1' : '0');
    timeBtn.classList.toggle('is-running', sky.cycle);
    if (infiltrateBtn) infiltrateBtn.classList.toggle('is-running', pondInfTimer !== 0);
  }

  function stopPondInfiltrate() {
    if (pondInfTimer) {
      clearInterval(pondInfTimer);
      pondInfTimer = 0;
    }
    syncRunning();
  }

  function startPondInfiltrate() {
    if (pondInfTimer) return;
    pondInfTimer = setInterval(() => {
      const more = water.infiltrate(INFILTRATE_STEP);
      callOnWater();
      if (!more) stopPondInfiltrate();
    }, INFILTRATE_TICK_MS);
    syncRunning();
  }

  // 模块面板里已经有下渗按钮（气象沙盘、地形实验室自带）就不重复挂
  function panelHasInfiltrate() {
    const label = t('pond.infiltrate');
    for (const btn of panelContent.querySelectorAll('.ctl-button button')) {
      if (btn.textContent === label) return true;
    }
    return false;
  }

  // 摘掉外壳补的「下渗」按钮（连同它所在的 .ctl 行）
  function removeInfiltrateAction() {
    if (!infiltrateBtn) return;
    const row = infiltrateBtn.parentNode;
    infiltrateBtn.remove();
    if (row && row.parentNode && row.classList && row.classList.contains('ctl-button') && row.querySelectorAll('button').length === 0) row.remove();
    infiltrateBtn = null;
  }

  function syncInfiltrateAction() {
    if (!INFILTRATE_ALLOW.has(activeId)) {
      removeInfiltrateAction();
      return;
    }
    if (panelHasInfiltrate()) return;
    panel.inSection({ el: actionsEl, body: actionsEl }, () => {
      infiltrateBtn = panel.button({ label: t('pond.infiltrate'), onClick: startPondInfiltrate });
    });
    syncRunning();
  }

  // 模块拿到的上下文。grid / rng / noise 是取值器，始终反映当前栅格与种子。
  const ctx = {
    panel,
    actions: actionsEl, // 面板最顶上的主操作条（见 actionsEl）
    fields,
    overlays,
    stage,
    profile: profileApi,
    hint,
    terrain,
    state,
    setState,
    subscribe,
    t, // 取词：按当前语言查词典，缺失回退 zh-CN，再缺失返回 key 本身
    theme, // get(name) 取当前主题颜色；fontScale() 取字体大小档位系数
    get quality() {
      return settings.state.quality; // 'default' | 'fine'
    },
    water, // 水域内核的全部导出（initWater / setLevel / addRain / infiltrate / resetWater / waterStats / water）
    get view() {
      return state.view; // 视图外观状态的只读引用
    },
    // 块体基底高程（米）：给模块画剖面切面用
    blockBase() {
      return baseElevation(terrain.grid());
    },
    webgl: v3.ok, // 3D 视口是否可用；拿不到 WebGL 时为 false
    viewport3d: v3, // 3D 视口句柄：setCloudField / setDust / setFog 等只读用途
    view2d: v2, // 2D 俯视图句柄：setKmGrid / setPartLabels 等只读用途
    get grid() {
      return terrain.grid();
    },
    get rng() {
      if (!rngCache || rngCache.seed !== state.lab.seed) rngCache = makeRng(state.lab.seed);
      return rngCache;
    },
    get noise() {
      if (!noiseCache || noiseCache.seed !== state.terrain.seed) {
        noiseCache = makeNoise(state.terrain.seed);
        noiseCache.seed = state.terrain.seed;
      }
      return noiseCache;
    },
    // 主动重建栅格：效果与「state.terrain 几何参数变化」完全一样（3D 网格、2D、剖面、等高线、叠加层、图例、颜色全部重刷）
    rebuildTerrain() {
      cancelMorph(); // 过渡中主动重建：旧过渡直接结束，按新栅格整体重刷
      const grid = terrain.rebuild();
      syncLandformScale(grid);
      initWaterFor(grid, true);
      syncTilesToGrid(grid);
      flushPondingNotice();
      flags.terrain = true;
      return grid;
    },
    // 栅格数据被就地改写后调用（垮塌动态这类逐步改高程的计算）：不重新生成栅格，
    // 按附录 A 的 A3 修订把缓存整体失效——栅格 min/max 与坡度缓存重算、内置场重装、版本号 +1、
    // 换新栅格对象让按对象身份缓存的模块一并失效；随后 3D 网格、2D、等高线、剖面、着色、图例整体重传。
    // 返回改写后的栅格（与 ctx.grid 是同一个对象）。
    touchTerrain() {
      cancelMorph();
      const grid = terrain.touch();
      if (!grid) return null;
      flags.terrain = true;
      return grid;
    },
    // 侵蚀层就地登记：写 state.terrain.erosion 并同步状态快照，但不触发栅格重建——
    // 模块随后按显示值就地改写栅格并调 touchTerrain；几何参数变化时的重建仍按这一层出栅格。
    // 几何签名一律用外壳导出的那一个函数（terrain.geometryKey，与高程修正层共用）重算；
    // 模块自己算的键与它不一致时写一条控制台，不再让某一层被静默丢弃。
    setErosionLayer(layer) {
      if (layer) {
        const key = terrain.geometryKey();
        if (layer.key !== key) console.error(`侵蚀层的几何签名「${layer.key}」与外壳导出的「${key}」不一致，已按外壳导出的签名登记`);
        layer.key = key;
      }
      state.terrain.erosion = layer || null;
      lastTerrain = { ...state.terrain };
      return layer;
    },
    // 动画期间（侵蚀过程、泥石流流动）只重传 3D 网格与着色：等高线、2D、剖面、图例与叠加层
    // 停到结束后补算一次。lines 为 true 时等高线、剖面与 2D 照常跟着走（侵蚀过程动画要看到沟道逐步下切）。
    beginStream({ lines = false } = {}) {
      stream.depth++;
      if (stream.on) {
        if (lines) stream.lines = true;
        return;
      }
      stream.on = true;
      stream.lines = !!lines;
      overlays.setPaused(true);
      syncRunning(); // 动画期间主操作条换成「运行中」
    },
    endStream() {
      if (!stream.on) return;
      if (--stream.depth > 0) return;
      stream.depth = 0;
      stream.on = false;
      stream.lines = false;
      overlays.setPaused(false);
      flags.terrain = true; // 结束后整体补刷一次
      syncRunning();
    },
    WORLD,
    makeGrid,
    sampleLine,
    d8Flow,
    contourSegments,
    hypsometricColor,
    slopeColor,
    lerpColor,
    setField: fields.setField,
    setActiveField: fields.setActiveField,
    makeRng,
    makeNoise,
  };
  // 「随机再造」的防护入口（模块面板里的那个按钮也走它，见 requestRandom）
  ctx.requestRandom = requestRandom;

  // ------------------------------------------------------------ 字段着色
  let colorBuf = null;

  // 单色：外壳不取任何字段——模块着色（FoS 等）与图例都不显示，2D 底图与 3D 一样取单色。
  // 不注册常量 mono 字段：模块每次 recompute 都会 setActiveField，会把它盖掉。
  function monoOn() {
    return state.terrain.coloring === 'mono';
  }

  function activeField() {
    const grid = terrain.grid();
    if (!grid || monoOn()) return null;
    const f = getField(getActiveField());
    if (f && f.data.length === grid.data.length) return f;
    const e = getField('elevation');
    return e && e.data.length === grid.data.length ? e : null;
  }

  // 色觉辅助：把 0–1 的值分成 6 档，每档叠一种纹理（0 实底、1 斜线、2 反斜线、3 点、4 交叉、5 横线）。
  // 地表着色按格点坐标叠纹理，图例按同档画同一种纹路：黑白色觉或灰度下也能分辨各档。
  const PATTERN_BANDS = 6;
  function patternBand(t) {
    return Math.min(PATTERN_BANDS - 1, Math.max(0, Math.floor(Math.min(0.9999, Math.max(0, t)) * PATTERN_BANDS)));
  }
  function patternMask(band, i, j) {
    switch (band) {
      case 1:
        return (i + j) % 8 < 3;
      case 2:
        return ((i - j) % 8 + 8) % 8 < 3;
      case 3:
        return (i % 6 === 0 && j % 6 === 0) || (i % 6 === 3 && j % 6 === 3);
      case 4:
        return (i + j) % 10 < 2 || ((i - j) % 10 + 10) % 10 < 2;
      case 5:
        return j % 6 < 2;
      default:
        return false;
    }
  }
  function colorAidOn() {
    return settings.state.colorblind === 'on';
  }

  function refreshColors() {
    const grid = terrain.grid();
    if (!grid) return;
    const n = grid.data.length;
    if (!colorBuf || colorBuf.length !== n * 3) colorBuf = new Uint8ClampedArray(n * 3);
    if (monoOn()) {
      for (let p = 0; p < n * 3; p += 3) {
        colorBuf[p] = MONO_RGB[0];
        colorBuf[p + 1] = MONO_RGB[1];
        colorBuf[p + 2] = MONO_RGB[2];
      }
    } else {
      const f = activeField();
      if (!f) return;
      const span = f.max - f.min || 1;
      // 材质层细节扰动：沙丘地貌的沙波纹只改底色明暗，不进高程
      const spec = terrain.spec();
      const ripple = spec && typeof spec.ripple === 'function' ? spec.ripple : null;
      const scratch = [0, 0, 0]; // 整个循环复用同一个缓冲：字段的 color 拿到它就写进去，不再逐格分配
      const N = grid.N;
      const aid = colorAidOn();
      for (let k = 0; k < n; k++) {
        const v = f.data[k];
        let t = (v - f.min) / span;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const c = f.color(v, t, scratch) || scratch;
        let r = c[0];
        let g = c[1];
        let b = c[2];
        if (ripple) {
          const w = grid.toWorld(k % N, (k / N) | 0);
          const s = ripple(w[0], w[1]);
          r *= s;
          g *= s;
          b *= s;
        }
        if (aid) {
          const bi = patternBand(t);
          if (patternMask(bi, k % N, (k / N) | 0)) {
            // 亮底压暗、暗底提亮：浅色与深色主题下纹理都看得出来
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const factor = lum > 128 ? 0.68 : 1.34;
            r = Math.min(255, Math.round(r * factor));
            g = Math.min(255, Math.round(g * factor));
            b = Math.min(255, Math.round(b * factor));
          }
        }
        const p = k * 3;
        colorBuf[p] = r;
        colorBuf[p + 1] = g;
        colorBuf[p + 2] = b;
      }
    }
    v3.setColors(colorBuf);
    v2.setBase(colorBuf);
    if (soft3d) soft3d.setColors(colorBuf);
  }

  // ------------------------------------------------------------ 等高线（2D / 3D 共用同一批线段）
  // 分层结果由叠加层按「栅格对象 + 等高距 + 计曲线间隔 + 开关」缓存一份，外壳只取不重算：
  // 每次换栅格 marching squares 只跑一遍。
  let contourLayers = null;

  function refreshContours() {
    const grid = terrain.grid();
    const { interval } = overlays.contourSpec();
    if (!grid || !(interval > 0)) {
      contourLayers = { index: null, mid: null };
      v3.setContours(null, null);
      v2.setContours(null, null);
      return;
    }
    const layers = overlays.contourLayers();
    contourLayers = layers ? { index: layers.index, mid: layers.mid } : { index: null, mid: null };
    applyContours();
  }

  // 两个画质档都画等高线：3D 与 2D 俯视图用同一批线段
  function applyContours() {
    v3.setContours(contourLayers.index, contourLayers.mid);
    v2.setContours(contourLayers.index, contourLayers.mid);
  }

  // ------------------------------------------------------------ A/B 与剖面
  function refreshAB() {
    const grid = terrain.grid();
    const { a, b } = state.ui.ab;
    v3.setAB(a, b);
    v2.setAB(a, b);
    if (soft3d) soft3d.setAB(a, b);
    const spec = terrain.spec();
    const datum = spec && Number.isFinite(spec.datumM) ? spec.datumM : 0; // 剖面纵轴按基准换算
    if (grid && !profileEl.hidden) profile.setLine(sampleLine(grid, a, b), state.terrain.ve, datum); // 剖面区收起时不用采样
  }

  // ------------------------------------------------------------ 图例
  // legendSig 是上一帧画出来的图例签名：字段对象（色带图例）、'lines:<纸面 id>'（线型图例）、'none:<纸面 id>'（不画）或 null。
  let legendSig = null;

  // 自带底色的两种纸面（针笔图版 / 石膏白模）整个表面是同一种纸色，高程色带与坡度色带在画面上都不成立：
  // 这两种纸面下一律不画色带图例，改画线型图例（墨线粗细 = 计曲线 / 首曲线），线宽、线色、不透明度取当前纸面的等高线样式；
  // 等高线关掉（等高距为 0）时什么都不画。
  function legendPaperStyle() {
    const style = paperStyle(state.view.paper);
    return style.surface === null ? null : style;
  }

  function refreshLegend() {
    const style = legendPaperStyle();
    const showLines = !!style && overlays.contourSpec().interval > 0;
    const f = style ? null : activeField();
    const sig = style ? (showLines ? `lines:${style.id}` : `none:${style.id}`) : f;
    if (sig === legendSig) return;
    legendSig = sig;
    legendEl.textContent = '';
    if (style) {
      if (!showLines) {
        legendEl.hidden = true;
        return;
      }
      legendEl.hidden = stage.isActive(); // 大画布挂载期间图例让位
      const title = document.createElement('div');
      title.className = 'legend-title';
      title.textContent = t('legend.lineTitle');
      const lines = document.createElement('div');
      lines.className = 'legend-lines';
      for (const [key, line] of [
        ['legend.indexLine', style.contourIndex],
        ['legend.midLine', style.contourMid],
      ]) {
        const row = document.createElement('div');
        row.className = 'legend-line-row';
        const swatch = document.createElement('span');
        swatch.className = 'legend-line';
        swatch.style.height = `${line.width}px`;
        swatch.style.background = hexToCss(line.color);
        swatch.style.opacity = String(line.opacity);
        const label = document.createElement('span');
        label.textContent = t(key);
        row.append(swatch, label);
        lines.appendChild(row);
      }
      legendEl.append(title, lines);
      return;
    }
    const stops = f && f.legend && f.legend.stops ? f.legend.stops : [];
    if (!stops.length) {
      legendEl.hidden = true;
      return;
    }
    legendEl.hidden = stage.isActive(); // 大画布挂载期间图例让位
    const title = document.createElement('div');
    title.className = 'legend-title';
    const titleText = f.legend.titleKey ? t(f.legend.titleKey) : f.legend.title;
    // 有基准的图例（沙丘的相对沙床净高）在标题后写明基准
    const datumText = f.legend.datumM
      ? t('legend.datumSuffix')
          .replace('{label}', t('terrain.legend.datum'))
          .replace('{value}', String(Math.round(f.legend.datumM)))
      : '';
    title.textContent = `${titleText}${f.legend.unit ? `（${f.legend.unit}）` : ''}${datumText}`;
    const body = document.createElement('div');
    body.className = 'legend-body';
    const bar = document.createElement('div');
    bar.className = 'legend-bar';
    bar.style.background = `linear-gradient(to top, ${stops
      .map((s) => `rgb(${(s.color || [128, 128, 128]).join(',')}) ${(Math.min(1, Math.max(0, s.t)) * 100).toFixed(2)}%`)
      .join(', ')})`;
    // 色觉辅助：按与地表着色相同的 6 档叠加纹理，黑白色觉下也能对着图例读出档位
    if (colorAidOn()) {
      const pat = document.createElement('div');
      pat.className = 'legend-patterns';
      pat.setAttribute('aria-hidden', 'true');
      for (let b = 1; b < PATTERN_BANDS; b++) {
        const seg = document.createElement('i');
        seg.className = `pat-${b}`;
        seg.style.bottom = `${(b / PATTERN_BANDS) * 100}%`;
        seg.style.height = `${100 / PATTERN_BANDS}%`;
        pat.appendChild(seg);
      }
      bar.appendChild(pat);
    }
    const labels = document.createElement('div');
    labels.className = 'legend-labels';
    const stride = Math.max(1, Math.ceil(stops.length / 7));
    const picked = stops.filter((s, i) => i % stride === 0 || i === stops.length - 1);
    body.append(bar, labels);
    legendEl.append(title, body);
    // 标签按像素高度过滤：与已保留标签的间距小于「字号 × 1.3」就跳过，首尾两个必须保留；
    // 被跳过的刻度仍然体现在色带上（色带是连续的）
    const bodyPx = labels.clientHeight > 0 ? labels.clientHeight : LEGEND_BODY_PX;
    const keep = filterLegendLabels({
      stops: picked,
      heightPx: bodyPx,
      fontSize: LEGEND_LABEL_PX * theme.fontScale(),
    });
    for (const k of keep) {
      const s = picked[k];
      const lab = document.createElement('span');
      lab.textContent = s.label == null ? '' : String(s.label);
      lab.style.bottom = `${(Math.min(1, Math.max(0, s.t)) * 100).toFixed(2)}%`;
      labels.appendChild(lab);
    }
  }

  // ------------------------------------------------------------ 画布的文本替代
  // 3D / 2D 画布对读屏软件是一张「图」：给出当前地貌、高程范围与操作方式的文字说明。
  // 栅格、视图或语言变了才重写（签名没变就不碰 DOM）。
  let canvasTextSig = '';

  function syncCanvasText() {
    const grid = terrain.grid();
    if (!grid) return;
    const def = terrain.current();
    const name = def ? tr(`terrain.name.${def.id}`, def.name) : String(state.terrain.type);
    const min = String(Math.round(grid.min));
    const max = String(Math.round(grid.max));
    const interval = String(Math.round(overlays.contourSpec().interval || 0));
    const sig = `${name}|${min}|${max}|${interval}|${viewIs2D() ? 1 : 0}|${t('aria.view3d')}`;
    if (sig === canvasTextSig) return;
    canvasTextSig = sig;
    const fill = (text) => text.replace('{landform}', name).replace('{min}', min).replace('{max}', max).replace('{interval}', interval);
    view3dEl.setAttribute('aria-label', fill(t('aria.view3d')));
    view2dEl.setAttribute('aria-label', fill(t('aria.view2d')));
    if (viewSoftEl) viewSoftEl.setAttribute('aria-label', fill(t('aria.viewsoft3d')));
    profileCanvas.setAttribute('aria-label', t('aria.profile'));
    compassCanvas.setAttribute('aria-label', t('aria.compass'));
  }

  // ------------------------------------------------------------ 视图切换
  // 实际显示的视口只由设置项 view 决定；拿不到 WebGL2 时用软件 3D 兜底，不强制降回 2D
  function viewIs2D() {
    return resolveView(settings.state.view, v3.ok) === '2d';
  }

  let shownView = ''; // 当前实际显示的视口；与设置一致时不重复 resize / 重绘
  let shownViewSig = ''; // 上一次写进 DOM 的视图签名（视图 / 塑造浮窗 / 大画布 / WebGL 可用性）；签名没变就不再写 DOM

  function applyView() {
    // 塑造模式需要在 2D 俯视图上落笔：没有 WebGL 时塑造期间也停在 2D
    const want = shaping.on && !v3.ok ? '2d' : resolveView(settings.state.view, v3.ok);
    const covered = stage.isActive(); // 大画布挂载期间 3D / 2D 画布保持隐藏
    // 塑造模式（且有 3D）：3D 铺满主视区，2D 俯视图缩成右下角浮窗，笔刷在俯视图上改，3D 同步跟着变
    const inset = shaping.on && v3.ok && !covered;
    const soft = !v3.ok && want === '3d' && !inset && !covered;
    // 每帧都会走到这里：只有签名变了才写一次类名、隐藏属性与提示区文字，3D 模式下不再每帧动 DOM
    const sig = `${want}|${inset ? 1 : 0}|${covered ? 1 : 0}|${v3.ok ? 1 : 0}`;
    if (sig !== shownViewSig) {
      shownViewSig = sig;
      viewportEl.classList.toggle('shaping', inset);
      view3dEl.hidden = covered || !v3.ok || (!inset && want === '2d');
      if (viewSoftEl) viewSoftEl.hidden = !soft;
      view2dEl.hidden = covered || (!inset && want !== '2d');
      compassCanvas.hidden = view3dEl.hidden; // 方位指向跟着 3D 画布走：3D 不显示时收起
      noticeEl.hidden = v3.ok || want !== '3d';
      noticeEl.textContent = v3.ok ? '' : t('notice.noWebgl');
      syncCanvasText(); // 显示的视图换了：画布的文字说明跟着换
    }
    const key = inset ? 'inset' : soft ? 'soft' : want;
    if (key !== shownView) {
      shownView = key;
      if (want === '2d' || inset) {
        v2.resize();
        v2.draw(performance.now() / 1000);
      } else if (soft && soft3d) {
        soft3d.resize();
        soft3d.render();
      } else {
        v3.resize();
      }
      // 切换时让新显示的那一块淡入一次（样式见模板里的 view-enter）；先摘再强制重排，保证每次切换都重新触发
      const el = soft && viewSoftEl ? viewSoftEl : inset || want === '2d' ? view2dEl : view3dEl;
      el.classList.remove('view-enter');
      void el.offsetWidth;
      el.classList.add('view-enter');
    }
  }

  // ------------------------------------------------------------ 地形按钮（只有文字）
  // 顶栏里地貌按钮是第二级入口：22px 的缩略图认不出地貌，已去掉，只留文字。
  function buildTerrainButtons() {
    terrainButtonsEl.textContent = '';
    for (const t of terrain.types()) {
      if (t.inBar === false) continue; // 不进顶栏的类型仍留在 terrain.types() 里，面板下拉要列全部
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'terrain-btn';
      btn.dataset.type = t.id;
      const name = tr(`terrain.name.${t.id}`, t.name);
      btn.title = name;
      btn.textContent = name;
      btn.addEventListener('click', () => terrain.setType(t.id));
      terrainButtonsEl.appendChild(btn);
    }
  }

  function refreshTerrainButtons() {
    for (const btn of terrainButtonsEl.children) btn.classList.toggle('on', btn.dataset.type === state.terrain.type);
  }

  // ------------------------------------------------------------ 主 tab / 子 tab

  // 某个分组下的模块：已登记的在前，尚未登记的占位项在后（按登记顺序）。
  // 占位项在登记之前先按它自己的名字显示，登记完成后换成模块自己的名字。
  function modulesOfGroup(groupId) {
    const reg = registry.modulesOf(groupId);
    const lazy = registry.lazyOf(groupId).filter((l) => !reg.some((m) => m.id === l.id));
    return reg.concat(lazy);
  }

  function tabLabel(groupId) {
    const g = registry.groups.find((x) => x.id === groupId);
    return g ? tr(`group.${g.id}`, g.name) : groupId;
  }

  // 正在加载的分组：登记完成前标签页上显示「加载中」
  function setTabLoading(groupId, on) {
    for (const btn of mainTabsEl.children) {
      if (btn.dataset.group !== groupId) continue;
      btn.classList.toggle('loading', on);
      btn.setAttribute('aria-busy', on ? 'true' : 'false');
      btn.textContent = on ? `${tabLabel(groupId)}（${t('boot.loading')}）` : tabLabel(groupId);
    }
  }

  // 登记一个延迟模块：已经在登记表里就直接返回；否则调它的 load()（登记由模块自己完成）。
  // 同一个模块并发触发只加载一次；登记完成后刷新子 tab。
  const loading = new Map(); // 模块 id → Promise
  function ensureModule(lazy) {
    const done = registry.modules.find((m) => m.id === lazy.id);
    if (done) return Promise.resolve(done);
    let p = loading.get(lazy.id);
    if (!p) {
      setTabLoading(lazy.group, true);
      p = Promise.resolve()
        .then(() => lazy.load())
        .then(() => {
          loading.delete(lazy.id);
          setTabLoading(lazy.group, false);
          refreshTabs();
          return registry.modules.find((m) => m.id === lazy.id) || null;
        })
        .catch((err) => {
          loading.delete(lazy.id);
          setTabLoading(lazy.group, false);
          console.error(`模块 ${lazy.id} 加载失败`, err);
          return null;
        });
      loading.set(lazy.id, p);
    }
    return p;
  }

  // 首屏出图后，利用空闲回调把其余模块逐个登记进来（只登记，不初始化）；
  // 用户在这之前就点了标签页的，按需加载，不等空闲回调。
  function scheduleLazyPreload() {
    const queue = registry.lazyModules.slice();
    const idle = (fn) => {
      if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 1200 });
      else setTimeout(fn, 120);
    };
    const run = () => {
      const lazy = queue.shift();
      if (!lazy) return;
      ensureModule(lazy).then(() => idle(run));
    };
    idle(run);
  }

  function buildTabs() {
    mainTabsEl.textContent = '';
    for (const g of registry.groupsSorted()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab';
      btn.dataset.group = g.id;
      btn.setAttribute('role', 'tab');
      btn.textContent = tr(`group.${g.id}`, g.name);
      btn.addEventListener('click', () => {
        const first = modulesOfGroup(g.id)[0];
        if (first) enterModule(first.id);
      });
      mainTabsEl.appendChild(btn);
    }
  }

  function refreshTabs() {
    const active = registry.modules.find((m) => m.id === activeId) || null;
    for (const btn of mainTabsEl.children) {
      const on = !!active && btn.dataset.group === active.group;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      // 正在加载的分组保持「加载中」，加载结束后恢复成分组名
      if (btn.classList.contains('loading')) btn.textContent = `${tabLabel(btn.dataset.group)}（${t('boot.loading')}）`;
    }
    syncTopScroll(); // 标签页文字长短变了（加载中 / 语言切换），滑动段的溢出量跟着变
    subTabsEl.textContent = '';
    const list = active ? modulesOfGroup(active.group) : [];
    subTabsEl.hidden = list.length <= 1;
    if (list.length <= 1) return;
    for (const m of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'subtab';
      btn.dataset.module = m.id;
      btn.setAttribute('role', 'tab');
      btn.textContent = tr(`module.${m.id}`, m.name);
      const on = m.id === activeId;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.addEventListener('click', () => enterModule(m.id));
      subTabsEl.appendChild(btn);
    }
  }

  // ------------------------------------------------------------ 模块切换
  function enterModule(id) {
    const next = registry.modules.find((m) => m.id === id);
    if (!next) {
      // 还没登记的模块：先加载，登记完成后自动进入
      const lazy = registry.lazyById(id);
      if (!lazy) return false;
      hint.set(t('boot.loading'));
      ensureModule(lazy).then((mod) => {
        if (mod) enterModule(id);
      });
      return true;
    }
    const prev = registry.modules.find((m) => m.id === activeId);
    if (prev) {
      try {
        prev.onLeave();
      } catch (err) {
        console.error(`模块 ${prev.id} 的 onLeave 出错`, err);
      }
    }
    activeId = next.id;
    panel.clear(); // 清掉上一个模块的面板内容（主操作条由包好的 clear 补回最上面）
    removeInfiltrateAction(); // 上一个模块的「下渗」按钮不留到这一个模块
    actionsEl.textContent = ''; // 上一个模块的主操作
    stopPondInfiltrate(); // 上一个模块里点的下渗不留到这一个模块
    stage.clear();
    overlays.clear();
    profile.clearSeries();
    for (const name of MODULE_FIELDS) if (getField(name)) clearField(name); // 清掉上一模块留下的着色图层，避免视觉残留
    hint.set(t('hint.default')); // 模块的 onEnter 随后写自己的提示；塑造模式下塑造说明并在这条后面，不盖掉它
    fields.setActiveField(state.terrain.coloring);
    refreshTabs();
    try {
      next.onEnter(ctx);
    } catch (err) {
      console.error(`模块 ${next.id} 的 onEnter 出错`, err);
    }
    syncAbsoluteLabels(); // 面板刚画好：按当前地貌的标注基准补口径后缀
    syncInfiltrateAction(); // 模块自己没带下渗入口：往主操作条里补一个「下渗」
    globalSection.refreshCompare(); // 切模块后基线对比的分组换成本模块口径
    if (monoOn()) hint.set(t('hint.mono'));
    return true;
  }

  // ------------------------------------------------------------ 设置联动
  // 外壳自己的固定文字：语言切换时整批重写
  function applyStaticText() {
    document.title = t('app.title');
    titleEl.textContent = t('app.title');
    disarmRandom(); // 随机再造上膛期间换语言：先还原按钮文字，再按新语言重写
    randomBtn.textContent = t('btn.random');
    shapeBtn.textContent = t('btn.shape');
    labelsBtn.textContent = t('btn.labels');
    settingsBtn.textContent = t('btn.settings');
    terrainButtonsEl.setAttribute('aria-label', t('aria.terrain'));
    topScrollEl.setAttribute('aria-label', t('aria.topScroll'));
    panelEl.setAttribute('aria-label', t('aria.panel'));
    mainTabsEl.setAttribute('aria-label', t('aria.tabs'));
    subTabsEl.setAttribute('aria-label', t('aria.subtabs'));
    settingsEl.setAttribute('aria-label', t('aria.settings'));
    bottomNavEl.setAttribute('aria-label', t('aria.nav'));
    terrainSheetEl.setAttribute('aria-label', compact ? t('aria.terrain') : t('aria.topScroll'));
    navTerrainBtn.textContent = t('nav.terrain');
    compactBtn.textContent = t('nav.terrain');
    navPanelBtn.textContent = t('nav.panel');
    navSettingsBtn.textContent = t('btn.settings');
    renderGuideText();
    renderFormulasText();
    canvasTextSig = ''; // 语言换了：画布的文字说明按新语言重写
    syncCanvasText();
    panel.refreshText();
    noticeEl.textContent = v3.ok ? '' : t('notice.noWebgl');
    syncTimebar();
    syncHintMore();
    syncNavHeight(); // 文字换了：底部导航的高度跟着变，抽屉下沿跟着走
  }

  // 3D 每帧都在渲染；这里把 2D 与剖面标脏，等高线一并重放
  function redrawAll() {
    flags.v2 = true;
    flags.contours = true;
    profile.invalidate();
  }

  function callOnTheme() {
    const mod = registry.modules.find((m) => m.id === activeId);
    if (!mod || !mod.onTheme) return;
    try {
      mod.onTheme();
    } catch (err) {
      console.error(`模块 ${mod.id} 的 onTheme 出错`, err);
    }
  }

  function onSettingsChange(key) {
    if (key === 'locale') {
      applyStaticText();
      buildTerrainButtons(); // 地貌按钮的文字随语言换
      refreshTerrainButtons();
      buildTabs(); // 主 tab 名走 t()
      legendSig = null; // 图例标题随语言变，强制重建
      flags.legend = true;
      if (activeId) enterModule(activeId); // 重跑当前模块 onEnter（面板重建）
      else hint.set(t('hint.default'));
      if (shaping.on) {
        closeShapePanel(); // 塑造分组不随模块面板重建，但文字要换成新语言
        openShapePanel();
        renderHint(); // 塑造说明按新语言重写（模块提示留在前面）
      }
      globalSection.refresh(); // 「显示」分组留在面板最上面，文字换成新语言
      redrawAll();
    } else if (key === 'appearance') {
      themeCache = {};
      redrawAll();
      callOnTheme();
    } else if (key === 'colorblind') {
      flags.colors = true;
      flags.v2 = true;
      legendSig = null;
      flags.legend = true;
    } else if (key === 'fontSize') {
      redrawAll();
      callOnTheme();
      syncTopScroll(); // 字体档位变了：顶栏按钮的宽窄跟着变
    } else if (key === 'projection') {
      themeCache = {}; // 投影模式换了一整套高对比配色：主题色缓存清掉重读
      redrawAll();
      callOnTheme();
      syncTopScroll(); // 字号放大了一档：顶栏按钮的宽窄跟着变
      syncNavHeight();
    } else if (key === 'quality') {
      v3.setQuality(settings.state.quality);
      v3.setBloom(state.view.bloom); // setQuality 会把泛光置成该档默认值，这里按「显示」分组里的选择复位
      if (activeId) enterModule(activeId); // 模块按新的 ctx.quality 重建，雨与等高线随之重放
      redrawAll();
    } else if (key === 'view') {
      const next = settings.state.view;
      if (state.ui.view !== next) setState({ ui: { view: next } });
    } else if (key === 'fps') {
      fpsOn = settings.state.fps === 'on';
      fpsEl.hidden = !fpsOn;
      if (fpsOn) fpsEl.textContent = `${fpsValue.toFixed(0)} fps`;
      syncTopScroll(); // 帧率读数显示 / 隐藏：右侧固定段变宽变窄，滑动段的可视宽度跟着变
    }
    queueSessionSave(); // 设置变了也记进本标签页的存档
  }

  // ------------------------------------------------------------ 导出截图与方案调出
  // 导出截图：按当前显示的视图取画面的 dataURL，用临时链接触发下载，文件名带时间戳。
  // 2D 视图或拿不到 WebGL 时导出 2D 俯视图（所见即所导），并写提示条说明。
  function exportPNG() {
    const use2d = viewIs2D();
    const url = use2d ? v2.exportPNG() : v3.ok ? v3.exportPNG() : soft3d ? soft3d.exportPNG() : '';
    if (!url) return;
    if (use2d) hint.set(t('display.export.2d'));
    else if (!v3.ok) hint.set(t('display.export.soft3d'));
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `sandbox-${stamp}.png`;
    root.appendChild(a);
    a.click();
    a.remove();
  }

  // 方案调出：把保存的 state 写回（几何键会触发栅格重建），再把六项设置逐项恢复
  function applyScheme(scheme) {
    if (!scheme || !scheme.state) return;
    globalSection.clearCompareBaseline(); // 调出方案 / 打开工程 / 链接恢复：先清掉基线对比，免得锁定把新状态里的天气与光照弹回去
    const patch = {};
    for (const key of Object.keys(scheme.state)) patch[key] = scheme.state[key];
    setState(patch);
    if (scheme.settings) {
      for (const key of SETTINGS_KEYS) {
        if (Object.prototype.hasOwnProperty.call(scheme.settings, key)) settings.set(key, scheme.settings[key]);
      }
    }
    globalSection.refresh();
  }

  // ------------------------------------------------------------ 地形切换过渡
  // 几何签名变了（换地貌、随机再造、几何滑块停手）时，旧栅格的高程逐帧插值到新栅格。栅格本身已同步重建
  // （模块的 onState 读到的就是新栅格），过渡期间只把插值出来的临时栅格喂给 3D / 2D 视口，过渡结束再统一重刷一次。
  // 换地貌走 MORPH_MS 并把相机拉回默认视角；同地貌的几何变化（随机再造）走更短的 MORPH_GEOM_MS，不动相机。
  let morph = null; // { from, to, t0, ms }

  function startMorph(from, to, { resetView = true, ms = MORPH_MS, blockSwitch = true } = {}) {
    if (!from || !to) return;
    // 系统开了「减少动效」：过渡直接跳到终点（仍走一帧完成收尾）
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1;
    morph = { from, to, t0: performance.now(), ms };
    terrain.setMorphing(true, blockSwitch); // 只有换地貌的过渡期间不响应新的地貌切换；随机再造的短过渡不拦
    if (resetView) {
      // 换地貌：把相机拉回默认视角（正交 45° 俯角、对角线方位），过渡期间每一帧再按插值出来的栅格重标一次目标高度与 zoom。
      // 新地貌的高差与旧地貌不同，不重标的话块体会偏上、占比也停在旧地貌标定出来的值上。
      v3.resetView();
    }
    v3.setContours(null, null); // 过渡期间先收起等高线：旧线段贴着旧高程，会悬在变形中的地表外面
    v2.setContours(null, null);
  }

  function cancelMorph() {
    if (!morph) return;
    morph = null;
    terrain.setMorphing(false);
  }

  function stepMorph(now) {
    if (!morph) return;
    const k = Math.min(1, Math.max(0, (now - morph.t0) / morph.ms));
    const e = k * k * (3 - 2 * k); // 缓入缓出
    const { from, to } = morph;
    const blended = makeGrid({
      heightAt: (x, y) => {
        const a = from.sample(x, y);
        return a + (to.sample(x, y) - a) * e;
      },
      N: to.N,
      metersPerUnit: to.metersPerUnit,
    });
    v3.setTerrain(blended, state.terrain.ve);
    if (soft3d) {
      soft3d.setGrid(blended);
      soft3d.setVE(state.terrain.ve);
    }
    v2.setGrid(blended);
    flags.v2 = true;
    if (k >= 1) {
      cancelMorph();
      flags.terrain = true; // 过渡结束：按最终栅格把 3D、2D、等高线、剖面、图例全部重刷一遍
    }
  }

  // ------------------------------------------------------------ 交互期间降负载
  // 滑块拖动期间（面板的 onInteract）：栅格按减半的边长重建，模块的 onState 攒到停手后统一跑，
  // 等高线、2D 底图、A–B 剖面、图例暂停重算；3D 网格与着色照常每帧更新。
  // 停手后分两步补算：
  //   1) 画面——栅格回到规格边长，等高线、2D 底图、A–B 剖面、图例停手当场补齐，不等防抖；
  //   2) 模块的 onState（河网、部位标注、读数）——仍按 INTERACT_FLUSH_MS 防抖，短时间内又拖起来就接着攒。
  const INTERACT_FLUSH_MS = 120;
  let interacting = false;
  let interactTimer = 0;
  let pendingRebuild = false;
  let pendingKeys = null;
  let interactRebuilt = false; // 本次交互期间重建过栅格（当前栅格是降过边长的）
  let linesHidden = false;

  // 交互期间的栅格边长：统一降到 65（规格边长不超过 65 时不降）。沙丘规格 257 → 拖动期间少算 16 倍格点，
  // 实测帧率从 18–24 fps 提到 50 fps 以上；停手后按规格边长补算一次。
  function interactionN() {
    const full = (terrain.spec() && terrain.spec().N) || WORLD.N_DEFAULT;
    return Math.min(full, 65);
  }

  function mergeKeys(a, b) {
    if (!a) return b.slice();
    const out = a.slice();
    for (const k of b) if (!out.includes(k)) out.push(k);
    return out;
  }

  // 同步重建栅格（不在交互期间走的路径）：模块的 onState 里拿到的就是新栅格。
  // keyChanged：几何签名变了（换地貌、随机再造、几何滑块停手）——旧栅格插值到新栅格；
  // typeChanged：地貌也换了——过渡更久并把相机拉回默认视角；几何签名没变（只清了下切量之类）不过渡。
  function rebuildNow(typeChanged, keyChanged) {
    const prevGrid = terrain.grid();
    cancelMorph(); // 过渡中又来了几何变化：旧过渡直接结束，按新栅格走
    terrain.rebuild();
    syncLandformScale(terrain.grid());
    initWaterFor(terrain.grid(), true); // 积水带到新栅格上，不随重建清零
    syncTilesToGrid(terrain.grid());
    flags.terrain = true;
    if (keyChanged && prevGrid) {
      startMorph(prevGrid, terrain.grid(), { resetView: typeChanged, ms: typeChanged ? MORPH_MS : MORPH_GEOM_MS, blockSwitch: typeChanged });
      flags.terrain = false; // 过渡期间由 stepMorph 逐帧喂给 3D / 2D，结束后再整体重刷
    }
  }

  function beginInteraction() {
    if (interactTimer) {
      clearTimeout(interactTimer);
      interactTimer = 0;
    }
    if (interacting) return;
    interacting = true;
    terrain.setInteractionN(interactionN());
    v3.setInteraction(true);
    overlays.setPaused(true);
  }

  function endInteraction() {
    if (!interacting) return;
    interacting = false;
    flushVisuals(); // 第一步：停手当场补齐等高线、2D、剖面、图例
    if (interactTimer) clearTimeout(interactTimer);
    interactTimer = setTimeout(flushModules, INTERACT_FLUSH_MS);
  }

  // 第一步：栅格回到规格边长并整体重刷（等高线、2D 底图、A–B 剖面、图例）
  function flushVisuals() {
    terrain.setInteractionN(0);
    overlays.setPaused(false);
    const need = pendingRebuild || interactRebuilt;
    pendingRebuild = false;
    interactRebuilt = false;
    linesHidden = false;
    if (need) {
      cancelMorph();
      terrain.rebuild(); // 按规格边长补算一次
      syncLandformScale(terrain.grid());
      initWaterFor(terrain.grid(), true);
      syncTilesToGrid(terrain.grid());
      flags.terrain = true; // 3D、2D、等高线、剖面、图例整体重刷
    }
    v3.setInteraction(false);
    refresh();
  }

  // 第二步：跑拖动期间攒下来的模块 onState；模块标脏的着色、图例、河网当场补刷，不留到下一帧
  function flushModules() {
    interactTimer = 0;
    if (interacting) return;
    const keys = pendingKeys;
    pendingKeys = null;
    if (keys && keys.length) callOnState(keys);
    flushPondingNotice();
    flushEditNotice();
    syncPond();
    refresh();
  }

  panel.onInteract = (on) => {
    if (on) beginInteraction();
    else endInteraction();
  };

  // ------------------------------------------------------------ 本标签页的会话存档
  // 任何标签页的调整都按防抖写进本标签页的 sessionStorage（标签页关掉即失效，不会跨会话残留）；
  // 刷新时地址栏里没有分享片段，就按这份存档恢复。地址栏带分享片段时以片段为准，恢复后片段立刻清掉。
  const SESSION_SAVE_MS = 250;
  let linkSession = false; // 这个标签页是不是由分享链接打开的（或按存档恢复的）
  let sessionTimer = 0;
  function saveSession() {
    sessionTimer = 0;
    globalSection.sessionSave();
  }
  function queueSessionSave() {
    if (sessionTimer) return;
    sessionTimer = setTimeout(saveSession, SESSION_SAVE_MS);
  }
  // 刷新 / 离开页面时把最后一段调整补写进去（防抖还没到点的情况）
  window.addEventListener('pagehide', saveSession);

  // ------------------------------------------------------------ 状态监听
  let lastTerrain = { ...state.terrain };
  let lastGeomKey = terrain.geometryKey(); // 上一帧的地形几何签名：变了才走插值过渡
  let lastUI = { view: state.ui.view, ab: state.ui.ab };
  let lastView = { ...state.view };
  let lastWind = { dir: state.weather.windDirDeg, speed: state.weather.windSpeed };

  subscribe((keys) => {
    if (keys.includes('terrain')) {
      const tn = state.terrain;
      const typeChanged = tn.type !== lastTerrain.type;
      const keyChanged = terrain.geometryKey() !== lastGeomKey;
      const wasMono = lastTerrain.coloring === 'mono';
      let geom = false;
      let veChanged = false;
      let coloring = false;
      for (const k of Object.keys(tn)) {
        if (tn[k] === lastTerrain[k]) continue;
        if (k === 've') veChanged = true;
        else if (k === 'coloring') coloring = true;
        else if (k !== 'wire') geom = true;
      }
      if (tn.wire !== lastTerrain.wire) v3.setWireMode(tn.wire);
      if (geom) dropStaleEdit(); // 几何参数变了：高程修正层与撤销栈不再适用，清空并写提示
      lastTerrain = { ...tn };
      lastGeomKey = terrain.geometryKey();
      if (geom) {
        if (interacting) {
          // 交互期间：重建攒到下一帧统一做（一帧里的多个输入事件合成一次），模块的 onState 攒到停手后
          pendingRebuild = true;
        } else {
          rebuildNow(typeChanged, keyChanged);
        }
      } else if (veChanged) {
        flags.ve = true;
      }
      if (coloring) {
        v3.setColoring(tn.coloring);
        fields.setActiveField(tn.coloring);
        flags.colors = true; // 单色没有对应字段，setActiveField 返回 false，这里照样标脏
        flags.legend = true;
        flags.v2 = true;
        if (monoOn()) hint.set(t('hint.mono'));
        else if (wasMono) hint.set(t('hint.default')); // 离开单色：先回到外壳默认提示，模块的 onState 随后写自己的
      }
      refreshTerrainButtons();
    }
    if (keys.includes('tiles')) syncTilesToGrid(terrain.grid()); // 直接改瓦片（导入工程）且 N 对不上时补一次重采样
    if (keys.includes('view')) {
      const v = state.view;
      if (v.paper !== lastView.paper) {
        v3.setPaper(v.paper);
        flags.legend = true; // 纸面换了：色带图例与线型图例要跟着换
      }
      if (v.sheet !== lastView.sheet) v3.setSheet(v.sheet);
      if (v.lightAz !== lastView.lightAz || v.lightInt !== lastView.lightInt) {
        v3.setLight({ azDeg: v.lightAz, intensity: v.lightInt });
      }
      if (v.autoRotate !== lastView.autoRotate) v3.setAutoRotate(v.autoRotate);
      if (v.bloom !== lastView.bloom) v3.setBloom(v.bloom);
      if (v.fog !== lastView.fog) v3.setFog(v.fog);
      if (v.xray !== lastView.xray) v3.setXray(v.xray);
      if (v.dust !== lastView.dust) {
        v3.setDust({ amount: v.dust, dirDeg: state.weather.windDirDeg, speed: state.weather.windSpeed });
      }
      if (v.labels !== lastView.labels) applyLabelsVisible(v.labels);
      lastView = { ...v };
    }
    if (keys.includes('weather')) {
      const w = state.weather;
      if (w.windDirDeg !== lastWind.dir || w.windSpeed !== lastWind.speed) {
        lastWind = { dir: w.windDirDeg, speed: w.windSpeed };
        v3.setDust({ amount: state.view.dust, dirDeg: w.windDirDeg, speed: w.windSpeed });
      }
    }
    // 公里格网：外壳统一按 state.marks.kmGrid 应用，任何模块里改都立即生效；步长按当前地貌取
    if (keys.includes('marks')) {
      const spec = terrain.spec();
      v2.setKmGrid(!!(state.marks && state.marks.kmGrid), spec && spec.kmStepM);
      v2.setHillshade(hillshadeOn()); // 2D 晕渲与公里格网同一个命名空间
      flags.v2 = true;
    }
    if (keys.includes('view') || keys.includes('terrain') || keys.includes('marks')) globalSection.refresh();
    if (keys.includes('ui')) {
      if (state.ui.view !== lastUI.view) {
        lastUI.view = state.ui.view;
        applyView();
      }
      if (state.ui.ab !== lastUI.ab) {
        lastUI.ab = state.ui.ab;
        flags.ab = true;
        flags.v2 = true;
      }
    }
    if (interacting && pendingRebuild) {
      // 交互期间有重建在排队：模块的 onState 攒到停手后统一跑（河网这类重算拖动中不补算）
      pendingKeys = mergeKeys(pendingKeys, keys);
    } else {
      callOnState(keys);
    }
    // 塑造模式期间不重写提示条：模块刚写的关键提示留在前面，塑造说明由 renderHint 并在后面
    if (monoOn()) hint.set(t('hint.mono')); // 单色期间提示条固定写单色说明，不被模块自己的提示盖掉
    flushPondingNotice();
    flushEditNotice(); // 修正层被清空：最后写，别的提示盖不掉
    syncPond(); // 雨强变了：起停蓄水定时器
    queueSessionSave(); // 状态变了，按防抖把当前配置记到本标签页里
  });

  // ------------------------------------------------------------ 刷新与渲染循环
  function refresh() {
    // 每次刷新都按当前设置纠正一次实际显示的视口（重绘、重进模块、切地形 / 画质 / 主题之后都不走样）
    applyView();
    const grid = terrain.grid();
    // 动画期间只重传 3D 网格与着色；等高线、剖面与 2D 是否跟着走看 stream.lines
    const light = interacting || stream.on;
    const deferLines = interacting || (stream.on && !stream.lines);
    if (flags.terrain) {
      flags.terrain = false;
      flags.ve = false;
      v3.setTerrain(grid, state.terrain.ve);
      v3.setWireMode(state.terrain.wire);
      if (soft3d) {
        soft3d.setGrid(grid);
        soft3d.setVE(state.terrain.ve);
      }
      if (!light) v2.setGrid(grid);
      if (!interacting && !stream.on) overlays.rebuild(); // 动画期间暂停：叠加层结束后补算
      flags.colors = true;
      flags.contours = true;
      flags.ab = true;
      flags.legend = true;
      flags.v2 = true;
      syncCanvasText(); // 栅格换了：画布的文字说明跟着换（地貌名与高程范围）
    } else if (flags.ve) {
      flags.ve = false;
      v3.setVE(state.terrain.ve);
      if (soft3d) soft3d.setVE(state.terrain.ve);
      if (!interacting) overlays.rebuild();
      flags.contours = true;
      flags.ab = true;
    }
    if (flags.colors) {
      flags.colors = false;
      refreshColors();
    }
    // 动画期间等高线、2D 底图、A–B 剖面、图例暂停重算：标记留着，结束后统一补刷
    if (flags.contours && !deferLines) {
      flags.contours = false;
      refreshContours();
    }
    if (flags.ab && !deferLines) {
      flags.ab = false;
      refreshAB();
    }
    if (flags.legend && !light) {
      flags.legend = false;
      refreshLegend();
    }
    if (flags.v2 && !deferLines) {
      flags.v2 = false;
      if (viewIs2D()) v2.draw(performance.now() / 1000);
    }
  }

  let last = performance.now();
  let fpsOn = false;
  let fpsAcc = 0;
  let fpsFrames = 0;
  let fpsValue = 0;
  let lowFpsStreak = 0; // 连续低帧率的统计窗口数（每个窗口 0.5 秒）
  let firstFrameDone = false; // 首帧已经渲染过（首屏出图）

  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (pendingRebuild) {
      // 交互期间攒下来的重建：一帧只做一次（按降过的边长），模块的 onState 等停手后再跑
      pendingRebuild = false;
      interactRebuilt = true;
      cancelMorph();
      terrain.rebuild();
      syncLandformScale(terrain.grid());
      initWaterFor(terrain.grid(), true);
      flags.terrain = true;
      if (!linesHidden) {
        // 旧线段贴着旧高程，拖动期间先收起来，停手后按新栅格重算
        linesHidden = true;
        v3.setContours(null, null);
        v2.setContours(null, null);
        v3.setOutline(null);
        overlays.hideContourExtras(); // 间曲线、示坡线、计曲线高程标注同理
      }
    }
    stepShapeStroke(dt); // 塑造模式下落笔：按住指针处地形持续隆起或下陷
    stepMorph(now);
    refresh();
    const animated2d = overlays.tick(dt);
    if (sky.cycle) {
      // 昼夜流转：时刻往前走，天空、光照与阴影跟着变；面板上的时刻滑块按步长跟着走
      sky.hour = wrapHour(sky.hour + dt * SKY.HOURS_PER_SEC);
      v3.setSky({ hour: sky.hour, on: sky.follow });
      globalSection.syncSkyHour(sky.hour);
    }
    syncTimebar();
    if (!viewIs2D()) {
      if (v3.ok) v3.render();
      else if (soft3d && viewSoftEl && !viewSoftEl.hidden) soft3d.render();
    }
    if (!view3dEl.hidden && v3.ok) compass.update(v3.viewBasis(), v3.skyState().sun); // 相机或太阳方位变了才重画
    if ((shaping.on && !shaping.stroke) || (animated2d && !interacting)) {
      // 塑造模式：俯视图每帧重画（底图跟着改，笔刷圈跟着指针）；落笔期间暂停，停手后补算
      if (!view2dEl.hidden) v2.draw(now / 1000);
    }
    profile.draw();
    if (!firstFrameDone) {
      // 首屏出图之后才安排其余模块的登记：首屏只初始化外壳与首屏模块
      firstFrameDone = true;
      scheduleLazyPreload();
    }
    fpsAcc += dt;
    fpsFrames++;
    if (fpsAcc >= 0.5) {
      fpsValue = fpsFrames / fpsAcc;
      fpsAcc = 0;
      fpsFrames = 0;
      if (fpsOn) fpsEl.textContent = `${fpsValue.toFixed(0)} fps`;
      // 连续低帧率自动降档：判据在 autoDowngradeStep（src/shell/render/atmosphere.js，Node 自测覆盖）：
      // 3D 视图下连续 LOW_FPS_WINDOWS 个统计窗口都低于阈值，就把画质降到默认档。只在本轮会话内生效，不写存储。
      const step = autoDowngradeStep({ is2D: viewIs2D(), quality: settings.state.quality, fps: fpsValue, streak: lowFpsStreak });
      lowFpsStreak = step.downgrade ? 0 : step.streak;
      if (step.downgrade) settings.set('quality', 'default', false);
    }
    requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------ 地形塑造（笔刷式高程编辑）
  // 顶栏「地形塑造」按钮进入塑造模式：笔刷在 2D 俯视图上改高程修正层，3D 视图、等高线、剖面同步跟随。
  const shaping = {
    on: false,
    kind: SHAPE.KINDS[0],
    radiusM: SHAPE.RADIUS_DEFAULT_M,
    strength: SHAPE.STRENGTH_DEFAULT,
    stroke: null, // 当前这一笔 { x, y, lastX, lastY, targetM, before, changed }
    section: null, // 面板里的「地形塑造」分组
    handles: {},
    forcedView: null, // 进入时为了能落笔把视图设置临时改成 3D：退出时按原值恢复
  };
  const shapeBrush = {
    radiusM: shaping.radiusM,
    onStart: (x, y) => beginStroke(x, y),
    onMove: (x, y) => moveStroke(x, y),
    onEnd: () => endStroke(),
  };
  let editCleared = false; // 修正层刚被清空：onState 跑完再写提示条

  // 跑当前模块的 onState（状态监听与塑造操作共用）
  function callOnState(keys) {
    const mod = registry.modules.find((m) => m.id === activeId);
    if (!mod) return;
    try {
      mod.onState(keys);
    } catch (err) {
      console.error(`模块 ${mod.id} 的 onState 出错`, err);
    }
  }

  function flushEditNotice() {
    if (!editCleared) return;
    editCleared = false;
    hint.set(t('shape.hint.cleared'));
  }

  function editHasChange(layer) {
    const d = layer && layer.data;
    if (!d) return false;
    for (let k = 0; k < d.length; k++) if (d[k] !== 0) return true;
    return false;
  }

  // 几何参数变了（切换地貌、随机再造、拖几何滑块）：高程修正层与撤销栈不再适用，清空并写提示条，不静默丢掉
  function dropStaleEdit() {
    const prev = lastTerrain.edit; // 变化之前的修正层
    const cur = state.terrain.edit;
    if (cur && cur.key === terrain.geometryKey()) return; // 修正层仍适用（变的只是侵蚀层之类）
    if (!prev && !cur && !terrain.undoCount()) return;
    if (prev && editHasChange(prev)) editCleared = true;
    cancelStroke();
    terrain.clearEdit();
    refreshShapePanel();
  }

  // 登记修正层：直接写状态并同步外壳的快照，不触发栅格重建。
  // 落笔期间栅格就地改写并重传；撤销与重置才按「生成高程 + 修正层」重建栅格。
  function setEditLayer(layer) {
    state.terrain.edit = layer;
    lastTerrain = { ...state.terrain };
    return layer;
  }

  // 取当前的高程修正层；没有就建一层空的登记到 state.terrain.edit。
  // 尺寸与栅格对不上（交互期间栅格边长被降过）时返回 null，这一帧不落笔。
  function ensureEditLayer(grid) {
    const cur = state.terrain.edit;
    if (cur) {
      const ok = cur.key === terrain.geometryKey() && cur.N === grid.N && cur.data && cur.data.length === grid.N * grid.N;
      return ok ? cur : null;
    }
    return setEditLayer({ version: 1, key: terrain.geometryKey(), N: grid.N, data: new Float32Array(grid.N * grid.N) });
  }

  function beginStroke(x, y) {
    const grid = terrain.grid();
    if (!grid) return;
    const layer = ensureEditLayer(grid);
    if (!layer) return;
    shaping.stroke = {
      x,
      y,
      lastX: x,
      lastY: y,
      targetM: brushMean(grid, x, y, shaping.radiusM), // 抹平笔刷向笔刷中心平均高程靠拢
      before: { N: layer.N, data: layer.data.slice() }, // 撤销栈里存落笔前的修正层
      changed: false,
    };
    beginStrokeLight();
  }

  // 落笔期间的降负载：只重传 3D 网格与着色；等高线、2D 俯视图、A–B 剖面、图例与叠加层停手后补算。
  // 3D 渲染栅格不上采样（精致档按源栅格渲染）；贴着旧高程的线段会悬在变形中的地表外面，先收起来。
  function beginStrokeLight() {
    ctx.beginStream({ lines: false });
    v3.setInteraction(true);
    v3.setContours(null, null);
    v2.setContours(null, null);
    v3.setOutline(null);
    overlays.hideContourExtras();
  }

  // 收笔：恢复渲染栅格并整体补刷一次（等高线、2D、剖面、图例、叠加层）
  function endStrokeLight() {
    v3.setInteraction(false);
    ctx.endStream();
  }

  function moveStroke(x, y) {
    const s = shaping.stroke;
    if (!s) return;
    s.x = x;
    s.y = y;
  }

  // 落笔途中地形被重建 / 修正层被清空：这一笔作废，不进撤销栈
  function cancelStroke() {
    const s = shaping.stroke;
    if (!s) return;
    shaping.stroke = null;
    endStrokeLight();
  }

  function endStroke() {
    const s = shaping.stroke;
    if (!s) return;
    shaping.stroke = null;
    endStrokeLight();
    if (!s.changed) return;
    terrain.pushUndo(s.before); // 这一笔改过地形：落笔前的修正层进撤销栈
    initWaterFor(terrain.grid(), true); // 编辑后的地形照常走初始水域规则
    flushPondingNotice();
    refreshShapePanel();
    callOnState(['terrain']); // 改造后的地形交给当前模块重算（河网、部位标注、读数）
  }

  // 每帧落笔：按住指针处地形持续隆起或下陷，影响随距离衰减；拖动时沿轨迹按 0.4 个半径的间距补点。
  function stepShapeStroke(dt) {
    const s = shaping.stroke;
    if (!s) return;
    const grid = terrain.grid();
    if (!grid) return;
    const layer = ensureEditLayer(grid);
    if (!layer) return;
    const amount = shapeAmount(shaping.kind, dt, shaping.strength);
    const rW = shaping.radiusM / (grid.metersPerUnit || WORLD.METERS_PER_UNIT);
    const dx = s.x - s.lastX;
    const dy = s.y - s.lastY;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (0.4 * rW)));
    let changed = 0;
    for (let k = 1; k <= n; k++) {
      const f = k / n;
      changed += shapeStamp(grid, layer.data, {
        kind: shaping.kind,
        x: s.lastX + dx * f,
        y: s.lastY + dy * f,
        radiusM: shaping.radiusM,
        amount: amount / n,
        targetM: s.targetM,
      }).changed;
    }
    s.lastX = s.x;
    s.lastY = s.y;
    if (!changed) return;
    s.changed = true;
    layer.version++;
    ctx.touchTerrain(); // 3D 网格、2D 底图、等高线、剖面同步跟随
    flags.v2 = true;
  }

  // 撤销一步：修正层换回落笔前的快照，栅格按「生成高程 + 修正层」重建
  function undoEdit() {
    cancelStroke();
    const snap = terrain.popUndo();
    if (!snap) {
      hint.set(t('shape.undo.none'));
      return false;
    }
    setEditLayer({ version: (state.terrain.edit ? state.terrain.edit.version : 0) + 1, key: terrain.geometryKey(), N: snap.N, data: snap.data });
    ctx.rebuildTerrain();
    refreshShapePanel();
    callOnState(['terrain']);
    return true;
  }

  // 重置编辑：清空修正层与撤销栈，栅格回到生成高程
  function resetEdit() {
    cancelStroke();
    if (!state.terrain.edit) {
      hint.set(t('shape.reset.none'));
      return false;
    }
    terrain.clearEdit();
    setEditLayer(null);
    ctx.rebuildTerrain();
    refreshShapePanel();
    callOnState(['terrain']);
    return true;
  }

  function openShapePanel() {
    const sec = panel.section(t('shape.sec'), { pinned: true, key: 'shape', order: 50 });
    shaping.section = sec;
    // 进入塑造模式就把分组展开：笔刷、半径、撤销就在眼前，不用先点标题
    const head = sec.el.querySelector('.panel-section');
    if (head && !sec.isOpen()) head.click();
    panel.inSection(sec, () => {
      shaping.handles = {
        kind: panel.select({
          label: t('shape.kind'),
          options: SHAPE.KINDS.map((k) => ({ value: k, label: t(`shape.kind.${k}`) })),
          value: shaping.kind,
          onChange: (v) => {
            shaping.kind = v;
          },
        }),
        radius: panel.slider({
          label: t('shape.radius'),
          min: SHAPE.RADIUS_MIN_M,
          max: SHAPE.RADIUS_MAX_M,
          step: 50,
          value: shaping.radiusM,
          unit: 'm',
          onInput: (v) => {
            shaping.radiusM = v;
            shapeBrush.radiusM = v;
          },
        }),
        strength: panel.slider({
          label: t('shape.strength'),
          min: SHAPE.STRENGTH_MIN,
          max: SHAPE.STRENGTH_MAX,
          step: 0.1,
          value: shaping.strength,
          unit: '×',
          onInput: (v) => {
            shaping.strength = v;
          },
        }),
        undo: panel.readout({ label: t('shape.undo.steps'), value: '0' }),
      };
      panel.button({ label: t('shape.undo'), onClick: undoEdit });
      panel.button({ label: t('shape.reset'), onClick: resetEdit });
      panel.button({ label: t('shape.done'), onClick: exitShaping });
      panel.text(t('shape.note'));
    });
    refreshShapePanel();
  }

  function closeShapePanel() {
    if (!shaping.section) return;
    panel.removeSection(shaping.section);
    shaping.section = null;
    shaping.handles = {};
  }

  function refreshShapePanel() {
    if (shaping.handles.undo) shaping.handles.undo.set(String(terrain.undoCount()));
  }

  function enterShaping() {
    if (shaping.on) return;
    shaping.on = true;
    shapeBtn.setAttribute('aria-pressed', 'true');
    v2.setEditMode(shapeBrush);
    // 有 3D 时把视图临时切到 3D：2D 俯视图缩成右下角浮窗，笔刷在俯视图上改，3D 同步跟着变
    if (v3.ok && settings.state.view !== '3d') {
      shaping.forcedView = settings.state.view;
      settings.set('view', '3d', false);
    }
    openShapePanel();
    applyView();
    renderHint(); // 塑造说明并到模块提示后面，不把模块的关键提示盖掉
  }

  function exitShaping() {
    if (!shaping.on) return;
    endStroke();
    shaping.on = false;
    shapeBtn.setAttribute('aria-pressed', 'false');
    v2.setEditMode(null);
    closeShapePanel();
    if (shaping.forcedView && settings.state.view === '3d') settings.set('view', shaping.forcedView, false);
    shaping.forcedView = null;
    applyView();
    hint.set(t('hint.default'));
  }

  // ------------------------------------------------------------ 随机再造的二次确认
  // 随机再造会换种子 → 几何签名变 → 高程修正层与撤销栈被清空。塑造改动还在时，第一次点只把按钮「上膛」
  // （按钮文字换成「再点一次确认」、提示条说明后果），4 秒内再点一次才真的换种子；没有塑造改动时照常一次点完。
  const RANDOM_ARM_MS = 4000;
  let randomArm = null; // { btn, text, timer }

  function disarmRandom() {
    if (!randomArm) return;
    clearTimeout(randomArm.timer);
    randomArm.btn.classList.remove('is-armed');
    randomArm.btn.textContent = randomArm.text;
    randomArm = null;
  }

  // 超时复位：按钮还原的同时撤掉上膛时写的那条警告提示（提示条上不留「再点一次确认」的残留）。
  // 这期间要是别的操作已经把提示条改写了，就不动它。
  function cancelArmedRandom() {
    if (!randomArm) return;
    const warned = randomArm.warn;
    disarmRandom();
    if (hintBase === warned) hint.set(t('hint.default'));
  }

  // 返回 true 表示这次真的换了种子；false 表示只上膛等确认
  function requestRandom(btn) {
    const el = btn || randomBtn;
    if (!terrain.hasShapingWork() || (randomArm && randomArm.btn === el)) {
      disarmRandom();
      terrain.randomSeed();
      return true;
    }
    disarmRandom();
    const warn = t('random.confirm');
    randomArm = { btn: el, text: el.textContent, warn, timer: setTimeout(cancelArmedRandom, RANDOM_ARM_MS) };
    el.classList.add('is-armed');
    el.textContent = t('random.armed');
    hint.set(warn);
    return false;
  }

  // ------------------------------------------------------------ 顶栏控件
  randomBtn.addEventListener('click', () => requestRandom(randomBtn));
  shapeBtn.addEventListener('click', () => (shaping.on ? exitShaping() : enterShaping()));

  // 中间一段（四个主标签 + 七个地貌按钮 + 随机再造 / 地形塑造）放不下时横向滑动：鼠标拖动或滚轮横滑；
  // 左侧标题与右侧的帧率 / 设置不在这段里，不跟着滑
  // 边缘渐隐提示：右边（或左边）还有内容时，对应一侧渐隐。
  // 放不下时默认滚到最右，让「随机再造」「地形塑造」在可见范围里：启动时（alignEnd）如此；
  // 之后这一段从「放得下」变成「放不下」（窗口变窄、换大字号）且用户还没手动滑过时，也滚到最右。
  let topOverflow = false;
  function syncTopScroll(alignEnd = false) {
    const el = topScrollEl;
    const over = (el.scrollWidth || 0) - (el.clientWidth || 0);
    const overflow = over > 1;
    if (overflow && (alignEnd || (!topOverflow && (el.scrollLeft || 0) < 1))) el.scrollLeft = over;
    topOverflow = overflow;
    const left = (el.scrollLeft || 0) > 1;
    const right = (el.scrollLeft || 0) < over - 1;
    el.classList.toggle('more-left', left);
    el.classList.toggle('more-right', right);
  }
  topScrollEl.addEventListener('scroll', () => syncTopScroll());
  let topDrag = null;
  let topDragClick = false;
  topScrollEl.addEventListener('pointerdown', (e) => {
    if (e.button) return; // 只认左键
    topDrag = { id: e.pointerId, x: e.clientX, left: topScrollEl.scrollLeft || 0, moved: false };
  });
  topScrollEl.addEventListener('pointermove', (e) => {
    if (!topDrag || e.pointerId !== topDrag.id) return;
    const dx = e.clientX - topDrag.x;
    if (!topDrag.moved && Math.abs(dx) < 4) return; // 4 px 以内算点按，不算拖动
    if (!topDrag.moved) {
      topDrag.moved = true;
      topScrollEl.classList.add('dragging');
      if (e.pointerId != null && typeof topScrollEl.setPointerCapture === 'function') topScrollEl.setPointerCapture(e.pointerId);
    }
    topScrollEl.scrollLeft = topDrag.left - dx;
  });
  const endTopDrag = (e) => {
    if (!topDrag) return;
    const moved = topDrag.moved;
    topDrag = null;
    topScrollEl.classList.remove('dragging');
    if (e && e.pointerId != null && typeof topScrollEl.hasPointerCapture === 'function' && topScrollEl.hasPointerCapture(e.pointerId)) {
      topScrollEl.releasePointerCapture(e.pointerId);
    }
    if (!moved) return;
    topDragClick = true; // 拖动之后紧跟的那次点击不算，免得拖完误触按钮
    setTimeout(() => {
      topDragClick = false;
    }, 0);
  };
  topScrollEl.addEventListener('pointerup', endTopDrag);
  topScrollEl.addEventListener('pointercancel', endTopDrag);
  topScrollEl.addEventListener(
    'click',
    (e) => {
      if (!topDragClick) return;
      topDragClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  topScrollEl.addEventListener(
    'wheel',
    (e) => {
      const dy = e.deltaY || 0;
      const dx = e.deltaX || 0;
      if (!dy || Math.abs(dx) > Math.abs(dy)) return; // 已经是横向滚动（触控板双指横滑）就交给浏览器
      topScrollEl.scrollLeft = (topScrollEl.scrollLeft || 0) + dy;
      e.preventDefault();
    },
    { passive: false },
  );

  // ------------------------------------------------------------ 窄屏布局（≤768px）与中等宽度（769–1024px）
  // 窄屏：底部导航上排四个主标签（顶栏里那同一批节点挪进来），下排地貌 / 参数 / 设置；
  // 地貌按钮弹出一张选择条（七个地貌 + 随机再造 + 地形塑造），参数面板与设置页改成从底部弹出的抽屉。
  // 中等宽度：顶栏那一段约 1376px 宽，1024 宽的笔记本上七个地貌按钮只看得见一两个——这一档把七个地貌按钮
  // 收进顶栏下方的弹层，顶栏里留一个「地貌」按钮开合它；「随机再造」「地形塑造」仍留在顶栏。
  // 监听都挂在节点自己身上，挪动节点不影响已有行为；回到桌面端时按原顺序放回顶栏，桌面布局不变。
  const mobileQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 768px)') : null;
  const compactQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 1024px)') : null;
  let mobile = false;
  let compact = false; // 769–1024px：地貌按钮收进弹层（窄屏时恒为假）
  let desktopCollapsed = panel.isCollapsed(); // 进窄屏之前面板的收起状态：回到桌面端时恢复

  // 底部导航三个按钮的选中态：参数抽屉开没开、设置页开没开、地貌选择条开没开
  function syncNavState() {
    navPanelBtn.setAttribute('aria-pressed', panel.isShownCollapsed() ? 'false' : 'true');
    navSettingsBtn.setAttribute('aria-pressed', settings.isOpen() ? 'true' : 'false');
    const open = terrainSheetEl.hidden ? 'false' : 'true';
    navTerrainBtn.setAttribute('aria-expanded', open);
    compactBtn.setAttribute('aria-expanded', open);
    // 抽屉开着时关掉浏览器自带的左右滑动返回（否则从侧边往里滑会被浏览器截走），抽屉全收起后恢复
    const narrow = root.getAttribute('data-mobile') === '1';
    document.documentElement.style.setProperty('overscroll-behavior-x', narrow && sheetOpen() ? 'none' : '');
  }

  // 抽屉与地貌选择条的下沿停在底部导航上沿：按底部导航的实际高度写 --nav-h（字体档位变化时跟着变）；
  // 中等宽度的弹层上沿贴在顶栏下沿：写 --top-h。
  // 重算的粒度按画质档：默认档把测量合并到每帧一次（连续的尺寸事件只量一次布局），精致档每次事件都量。
  let navSyncRaf = 0;
  let navSyncRuns = 0; // 实际量过几次底部导航高度（验收用）
  function measureNav() {
    navSyncRuns++;
    const h = bottomNavEl.offsetHeight;
    root.style.setProperty('--nav-h', h > 0 ? `${h}px` : '0px');
    if (compact) {
      const th = topbarEl.offsetHeight;
      root.style.setProperty('--top-h', th > 0 ? `${th}px` : '0px');
    }
  }
  function syncNavHeight() {
    if (settings.state.quality === 'fine' || typeof requestAnimationFrame !== 'function') {
      measureNav();
      return;
    }
    if (navSyncRaf) return;
    navSyncRaf = requestAnimationFrame(() => {
      navSyncRaf = 0;
      measureNav();
    });
  }

  function closeTerrainSheet() {
    if (terrainSheetEl.hidden) return;
    terrainSheetEl.hidden = true;
    syncNavState();
  }

  function openTerrainSheet() {
    if (mobile) {
      // 窄屏：选择条与抽屉不同时开，弹出前先让设置页与参数抽屉收起
      if (settings.isOpen()) settingsClose();
      if (!panel.isCollapsed()) panel.setCollapsed(true, { persist: false });
    }
    terrainSheetEl.hidden = false;
    syncNavState();
  }

  navTerrainBtn.addEventListener('click', () => (terrainSheetEl.hidden ? openTerrainSheet() : closeTerrainSheet()));
  compactBtn.addEventListener('click', () => (terrainSheetEl.hidden ? openTerrainSheet() : closeTerrainSheet()));
  navPanelBtn.addEventListener('click', () => {
    closeTerrainSheet();
    if (settings.isOpen()) settingsClose();
    panel.setCollapsed(!panel.isCollapsed(), { persist: false });
    syncNavState();
  });
  navSettingsBtn.addEventListener('click', () => {
    closeTerrainSheet();
    if (settings.isOpen()) {
      settingsClose();
    } else {
      if (!panel.isCollapsed()) panel.setCollapsed(true, { persist: false });
      settingsOpen();
    }
    syncNavState();
  });
  // 在地貌选择条里点任何一个按钮（地貌 / 随机再造 / 地形塑造）后收起选择条
  terrainSheetEl.addEventListener('click', (e) => {
    const target = e && e.target;
    if (target && typeof target.closest === 'function' && target.closest('button')) closeTerrainSheet();
  });

  // ------------------------------------------------------------ 抽屉的两种关闭方式（窄屏）
  // 点抽屉外的空位关闭；从屏幕左右侧边往里滑（系统「返回」手势的位置）也关闭。
  // 侧边滑动只要从侧边起手就算，按在控件（按钮 / 滑块 / 下拉 / 输入框）上的不算，免得拖滑块时把抽屉关掉；
  // 指针移动超过一小段就不算点按，拖动相机不会误关抽屉。
  const SHEET_EDGE_PX = 24; // 屏幕左右两侧算「侧边」的宽度
  const SHEET_SWIPE_PX = 56; // 从侧边往里滑出这么多就算返回
  const SHEET_TAP_SLOP_PX = 8; // 指针移动不超过这么多算点按
  const SHEET_CONTROLS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A', 'LABEL']);
  let sheetPress = null; // { id, x, y, edge, outside, moved, done }

  function sheetOpen() {
    if (!terrainSheetEl.hidden) return true; // 地貌选择条 / 弹层
    if (!mobile) return false; // 中等宽度下只有弹层算，桌面端的面板不算
    return settings.isOpen() || !panel.isCollapsed();
  }

  // 关掉当前开着的抽屉（参数 / 设置 / 地貌选择条）；返回是否关掉了什么。
  // 中等宽度下只关地貌弹层，不动面板与设置页。
  function closeSheets() {
    let closed = false;
    if (!terrainSheetEl.hidden) {
      terrainSheetEl.hidden = true;
      closed = true;
    }
    if (mobile) {
      if (settings.isOpen()) {
        settingsClose(); // 窄屏下设置页与参数抽屉不同时开：直接关设置页，参数抽屉保持收起
        closed = true;
      }
      if (!panel.isCollapsed()) {
        panel.setCollapsed(true, { persist: false });
        closed = true;
      }
    }
    if (closed) syncNavState();
    return closed;
  }

  function insideEl(node, el) {
    for (let n = node; n; n = n.parentNode) if (n === el) return true;
    return false;
  }

  function onSheetControl(node) {
    for (let n = node; n; n = n.parentNode) if (SHEET_CONTROLS.has(n.tagName)) return true;
    return false;
  }

  function onSheetPointerDown(ev) {
    sheetPress = null;
    const e = ev || {};
    if (root.getAttribute('data-mobile') !== '1' && root.getAttribute('data-compact') !== '1') return;
    if (!sheetOpen() || !guideEl.hidden) return;
    if (e.button != null && e.button !== 0) return; // 只认主键 / 触摸
    const target = e.target;
    const x = Number(e.clientX);
    const y = Number(e.clientY);
    if (!target || !target.tagName || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const w = Number(window.innerWidth) || root.clientWidth || 0;
    const edge = w > 0 && x <= SHEET_EDGE_PX ? -1 : w > 0 && x >= w - SHEET_EDGE_PX ? 1 : 0;
    const outside = !insideEl(target, panelEl) && !insideEl(target, settingsEl) && !insideEl(target, terrainSheetEl) && !insideEl(target, bottomNavEl);
    if (edge === 0 && !outside) return; // 抽屉里的普通按压不算
    if (onSheetControl(target)) return; // 按在控件上不算
    sheetPress = { id: e.pointerId, x, y, edge, outside, moved: false, done: false };
  }

  function onSheetPointerMove(ev) {
    const p = sheetPress;
    const e = ev || {};
    if (!p || (p.id != null && e.pointerId != null && p.id !== e.pointerId)) return;
    const dx = Number(e.clientX) - p.x;
    const dy = Number(e.clientY) - p.y;
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    if (Math.hypot(dx, dy) > SHEET_TAP_SLOP_PX) p.moved = true;
    if (p.done || p.edge === 0) return;
    const inward = -p.edge * dx; // 左缘往右滑、右缘往左滑都算「往里」
    if (inward >= SHEET_SWIPE_PX && inward > Math.abs(dy)) {
      p.done = true;
      closeSheets();
    }
  }

  function onSheetPointerUp(ev) {
    const p = sheetPress;
    sheetPress = null;
    const e = ev || {};
    if (!p || p.done || (p.id != null && e.pointerId != null && p.id !== e.pointerId)) return;
    if (p.moved || !p.outside) return; // 拖动不是点按；抽屉里的点按不关
    closeSheets();
  }

  // 挂在文档上（捕获阶段）：抽屉开着时任何位置的按压都能看到
  document.addEventListener('pointerdown', onSheetPointerDown, true);
  document.addEventListener('pointermove', onSheetPointerMove, true);
  document.addEventListener('pointerup', onSheetPointerUp, true);
  document.addEventListener(
    'pointercancel',
    () => {
      sheetPress = null;
    },
    true,
  );

  function applyMobile(on) {
    const next = !!on;
    if (next === mobile) {
      syncNavHeight();
      return;
    }
    mobile = next;
    root.setAttribute('data-mobile', next ? '1' : '0');
    if (next) {
      desktopCollapsed = panel.isCollapsed();
      navMainEl.appendChild(mainTabsEl);
      terrainSheetEl.append(terrainButtonsEl, randomBtn, shapeBtn);
      if (!panel.isCollapsed()) panel.setCollapsed(true, { persist: false }); // 抽屉默认收起，主视区占满上方
    } else {
      closeTerrainSheet();
      topScrollEl.append(mainTabsEl, terrainButtonsEl, compactBtn, randomBtn, shapeBtn); // 按原顺序放回顶栏
      panel.setCollapsed(desktopCollapsed, { persist: false });
    }
    syncNavHeight();
    syncNavState();
    v3.resize();
    v2.resize();
    profile.resize();
    stage.resize();
    syncTopScroll();
    flags.v2 = true;
  }

  // 中等宽度（769–1024px）：七个地貌按钮收进弹层，顶栏里留「地貌」按钮；随机再造 / 地形塑造仍在顶栏
  function applyCompact(on) {
    const next = !!on && !mobile;
    if (next === compact) return;
    compact = next;
    root.setAttribute('data-compact', next ? '1' : '0');
    closeTerrainSheet();
    if (next) {
      terrainSheetEl.append(terrainButtonsEl);
      terrainSheetEl.setAttribute('aria-label', t('aria.terrain'));
    } else if (!mobile) {
      topScrollEl.append(mainTabsEl, terrainButtonsEl, compactBtn, randomBtn, shapeBtn); // 按原顺序放回顶栏
      terrainSheetEl.setAttribute('aria-label', t('aria.topScroll'));
    }
    syncNavHeight();
    syncNavState();
    syncTopScroll();
    flags.v2 = true;
  }

  // 按两条媒体查询定布局：窄屏（≤768px）优先，其余 ≤1024px 走弹层档，更宽走桌面端
  function applyLayout() {
    const wantMobile = !!(mobileQuery && mobileQuery.matches);
    const wantCompact = !wantMobile && !!(compactQuery && compactQuery.matches);
    if (wantMobile !== mobile) applyMobile(wantMobile);
    if (wantCompact !== compact) applyCompact(wantCompact);
    if (wantMobile === mobile && wantCompact === compact) syncNavHeight();
  }
  for (const q of [mobileQuery, compactQuery]) {
    if (!q) continue;
    if (typeof q.addEventListener === 'function') q.addEventListener('change', applyLayout);
    else if (typeof q.addListener === 'function') q.addListener(applyLayout);
  }

  // ------------------------------------------------------------ 启动
  if (!terrain.grid()) terrain.rebuild();
  syncLandformScale(terrain.grid());
  initWaterFor(terrain.grid());
  syncPond(); // 启动时雨强已经为正（例如调出了方案）就直接开始蓄水
  // 没有 WebGL2 时 3D 走软件渲染兜底，不再把视图强制改回 2D
  // 软件渲染（没有 GPU 加速）：启动时把画质降到默认档，只在本轮会话内生效
  if (v3.software && settings.state.quality !== 'default') settings.set('quality', 'default', false);

  // 按固定顺序把视图状态灌进 3D 视口：先画质、后泛光（setQuality 会把泛光置成该档默认值）
  v3.setQuality(settings.state.quality);
  v3.setPaper(state.view.paper);
  v3.setSheet(state.view.sheet);
  v3.setLight({ azDeg: state.view.lightAz, intensity: state.view.lightInt });
  v3.setSky({ hour: sky.hour, on: sky.follow });
  v3.setAutoRotate(state.view.autoRotate);
  v3.setBloom(state.view.bloom);
  v3.setFog(state.view.fog);
  v3.setDust({ amount: state.view.dust, dirDeg: state.weather.windDirDeg, speed: state.weather.windSpeed });
  v3.setXray(state.view.xray);
  v3.setColoring(state.terrain.coloring);
  v3.setWireMode(state.terrain.wire);
  v2.setKmGrid(!!(state.marks && state.marks.kmGrid), (terrain.spec() && terrain.spec().kmStepM) || undefined); // 公里格网按 state.marks.kmGrid（默认开），步长按地貌取
  v2.setHillshade(hillshadeOn()); // 2D 晕渲默认开

  fpsOn = settings.state.fps === 'on';
  fpsEl.hidden = !fpsOn;

  applyLayout(); // 按当前宽度定布局：窄屏挪进底部导航，769–1024px 把地貌按钮收进弹层
  buildTerrainButtons();
  refreshTerrainButtons();
  applyStaticText();
  buildTabs();
  syncNavHeight();
  syncTopScroll(true); // 放不下时默认滚到最右：「随机再造」「地形塑造」在可见范围里
  hint.set(t('hint.default'));
  applyView();
  v2.resize();
  profile.resize();
  refresh();
  syncRunning(); // 启动时按当前状态（流转 / 下渗 / 动画）摆好「运行中」外观

  const firstGroup = registry.groupsSorted()[0];
  const firstModule = firstGroup ? modulesOfGroup(firstGroup.id)[0] : null;

  // 分享链接：地址栏带状态（#s=…）时按它恢复配置；读不出来就当没有，页面照常按默认值启动。
  // 恢复成功后地址栏里的片段立刻清掉（之后的刷新不再回到链接里的旧快照）；这个标签页之后的调整记在
  // 会话存档里，刷新时按存档恢复。没有片段的标签页直接按会话存档恢复（没有存档就是首次打开）。
  let linkApplied = false;
  let linkBad = false;
  let sessionApplied = false;
  const hashNow = (window.location && window.location.hash) || '';
  // 链接 / 存档里的地貌本页面没有登记时保留当前地貌，其余照常恢复
  function applyLinked(link) {
    const st = link.state;
    if (st.terrain && typeof st.terrain === 'object' && !terrain.types().some((t) => t.id === st.terrain.type)) {
      const { type, ...rest } = st.terrain;
      st.terrain = rest;
    }
    applyScheme(link);
  }
  if (/(^|[#&])s=/.test(hashNow)) {
    try {
      const link = globalSection.linkPayload();
      if (link) {
        applyLinked(link);
        linkApplied = true;
        linkSession = true;
        stripShareHash();
        globalSection.sessionSave();
      } else {
        linkBad = true;
      }
    } catch (err) {
      linkBad = true;
      console.error('分享链接里的状态无法恢复', err);
    }
  } else {
    const saved = globalSection.sessionLoad();
    if (saved) {
      try {
        applyLinked(saved);
        sessionApplied = true;
        linkSession = true;
      } catch (err) {
        console.error('上次会话里的状态无法恢复', err);
      }
    }
  }

  if (firstModule) enterModule(firstModule.id);
  if (linkApplied) hint.set(t('share.applied'));
  else if (sessionApplied) hint.set(t('session.applied'));
  else if (linkBad) hint.set(t('share.bad'));

  if (!guideSeen()) openGuide(); // 首访引导：第一次打开时盖上说明卡

  // 没有 WebGL2 时设置页仍保留用户的 3D 选择，由软件 3D 渲染兜底

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      v3.resize();
      v2.resize();
      if (soft3d) soft3d.resize();
      profile.resize();
      stage.resize();
      syncNavHeight(); // 底部导航高度变了：抽屉与选择条的下沿跟着走
      // 尺寸回调发生在浏览器绘制之前：画布刚被重设大小（内容被清空），这里立刻补画一次，
      // 否则面板收起 / 展开这种连续改宽度的动画里，主视区每一帧都会闪空白
      profile.draw();
      if (viewIs2D()) v2.draw(performance.now() / 1000);
      else if (v3.ok) v3.render();
      else if (soft3d) soft3d.render();
      flags.v2 = true;
    });
    ro.observe(viewportEl);
    ro.observe(profileCanvas.parentElement);
  }
  window.addEventListener('resize', () => {
    v3.resize();
    v2.resize();
    profile.resize();
    stage.resize();
    syncTopScroll(); // 窗口变宽变窄：滑动段的溢出量与边缘渐隐跟着变
    syncNavHeight();
    flags.v2 = true;
  });

  const shell = {
    webgl: v3.ok,
    activeModule: () => activeId,
    enter: enterModule,
    groups: () => registry.groupsSorted().map((g) => ({ id: g.id, name: g.name })),
    setView: (v) => settings.set('view', v === '2d' ? '2d' : '3d'),
    fps: () => fpsValue,
    // 天空状态：时刻（0–24 时）、昼夜流转是否打开、光照是否跟着日月走
    sky: () => ({ hour: sky.hour, cycle: sky.cycle, follow: sky.follow }),
    // 当前实际生效的光照（验收用）：跟着日月走还是手动、方位 / 仰角 / 方向向量、平行光与环境光的实际强度、地表光照系数、太阳周围的散射
    light: () => v3.lightState(),
    // 雨声状态（验收用）：音频上下文、是否在播、增益与输出电平
    rainSound: rainSoundState,
    // 方位指向上一次画出来的状态（验收用）：东南西北的屏幕指向与太阳方位
    compass: () => compass.state(),
    // 2D 俯视图的晕渲层当前是否开着（验收用）
    hillshade: () => v2.hillshade(),
    // 方案库的携带工具（验收用）：导出文件、导入文本、生成分享链接、读地址栏里的分享状态、读写本标签页的会话存档
    schemeTools: () => ({
      exportFile: globalSection.exportFile,
      importText: globalSection.importText,
      shareLink: globalSection.shareLink,
      linkPayload: globalSection.linkPayload,
      sessionSave: globalSection.sessionSave,
      sessionLoad: globalSection.sessionLoad,
    }),
    // 分享链接会话（验收用）：这个标签页是不是由分享链接打开的、地址栏里还有没有分享片段
    linkSession: () => ({ link: linkSession, hash: (window.location && window.location.hash) || '' }),
    // 按画质档降级的常驻开销（验收用）：溅落槽位上限与当前个数、悬停读数的重算统计、底部导航高度量过几次
    perf: () => ({ quality: settings.state.quality, splash: overlays.splashInfo(), hover: profile.hoverStats(), navSyncRuns }),
    // 首访引导卡当前状态（验收用）：开着没有、是不是已经看过
    guide: () => ({ open: !guideEl.hidden, seen: guideSeen() }),
    // 3D 相机当前状态（验收用）：方位角、俯仰、zoom、距离、目标点、是否停在默认视角、画布能不能聚焦
    camera: () => v3.cameraState(),
    // 「运行中」状态（验收用）：动画期间、昼夜流转中、下渗进行中各自开着没有
    running: () => ({ stream: stream.on, cycle: sky.cycle, infiltrate: pondInfTimer !== 0 }),
    // 画布的文字替代（验收用）：3D / 2D / 剖面 / 方位指向各自的 aria-label
    canvasText: () => ({
      view3d: view3dEl.getAttribute('aria-label'),
      view2d: view2dEl.getAttribute('aria-label'),
      profile: profileCanvas.getAttribute('aria-label'),
      compass: compassCanvas.getAttribute('aria-label'),
      view3dRole: view3dEl.getAttribute('role'),
      view2dRole: view2dEl.getAttribute('role'),
    }),
    // 布局状态（验收用）：当前是哪一档（窄屏 / 中等宽度 / 桌面）、底部导航高度、参数抽屉 / 设置抽屉 / 地貌弹层开着没有
    layout: () => ({
      mobile,
      compact,
      navHeight: bottomNavEl.offsetHeight,
      panelDrawer: !panel.isShownCollapsed(),
      settings: settings.isOpen(),
      terrainSheet: !terrainSheetEl.hidden,
    }),
    // 分区加载的调试句柄：已登记的模块 id、尚未登记的占位项 id、正在加载的 id
    loaded: () => registry.modules.map((m) => m.id),
    pending: () => registry.lazyModules.filter((l) => !registry.modules.some((m) => m.id === l.id)).map((l) => l.id),
    loading: () => Array.from(loading.keys()),
    // 塑造模式当前状态：是否在塑造模式、笔刷、半径、强度、可撤销步数、修正层版本
    shaping: () => ({
      on: shaping.on,
      kind: shaping.kind,
      radiusM: shaping.radiusM,
      strength: shaping.strength,
      undo: terrain.undoCount(),
      edit: state.terrain.edit ? state.terrain.edit.version : 0,
    }),
    ctx,
  };
  window.__sandbox = { state, terrain, fields, overlays, modules: registry.modules, shell };

  requestAnimationFrame(frame);
  return shell;
}

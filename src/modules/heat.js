// heat.js —— 06 城市热岛的外壳接入：覆被比例滑块（加总不超过 100%）、经验式参数、地表温度热力着色、
// 读数句式、热岛剖面、要点提示条、公式与出处。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState } from '../core.js';
import { registerModule, registerMessages, layoutProfile, nearestSampleIndex, fmtRead } from '../shell/index.js';
import { tempColor } from './weather.core.js';
import {
  BENCH,
  COVER,
  COVER_RULES,
  clampCover,
  greenPatch,
  greenShare,
  coverSum,
  otherShare,
  coverOrdersFor,
  classifyCover,
  classifyCounts,
  heatField,
  heatStats,
  heatRange,
  heatLegendStops,
  benchmarks,
  greenToTarget,
  heatProfile,
} from './heat.core.js';
import { dict } from './heat.i18n.js';

const MODULE_ID = 'heat';
const FIELD = 'heat';
const PROFILE_H = 190; // 热岛剖面画布高度（CSS 像素）
const COVER_MS = 400; // 覆被逐批落格的过渡时长（0.3–0.5 秒）

let current = null; // 当前 ctx
let handles = {}; // 面板控件句柄
let last = null; // 最近一次计算 { grid, p, orders, terrain, target, cls, temp, stats }
let profileCanvas = null; // 热岛剖面画布
let profileHover = null; // 剖面画布上的指针位置（CSS 像素，相对画布左上角）
let shown = null; // 画面上当前的三类格数 { built, water, green }（过渡期间每帧更新）
let coverAnim = null; // 逐批落格过渡 { from, to, t0 }
let coverFrame = 0;
let familyCache = '';

const pct = (v) => `${Math.round(v * 100)}%`;
const pctNum = (v) => Math.round(v * 100);

function fontFamily() {
  if (!familyCache) familyCache = window.getComputedStyle(document.body).fontFamily || 'sans-serif';
  return familyCache;
}

// 把 {key} 占位符换成数值
function fmt(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// 1-2-5 序列里不小于 x 的步长；非有限值返回 1
function niceStep(x) {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  const f = x / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// ---------------------------------------------------------------- 覆被滑块
// 三项之和不超过 100%：超出的部分在写入前压掉，其余两项不动
function setCover(kind, share) {
  const patch = kind === 'green' ? greenPatch(share) : { [kind]: share };
  setState({ cover: clampCover(patch, state.cover) });
}

// 「恢复初始」：把三项覆被比例与三个系数拨回初始值。覆被是共用状态（边坡稳定的植被覆盖、泥石流的物源量都读它），
// 拨回后那边会跟着变，按钮旁的说明里写明了这一点
function resetParams() {
  setState({ cover: { forest: 0.6, grass: 0.1, built: 0.1, water: 0.05 }, heat: { a: 5, b: 2, c: 3 } });
}

// ---------------------------------------------------------------- 温度场着色
function installField(ctx) {
  const { p, cls, temp } = last;
  const { lo, hi } = heatRange(p);
  const stops = heatLegendStops(p, cls.counts).map((s) => ({
    t: s.t,
    label: `${ctx.t(`heat.class.${s.key}`)} ${s.T.toFixed(0)}`,
    color: s.color,
  }));
  ctx.fields.setField(FIELD, {
    data: temp,
    min: lo,
    max: hi,
    color: (v, t) => tempColor(t),
    legend: { title: ctx.t('heat.legend'), unit: '', stops },
  });
  ctx.fields.setActiveField(FIELD);
}

// ---------------------------------------------------------------- 读数
function updateReadouts(ctx) {
  if (!handles.rMain || !last || !last.stats) return;
  const { t } = ctx;
  const { p, stats } = last;
  const cover = state.cover;
  const green = greenShare(cover);
  const bench = benchmarks(p);
  const sum = coverSum(cover);
  const other = otherShare(cover);
  handles.built.set(pctNum(cover.built));
  handles.green.set(pctNum(green));
  handles.water.set(pctNum(cover.water));
  handles.tBase.set(state.weather.t0);
  handles.a.set(p.a);
  handles.b.set(p.b);
  handles.c.set(p.c);
  handles.rSum.set(fmt(t('heat.read.sum.tpl'), { p: pct(sum) }));
  handles.rOther.set(fmt(t('heat.read.other.tpl'), { p: pct(other) }));
  if (handles.rBuiltCells && last.cls) {
    // 实际格数与滑块目标：陡坡与水面不铺建成区、水体只取真实水面格时，实际格数会低于目标
    const n = last.grid.N * last.grid.N;
    const wantBuilt = Math.round(state.cover.built * n);
    const wantGreen = Math.round(greenShare(state.cover) * n);
    const wantWater = Math.round(state.cover.water * n);
    const tpl = (n, want) => t('heat.read.cellsVal').replace('{n}', n).replace('{want}', want);
    handles.rBuiltCells.set(tpl(last.cls.counts.built, wantBuilt));
    handles.rGreenCells.set(tpl(last.cls.counts.green, wantGreen));
    handles.rWaterCells.set(tpl(last.cls.counts.water, wantWater));
  }
  handles.rBase.set(fmt(t('heat.read.base.tpl'), { t: p.tBase.toFixed(1) }));
  handles.rMain.set(
    fmt(t('heat.read.main.tpl'), {
      mean: stats.meanT.toFixed(1),
      from: pct(BENCH.greenFrom),
      to: pct(BENCH.greenTo),
      x: bench.green.toFixed(1),
    }),
  );
  handles.rBuilt.set(fmt(t('heat.read.built.tpl'), { from: pct(BENCH.builtFrom), to: pct(BENCH.builtTo), x: bench.built.toFixed(1) }));
  handles.rWater.set(fmt(t('heat.read.water.tpl'), { from: pct(BENCH.waterFrom), to: pct(BENCH.waterTo), x: bench.water.toFixed(1) }));
  const delta = greenToTarget(p.b, green);
  handles.rCur.set(
    fmt(t(delta >= 0 ? 'heat.read.cur.up' : 'heat.read.cur.down'), {
      cur: pct(green),
      to: pct(BENCH.greenTo),
      x: Math.abs(delta).toFixed(1),
    }),
  );
}

// ---------------------------------------------------------------- 热岛剖面
// 沿 A–B 剖面线每格取一个点，画成阶梯线；虚线是 T_base。
// 版面走剖面那套排布（layoutProfile：量字、碰撞检测、放不下丢弃），边距由文字尺寸算出，没有硬编码边距。
// 指针悬停（或按下）时画十字线并写出「距离、地表温度」。
function paintProfile(c2, w, h) {
  if (!current || !last || !last.temp) return;
  const ctx = current;
  const th = ctx.theme;
  const fs = th.fontScale();
  const t = ctx.t;
  const { grid, p, temp } = last;
  const ab = state.ui.ab;
  const line = heatProfile(grid, temp, ab.a, ab.b);
  const total = line.n > 1 ? line.dist[line.n - 1] : 0;
  const { lo, hi } = heatRange(p);
  const pad = (hi - lo) * 0.1;
  const yMin = lo - pad;
  const yMax = hi + pad;

  // 刻度：位置以归一化 t 给出，像素位置由排布结果换算（循环带上限，范围由数据决定）
  const xStep = niceStep(total / 5);
  const xTicks = [];
  for (let v = 0, guard = 0; v <= total + 1e-9 && guard < 40; v += xStep, guard++) {
    xTicks.push({ label: String(Math.round(v)), t: total > 0 ? v / total : 0 });
  }
  const yStep = niceStep((yMax - yMin) / 4);
  const yTicks = [];
  for (let v = Math.ceil(yMin / yStep) * yStep, guard = 0; v <= yMax + 1e-9 && guard < 40; v += yStep, guard++) {
    yTicks.push({ label: v.toFixed(yStep < 1 ? 1 : 0), t: (v - yMin) / (yMax - yMin) });
  }
  // T_base 的读数排在绘图区右外侧那一列（与右侧标注同一套避让）
  const tBase = p.tBase;
  const sTicks = Number.isFinite(tBase) && tBase >= yMin && tBase <= yMax
    ? [{ label: `${t('heat.profile.base')} ${tBase.toFixed(1)}℃`, t: (tBase - yMin) / (yMax - yMin) }]
    : [];

  const fsPx = 11 * fs;
  const fontStr = `400 ${fsPx.toFixed(1)}px ${fontFamily()}`;
  c2.font = fontStr;
  const measure = (s) => c2.measureText(String(s)).width;
  const layout = layoutProfile({
    width: w,
    height: h,
    fontSize: fsPx,
    measure,
    measureBold: measure,
    xTicks,
    yTicks,
    sTicks,
    title: t('heat.sec.profile'),
    axisX: t('heat.profile.axisX'),
    axisY: t('heat.profile.axisY'),
    endLabels: { a: 'A', b: 'B' },
    hasSeries: true,
    seriesLabels: [
      { text: t('heat.profile.series'), css: th.get('accent') },
      { text: t('heat.profile.base'), css: th.get('muted') },
    ],
  });
  const area = layout.plot;
  if (area.w < 20 || area.h < 20) return;
  const xOf = (d) => area.x + (total > 0 ? d / total : 0) * area.w;
  const yOf = (v) => area.y + ((yMax - v) / (yMax - yMin)) * area.h;

  // 网格
  c2.lineWidth = 1;
  c2.strokeStyle = th.get('grid');
  for (const k of xTicks) {
    const xx = Math.round(area.x + k.t * area.w) + 0.5;
    c2.beginPath();
    c2.moveTo(xx, area.y);
    c2.lineTo(xx, area.y + area.h);
    c2.stroke();
  }
  for (const k of yTicks) {
    const yy = Math.round(area.y + area.h - k.t * area.h) + 0.5;
    c2.beginPath();
    c2.moveTo(area.x, yy);
    c2.lineTo(area.x + area.w, yy);
    c2.stroke();
  }

  // T_base
  if (sTicks.length) {
    const yb = Math.round(yOf(tBase)) + 0.5;
    c2.strokeStyle = th.get('muted');
    c2.setLineDash([4, 3]);
    c2.beginPath();
    c2.moveTo(area.x, yb);
    c2.lineTo(area.x + area.w, yb);
    c2.stroke();
    c2.setLineDash([]);
  }

  // 阶梯线
  c2.strokeStyle = th.get('accent');
  c2.lineWidth = 2;
  c2.lineJoin = 'round';
  c2.beginPath();
  c2.moveTo(xOf(line.dist[0]), yOf(line.temp[0]));
  for (let k = 1; k < line.n; k++) {
    c2.lineTo(xOf(line.dist[k]), yOf(line.temp[k - 1]));
    c2.lineTo(xOf(line.dist[k]), yOf(line.temp[k]));
  }
  c2.stroke();
  c2.lineWidth = 1;

  // 外框
  c2.strokeStyle = th.get('line');
  c2.strokeRect(area.x + 0.5, area.y + 0.5, area.w, area.h);

  // 文字（只画排布结果里放得下的那些）
  c2.font = fontStr;
  c2.textBaseline = 'middle';
  for (const it of layout.texts) {
    c2.textAlign = it.align;
    if (it.id === 'title' || it.id.startsWith('series:')) c2.fillStyle = th.get('text');
    else if (it.id === 'endA') c2.fillStyle = th.get('bad');
    else if (it.id === 'endB') c2.fillStyle = th.get('accent');
    else c2.fillStyle = th.get('muted');
    if (it.rotate) {
      c2.save();
      c2.translate(it.x, it.y);
      c2.rotate(it.rotate);
      c2.fillText(it.text, 0, 0);
      c2.restore();
    } else {
      c2.fillText(it.text, it.x, it.y);
    }
  }

  // 图例色线：阶梯线实线、T_base 虚线
  for (const item of layout.legend) {
    c2.strokeStyle = item.css;
    c2.lineWidth = 2;
    if (item.text === t('heat.profile.base')) c2.setLineDash([4, 3]);
    c2.beginPath();
    c2.moveTo(item.swatch.x0, item.swatch.y);
    c2.lineTo(item.swatch.x1, item.swatch.y);
    c2.stroke();
    c2.setLineDash([]);
  }
  c2.lineWidth = 1;

  // 悬停十字线与读数：按横轴位置取最近的一个采样点
  if (profileHover) {
    const inside =
      profileHover.x >= area.x - 2 && profileHover.x <= area.x + area.w + 2 && profileHover.y >= area.y - 2 && profileHover.y <= area.y + area.h + 2;
    const dRaw = ((profileHover.x - area.x) / area.w) * total;
    const k = inside ? nearestSampleIndex(line.dist, Math.min(total, Math.max(0, dRaw))) : -1;
    if (k >= 0) {
      const d = line.dist[k];
      const v = line.temp[k];
      const px = xOf(d);
      const py = yOf(v);
      c2.save();
      c2.setLineDash([3, 3]);
      c2.lineWidth = 1;
      c2.strokeStyle = th.get('muted');
      c2.beginPath();
      c2.moveTo(Math.round(px) + 0.5, area.y);
      c2.lineTo(Math.round(px) + 0.5, area.y + area.h);
      c2.moveTo(area.x, Math.round(py) + 0.5);
      c2.lineTo(area.x + area.w, Math.round(py) + 0.5);
      c2.stroke();
      c2.setLineDash([]);
      c2.beginPath();
      c2.arc(px, py, Math.max(2.5, fsPx * 0.3), 0, Math.PI * 2);
      c2.fillStyle = th.get('accent');
      c2.fill();
      c2.lineWidth = 1.5;
      c2.strokeStyle = th.get('surface');
      c2.stroke();
      const text = t('heat.profile.readout').replace('{d}', fmtRead(d)).replace('{t}', fmtRead(v));
      c2.font = fontStr;
      c2.textAlign = 'left';
      c2.textBaseline = 'middle';
      const bw = c2.measureText(text).width + 12;
      const bh = Math.ceil(fsPx * 1.2) + 6;
      // 读数盒夹在绘图区内：不压坐标轴刻度与标题
      const minX = area.x + 2;
      const maxX = Math.max(minX, area.x + area.w - 2 - bw);
      const minY = area.y + 2;
      const maxY = Math.max(minY, area.y + area.h - 2 - bh);
      let bx = px + 10;
      if (bx + bw > area.x + area.w - 2) bx = px - 10 - bw;
      bx = Math.max(minX, Math.min(maxX, bx));
      let by = py - 10 - bh;
      if (by < minY) by = py + 10;
      by = Math.max(minY, Math.min(maxY, by));
      c2.fillStyle = th.get('surface');
      c2.fillRect(bx, by, bw, bh);
      c2.strokeStyle = th.get('line');
      c2.lineWidth = 1;
      c2.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      c2.fillStyle = th.get('text');
      c2.fillText(text, bx + 6, by + bh / 2);
      c2.restore();
    }
  }
}

function drawProfile() {
  if (!profileCanvas || !current || !last || !last.temp) return;
  profileCanvas.requestDraw(paintProfile);
}

// 剖面画布的指针事件：移动 / 按下记下位置并重画，移出时收起十字线
function installProfileHover() {
  const el = profileCanvas.el;
  const at = (e) => {
    if (!e || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return null;
    const r = el.getBoundingClientRect();
    if (!r || !(r.width > 0)) return null;
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onPointer = (e) => {
    const p = at(e);
    if (!p) return;
    profileHover = p;
    drawProfile();
  };
  el.addEventListener('pointermove', onPointer);
  el.addEventListener('pointerdown', onPointer);
  el.addEventListener('pointerleave', () => {
    profileHover = null;
    drawProfile();
  });
  el.style.cursor = 'crosshair';
}

// ---------------------------------------------------------------- 计算
// 真实水面掩膜：水域内核的水面高于地表即为有水（与地形实验室的「有水格数」同一判定）
function waterMask(ctx, grid) {
  const w = ctx.water.water;
  if (!w || w.N !== grid.N || !w.surface || w.surface.length !== grid.data.length) return null;
  const mask = new Uint8Array(grid.data.length);
  for (let k = 0; k < mask.length; k++) mask[k] = w.surface[k] > grid.data[k] ? 1 : 0;
  return mask;
}

// 按给定格数铺覆被并重装字段、读数与剖面（过渡期间每帧调用一次）
function paint(counts) {
  const ctx = current;
  const { grid, p, orders, terrain } = last;
  const cls = classifyCounts(
    grid.N,
    { [COVER.BUILT]: counts.built, [COVER.WATER]: counts.water, [COVER.GREEN]: counts.green },
    orders,
    terrain,
  );
  const temp = heatField(cls.marks, p);
  const stats = heatStats(temp, cls.counts);
  last = { ...last, cls, temp, stats };
  installField(ctx);
  updateReadouts(ctx);
  drawProfile();
}

function stopCoverAnim() {
  if (coverFrame) {
    cancelAnimationFrame(coverFrame);
    coverFrame = 0;
  }
  coverAnim = null;
}

// 逐批落格：每帧在旧格数与新格数之间插值，覆被沿排好的顺序一批批铺开
function coverTick(now) {
  coverFrame = 0;
  if (!coverAnim || !current || !last) {
    coverAnim = null;
    return;
  }
  const { from, to, t0 } = coverAnim;
  const p = Math.min(1, Math.max(0, (now - t0) / COVER_MS));
  const e = p * p * (3 - 2 * p);
  if (p >= 1) {
    coverAnim = null;
    shown = to;
    paint(to);
    return;
  }
  shown = {
    built: Math.round(from.built + (to.built - from.built) * e),
    water: Math.round(from.water + (to.water - from.water) * e),
    green: Math.round(from.green + (to.green - from.green) * e),
  };
  paint(shown);
  coverFrame = requestAnimationFrame(coverTick);
}

function recompute(animate = false) {
  const ctx = current;
  const grid = ctx.grid;
  if (!grid) return;
  const p = { tBase: state.weather.t0, a: state.heat.a, b: state.heat.b, c: state.heat.c };
  const shares = { built: state.cover.built, green: greenShare(state.cover), water: state.cover.water };
  // 覆被看地形：按高程与坡度排权重，陡坡与水面不铺建成区，水体类直接取真实水面格
  const terrain = { grid, waterMask: waterMask(ctx, grid) };
  const orders = coverOrdersFor(grid);
  const want = classifyCover(grid.N, shares, orders, terrain).counts;
  const target = { built: want.built, water: want.water, green: want.green };
  last = { grid, p, orders, terrain, target };
  const changed = !shown || shown.built !== target.built || shown.water !== target.water || shown.green !== target.green;
  if (animate && shown && changed) {
    coverAnim = { from: shown, to: target, t0: performance.now() };
    if (!coverFrame) coverFrame = requestAnimationFrame(coverTick);
  } else {
    stopCoverAnim();
    shown = target;
    paint(target);
  }
  // 建成区取不满时（陡坡与水面不铺）把实际格数与目标写进提示条
  const wantBuilt = Math.round(Math.min(1, Math.max(0, shares.built)) * grid.N * grid.N);
  const capped = target.built < wantBuilt;
  ctx.hint.set(
    capped
      ? `${ctx.t('heat.hint')} ${ctx.t('heat.hint.capped').replace('{a}', String(target.built)).replace('{b}', String(wantBuilt))}`
      : ctx.t('heat.hint'),
  );
}

// ---------------------------------------------------------------- 面板
function buildPanel(ctx) {
  const { panel, t } = ctx;
  handles = {};

  panel.section(t('heat.sec.cover'), { key: 'heat.cover' });
  handles.built = panel.slider({
    label: t('heat.built'),
    min: 0,
    max: 100,
    step: 1,
    value: pctNum(state.cover.built),
    unit: '%',
    onInput: (v) => setCover('built', v / 100),
  });
  handles.green = panel.slider({
    label: t('heat.green'),
    min: 0,
    max: 100,
    step: 1,
    value: pctNum(greenShare(state.cover)),
    unit: '%',
    onInput: (v) => setCover('green', v / 100),
  });
  handles.water = panel.slider({
    label: t('heat.water'),
    min: 0,
    max: 100,
    step: 1,
    value: pctNum(state.cover.water),
    unit: '%',
    onInput: (v) => setCover('water', v / 100),
  });
  handles.rSum = panel.readout({ label: t('heat.read.sum'), value: '—' });
  handles.rOther = panel.readout({ label: t('heat.read.other'), value: '—' });
  handles.rBuiltCells = panel.readout({ label: t('heat.read.builtCells'), value: '—' });
  handles.rGreenCells = panel.readout({ label: t('heat.read.greenCells'), value: '—' });
  handles.rWaterCells = panel.readout({ label: t('heat.read.waterCells'), value: '—' });
  panel.text(t('heat.cover.note'));

  panel.section(t('heat.sec.params'), { key: 'heat.params' });
  handles.a = panel.slider({
    label: t('heat.a'),
    min: 0,
    max: 8,
    step: 0.1,
    value: state.heat.a,
    unit: '℃',
    onInput: (v) => setState({ heat: { a: v } }),
  });
  handles.b = panel.slider({
    label: t('heat.b'),
    min: 0,
    max: 5,
    step: 0.1,
    value: state.heat.b,
    unit: '℃',
    onInput: (v) => setState({ heat: { b: v } }),
  });
  handles.c = panel.slider({
    label: t('heat.c'),
    min: 0,
    max: 6,
    step: 0.1,
    value: state.heat.c,
    unit: '℃',
    onInput: (v) => setState({ heat: { c: v } }),
  });
  // T_base 就是气象沙盘的 T0：在这里就地给一个滑块，不必切回气象沙盘
  handles.tBase = panel.slider({
    label: t('heat.tBase'),
    min: -10,
    max: 35,
    step: 0.5,
    value: state.weather.t0,
    unit: '℃',
    onInput: (v) => setState({ weather: { t0: v } }),
  });
  handles.rBase = panel.readout({ label: t('heat.read.base'), value: '—' });
  panel.button({ label: t('heat.reset'), onClick: resetParams });
  panel.text(t('heat.reset.note'));

  panel.section(t('heat.sec.read'), { key: 'heat.read' });
  handles.rMain = panel.readout({ label: t('heat.read.main'), value: '—' });
  handles.rBuilt = panel.readout({ label: t('heat.read.built'), value: '—' });
  handles.rWater = panel.readout({ label: t('heat.read.water'), value: '—' });
  handles.rCur = panel.readout({ label: t('heat.read.cur'), value: '—' });

  panel.section(t('heat.sec.profile'), { key: 'heat.profile' });
  profileCanvas = panel.canvas({ height: PROFILE_H, label: t('heat.sec.profile') });
  profileHover = null;
  installProfileHover();
  panel.text(t('heat.profile.note'));

  panel.section(t('heat.sec.note'), { key: 'heat.note' });
  panel.text(t('heat.note'));
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  shown = null; // 首次进入直接出最终结果，不从上一轮的状态过渡
  stopCoverAnim();
  buildPanel(ctx);
  recompute(false);
}

function onLeave() {
  const ctx = current;
  stopCoverAnim();
  if (ctx) ctx.fields.clearField(FIELD);
  current = null;
  handles = {};
  last = null;
  shown = null;
  profileCanvas = null;
  profileHover = null;
}

function onState(keys) {
  if (!current) return;
  if (!keys.some((k) => k === 'cover' || k === 'heat' || k === 'weather' || k === 'terrain' || k === 'ui')) return;
  recompute(true);
}

// 外壳每加一次雨水后调用：真实水面格变了，水体类跟着变
function onWater() {
  if (current) recompute(true);
}

function onTheme() {
  drawProfile();
}

export function registerHeat() {
  registerMessages(MODULE_ID, dict);
  registerModule({
    id: MODULE_ID,
    group: 'heat',
    name: '城市热岛',
    onEnter,
    onLeave,
    onState,
    onWater,
    onTheme,
  });
}

// rainlab.js —— 04-B 降雨阈值实验室的外壳接入：口径参数面板、双对数主图（线族漂移）、三张副图、口径谱明细表、读数条、讲解条、报告清单。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState } from '../core.js';
import { registerModule, registerMessages, layoutProfile } from '../shell/index.js';
import {
  SOURCES,
  WINDOWS,
  ESTIMATORS,
  SPLITS,
  TARGET_HALF_WIDTHS,
  REFERENCE,
  SE_USABLE,
  buildLab,
  eventSamples,
  fitSamples,
  spectrum,
  metrics,
  VOTE_MEMBERS,
  memberLines,
  vote,
  sampleThresholds,
  bandwidthCurves,
  structureCompare,
  closestCells,
  parseSeed,
} from './rainlab.core.js';
import { dict } from './rainlab.i18n.js';
import { DEMO, supplyArea, rainForSource } from './debris.core.js';
import { soilPhiDeg, rootCohesion } from './fos.core.js';

const MODULE_ID = 'rainlab';
const BASE_YEARS = 20; // 结构核对的基准样本量（年）
const DRIFT_MS = 500; // 线族漂移时长
const ESTIMATOR_IDS = ESTIMATORS.map((e) => e.id);
const D_LO = 1; // 历时轴范围（d）：事件历时上限 13 d
const D_HI = 13;
const LN_D0 = Math.log(0.8); // 横轴两端留白
const LN_D1 = Math.log(16);
const BAND_STEPS = 24; // 阈值带在历时轴上的取样点数
const READ_H = 62; // 读数条高度（CSS 像素）
const NOTE_H = 46; // 讲解条高度
const TAU = Math.PI * 2;
const X_TICKS = [1, 2, 3, 4, 5, 7, 10, 13]; // 历时轴刻度（d）
const PROBE_HIT_R = 14; // 圆点的指针命中半径（CSS 像素）
const BAND_READOUT_D = [1, 4, 13];

// 参照线族：四条平行最小二乘参照线 + 四条分位参照线（已发表文献的阈值式系数）
const REF_LINES = [
  ...REFERENCE.olsC.map((c) => ({ c, beta: REFERENCE.olsBeta, kind: 'ols' })),
  ...REFERENCE.quantC.map((c, k) => ({ c, beta: REFERENCE.quantBeta[k], kind: 'quant' })),
];

const REPORT_ITEMS = ['source', 'catalog', 'split', 'estimator', 'samples', 'spectrum', 'scope'];

let current = null; // 当前 ctx
let handles = {}; // 面板控件句柄
let stageMain = null; // 主图大画布
let stageRead = null; // 读数条画布
let stageNote = null; // 讲解条画布
let cache = null; // 与 α / 窗口 / 估计量无关的派生量
let live = null; // 当前口径的派生量
let target = null; // 主图目标快照
let anim = null; // 漂移过渡 { from, to, t0 }
let probe = null; // 试探圆点 { lnD }：历时由左右拖动改；雨强取共用雨强
let probeDrag = false; // 圆点正被拖着
let geom = null; // 最近一次画主图时的换算 { area, frame, xOf, yOf }（指针事件按它反算位置）
let prevLab = null;
let reportDraft = null; // 报告清单草稿（跨 onEnter 与刷新保留；第一次进面板时从 localStorage 读）
let observer = null;
let familyCache = '';

// ---------------------------------------------------------------- 小工具
function fontFamily() {
  if (!familyCache) familyCache = window.getComputedStyle(document.body).fontFamily || 'sans-serif';
  return familyCache;
}

function setFont(c2, px, weight) {
  const fs = current.theme.fontScale();
  c2.font = `${weight || 400} ${(px * fs).toFixed(1)}px ${fontFamily()}`;
}

function fmt(v, digits) {
  return Number.isFinite(v) ? v.toFixed(digits == null ? 2 : digits) : '—';
}

function signed(v, digits) {
  if (!Number.isFinite(v)) return '—';
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits == null ? 1 : digits)}%`;
}

function pct(v) {
  return Number.isFinite(v) ? `${(v * 100).toFixed(1)}%` : '—';
}

function ease(p) {
  return p * p * (3 - 2 * p);
}

// 写入合法种子；提示条若还停在「非法输入」那条上，回到默认提示
function applySeed(n) {
  setState({ lab: { seed: n } });
  if (current) current.hint.set(current.t('rainlab.hint'));
}

// 斜率可辨识：拟合存在且 SE(β) 不超过 SE_USABLE（事件历时几乎相同时 SE 会爆炸）
function usable(fit) {
  return !!fit && Number.isFinite(fit.se) && fit.se <= SE_USABLE;
}

// ---------------------------------------------------------------- 与气象 / 泥石流的联动
// 阈值线与泥石流「物源达标所需雨强」共用同一条雨强口径（mm/d，state.weather.rain）：
// 主图把当前雨强标在阈值曲线上，把物源达标所需雨强画成同一纵轴上的水平线；
// 「写回气象雨强」把阈值线在 D = 1 d 处的强度写回共用雨强（夹在共用滑块量程内）。
const LINK_D = 1; // 共用历时（d）：I = c·D^β 在 D = 1 d 处就是 c
let linkCache = null; // { grid, key, rain }：物源达标所需雨强按栅格与参数缓存
let link = null; // { rain, src, D, I1 }：当前雨强、物源达标所需雨强、阈值线上等于当前雨强的历时、阈值线在 D = 1 d 的强度

function fosParams() {
  return {
    z: state.hazard.z,
    phiDeg: soilPhiDeg(state.hazard.soil),
    cr: rootCohesion(state.cover.forest),
    slopeGain: state.hazard.slopeGain,
  };
}

function currentDeposit() {
  const d = state.hazard && state.hazard.deposit;
  if (!d) return null;
  const areaM2 = Number(d.areaM2) || 0;
  const volumeM3 = Number(d.volumeM3) || 0;
  return areaM2 > 0 || volumeM3 > 0 ? { areaM2, volumeM3 } : null;
}

// 物源达标所需雨强（mm/d）：与泥石流模块同一套算法（debris.core 的 rainForSource）
function sourceRain(ctx) {
  const grid = ctx ? ctx.grid : null;
  if (!grid) return Infinity;
  const fp = fosParams();
  const deposit = currentDeposit();
  const key = `${fp.z}|${fp.phiDeg}|${fp.cr}|${fp.slopeGain}|${deposit ? `${deposit.areaM2}|${deposit.volumeM3}` : ''}`;
  const c = linkCache;
  if (c && c.grid === grid && c.key === key) return c.rain;
  const rain = rainForSource(grid, fp, DEMO.sourceThreshold, supplyArea(grid), DEMO.rainMax, deposit);
  linkCache = { grid, key, rain };
  return rain;
}

function computeLink(ctx) {
  const rain = Number(state.weather.rain) || 0;
  const src = sourceRain(ctx);
  const sel = live ? live.sel : null;
  const ok = usable(sel);
  link = {
    rain,
    src,
    D: ok && rain > 0 ? Math.pow(rain / sel.c, 1 / sel.beta) : NaN,
    I1: ok ? sel.c * Math.pow(LINK_D, sel.beta) : NaN,
  };
  return link;
}

// 最贴近参照的若干格（只取可辨识的格），返回 cells 里的下标
function closestUsable(cells, count) {
  const idx = [];
  for (let k = 0; k < cells.length; k++) if (usable(cells[k]) && Number.isFinite(cells[k].slopeDev)) idx.push(k);
  return closestCells(idx.map((k) => cells[k]), count).map((i) => idx[i]);
}

// 1-2-5 序列里不小于 x 的最小步长
function niceStep(x) {
  const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500];
  for (const s of steps) if (s >= x) return s;
  return 1000;
}

// 对数轴刻度：10 的幂乘 1 / 2 / 5（指数范围封顶，防止极端值把循环撑大）
function logTicks(lo, hi) {
  const out = [];
  const e0 = Math.max(-300, Math.floor(lo / Math.LN10) - 1);
  const e1 = Math.min(300, Math.ceil(hi / Math.LN10) + 1);
  for (let e = e0; e <= e1; e++) {
    for (const m of [1, 2, 5]) {
      const v = m * Math.pow(10, e);
      const lv = Math.log(v);
      if (lv >= lo && lv <= hi) out.push(v);
    }
  }
  return out;
}

// ---------------------------------------------------------------- 计算
// 与 α / 窗口 / 估计量无关的派生量：三个源的合成编录、12 格口径谱、基准谱、阈值带曲线、投票结果
function ensureCache() {
  const l = state.lab;
  const key = `${l.years}|${l.seed}|${l.split}`;
  if (cache && cache.key === key) return cache;
  const build = (years) => {
    const labs = {};
    for (const s of SOURCES) labs[s.id] = buildLab({ source: s.id, years, seed: l.seed, split: l.split });
    return labs;
  };
  const labs = build(l.years);
  const baseLabs = build(BASE_YEARS);
  const band = {};
  const votes = {};
  for (const s of SOURCES) {
    band[s.id] = bandwidthCurves(labs[s.id]);
    votes[s.id] = {
      K2: vote(labs[s.id], memberLines(labs[s.id], VOTE_MEMBERS.K2)),
      K4: vote(labs[s.id], memberLines(labs[s.id], VOTE_MEMBERS.K4)),
    };
  }
  cache = { key, labs, cells: spectrum(labs), base: spectrum(baseLabs), band, votes };
  return cache;
}

// 当前口径的派生量
function computeLive() {
  const l = state.lab;
  const c = ensureCache();
  const lab = c.labs[l.source];
  const samples = eventSamples(lab.p, lab.events, { window: l.window, alpha: l.alpha });
  const fits = {};
  for (const id of ESTIMATOR_IDS) fits[id] = fitSamples(samples, id);
  const sel = fits[l.estimator];
  const cell = c.cells.find((x) => x.source === l.source && x.window === l.window && x.alpha === (l.alpha >= 0.75 ? 0.8 : 0.7));
  const lines = c.band[l.source].filter(usable);
  const lnDs = new Float32Array(BAND_STEPS);
  const lo = new Float32Array(BAND_STEPS);
  const hi = new Float32Array(BAND_STEPS);
  const span = Math.log(D_HI) - Math.log(D_LO);
  for (let s = 0; s < BAND_STEPS; s++) {
    const lnD = Math.log(D_LO) + (span * s) / (BAND_STEPS - 1);
    lnDs[s] = lnD;
    let a = Infinity;
    let b = -Infinity;
    for (const ln of lines) {
      const v = Math.log(ln.c) + ln.beta * lnD;
      if (v < a) a = v;
      if (v > b) b = v;
    }
    lo[s] = Number.isFinite(a) ? a : NaN;
    hi[s] = Number.isFinite(b) ? b : NaN;
  }
  const bandAt = (D) => {
    let a = Infinity;
    let b = -Infinity;
    for (const ln of lines) {
      const v = ln.c * Math.pow(D, ln.beta);
      if (v < a) a = v;
      if (v > b) b = v;
    }
    return a > 0 ? b / a : NaN;
  };
  live = {
    lab,
    samples,
    fits,
    sel,
    cell,
    m: usable(sel) ? metrics(samples, sel.c, sel.beta) : null,
    th: usable(sel) ? sampleThresholds(sel) : TARGET_HALF_WIDTHS.map((h) => ({ h, n: NaN })),
    votes: c.votes[l.source],
    cells: c.cells,
    base: c.base,
    sc: structureCompare(c.base, c.cells),
    unusable: c.cells.filter((x) => !usable(x)).length,
    band: { lnDs, lo, hi },
    bandW: BAND_READOUT_D.map((D) => ({ D, w: bandAt(D) })),
  };
}

// 主图快照：散点（对数坐标）、当前线族、阈值带、纵轴范围
function makeSnapshot() {
  const l = state.lab;
  const { samples, fits, band } = live;
  const n = samples.n;
  const lnD = new Float32Array(n);
  const lnI = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    lnD[k] = samples.D[k] > 0 ? Math.log(samples.D[k]) : NaN;
    lnI[k] = samples.I[k] > 0 ? Math.log(samples.I[k]) : NaN;
  }
  const lines = ESTIMATOR_IDS.map((id) => {
    const f = fits[id];
    const ok = usable(f);
    return { id, lnc: ok ? Math.log(f.c) : NaN, beta: ok ? f.beta : NaN, emph: id === l.estimator ? 1 : 0 };
  });
  let yMin = Infinity;
  let yMax = -Infinity;
  const widen = (v) => {
    if (!Number.isFinite(v)) return;
    if (v < yMin) yMin = v;
    if (v > yMax) yMax = v;
  };
  for (let k = 0; k < n; k++) widen(lnI[k]);
  for (const ln of lines) {
    if (!Number.isFinite(ln.lnc) || !Number.isFinite(ln.beta)) continue;
    widen(ln.lnc);
    widen(ln.lnc + ln.beta * Math.log(D_HI));
  }
  for (const r of REF_LINES) {
    widen(Math.log(r.c));
    widen(Math.log(r.c) + r.beta * Math.log(D_HI));
  }
  for (let s = 0; s < BAND_STEPS; s++) {
    widen(band.lo[s]);
    widen(band.hi[s]);
  }
  // 联动层也占纵轴：当前雨强与物源达标所需雨强落在范围外时把范围撑开
  if (link) {
    if (link.rain > 0) widen(Math.log(link.rain));
    if (Number.isFinite(link.src) && link.src > 0) widen(Math.log(link.src));
  }
  const pad = (yMax - yMin) * 0.06 || 0.2;
  return { n, lnD, lnI, pos: samples.pos, lines, band, yMin: yMin - pad, yMax: yMax + pad };
}

// 两帧之间插值：事件数相同按对数坐标逐事件插值，事件数不同则交叉淡入
function mixSnap(a, b, e) {
  const lines =
    a.lines.length === b.lines.length
      ? a.lines.map((ln, k) => {
          const to = b.lines[k];
          if (ln.id !== to.id) return to;
          return {
            id: to.id,
            lnc: ln.lnc + (to.lnc - ln.lnc) * e,
            beta: ln.beta + (to.beta - ln.beta) * e,
            emph: ln.emph + (to.emph - ln.emph) * e,
          };
        })
      : b.lines;
  const sameBand = a.band.lo.length === b.band.lo.length;
  const band = {
    lnDs: b.band.lnDs,
    lo: new Float32Array(b.band.lo.length),
    hi: new Float32Array(b.band.hi.length),
  };
  for (let s = 0; s < b.band.lo.length; s++) {
    band.lo[s] = sameBand ? a.band.lo[s] + (b.band.lo[s] - a.band.lo[s]) * e : b.band.lo[s];
    band.hi[s] = sameBand ? a.band.hi[s] + (b.band.hi[s] - a.band.hi[s]) * e : b.band.hi[s];
  }
  const yMin = a.yMin + (b.yMin - a.yMin) * e;
  const yMax = a.yMax + (b.yMax - a.yMax) * e;
  if (a.n === b.n) {
    const lnD = new Float32Array(b.n);
    const lnI = new Float32Array(b.n);
    for (let k = 0; k < b.n; k++) {
      lnD[k] = a.lnD[k] + (b.lnD[k] - a.lnD[k]) * e;
      lnI[k] = a.lnI[k] + (b.lnI[k] - a.lnI[k]) * e;
    }
    return { n: b.n, lnD, lnI, pos: b.pos, lines, band, yMin, yMax, fade: null };
  }
  return { n: b.n, lnD: b.lnD, lnI: b.lnI, pos: b.pos, lines, band, yMin, yMax, fade: { from: a, to: b, e } };
}

// 从当前画面出发开始一次漂移（过渡中再改参数：事件数相同则从过渡中的插值帧出发，否则从上一个目标出发）
function startDrift(next) {
  const now = performance.now();
  let from = target;
  if (anim) {
    const p = Math.min(1, Math.max(0, (now - anim.t0) / DRIFT_MS));
    from = anim.from.n === anim.to.n ? mixSnap(anim.from, anim.to, ease(p)) : anim.to;
  }
  anim = { from, to: next, t0: now };
  target = next;
}

// ---------------------------------------------------------------- 主图
function drawPoints(c2, snap, alpha, xOf, yOf, th, fs) {
  const n = snap.n;
  const rNeg = 1.9 * fs;
  const rPos = 2.6 * fs;
  c2.fillStyle = th.get('muted');
  c2.globalAlpha = 0.45 * alpha;
  c2.beginPath();
  for (let k = 0; k < n; k++) {
    if (snap.pos[k] || !Number.isFinite(snap.lnD[k]) || !Number.isFinite(snap.lnI[k])) continue;
    const x = xOf(snap.lnD[k]);
    const y = yOf(snap.lnI[k]);
    c2.moveTo(x + rNeg, y);
    c2.arc(x, y, rNeg, 0, TAU);
  }
  c2.fill();
  c2.fillStyle = th.get('bad');
  c2.globalAlpha = 0.85 * alpha;
  c2.beginPath();
  for (let k = 0; k < n; k++) {
    if (!snap.pos[k] || !Number.isFinite(snap.lnD[k]) || !Number.isFinite(snap.lnI[k])) continue;
    const x = xOf(snap.lnD[k]);
    const y = yOf(snap.lnI[k]);
    c2.moveTo(x + rPos, y);
    c2.arc(x, y, rPos, 0, TAU);
  }
  c2.fill();
  c2.globalAlpha = 1;
}

// 试探圆点：历时 D 由左右拖动改（模块自己的状态），雨强就是共用雨强（上下拖动写回 state.weather.rain）。
// 圆点在阈值曲线上方时按当前口径泥石流起动，在下方时不起动。
function probeInfo() {
  const rain = Number(state.weather.rain) || 0;
  const lnD = probe ? probe.lnD : Math.log(LINK_D);
  const D = Math.exp(lnD);
  const sel = live ? live.sel : null;
  const ok = usable(sel);
  const Ith = ok ? sel.c * Math.pow(D, sel.beta) : NaN;
  return { lnD, D, rain, ok, Ith, starts: ok && rain >= Ith };
}

// 圆点在画布上的位置：雨强为 0 时贴绘图区下沿（对数轴上没有 0）
function probePixel(g) {
  const info = probeInfo();
  const x = g.xOf(info.lnD);
  let y = g.area.y + g.area.h;
  if (info.rain > 0) y = g.yOf(Math.min(g.frame.yMax, Math.max(g.frame.yMin, Math.log(info.rain))));
  return { x, y, info };
}

// 指针位置换算到画布坐标系（画布的 CSS 尺寸与绘图用的宽高不一致时按比例折算）
function pointerLocal(e) {
  const el = stageMain ? stageMain.el : null;
  if (!el || !e || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return null;
  const r = el.getBoundingClientRect();
  if (!r || !(r.width > 0) || !(r.height > 0)) return null;
  const w = stageMain.width || r.width;
  const h = stageMain.height || r.height;
  return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
}

// 拖动圆点：左右改历时，上下改共用雨强（夹在绘图区纵轴范围与共用滑块量程内，取整到 1 mm/d）
function moveProbe(p) {
  if (!geom || !probe) return;
  const { area, frame } = geom;
  const tx = Math.min(1, Math.max(0, (p.x - area.x) / area.w));
  const ty = Math.min(1, Math.max(0, (p.y - area.y) / area.h));
  probe.lnD = LN_D0 + tx * (LN_D1 - LN_D0);
  const lnI = frame.yMax - ty * (frame.yMax - frame.yMin);
  let rain = Math.round(Math.exp(lnI));
  if (rain > DEMO.rainMax) rain = DEMO.rainMax;
  if (rain < 0) rain = 0;
  if (rain !== (Number(state.weather.rain) || 0)) {
    setState({ weather: { rain } }); // 共用雨强变了：外壳与联动层会重画主图
  } else {
    updateLinkReadouts();
    if (stageMain) stageMain.requestDraw(drawMain);
  }
}

// 主图画布的指针事件：按住圆点拖动；其余位置不动圆点
function installProbe() {
  const el = stageMain.el;
  el.style.touchAction = 'none';
  const hit = (p) => {
    if (!geom || !probe) return false;
    const q = probePixel(geom);
    return Math.hypot(p.x - q.x, p.y - q.y) <= PROBE_HIT_R;
  };
  el.addEventListener('pointerdown', (e) => {
    const p = pointerLocal(e);
    if (!p || !hit(p)) return;
    probeDrag = true;
    if (el.setPointerCapture && e.pointerId != null) el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
    if (e.preventDefault) e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    const p = pointerLocal(e);
    if (!p) return;
    if (!probeDrag) {
      el.style.cursor = hit(p) ? 'grab' : 'default';
      return;
    }
    moveProbe(p);
  });
  const end = (e) => {
    if (!probeDrag) return;
    probeDrag = false;
    el.style.cursor = 'default';
    if (el.releasePointerCapture && el.hasPointerCapture && e && e.pointerId != null && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function drawMain(c2, w, h) {
  if (!current || !target) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const now = performance.now();
  let frame = target;
  if (anim) {
    const p = Math.min(1, Math.max(0, (now - anim.t0) / DRIFT_MS));
    frame = mixSnap(anim.from, anim.to, ease(p));
    if (p >= 1) anim = null;
  }

  // 刻度与线族标注：位置都是归一化的（t），像素位置由排布结果换算；边距由量字决定，没有硬编码边距
  const spanY = frame.yMax - frame.yMin;
  const yTicks = logTicks(frame.yMin, frame.yMax).map((v) => ({ label: String(v), t: (Math.log(v) - frame.yMin) / spanY }));
  const xTicks = X_TICKS.map((v) => ({ label: String(v), t: (Math.log(v) - LN_D0) / (LN_D1 - LN_D0) }));
  const tags = frame.lines
    .filter((ln) => Number.isFinite(ln.lnc) && Number.isFinite(ln.beta))
    .map((ln) => ({
      label: t(`rainlab.label.${ln.id}`),
      t: Math.min(1, Math.max(0, (ln.lnc + ln.beta * Math.log(D_HI) - frame.yMin) / spanY)),
      emph: ln.emph,
    }));
  const legend = [
    { kind: 'pos', text: t('rainlab.legend.pos') },
    { kind: 'neg', text: t('rainlab.legend.neg') },
    { kind: 'fit', text: t('rainlab.legend.fit') },
    { kind: 'band', text: t('rainlab.legend.band') },
    { kind: 'ref', text: t('rainlab.legend.ref') },
  ];
  const fsPx = 11 * fs;
  setFont(c2, 11);
  const measure = (s) => c2.measureText(String(s)).width;
  const layout = layoutProfile({
    width: w,
    height: h,
    fontSize: fsPx,
    measure,
    measureBold: measure,
    xTicks,
    yTicks,
    sTicks: tags,
    title: t('rainlab.chart.title'),
    notes: [t('rainlab.note.1'), t('rainlab.note.3'), t('rainlab.note.2')],
    axisX: t('rainlab.axis.x'),
    axisY: t('rainlab.axis.y'),
    hasSeries: true,
    seriesLabels: legend.map((it) => ({ text: it.text, css: it.kind })),
  });
  const area = layout.plot;
  if (area.w < 20 || area.h < 20) return;
  const xOf = (lnD) => area.x + ((lnD - LN_D0) / (LN_D1 - LN_D0)) * area.w;
  const yOf = (lnI) => area.y + ((frame.yMax - lnI) / spanY) * area.h;
  if (!probe) probe = { lnD: link && Number.isFinite(link.D) && link.D > 0 ? Math.min(LN_D1, Math.max(LN_D0, Math.log(link.D))) : Math.log(LINK_D) };
  geom = { area, frame, xOf, yOf };

  // 网格（每条刻度都画线；刻度文字放不下时由排布丢弃，线还在）
  c2.lineWidth = 1;
  c2.strokeStyle = th.get('grid');
  for (const k of yTicks) {
    const yy = Math.round(area.y + area.h - k.t * area.h) + 0.5;
    c2.beginPath();
    c2.moveTo(area.x, yy);
    c2.lineTo(area.x + area.w, yy);
    c2.stroke();
  }
  for (const k of xTicks) {
    const xx = Math.round(area.x + k.t * area.w) + 0.5;
    c2.beginPath();
    c2.moveTo(xx, area.y);
    c2.lineTo(xx, area.y + area.h);
    c2.stroke();
  }
  c2.strokeStyle = th.get('line');
  c2.beginPath();
  c2.moveTo(area.x + 0.5, area.y);
  c2.lineTo(area.x + 0.5, area.y + area.h + 0.5);
  c2.lineTo(area.x + area.w, area.y + area.h + 0.5);
  c2.stroke();

  // 数据层
  c2.save();
  c2.beginPath();
  c2.rect(area.x, area.y, area.w, area.h);
  c2.clip();
  // 阈值带：同一源 8 条曲线的上下界
  const b = frame.band;
  if (Number.isFinite(b.lo[0]) && Number.isFinite(b.hi[0])) {
    c2.beginPath();
    for (let s = 0; s < BAND_STEPS; s++) {
      const x = xOf(b.lnDs[s]);
      const yy = yOf(b.hi[s]);
      if (s) c2.lineTo(x, yy);
      else c2.moveTo(x, yy);
    }
    for (let s = BAND_STEPS - 1; s >= 0; s--) c2.lineTo(xOf(b.lnDs[s]), yOf(b.lo[s]));
    c2.closePath();
    c2.fillStyle = th.get('accent');
    c2.globalAlpha = 0.1;
    c2.fill();
    c2.globalAlpha = 1;
  }
  // 参照线族（虚线）
  c2.strokeStyle = th.get('muted');
  c2.lineWidth = 1;
  c2.globalAlpha = 0.75;
  for (const r of REF_LINES) {
    c2.setLineDash(r.kind === 'ols' ? [6, 4] : [2, 3]);
    c2.beginPath();
    c2.moveTo(xOf(0), yOf(Math.log(r.c)));
    c2.lineTo(xOf(Math.log(D_HI)), yOf(Math.log(r.c) + r.beta * Math.log(D_HI)));
    c2.stroke();
  }
  c2.setLineDash([]);
  c2.globalAlpha = 1;
  // 散点
  if (frame.fade) {
    drawPoints(c2, frame.fade.from, 1 - frame.fade.e, xOf, yOf, th, fs);
    drawPoints(c2, frame.fade.to, frame.fade.e, xOf, yOf, th, fs);
  } else {
    drawPoints(c2, frame, 1, xOf, yOf, th, fs);
  }
  // 当前口径拟合线族（选中估计量加粗）
  c2.strokeStyle = th.get('accent');
  c2.lineCap = 'round';
  for (const ln of frame.lines) {
    if (!Number.isFinite(ln.lnc) || !Number.isFinite(ln.beta)) continue;
    c2.globalAlpha = 0.5 + 0.5 * ln.emph;
    c2.lineWidth = 1.3 + 1.7 * ln.emph;
    c2.beginPath();
    c2.moveTo(xOf(0), yOf(ln.lnc));
    c2.lineTo(xOf(Math.log(D_HI)), yOf(ln.lnc + ln.beta * Math.log(D_HI)));
    c2.stroke();
  }
  c2.lineCap = 'butt';
  c2.globalAlpha = 1;
  // 联动层：当前气象雨强与泥石流的物源达标所需雨强（同一纵轴上的两条水平线）
  if (link) {
    const yRain = link.rain > 0 ? yOf(Math.log(link.rain)) : NaN;
    const ySrc = Number.isFinite(link.src) && link.src > 0 ? yOf(Math.log(link.src)) : NaN;
    c2.lineWidth = 1.2;
    c2.setLineDash([3, 3]);
    if (Number.isFinite(ySrc)) {
      c2.strokeStyle = th.get('warn');
      c2.beginPath();
      c2.moveTo(area.x, Math.round(ySrc) + 0.5);
      c2.lineTo(area.x + area.w, Math.round(ySrc) + 0.5);
      c2.stroke();
    }
    if (Number.isFinite(yRain)) {
      c2.strokeStyle = th.get('good');
      c2.beginPath();
      c2.moveTo(area.x, Math.round(yRain) + 0.5);
      c2.lineTo(area.x + area.w, Math.round(yRain) + 0.5);
      c2.stroke();
    }
    c2.setLineDash([]);
    setFont(c2, 9.5);
    c2.textAlign = 'left';
    c2.textBaseline = 'alphabetic';
    const tag = (text, y, color) => {
      const up = y - area.y > 14 * fs;
      c2.fillStyle = color;
      c2.fillText(text, area.x + 4, up ? y - 3 * fs : y + 11 * fs);
    };
    if (Number.isFinite(ySrc)) tag(`${t('rainlab.link.src')} ${link.src.toFixed(1)}`, ySrc, th.get('warn'));
    if (Number.isFinite(yRain)) tag(`${t('rainlab.link.rain')} ${link.rain.toFixed(0)}`, yRain, th.get('good'));
  }
  c2.restore();

  // 文字：只画排布结果里放得下的那些（标题、说明行、坐标轴标题、刻度、线族标注、图例文字）
  setFont(c2, 11);
  for (const it of layout.texts) {
    c2.textAlign = it.align;
    c2.textBaseline = it.baseline;
    if (it.id === 'title' || it.id.startsWith('series:')) c2.fillStyle = th.get('text');
    else if (it.id.startsWith('s:')) {
      const hit = tags.find((k) => k.label === it.text);
      c2.fillStyle = th.get('accent');
      c2.globalAlpha = hit ? 0.6 + 0.4 * hit.emph : 0.8;
    } else c2.fillStyle = th.get('muted');
    if (it.rotate) {
      c2.save();
      c2.translate(it.x, it.y);
      c2.rotate(it.rotate);
      c2.fillText(it.text, 0, 0);
      c2.restore();
    } else {
      c2.fillText(it.text, it.x, it.y);
    }
    c2.globalAlpha = 1;
  }

  // 图例小图形
  for (const item of layout.legend) {
    const it = legend.find((k) => k.text === item.text);
    if (!it) continue;
    const gx = item.swatch.x0;
    const gy = item.swatch.y;
    if (it.kind === 'pos' || it.kind === 'neg') {
      c2.fillStyle = it.kind === 'pos' ? th.get('bad') : th.get('muted');
      c2.globalAlpha = it.kind === 'pos' ? 0.85 : 0.6;
      c2.beginPath();
      c2.arc(gx + 5, gy, 3.2 * fs, 0, TAU);
      c2.fill();
      c2.globalAlpha = 1;
    } else if (it.kind === 'band') {
      c2.fillStyle = th.get('accent');
      c2.globalAlpha = 0.22;
      c2.fillRect(gx, gy - 4 * fs, item.swatch.x1 - gx, 8 * fs);
      c2.globalAlpha = 1;
    } else {
      c2.strokeStyle = it.kind === 'fit' ? th.get('accent') : th.get('muted');
      c2.lineWidth = it.kind === 'fit' ? 2.4 : 1;
      if (it.kind === 'ref') c2.setLineDash([5, 3]);
      c2.beginPath();
      c2.moveTo(gx, gy);
      c2.lineTo(item.swatch.x1, gy);
      c2.stroke();
      c2.setLineDash([]);
    }
  }

  // 当前口径摘要（绘图区右上角）
  const l = state.lab;
  const sel = live.sel;
  const sumLines = [
    `${t(`rainlab.source.${l.source}`)} · ${t(`rainlab.window.${l.window}`)} · α = ${l.alpha.toFixed(2)} · ${t(`rainlab.estimator.${l.estimator}`)}`,
    usable(sel) ? `I = ${sel.c.toFixed(1)} · D^(${sel.beta.toFixed(3)})　SE(β) = ${sel.se.toFixed(3)}　n = ${sel.n}` : t('rainlab.unusable'),
  ];
  setFont(c2, 10.5);
  let bw = 0;
  for (const s of sumLines) bw = Math.max(bw, c2.measureText(s).width);
  bw += 12;
  const bh = sumLines.length * 14 * fs + 8;
  const bx = area.x + area.w - bw - 6;
  const by = area.y + 6;
  c2.fillStyle = th.get('surface');
  c2.globalAlpha = 0.86;
  c2.fillRect(bx, by, bw, bh);
  c2.globalAlpha = 1;
  c2.strokeStyle = th.get('line');
  c2.lineWidth = 1;
  c2.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  c2.fillStyle = th.get('text');
  c2.textAlign = 'left';
  c2.textBaseline = 'alphabetic';
  sumLines.forEach((s, k) => c2.fillText(s, bx + 6, by + 5 + 10.5 * fs + k * 14 * fs));

  // 试探圆点与读数盒：圆点可拖；盒里写历时、雨强、该历时的阈值与判读
  const q = probePixel(geom);
  const info = q.info;
  const lines = [`${t('rainlab.probe.d')} ${info.D.toFixed(2)} d · ${t('rainlab.probe.i')} ${info.rain.toFixed(0)} mm/d`];
  if (info.ok) {
    lines.push(`${t('rainlab.probe.th')} ${info.Ith.toFixed(1)} mm/d`);
    lines.push(info.starts ? t('rainlab.probe.start') : t('rainlab.probe.nostart'));
  } else {
    lines.push(t('rainlab.unusable'));
  }
  setFont(c2, 10.5);
  let rw = 0;
  for (const s of lines) rw = Math.max(rw, c2.measureText(s).width);
  rw += 12;
  const rh = lines.length * 14 * fs + 8;
  const gap = 10 * fs + 4;
  let rx = q.x + gap;
  if (rx + rw > area.x + area.w - 2) rx = q.x - gap - rw;
  rx = Math.max(area.x + 2, Math.min(area.x + area.w - 2 - rw, rx));
  let ry = q.y - rh / 2;
  ry = Math.max(area.y + 2, Math.min(area.y + area.h - 2 - rh, ry));
  c2.fillStyle = th.get('surface');
  c2.globalAlpha = 0.94;
  c2.fillRect(rx, ry, rw, rh);
  c2.globalAlpha = 1;
  c2.strokeStyle = th.get('line');
  c2.lineWidth = 1;
  c2.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
  c2.textAlign = 'left';
  c2.textBaseline = 'alphabetic';
  lines.forEach((s, k) => {
    if (k === 0) c2.fillStyle = th.get('text');
    else if (k === 2 && info.ok) c2.fillStyle = info.starts ? th.get('bad') : th.get('good');
    else c2.fillStyle = th.get('muted');
    c2.fillText(s, rx + 6, ry + 5 + 10.5 * fs + k * 14 * fs);
  });
  c2.fillStyle = th.get('good');
  c2.beginPath();
  c2.arc(q.x, q.y, (probeDrag ? 5.6 : 4.6) * fs, 0, TAU);
  c2.fill();
  c2.strokeStyle = th.get('surface');
  c2.lineWidth = 1.5;
  c2.stroke();

  if (anim) stageMain.requestDraw(drawMain); // 过渡没走完：继续下一帧
}

// ---------------------------------------------------------------- 读数条与讲解条
function drawRead(c2, w, h) {
  if (!current || !live) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const { samples, m, votes } = live;
  const items = [
    { label: t('rainlab.read.pod'), value: fmt(m && m.pod, 3) },
    { label: t('rainlab.read.far'), value: fmt(m && m.far, 3) },
    { label: t('rainlab.read.auc'), value: fmt(m && m.auc, 3) },
    { label: t('rainlab.read.count'), value: m ? `${m.tp} · ${m.fn} · ${m.fp}` : '—' },
    { label: t('rainlab.read.k2'), value: pct(votes.K2.undecidedRate) },
    { label: t('rainlab.read.k4'), value: pct(votes.K4.undecidedRate) },
    { label: t('rainlab.kpi.n'), value: `${samples.nPos} / ${samples.n}` },
  ];
  const cw = w / items.length;
  c2.textAlign = 'center';
  c2.textBaseline = 'alphabetic';
  items.forEach((it, k) => {
    const cx = (k + 0.5) * cw;
    if (k) {
      c2.strokeStyle = th.get('line');
      c2.lineWidth = 1;
      c2.beginPath();
      c2.moveTo(Math.round(k * cw) + 0.5, 8);
      c2.lineTo(Math.round(k * cw) + 0.5, h - 8);
      c2.stroke();
    }
    setFont(c2, 10.5);
    c2.fillStyle = th.get('muted');
    c2.fillText(it.label, cx, 10 + 10.5 * fs);
    setFont(c2, 15, 600);
    c2.fillStyle = th.get('text');
    c2.fillText(it.value, cx, 10 + 10.5 * fs + 9 + 15 * fs);
  });
}

function drawNote(c2, w, h) {
  if (!current) return;
  const fs = current.theme.fontScale();
  setFont(c2, 11.5);
  c2.fillStyle = current.theme.get('text');
  c2.textAlign = 'left';
  c2.textBaseline = 'alphabetic';
  c2.fillText(current.t('rainlab.teach.1'), 12, 8 + 12 * fs);
  c2.fillText(current.t('rainlab.teach.2'), 12, 8 + 12 * fs + 18 * fs);
}

// ---------------------------------------------------------------- 副图 1：12 格偏差条形图
function drawDev(c2, w, h) {
  if (!current || !live) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const cells = live.cells;
  const near2 = closestUsable(cells, 2);
  const cur = cells.indexOf(live.cell);
  const capH = 16 * fs;
  const labH = 30 * fs;
  const left = 38 * fs;
  const right = 6;
  const top = capH + 14 * fs;
  const pw = Math.max(40, w - left - right);
  const ph = Math.max(40, h - top - labH);
  // 只让可辨识的格决定纵轴范围：SE 爆炸的格须线没有意义，混进来会把整张图压扁
  const err = cells.map((c) => (usable(c) ? ((1.96 * c.se) / Math.abs(REFERENCE.olsBeta)) * 100 : 0));
  let lo = 0;
  let hi = 0;
  cells.forEach((c, k) => {
    if (!usable(c)) return;
    lo = Math.min(lo, c.slopeDev - err[k]);
    hi = Math.max(hi, c.slopeDev + err[k]);
  });
  const span = hi - lo || 1;
  lo -= span * 0.1;
  hi += span * 0.2; // 上方留白给「最贴近」三角标记
  const yOf = (v) => top + ((hi - v) / (hi - lo)) * ph;

  setFont(c2, 10.5);
  c2.textBaseline = 'alphabetic';
  c2.textAlign = 'left';
  c2.fillStyle = th.get('muted');
  c2.fillText(t('rainlab.dev.caption'), 2, capH - 4 * fs);

  c2.lineWidth = 1;
  const step = niceStep((hi - lo) / 5);
  setFont(c2, 9.5);
  c2.textAlign = 'right';
  let guard = 0;
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9 && guard < 60; v += step, guard++) {
    const yy = Math.round(yOf(v)) + 0.5;
    c2.strokeStyle = v === 0 ? th.get('line') : th.get('grid');
    c2.beginPath();
    c2.moveTo(left, yy);
    c2.lineTo(left + pw, yy);
    c2.stroke();
    c2.fillStyle = th.get('muted');
    c2.fillText(v.toFixed(step < 1 ? 1 : 0), left - 4, yy + 3.5 * fs);
  }

  const gw = pw / cells.length;
  const bw = Math.max(3, gw * 0.6);
  const y0 = yOf(0);
  cells.forEach((c, k) => {
    const x = left + (k + 0.5) * gw;
    if (!usable(c)) {
      // 斜率不可辨识：柱位留空，只在零线上画一道短横
      c2.strokeStyle = th.get('muted');
      c2.lineWidth = 1;
      c2.beginPath();
      c2.moveTo(x - bw / 2, Math.round(y0) + 0.5);
      c2.lineTo(x + bw / 2, Math.round(y0) + 0.5);
      c2.stroke();
      return;
    }
    const y1 = yOf(c.slopeDev);
    const isNear = near2.includes(k);
    c2.fillStyle = isNear ? th.get('good') : th.get('accent');
    c2.globalAlpha = isNear ? 0.9 : 0.7;
    c2.fillRect(x - bw / 2, Math.min(y0, y1), bw, Math.max(1, Math.abs(y1 - y0)));
    c2.globalAlpha = 1;
    if (k === cur) {
      c2.strokeStyle = th.get('text');
      c2.lineWidth = 1.5;
      c2.strokeRect(x - bw / 2 - 1, Math.min(y0, y1) - 1, bw + 2, Math.max(1, Math.abs(y1 - y0)) + 2);
    }
    const ya = yOf(c.slopeDev - err[k]);
    const yb = yOf(c.slopeDev + err[k]);
    c2.strokeStyle = th.get('text');
    c2.lineWidth = 1;
    c2.beginPath();
    c2.moveTo(x, ya);
    c2.lineTo(x, yb);
    c2.moveTo(x - 3, ya);
    c2.lineTo(x + 3, ya);
    c2.moveTo(x - 3, yb);
    c2.lineTo(x + 3, yb);
    c2.stroke();
    if (isNear) {
      // 三角标记画在须线顶端之上
      const ty = Math.max(top + 7 * fs, Math.min(ya, yb) - 7 * fs);
      c2.fillStyle = th.get('good');
      c2.beginPath();
      c2.moveTo(x, ty - 6 * fs);
      c2.lineTo(x - 4 * fs, ty);
      c2.lineTo(x + 4 * fs, ty);
      c2.closePath();
      c2.fill();
    }
  });

  setFont(c2, 9.5);
  c2.textAlign = 'center';
  cells.forEach((c, k) => {
    const x = left + (k + 0.5) * gw;
    c2.fillStyle = k === cur ? th.get('text') : th.get('muted');
    c2.fillText(
      `${current.t(`rainlab.chart.cell.${c.window === 'full' ? 'full' : 'slide'}`)}${c.alpha === 0.8 ? '8' : '7'}`,
      x,
      top + ph + 12 * fs,
    );
  });
  setFont(c2, 10.5, 600);
  c2.fillStyle = th.get('text');
  for (let s = 0; s < SOURCES.length; s++) {
    c2.fillText(SOURCES[s].id, left + (s * 4 + 2) * gw, top + ph + 25 * fs);
  }
}

// ---------------------------------------------------------------- 副图 2：样本量门槛
function drawNeed(c2, w, h) {
  if (!current || !live) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const th2 = live.th;
  const capH = 16 * fs;
  const left = 40 * fs;
  const right = 12;
  const top = capH + 16 * fs;
  const bottom = 22 * fs;
  const pw = Math.max(40, w - left - right);
  const ph = Math.max(40, h - top - bottom);
  const vals = th2.map((x) => x.n).filter((v) => Number.isFinite(v) && v > 0);
  const lo = vals.length ? Math.pow(10, Math.floor(Math.log10(Math.min(...vals)))) : 1;
  const hi = vals.length ? Math.pow(10, Math.ceil(Math.log10(Math.max(...vals)))) : 10;
  const yOf = (v) => top + ((Math.log(hi) - Math.log(v)) / (Math.log(hi) - Math.log(lo) || 1)) * ph;

  setFont(c2, 10.5);
  c2.textBaseline = 'alphabetic';
  c2.textAlign = 'left';
  c2.fillStyle = th.get('muted');
  c2.fillText(t('rainlab.need.caption'), 2, capH - 4 * fs);

  c2.lineWidth = 1;
  setFont(c2, 9.5);
  c2.textAlign = 'right';
  for (let e = Math.round(Math.log10(lo)); e <= Math.round(Math.log10(hi)); e++) {
    const v = Math.pow(10, e);
    const yy = Math.round(yOf(v)) + 0.5;
    c2.strokeStyle = th.get('grid');
    c2.beginPath();
    c2.moveTo(left, yy);
    c2.lineTo(left + pw, yy);
    c2.stroke();
    c2.fillStyle = th.get('muted');
    c2.fillText(String(v), left - 4, yy + 3.5 * fs);
  }

  const gw = pw / th2.length;
  const pts = th2.map((x, k) => ({ x: left + (k + 0.5) * gw, y: Number.isFinite(x.n) && x.n > 0 ? yOf(x.n) : NaN, n: x.n, h: x.h }));
  if (!pts.some((p) => Number.isFinite(p.y))) {
    setFont(c2, 10.5);
    c2.fillStyle = th.get('muted');
    c2.textAlign = 'center';
    c2.fillText(t('rainlab.unusable'), left + pw / 2, top + ph / 2);
  }
  c2.strokeStyle = th.get('accent');
  c2.lineWidth = 1.6;
  c2.beginPath();
  pts.forEach((p, k) => {
    if (!Number.isFinite(p.y)) return;
    if (k) c2.lineTo(p.x, p.y);
    else c2.moveTo(p.x, p.y);
  });
  c2.stroke();
  c2.textAlign = 'center';
  for (const p of pts) {
    c2.fillStyle = th.get('accent');
    if (Number.isFinite(p.y)) {
      c2.beginPath();
      c2.arc(p.x, p.y, 3.5 * fs, 0, TAU);
      c2.fill();
      setFont(c2, 10);
      c2.fillStyle = th.get('text');
      c2.fillText(String(p.n), p.x, p.y - 7 * fs);
    }
    setFont(c2, 10);
    c2.fillStyle = th.get('muted');
    c2.fillText(p.h.toFixed(2), p.x, top + ph + 14 * fs);
  }
}

// ---------------------------------------------------------------- 副图 3：阈值带宽
function drawBand(c2, w, h) {
  if (!current || !live) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const b = live.band;
  const capH = 16 * fs;
  const left = 38 * fs;
  const right = 12;
  const top = capH + 16 * fs;
  const bottom = 22 * fs;
  const pw = Math.max(40, w - left - right);
  const ph = Math.max(40, h - top - bottom);
  const ws = [];
  for (let s = 0; s < BAND_STEPS; s++) ws.push(Number.isFinite(b.lo[s]) && Number.isFinite(b.hi[s]) ? Math.exp(b.hi[s] - b.lo[s]) : NaN);
  const finite = ws.filter((v) => Number.isFinite(v));
  const hi = finite.length ? Math.max(1.2, Math.max(...finite) * 1.15) : 2;
  const xOf = (lnD) => left + ((lnD - Math.log(D_LO)) / (Math.log(D_HI) - Math.log(D_LO))) * pw;
  const yOf = (v) => top + ((hi - v) / (hi - 1)) * ph;

  setFont(c2, 10.5);
  c2.textBaseline = 'alphabetic';
  c2.textAlign = 'left';
  c2.fillStyle = th.get('muted');
  c2.fillText(t('rainlab.band.caption'), 2, capH - 4 * fs);

  c2.lineWidth = 1;
  const step = niceStep((hi - 1) / 3);
  setFont(c2, 9.5);
  c2.textAlign = 'right';
  let guard = 0;
  for (let v = 1; v <= hi + 1e-9 && guard < 60; v += step, guard++) {
    const yy = Math.round(yOf(v)) + 0.5;
    c2.strokeStyle = v === 1 ? th.get('line') : th.get('grid');
    c2.beginPath();
    c2.moveTo(left, yy);
    c2.lineTo(left + pw, yy);
    c2.stroke();
    c2.fillStyle = th.get('muted');
    c2.fillText(v.toFixed(step < 1 ? 1 : 0), left - 4, yy + 3.5 * fs);
  }
  c2.textAlign = 'center';
  for (const D of [1, 2, 4, 8, 13]) c2.fillText(String(D), xOf(Math.log(D)), top + ph + 14 * fs);

  if (!finite.length) {
    setFont(c2, 10.5);
    c2.fillStyle = th.get('muted');
    c2.textAlign = 'center';
    c2.fillText(t('rainlab.unusable'), left + pw / 2, top + ph / 2);
    return;
  }
  c2.beginPath();
  c2.moveTo(xOf(b.lnDs[0]), yOf(1));
  for (let s = 0; s < BAND_STEPS; s++) c2.lineTo(xOf(b.lnDs[s]), yOf(ws[s]));
  c2.lineTo(xOf(b.lnDs[BAND_STEPS - 1]), yOf(1));
  c2.closePath();
  c2.fillStyle = th.get('accent');
  c2.globalAlpha = 0.18;
  c2.fill();
  c2.globalAlpha = 1;
  c2.strokeStyle = th.get('accent');
  c2.lineWidth = 1.6;
  c2.beginPath();
  for (let s = 0; s < BAND_STEPS; s++) {
    const x = xOf(b.lnDs[s]);
    const y = yOf(ws[s]);
    if (s) c2.lineTo(x, y);
    else c2.moveTo(x, y);
  }
  c2.stroke();
  setFont(c2, 10);
  c2.fillStyle = th.get('text');
  for (const item of live.bandW) {
    if (!Number.isFinite(item.w)) continue;
    c2.fillText(item.w.toFixed(2), xOf(Math.log(item.D)), yOf(item.w) - 6 * fs);
  }
}

// ---------------------------------------------------------------- 口径谱明细表
function drawTable(c2, w, h) {
  if (!current || !live) return;
  const th = current.theme;
  const fs = th.fontScale();
  const t = current.t;
  const cells = live.cells;
  const near2 = closestUsable(cells, 2);
  const cur = cells.indexOf(live.cell);
  const cols = [
    { key: 'name', title: t('rainlab.table.col.name'), width: 0.22, align: 'left' },
    { key: 'c', title: 'c', width: 0.13, align: 'right' },
    { key: 'beta', title: 'β', width: 0.18, align: 'right' },
    { key: 'se', title: 'SE(β)', width: 0.17, align: 'right' },
    { key: 'slope', title: t('rainlab.table.col.slope'), width: 0.15, align: 'right' },
    { key: 'intercept', title: t('rainlab.table.col.intercept'), width: 0.15, align: 'right' },
  ];
  const headH = 20 * fs;
  const rowH = (h - headH - 4) / cells.length;
  let x = 0;
  for (const col of cols) {
    col.x0 = x;
    col.w = col.width * w;
    x += col.w;
  }
  c2.textBaseline = 'alphabetic';
  setFont(c2, 10, 600);
  c2.fillStyle = th.get('muted');
  for (const col of cols) {
    c2.textAlign = col.align;
    c2.fillText(col.title, col.align === 'left' ? col.x0 + 10 : col.x0 + col.w - 4, headH - 6 * fs);
  }
  c2.strokeStyle = th.get('line');
  c2.lineWidth = 1;
  c2.beginPath();
  c2.moveTo(0, Math.round(headH) + 0.5);
  c2.lineTo(w, Math.round(headH) + 0.5);
  c2.stroke();
  setFont(c2, 10);
  cells.forEach((c, k) => {
    const y0 = headH + k * rowH;
    const yb = y0 + rowH / 2 + 3.5 * fs;
    if (k === cur) {
      c2.fillStyle = th.get('accent');
      c2.globalAlpha = 0.12;
      c2.fillRect(0, y0, w, rowH);
      c2.globalAlpha = 1;
    }
    const isNear = near2.includes(k);
    if (isNear) {
      c2.fillStyle = th.get('good');
      c2.beginPath();
      c2.moveTo(2, y0 + rowH / 2);
      c2.lineTo(7, y0 + rowH / 2 - 3.5 * fs);
      c2.lineTo(7, y0 + rowH / 2 + 3.5 * fs);
      c2.closePath();
      c2.fill();
    }
    const ok = usable(c);
    const text = {
      name: `${c.source} ${t(`rainlab.chart.cell.${c.window === 'full' ? 'full' : 'slide'}`)} ${c.alpha}`,
      c: ok ? fmt(c.c, 1) : '—',
      beta: ok ? fmt(c.beta, 3) : '—',
      se: ok ? fmt(c.se, 3) : t('rainlab.unusable.short'),
      slope: ok ? signed(c.slopeDev) : '—',
      intercept: ok ? signed(c.interceptDev) : '—',
    };
    for (const col of cols) {
      c2.textAlign = col.align;
      c2.fillStyle = (col.key === 'slope' || col.key === 'intercept') && isNear ? th.get('good') : th.get('text');
      c2.fillText(text[col.key], col.align === 'left' ? col.x0 + 10 : col.x0 + col.w - 4, yb);
    }
  });
}

// ---------------------------------------------------------------- 面板
function noteDiv(sec) {
  const el = document.createElement('div');
  el.className = 'ctl ctl-text';
  sec.body.appendChild(el);
  return el;
}

// 草稿存 localStorage（键名前缀与设置页一致），刷新页面后还在；读写失败静默回退成空草稿，不报错。
const REPORT_STORE_KEY = 'geo-sandbox.rainlab.report';

function loadReportDraft() {
  const out = {};
  try {
    const obj = JSON.parse(window.localStorage.getItem(REPORT_STORE_KEY) || '{}');
    if (obj && typeof obj === 'object') {
      for (const key of REPORT_ITEMS) if (typeof obj[key] === 'string') out[key] = obj[key];
    }
  } catch (e) {
    // 读不到（存储被禁用、内容损坏）就当空草稿
  }
  return out;
}

function saveReportDraft() {
  try {
    window.localStorage.setItem(REPORT_STORE_KEY, JSON.stringify(reportDraft || {}));
  } catch (e) {
    // 写不进去时静默回退：本次会话内仍然生效，只是不记住
  }
}

function buildReport(ctx) {
  const { panel, t } = ctx;
  if (!reportDraft) reportDraft = loadReportDraft();
  const sec = panel.section(t('rainlab.sec.report'), { key: 'rainlab.report' });
  panel.text(`<strong>${t('rainlab.badge')}</strong>`);
  const warns = [];
  const inputs = [];
  REPORT_ITEMS.forEach((key, k) => {
    inputs.push(
      panel.input({
        label: `${k + 1}. ${t(`rainlab.report.${key}`)}`,
        value: reportDraft[key] || '',
        placeholder: t('rainlab.report.placeholder'),
        onInput: (v) => {
          reportDraft[key] = v;
          saveReportDraft();
          refreshReport();
        },
      }),
    );
    warns.push({ key, el: noteDiv(sec) });
  });
  handles.rReport = panel.readout({ label: t('rainlab.report.progress'), value: '—' });
  handles.reportWarns = warns;
  handles.reportInputs = inputs;
  // 草稿已存 localStorage，刷新不丢；另给一个一键清空的入口
  panel.button({ label: t('rainlab.report.clear'), onClick: clearReport });
  refreshReport();
}

// 「清空清单」：草稿清空（连同存下的那份），输入框同步清空
function clearReport() {
  reportDraft = {};
  saveReportDraft();
  for (const input of handles.reportInputs || []) input.set('');
  refreshReport();
}

// 缺项给出后果提示；填了就收起
function refreshReport() {
  if (!current || !handles.reportWarns) return;
  const t = current.t;
  let filled = 0;
  for (const w of handles.reportWarns) {
    const has = String(reportDraft[w.key] || '').trim().length > 0;
    if (has) filled++;
    w.el.hidden = has;
    if (!has) {
      w.el.textContent = t(`rainlab.report.warn.${w.key}`);
      w.el.style.color = current.theme.get('warn');
    }
  }
  handles.rReport.set(`${filled} / ${REPORT_ITEMS.length}`);
}

function buildPanel(ctx) {
  const { panel, t } = ctx;
  handles = {};

  const paramSec = panel.section(t('rainlab.sec.params'), { key: 'rainlab.params' });
  handles.source = panel.select({
    label: t('rainlab.source'),
    options: SOURCES.map((s) => ({ value: s.id, label: t(`rainlab.source.${s.id}`) })),
    value: state.lab.source,
    onChange: (v) => setState({ lab: { source: v } }),
  });
  handles.years = panel.slider({
    label: t('rainlab.years'),
    min: 20,
    max: 100,
    step: 10,
    value: state.lab.years,
    unit: t('rainlab.unit.years'),
    onInput: (v) => setState({ lab: { years: v } }),
  });
  handles.seed = panel.input({
    label: t('rainlab.seed'),
    value: String(state.lab.seed),
    placeholder: '2024',
    onInput: (v) => {
      const n = parseSeed(v);
      if (n === null) return; // 非法输入不改 state；失焦时回写成当前合法值
      applySeed(n);
    },
  });
  // panel.input 没有失焦回调：自己给这个输入框挂上，非法内容在失焦时回写成当前合法值并写提示条
  const seedField = paramSec.body.querySelector('input[type="text"]');
  if (seedField) {
    seedField.addEventListener('blur', () => {
      if (!current || !handles.seed || parseSeed(seedField.value) !== null) return;
      const seed = String(state.lab.seed);
      handles.seed.set(seed);
      current.hint.set(current.t('rainlab.seed.invalid').replace('{seed}', seed));
    });
  }
  panel.button({
    label: t('rainlab.seed.random'),
    onClick: () => applySeed(1 + Math.floor(Math.random() * 999999)),
  });
  handles.window = panel.select({
    label: t('rainlab.window'),
    options: WINDOWS.map((x) => ({ value: x.id, label: t(`rainlab.window.${x.id}`) })),
    value: state.lab.window,
    onChange: (v) => setState({ lab: { window: v } }),
  });
  handles.alpha = panel.slider({
    label: t('rainlab.alpha'),
    min: 0.7,
    max: 0.8,
    step: 0.01,
    value: state.lab.alpha,
    unit: '',
    onInput: (v) => setState({ lab: { alpha: v } }),
  });
  handles.estimator = panel.select({
    label: t('rainlab.estimator'),
    options: ESTIMATORS.map((x) => ({ value: x.id, label: t(`rainlab.estimator.${x.id}`) })),
    value: state.lab.estimator,
    onChange: (v) => setState({ lab: { estimator: v } }),
  });
  handles.split = panel.select({
    label: t('rainlab.split'),
    options: SPLITS.map((x) => ({ value: x.id, label: t(`rainlab.split.${x.id}`) })),
    value: state.lab.split,
    onChange: (v) => setState({ lab: { split: v } }),
  });
  panel.text(t('rainlab.params.note'));
  // 「恢复初始」：把口径参数分组里的七项拨回初始值（都是本模块自己的状态）
  panel.button({
    label: t('rainlab.reset'),
    onClick: () => setState({ lab: { source: 'A', years: 20, seed: 2024, window: 'full', alpha: 0.8, estimator: 'ols', split: 'demo' } }),
  });

  panel.section(t('rainlab.sec.link'), { key: 'rainlab.link' });
  handles.rLinkRain = panel.readout({ label: t('rainlab.link.rain'), value: '—' });
  handles.rLinkSrc = panel.readout({ label: t('rainlab.link.src'), value: '—' });
  handles.rLinkD = panel.readout({ label: t('rainlab.link.dur'), value: '—' });
  handles.rLinkI1 = panel.readout({ label: t('rainlab.link.i1'), value: '—' });
  handles.rProbe = panel.readout({ label: t('rainlab.probe.read'), value: '—' });
  handles.rVerdict = panel.readout({ label: t('rainlab.probe.verdict'), value: '—' });
  panel.button({ label: t('rainlab.link.write'), primary: true, onClick: writeRain });
  panel.text(t('rainlab.link.note'));

  panel.section(t('rainlab.sec.readout'), { key: 'rainlab.readout' });
  handles.rSample = panel.readout({ label: t('rainlab.read.sample'), value: '—' });
  handles.rAnnual = panel.readout({ label: t('rainlab.read.annual'), value: '—' });
  handles.rCell = panel.readout({ label: t('rainlab.read.cell'), value: '—' });
  handles.rLine = panel.readout({ label: t('rainlab.read.line'), value: '—' });
  handles.rSe = panel.readout({ label: t('rainlab.read.se'), value: '—' });
  handles.rDev = panel.readout({ label: t('rainlab.read.dev'), value: '—' });
  handles.rDevC = panel.readout({ label: t('rainlab.read.devc'), value: '—' });
  handles.rPod = panel.readout({ label: t('rainlab.read.pod'), value: '—' });
  handles.rFar = panel.readout({ label: t('rainlab.read.far'), value: '—' });
  handles.rAuc = panel.readout({ label: t('rainlab.read.auc'), value: '—' });
  handles.rCount = panel.readout({ label: t('rainlab.read.count'), value: '—' });
  handles.rK2 = panel.readout({ label: t('rainlab.read.k2'), value: '—' });
  handles.rK4 = panel.readout({ label: t('rainlab.read.k4'), value: '—' });

  const devSec = panel.section(t('rainlab.sec.dev'), { key: 'rainlab.dev' });
  handles.chartDev = panel.canvas({ height: 240, label: t('rainlab.sec.dev') });
  panel.text(t('rainlab.dev.note'));
  handles.rSign = panel.readout({ label: t('rainlab.sc.sign'), value: '—' });
  handles.rOrder = panel.readout({ label: t('rainlab.sc.order'), value: '—' });
  handles.rRho = panel.readout({ label: t('rainlab.sc.rho'), value: '—' });
  handles.rAbs = panel.readout({ label: t('rainlab.sc.abs'), value: '—' });
  handles.rSeRatio = panel.readout({ label: t('rainlab.sc.se'), value: '—' });
  handles.rUnusable = panel.readout({ label: t('rainlab.sc.unusable'), value: '—' });
  handles.scNote = noteDiv(devSec);
  handles.scHonest = noteDiv(devSec);
  handles.scHonest.textContent = t('rainlab.sc.honest');

  panel.section(t('rainlab.sec.need'), { key: 'rainlab.need' });
  handles.chartNeed = panel.canvas({ height: 170, label: t('rainlab.sec.need') });
  handles.rNeed = TARGET_HALF_WIDTHS.map((hv) => panel.readout({ label: `h = ${hv.toFixed(2)}`, value: '—' }));
  panel.text(t('rainlab.need.note'));

  panel.section(t('rainlab.sec.band'), { key: 'rainlab.band' });
  handles.chartBand = panel.canvas({ height: 170, label: t('rainlab.sec.band') });
  handles.rBand = BAND_READOUT_D.map((D) => panel.readout({ label: `W(${D} d)`, value: '—' }));
  panel.text(t('rainlab.band.note'));

  panel.section(t('rainlab.sec.table'), { key: 'rainlab.table' });
  handles.chartTable = panel.canvas({ height: 236, label: t('rainlab.sec.table') });
  panel.text(t('rainlab.table.note'));

  panel.section(t('rainlab.sec.teach'), { key: 'rainlab.teach' });
  panel.text(`${t('rainlab.teach.1')}<br>${t('rainlab.teach.2')}`);

  buildReport(ctx);

  panel.section(t('rainlab.sec.note'), { key: 'rainlab.note' });
  panel.text(t('rainlab.note'));
}

function updateReadouts() {
  if (!handles.rSample || !live) return;
  const t = current.t;
  const l = state.lab;
  const { lab, samples, sel, m, cell, th, votes, sc } = live;
  handles.rSample.set(
    t('rainlab.read.sampleVal').replace('{n}', lab.nEvents).replace('{p}', lab.nPositive),
  );
  handles.rAnnual.set(`${lab.annualMean.toFixed(0)} mm`);
  handles.rCell.set(`${t(`rainlab.window.${l.window}`)} · α = ${l.alpha.toFixed(2)} · ${t(`rainlab.estimator.${l.estimator}`)}`);
  handles.rLine.set(usable(sel) ? `I = ${sel.c.toFixed(1)} · D^(${sel.beta.toFixed(3)})` : t('rainlab.unusable'));
  handles.rSe.set(usable(sel) ? sel.se.toFixed(3) : '—');
  handles.rDev.set(
    usable(cell) ? t('rainlab.read.devRef').replace('{v}', signed(cell.slopeDev)).replace('{ref}', REFERENCE.olsBeta) : '—',
  );
  handles.rDevC.set(
    usable(cell) ? t('rainlab.read.devcRef').replace('{v}', signed(cell.interceptDev)).replace('{ref}', cell.cRef) : '—',
  );
  handles.rPod.set(fmt(m && m.pod, 3));
  handles.rFar.set(fmt(m && m.far, 3));
  handles.rAuc.set(fmt(m && m.auc, 3));
  handles.rCount.set(m ? `${m.tp} · ${m.fn} · ${m.fp}` : '—');
  handles.rK2.set(pct(votes.K2.undecidedRate));
  handles.rK4.set(pct(votes.K4.undecidedRate));

  handles.rSign.set(`${sc.signSame} / ${sc.n}`);
  handles.rOrder.set(`${sc.orderSame} / ${sc.orderTotal}`);
  handles.rRho.set(fmt(sc.rho, 3));
  handles.rAbs.set(`${fmt(sc.absBase, 1)}% → ${fmt(sc.absNow, 1)}%`);
  handles.rSeRatio.set(fmt(sc.seMaxRatio, 3));
  handles.rUnusable.set(`${live.unusable} / ${live.cells.length}`);
  const baseNote = l.years === BASE_YEARS ? t('rainlab.sc.same') : t('rainlab.sc.base');
  handles.scNote.textContent = live.unusable ? `${baseNote}${t('rainlab.sc.warn').replace('{n}', String(live.unusable))}` : baseNote;

  th.forEach((x, k) => handles.rNeed[k].set(Number.isFinite(x.n) ? `n = ${x.n}` : '—'));
  live.bandW.forEach((x, k) => handles.rBand[k].set(fmt(x.w, 2)));
}

function syncControls() {
  const l = state.lab;
  if (handles.source) handles.source.set(l.source);
  if (handles.years) handles.years.set(l.years);
  if (handles.seed) handles.seed.set(String(l.seed));
  if (handles.window) handles.window.set(l.window);
  if (handles.alpha) handles.alpha.set(l.alpha);
  if (handles.estimator) handles.estimator.set(l.estimator);
  if (handles.split) handles.split.set(l.split);
}

function redraw() {
  if (!current) return;
  if (stageMain) stageMain.requestDraw(drawMain);
  if (stageRead) stageRead.requestDraw(drawRead);
  if (stageNote) stageNote.requestDraw(drawNote);
  if (handles.chartDev) handles.chartDev.requestDraw(drawDev);
  if (handles.chartNeed) handles.chartNeed.requestDraw(drawNeed);
  if (handles.chartBand) handles.chartBand.requestDraw(drawBand);
  if (handles.chartTable) handles.chartTable.requestDraw(drawTable);
}

function recompute(animate) {
  computeLive();
  computeLink(current);
  const next = makeSnapshot();
  if (animate && target) startDrift(next);
  else {
    target = next;
    anim = null;
  }
  updateReadouts();
  updateLinkReadouts();
  redraw();
}

// 联动量落在主图纵轴范围之外时把范围撑开（不重算实验室，只重建快照）
function linkOutside() {
  if (!target || !link) return false;
  const vals = [];
  if (link.rain > 0) vals.push(Math.log(link.rain));
  if (Number.isFinite(link.src) && link.src > 0) vals.push(Math.log(link.src));
  return vals.some((v) => v < target.yMin || v > target.yMax);
}

// 共用状态（雨强、边坡参数、覆被、地形、泥石流参数）变了：只重算联动层
function updateLink() {
  if (!current || !live) return;
  computeLink(current);
  if (linkOutside()) {
    target = makeSnapshot();
    anim = null;
  }
  updateLinkReadouts();
  if (stageMain) stageMain.requestDraw(drawMain);
}

function updateLinkReadouts() {
  if (!handles.rLinkRain || !link) return;
  const t = current.t;
  handles.rLinkRain.set(`${link.rain.toFixed(0)} mm/d`);
  handles.rLinkSrc.set(
    !Number.isFinite(link.src)
      ? t('rainlab.link.src.never')
      : link.src > DEMO.rainMax
        ? t('rainlab.link.src.over')
        : `${link.src.toFixed(1)} mm/d`,
  );
  handles.rLinkD.set(Number.isFinite(link.D) ? `${link.D.toFixed(2)} d` : '—');
  handles.rLinkI1.set(Number.isFinite(link.I1) ? `${link.I1.toFixed(1)} mm/d` : '—');
  // 试探圆点：历时、雨强、该历时的阈值与判读（与主图上圆点旁的读数盒同一份）
  if (handles.rProbe) {
    const info = probeInfo();
    handles.rProbe.set(`${info.D.toFixed(2)} d · ${info.rain.toFixed(0)} mm/d`);
    handles.rVerdict.set(info.ok ? (info.starts ? t('rainlab.probe.start') : t('rainlab.probe.nostart')) : t('rainlab.unusable'));
  }
}

// 「写回气象雨强」：把阈值线在 D = 1 d 处的强度写回共用雨强（夹在共用滑块量程内）
function writeRain() {
  if (!current || !link || !Number.isFinite(link.I1)) return;
  const v = Math.max(0, Math.min(DEMO.rainMax, Math.round(link.I1)));
  setState({ weather: { rain: v } });
  current.hint.set(current.t('rainlab.link.written').replace('{v}', String(v)));
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  buildPanel(ctx);
  const vp = document.getElementById('viewport');
  const room = (vp ? vp.clientHeight : 600) - 20;
  stageMain = ctx.stage.canvas({ height: Math.max(300, room - READ_H - NOTE_H - 20) });
  stageRead = ctx.stage.canvas({ height: READ_H });
  stageNote = ctx.stage.canvas({ height: NOTE_H });
  probe = null;
  probeDrag = false;
  geom = null;
  installProbe(); // 主图画布的指针事件：圆点可拖
  if (typeof ResizeObserver !== 'undefined') {
    // 面板收起 / 展开时主图宽度变化：外壳会重设画布尺寸（内容被清空），这里补一次重画
    observer = new ResizeObserver(() => {
      if (stageMain) stageMain.requestDraw(drawMain);
      if (stageRead) stageRead.requestDraw(drawRead);
      if (stageNote) stageNote.requestDraw(drawNote);
    });
    observer.observe(stageMain.el);
  }
  prevLab = { ...state.lab };
  ctx.hint.set(ctx.t('rainlab.hint'));
  recompute(false);
}

function onLeave() {
  if (observer) observer.disconnect();
  observer = null;
  current = null;
  handles = {};
  stageMain = null;
  stageRead = null;
  stageNote = null;
  live = null;
  target = null;
  anim = null;
  link = null;
  prevLab = null;
  probe = null;
  probeDrag = false;
  geom = null;
}

function onState(keys) {
  if (!current) return;
  if (!keys.includes('lab')) {
    // 联动量跟着共用状态走：只重算联动层并重画主图，不重算实验室
    if (keys.some((k) => k === 'weather' || k === 'hazard' || k === 'cover' || k === 'terrain' || k === 'debris')) updateLink();
    return;
  }
  const l = state.lab;
  const p = prevLab || l;
  // 只拖 α：实时重算不插值；其余口径变化：线族在旧线与新线之间漂移
  const alphaOnly =
    l.source === p.source && l.years === p.years && l.seed === p.seed && l.split === p.split && l.window === p.window && l.estimator === p.estimator;
  syncControls();
  recompute(!alphaOnly && prevLab !== null);
  prevLab = { ...l };
}

function onTheme() {
  refreshReport();
  redraw();
}

export function registerRainLab() {
  registerMessages(MODULE_ID, dict);
  registerModule({
    id: MODULE_ID,
    group: 'hazard',
    name: '降雨阈值实验室',
    onEnter,
    onLeave,
    onState,
    onTheme,
  });
}

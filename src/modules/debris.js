// debris.js —— 04-C 泥石流起动的外壳接入：参数面板、沟道状态着色、下泄动画、读数条、公式与出处。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState, hypsometricColor } from '../core.js';
import { registerModule, registerMessages } from '../shell/index.js';
import { soilPhiDeg, rootCohesion } from './fos.core.js';
import {
  DEMO,
  channelFields,
  supplyArea,
  sourceAmount,
  depositIncrement,
  rainForSource,
  evaluate,
  flowPaths,
  statusColor,
  createFlow,
  stepFlow,
  resetFlow,
  flowStats,
  flowZones,
} from './debris.core.js';
import { dict } from './debris.i18n.js';

const MODULE_ID = 'debris';
const FIELD = 'debris';
const FLOW_COLOR = [214, 48, 49]; // 下泄条带颜色（数据色，不随主题变）
const PALE = 0.35; // 非沟道格的底色向浅色靠拢的比例，让沟道颜色更显眼
const REVEAL_CELLS_PER_S = 45; // 下泄推进速度（格/秒，演示设定）
const CUT_RGB = [200, 55, 25]; // 下切区（高程比流动前低）：橙红
const DEPOSIT_RGB = [25, 105, 170]; // 堆积区（高程比流动前高）：蓝（与下切区色盲可辨）
const STEP_INTERVAL_MS = 90; // 流动每 90 ms 推进一步（演示设定）
const IDLE_RATIO = 0.005; // 本步冲刷与堆积方量低于累计的 0.5% 算「基本不动」
const MAX_IDLE_STEPS = 3; // 连续这么多步「基本不动」就停
const MAX_STEPS = 400; // 步数上限：到上限强制停

let current = null; // 当前 ctx
let handles = {}; // 面板控件句柄
let last = null; // 最近一次计算 { grid, f, src, ev, W }
let fieldsCache = null; // { grid, f }
let supplyCache = null; // { grid, area }
let sourceRainCache = null; // { grid, fp, supply, rain }
let baseColors = null; // { grid, colors }
let flowList = []; // 当前下泄路径 [{ head, cells, points }]
let shown = new Map(); // head → 已显示的格数（可为小数）
let raf = 0;
let lastFrame = 0;
let lastSig = ''; // 上一次交给叠加层的路径签名
let flow = null; // 一维流动状态（debris.core.js 的 createFlow 建出来的）
let flowData = null; // 建流动时的栅格数据数组；数组换了（栅格重建过）就丢掉流动
let running = false; // 流动是否在进行
let flowDone = false; // 流动是否已跑完
let flowFrame = 0;
let idleSteps = 0;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------------------------------------------------------------- 取数
// 04-A 的当前参数（不含雨强）：物源量由同一套 FoS 参数算出
function fosParams() {
  return {
    z: state.hazard.z,
    phiDeg: soilPhiDeg(state.hazard.soil),
    cr: rootCohesion(state.cover.forest),
    slopeGain: state.hazard.slopeGain,
  };
}

function getFields(grid) {
  if (!fieldsCache || fieldsCache.grid !== grid) fieldsCache = { grid, f: channelFields(grid) };
  return fieldsCache.f;
}

function getSupply(grid) {
  if (!supplyCache || supplyCache.grid !== grid) supplyCache = { grid, area: supplyArea(grid) };
  return supplyCache.area;
}

// 垮塌堆积增量：边坡稳定模块把垮塌动态留下的堆积区面积与方量写进共享状态 state.hazard.deposit；
// 没垮塌过（或已重置、栅格重建过）为 null。每次返回新对象，缓存按数值比对。
function currentDeposit() {
  const d = state.hazard && state.hazard.deposit;
  if (!d) return null;
  const areaM2 = Number(d.areaM2);
  const volumeM3 = Number(d.volumeM3);
  const cells = Number(d.cells);
  if (!(areaM2 > 0) && !(volumeM3 > 0)) return null;
  return {
    areaM2: areaM2 > 0 ? areaM2 : 0,
    volumeM3: volumeM3 > 0 ? volumeM3 : 0,
    cells: cells > 0 ? cells : 0,
  };
}

// 物源达标所需雨强按「栅格 + FoS 参数 + 垮塌堆积增量」缓存；与当前雨强无关
function getSourceRain(grid, fp, supply, deposit) {
  const c = sourceRainCache;
  const dk = deposit ? `${deposit.areaM2}|${deposit.volumeM3}` : '';
  if (
    c &&
    c.grid === grid &&
    c.supply === supply &&
    c.dk === dk &&
    c.fp.z === fp.z &&
    c.fp.phiDeg === fp.phiDeg &&
    c.fp.cr === fp.cr &&
    c.fp.slopeGain === fp.slopeGain
  ) {
    return c.rain;
  }
  const rain = rainForSource(grid, fp, DEMO.sourceThreshold, supply, DEMO.rainMax, deposit);
  sourceRainCache = { grid, fp, supply, dk, rain };
  return rain;
}

// 物源：自动映射或手动覆盖。垮塌堆积区与方量作为物源增量并入（垮塌把滑区冲小后物源量不跟着降）。
function currentSource(grid) {
  const supply = getSupply(grid);
  const fp = fosParams();
  const deposit = currentDeposit();
  const auto = sourceAmount(grid, { ...fp, rain: state.weather.rain }, supply, deposit);
  const override = state.debris.sourceOverride;
  const manual = override != null && Number.isFinite(Number(override));
  const amount = manual ? clamp01(Number(override)) : auto;
  const ok = amount >= DEMO.sourceThreshold;
  const sourceRain = manual ? (ok ? 0 : Infinity) : getSourceRain(grid, fp, supply, deposit);
  return { supply, auto, amount, ok, manual, sourceRain, deposit, depositM2: depositIncrement(deposit) };
}

// ---------------------------------------------------------------- 沟道着色
// 字段数据存格点编号，color(v) 用它查预计算颜色：候选沟道按满足要素个数 0–4 着色，其余格保留淡化后的高程底色。
function installField(ctx, grid, f, ev) {
  const total = grid.N * grid.N;
  if (!baseColors || baseColors.grid !== grid) {
    const colors = new Array(total);
    for (let k = 0; k < total; k++) {
      const base = hypsometricColor(grid.data[k]);
      colors[k] = [0, 1, 2].map((c) => Math.round(base[c] + (238 - base[c]) * PALE));
    }
    baseColors = { grid, colors };
  }
  const idx = new Float32Array(total);
  const colors = baseColors.colors.slice();
  for (let k = 0; k < total; k++) {
    idx[k] = k;
    if (f.channel[k]) colors[k] = statusColor(ev.k[k]);
  }
  ctx.fields.setField(FIELD, {
    data: idx,
    min: 0,
    max: 4,
    color: (v) => colors[Math.round(v)] || [200, 200, 200],
    legend: {
      title: ctx.t('debris.legend'),
      unit: '',
      stops: [0, 1, 2, 3, 4].map((k) => ({ t: k / 4, label: ctx.t(`debris.legend.${k}`), color: statusColor(k) })),
    },
  });
  ctx.fields.setActiveField(FIELD);
}

// ---------------------------------------------------------------- 下泄动画
// 每条路径显示到第几格（可为小数）：整格点照取，末尾一格按小数插值，条带前沿连续推进
function visiblePoints(p) {
  const len = p.points.length;
  const s = Math.min(len, shown.get(p.head) == null ? len : shown.get(p.head));
  const n = Math.floor(s);
  if (n >= len) return p.points;
  const frac = s - n;
  if (frac <= 0 || n < 1) return p.points.slice(0, Math.max(2, n));
  const a = p.points[n - 1];
  const b = p.points[n];
  return [...p.points.slice(0, n), [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac]];
}

function drawFlow(ctx, animated) {
  const list = [];
  for (const p of flowList) {
    const points = visiblePoints(p);
    if (points.length >= 2) list.push({ points, color: FLOW_COLOR, animated });
  }
  // 签名里带上已显示的格数：前缘在两格之间推进时点数不变，但条带前沿在动，要重画
  const sig = `${animated ? 1 : 0}|${list.map((p) => p.points.length).join(',')}|${flowList
    .map((p) => `${p.head}:${Math.round((shown.get(p.head) || 0) * 8) / 8}`)
    .join(',')}`;
  if (sig === lastSig) return;
  lastSig = sig;
  ctx.overlays.paths(list);
}

function stopReveal() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function startReveal(ctx) {
  if (raf) return;
  lastFrame = performance.now();
  const step = (now) => {
    raf = 0;
    if (!current) return;
    const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    let done = true;
    for (const p of flowList) {
      const cur = shown.has(p.head) ? shown.get(p.head) : p.points.length;
      const next = Math.min(p.points.length, cur + REVEAL_CELLS_PER_S * dt);
      shown.set(p.head, next);
      if (next < p.points.length) done = false;
    }
    if (done) drawFlow(ctx, true);
    else {
      drawFlow(ctx, false);
      raf = requestAnimationFrame(step);
    }
  };
  raf = requestAnimationFrame(step);
}

// 起动沟道变了就重算路径：已有的源头保持已显示的长度，新源头从 2 格开始推进
function updateFlow(ctx, grid, f, ev) {
  const next = ev.counts.start > 0 ? flowPaths(grid, f, ev.start) : [];
  const heads = new Set(next.map((p) => p.head));
  for (const head of [...shown.keys()]) if (!heads.has(head)) shown.delete(head);
  let growing = false;
  for (const p of next) {
    if (!shown.has(p.head)) shown.set(p.head, 2);
    if (shown.get(p.head) < p.points.length) growing = true;
  }
  flowList = next;
  if (growing) startReveal(ctx);
  else {
    stopReveal();
    drawFlow(ctx, true);
  }
}

// ---------------------------------------------------------------- 读数与提示
function fmtRain(ctx, v) {
  if (!Number.isFinite(v)) return '—';
  return v > DEMO.rainMax ? ctx.t('debris.read.over') : `${v.toFixed(1)} mm/d`;
}

function updateReadouts(ctx, s) {
  if (!handles.readStart) return;
  const { t } = ctx;
  const { ev, src, W } = s;
  const c = ev.counts;
  handles.rain.set(state.weather.rain);
  handles.source.set(src.amount);
  handles.dM.set(state.debris.dM);
  handles.C.set(state.debris.C);
  handles.wCells.set(state.debris.wCells);
  // 物源量的上游参数（只读）：在边坡稳定里改
  handles.upZ.set(`${state.hazard.z.toFixed(1)} m`);
  handles.upSoil.set(t(`debris.up.soil.${state.hazard.soil}`));
  handles.upGain.set(`${state.hazard.slopeGain.toFixed(2)}×`);
  handles.upForest.set(`${Math.round(state.cover.forest * 100)}%`);
  handles.readStart.set(t('debris.read.startVal').replace('{start}', c.start).replace('{channel}', c.channel));
  handles.readSlope.set(t('debris.read.cellsVal').replace('{n}', c.slope));
  handles.readArea.set(t('debris.read.cellsVal').replace('{n}', c.area));
  handles.readHydro.set(t('debris.read.cellsVal').replace('{n}', c.hydro));
  handles.readSource.set(t(src.ok ? 'common.yes' : 'common.no'));
  handles.readAmount.set(
    t('debris.read.amountVal')
      .replace('{p}', (src.amount * 100).toFixed(1))
      .replace('{mode}', t(src.manual ? 'debris.read.manual' : 'debris.read.auto')),
  );
  if (handles.readCollapse) {
    handles.readCollapse.set(
      src.deposit
        ? t('debris.read.depositVal')
            .replace('{a}', (src.depositM2 / 1e4).toFixed(2))
            .replace('{c}', src.deposit.cells)
            .replace('{v}', (src.deposit.volumeM3 / 1e4).toFixed(2))
        : t('debris.read.collapseDeposit.none'),
    );
  }
  handles.readW.set(`${W.toFixed(1)} m`);
  // 手动物源不随雨强变化：物源是否达标与雨强无关，读数直接写状态，不在 0 与无穷之间跳
  if (src.manual) handles.readSourceRain.set(t(src.ok ? 'debris.read.sourceRain.manualOk' : 'debris.read.sourceRain.manualNo'));
  else if (!Number.isFinite(src.sourceRain)) handles.readSourceRain.set(t('debris.read.sourceRain.never'));
  else if (src.sourceRain === 0) handles.readSourceRain.set(t('debris.read.sourceRain.zero'));
  else handles.readSourceRain.set(fmtRain(ctx, src.sourceRain));
  if (ev.first.cell < 0) handles.readFirst.set(t('debris.read.first.noChannel'));
  else if (src.manual && !src.ok) handles.readFirst.set(t('debris.read.first.manualNo'));
  else if (!Number.isFinite(src.sourceRain)) handles.readFirst.set(t('debris.read.first.noSource'));
  else handles.readFirst.set(fmtRain(ctx, ev.first.rain));
  handles.readFirstCell.set(
    ev.first.cell >= 0 ? `${(ev.first.A / 1e6).toFixed(2)} km² · ${ev.first.thetaDeg.toFixed(0)}°` : '—',
  );
  handles.readBiggest.set(
    ev.biggest
      ? `${(ev.biggest.A / 1e6).toFixed(2)} km² · ${ev.biggest.thetaDeg.toFixed(0)}° · ${fmtRain(ctx, ev.biggest.iMin)}`
      : '—',
  );
}

function setHint(ctx, s) {
  const { ev, src } = s;
  let key = 'debris.hint.noterrain';
  let steps = true; // 没开始流动时，提示条末尾带上三步操作说明
  if (running) {
    key = 'debris.hint.flowing';
    steps = false;
  } else if (flowDone) {
    key = 'debris.hint.flowDone';
    steps = false;
  } else if (ev.counts.start > 0) key = 'debris.hint.started';
  else if (!src.ok) key = 'debris.hint.nosource';
  else if (ev.counts.hydro === 0) key = 'debris.hint.norunoff';
  const text = ctx.t(key).replace('{n}', String(ev.counts.start));
  ctx.hint.set(steps ? `${text} ${ctx.t('debris.hint.steps')}` : text);
}

// 「公式与出处」里的单格间距按当前栅格取值：129 栅格是 31.25 m，沙丘的 257 栅格是 15.625 m
function noteHtml(ctx) {
  const grid = ctx.grid;
  const cell = grid ? String(Number(grid.cellM.toFixed(3))) : '—';
  return `${ctx.t('debris.note').replace(/\{cell\}/g, cell)}<br>${ctx.t('debris.note.flow')}`;
}

// panel.text 不返回句柄；说明文字要随栅格更新时，自己在分组里挂一个同款元素
function noteText(host, html) {
  const el = document.createElement('div');
  el.className = 'ctl ctl-text';
  el.innerHTML = html;
  host.appendChild(el);
  return {
    set(next) {
      el.innerHTML = next;
    },
  };
}

// ---------------------------------------------------------------- 流动：起动、推进、冲刷堆积、重置
const fmtVolume = (ctx, v) => ctx.t('debris.read.volumeVal').replace('{v}', (v / 1e4).toFixed(2));

// 流动读数：没开始流动时全是「—」
function updateFlowReadouts(ctx) {
  if (!handles.readFront) return;
  if (!flow || flow.steps === 0) {
    handles.readFront.set('—');
    handles.readCut.set('—');
    handles.readErode.set('—');
    handles.readDeposit.set('—');
    handles.readFan.set('—');
    return;
  }
  const s = flowStats(flow);
  const { t } = ctx;
  handles.readFront.set(t('debris.read.stepVal').replace('{p}', Math.round(s.progress * 100)).replace('{n}', s.steps));
  handles.readCut.set(t('debris.read.cutVal').replace('{m}', s.maxCutM.toFixed(1)).replace('{n}', s.cutCells));
  handles.readErode.set(fmtVolume(ctx, s.erodedM3));
  handles.readDeposit.set(fmtVolume(ctx, s.depositedM3));
  handles.readFan.set(t('debris.read.fanVal').replace('{m}', s.maxFillM.toFixed(1)).replace('{n}', s.fillCells));
}

// 流动条带跟着流动前缘走：条带显示到第几格就是前缘走到第几格
function syncStrip() {
  if (!flow) return;
  flowList = flow.paths;
  shown = new Map(flow.paths.map((p) => [p.head, p.front]));
  lastSig = '';
}

function stopFlow() {
  running = false;
  if (flowFrame) cancelAnimationFrame(flowFrame);
  flowFrame = 0;
  // 流动停了：外壳把流动期间暂停的等高线、2D、剖面、图例与叠加层补算一次
  if (current && current.endStream) current.endStream();
}

// 推进一步：把新的河床写回栅格并重传（不重新生成栅格）。返回本步结果。
function runFlowStep(ctx) {
  const grid = ctx.grid;
  if (!flow || !grid || flowData !== grid.data) return null;
  const res = stepFlow(flow, {
    rain: state.weather.rain,
    C: state.debris.C,
    W: state.debris.wCells * grid.cellM,
    dM: state.debris.dM,
  });
  if (res.erodedM3 > 0 || res.depositedM3 > 0) {
    grid.data.set(flow.h);
    ctx.touchTerrain();
  }
  return res;
}

// 标出流动留下的两片地形改动：堆积扇放第一路（3D、2D 俯视图都画），下切区放第二路（只在 3D 上画）
function markFlowZones(ctx) {
  const z = flowZones(flow);
  ctx.overlays.highlight(z.deposit, DEPOSIT_RGB, z.cut, CUT_RGB);
}

// 每步之后：条带跟到前缘，下切区与堆积区用两种颜色标出，读数与提示跟上
function afterFlowStep(ctx, res) {
  syncStrip();
  drawFlow(ctx, true);
  markFlowZones(ctx);
  updateFlowReadouts(ctx);
  if (res && last) setHint(ctx, last);
}

// 循环体：按 90 ms 一步推进；全部前缘到位且连续 MAX_IDLE_STEPS 步「基本不动」就停
function scheduleFlow(ctx) {
  let lastAt = performance.now();
  let acc = 0;
  const tick = (now) => {
    flowFrame = 0;
    if (!running || !current) return;
    acc += Math.min(240, Math.max(0, now - lastAt));
    lastAt = now;
    let res = null;
    while (running && acc >= STEP_INTERVAL_MS) {
      acc -= STEP_INTERVAL_MS;
      res = runFlowStep(current);
      if (!res) {
        stopFlow();
        break;
      }
      // 本步冲刷与堆积方量低于累计的 0.5% 且全部前缘已到位，就算「基本不动」
      const moved = res.erodedM3 + res.depositedM3;
      const total = flow.erodedM3 + flow.depositedM3;
      idleSteps = res.arrived && moved < total * IDLE_RATIO ? idleSteps + 1 : 0;
      if (idleSteps >= MAX_IDLE_STEPS || flow.steps >= MAX_STEPS) stopFlow();
    }
    if (!flow) return;
    if (!running && !res) {
      // 流动中途栅格被重建（数据数组换了）：这次流动作废
      flow = null;
      flowData = null;
      flowDone = false;
      return;
    }
    afterFlowStep(current, res);
    if (!running) {
      // 流动结束：按流动后的地形把判据、读数与提示整体刷一遍，条带保持流动走完的样子
      flowDone = true;
      recompute(current, { strip: false });
      return;
    }
    flowFrame = requestAnimationFrame(tick);
  };
  flowFrame = requestAnimationFrame(tick);
}

// 「开始泥石流」：按当前起动沟道建流动，前缘从沟头出发
function startFlow(ctx) {
  const grid = ctx.grid;
  if (!grid || !last || running) return;
  if (flow && flow.steps > 0) {
    ctx.hint.set(ctx.t('debris.hint.flowAgain'));
    return;
  }
  if (last.ev.counts.start === 0) {
    ctx.hint.set(ctx.t('debris.hint.nostart'));
    return;
  }
  stopReveal();
  flow = createFlow(grid, last.f, flowPaths(grid, last.f, last.ev.start));
  flowData = grid.data;
  flowDone = false;
  idleSteps = 0;
  running = true;
  if (ctx.beginStream) ctx.beginStream(); // 流动推进期间只重传 3D 网格与着色，等高线、2D、剖面结束后补算一次
  syncStrip();
  drawFlow(ctx, true);
  scheduleFlow(ctx);
}

// 「重置」：把地形恢复到流动前，条带与高亮回到起动判据的状态
function onResetFlow(ctx) {
  const grid = ctx.grid;
  const had = flow && flow.steps > 0 && grid && flowData === grid.data;
  stopFlow();
  if (had) {
    resetFlow(flow);
    grid.data.set(flow.h);
    ctx.touchTerrain();
  }
  flow = null;
  flowData = null;
  flowDone = false;
  idleSteps = 0;
  shown = new Map();
  flowList = [];
  lastSig = '';
  ctx.overlays.highlight(null, CUT_RGB); // 传空掩膜等于清除
  ctx.overlays.paths([]);
  recompute(ctx);
}

// ---------------------------------------------------------------- 计算
// strip 为 false 时不重算下泄条带（流动走完后条带保持流动走完的样子）
function recompute(ctx, { strip = true } = {}) {
  const grid = ctx.grid;
  if (!grid) return;
  const f = getFields(grid);
  const src = currentSource(grid);
  const W = state.debris.wCells * grid.cellM;
  const ev = evaluate(f, {
    rain: state.weather.rain,
    dM: state.debris.dM,
    C: state.debris.C,
    W,
    sourceOK: src.ok,
    sourceRain: src.sourceRain,
  });
  last = { grid, f, src, ev, W };
  installField(ctx, grid, f, ev);
  if (strip && !running) updateFlow(ctx, grid, f, ev); // 流动期间条带跟着流动前缘走
  updateReadouts(ctx, last);
  updateFlowReadouts(ctx);
  if (handles.note) handles.note.set(noteHtml(ctx));
  setHint(ctx, last);
}

// ---------------------------------------------------------------- 面板
function buildPanel(ctx) {
  const { panel, t } = ctx;
  handles = {};
  // 起动入口挂在面板最顶上的主操作条里（排在「显示」分组之上），不收进可折叠分组，一眼能找到
  if (ctx.actions) {
    panel.inSection({ el: ctx.actions, body: ctx.actions }, () => {
      panel.button({ label: t('debris.flow.start'), primary: true, onClick: () => startFlow(ctx) });
      panel.button({ label: t('debris.flow.reset'), onClick: () => onResetFlow(ctx) });
      panel.text(t('debris.flow.steps'));
    });
  }
  panel.section(t('debris.sec.params'), { key: 'debris.params', defaultOpen: true });
  handles.rain = panel.slider({
    label: t('debris.rain'),
    min: 0,
    max: DEMO.rainMax,
    step: 1,
    value: state.weather.rain,
    unit: 'mm/d',
    onInput: (v) => setState({ weather: { rain: v } }),
  });
  handles.source = panel.slider({
    label: t('debris.source'),
    min: 0,
    max: 1,
    step: 0.01,
    value: last && last.src ? last.src.amount : 0,
    unit: '',
    onInput: (v) => setState({ debris: { sourceOverride: v } }),
  });
  panel.button({
    label: t('debris.source.auto'),
    onClick: () => setState({ debris: { sourceOverride: null } }),
  });
  handles.dM = panel.slider({
    label: t('debris.dM'),
    min: 0.01,
    max: 0.2,
    step: 0.01,
    value: state.debris.dM,
    unit: 'm',
    onInput: (v) => setState({ debris: { dM: v } }),
  });
  handles.C = panel.slider({
    label: t('debris.C'),
    min: 0.1,
    max: 1,
    step: 0.05,
    value: state.debris.C,
    unit: '',
    onInput: (v) => setState({ debris: { C: v } }),
  });
  handles.wCells = panel.slider({
    label: t('debris.W'),
    min: 1,
    max: 6,
    step: 1,
    value: state.debris.wCells,
    unit: t('unit.cells'),
    onInput: (v) => setState({ debris: { wCells: v } }),
  });
  panel.text(t('debris.params.note'));
  // 物源量的上游参数只读显示：它们在边坡稳定里改
  panel.subtitle(t('debris.up.title'));
  handles.upZ = panel.readout({ label: t('debris.up.z'), value: '—' });
  handles.upSoil = panel.readout({ label: t('debris.up.soil'), value: '—' });
  handles.upGain = panel.readout({ label: t('debris.up.gain'), value: '—' });
  handles.upForest = panel.readout({ label: t('debris.up.forest'), value: '—' });
  // 只复位本模块的参数（物源量回到自动）；降雨强度是共用状态，不在这里动
  panel.button({
    label: t('debris.reset'),
    onClick: () => setState({ debris: { dM: 0.05, C: 0.5, wCells: DEMO.wCells, sourceOverride: null } }),
  });

  panel.section(t('debris.sec.read'), { key: 'debris.read' });
  handles.readStart = panel.readout({ label: t('debris.read.start'), value: '—' });
  handles.readSlope = panel.readout({ label: t('debris.read.slope'), value: '—' });
  handles.readArea = panel.readout({ label: t('debris.read.area'), value: '—' });
  handles.readHydro = panel.readout({ label: t('debris.read.hydro'), value: '—' });
  handles.readSource = panel.readout({ label: t('debris.read.source'), value: '—' });
  handles.readAmount = panel.readout({ label: t('debris.read.amount'), value: '—' });
  handles.readCollapse = panel.readout({ label: t('debris.read.collapseDeposit'), value: '—' });
  handles.readW = panel.readout({ label: t('debris.read.W'), value: '—' });
  handles.readSourceRain = panel.readout({ label: t('debris.read.sourceRain'), value: '—' });
  handles.readFirst = panel.readout({ label: t('debris.read.first'), value: '—' });
  handles.readFirstCell = panel.readout({ label: t('debris.read.firstCell'), value: '—' });
  handles.readBiggest = panel.readout({ label: t('debris.read.biggest'), value: '—' });
  // 流动读数：点「开始泥石流」后才有值
  handles.readFront = panel.readout({ label: t('debris.read.front'), value: '—' });
  handles.readCut = panel.readout({ label: t('debris.read.cut'), value: '—' });
  handles.readErode = panel.readout({ label: t('debris.read.erode'), value: '—' });
  handles.readDeposit = panel.readout({ label: t('debris.read.deposit'), value: '—' });
  handles.readFan = panel.readout({ label: t('debris.read.fan'), value: '—' });

  const noteSec = panel.section(t('debris.sec.note'), { key: 'debris.note' });
  handles.note = noteText(noteSec.body, noteHtml(ctx));
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  buildPanel(ctx);
  const dataBefore = flowData;
  const grid = ctx.grid;
  if (flow && flow.steps > 0 && grid && flowData === grid.data) {
    // 流动留下的地形改动还在（重进模块、换画质、换语言）：条带、下切区与堆积区按流动状态恢复
    syncStrip();
    drawFlow(ctx, true);
    markFlowZones(ctx);
    recompute(ctx, { strip: false });
  } else {
    if (flow) {
      flow = null;
      flowData = null;
      flowDone = false;
    }
    recompute(ctx);
  }
  // 离开时循环停了但 running 还在：接着算；离开期间栅格重建过就不接着算了
  if (running) {
    if (dataBefore !== flowData) {
      stopFlow();
      flow = null;
      flowData = null;
      flowDone = false;
      ctx.overlays.highlight(null, CUT_RGB);
    } else {
      if (ctx.beginStream) ctx.beginStream(); // 接着算：流动期间的降负载状态重新打开
      scheduleFlow(ctx);
    }
  }
}

function onLeave() {
  stopReveal();
  // 只停循环，不结束流动：模块被重新进入时在 onEnter 里接着算
  if (flowFrame) cancelAnimationFrame(flowFrame);
  flowFrame = 0;
  if (current && current.endStream) current.endStream(); // 别的模块里不能留着流动期间的降负载状态
  current = null;
  handles = {};
  last = null;
  if (!flow || flow.steps === 0) {
    flowList = [];
    shown = new Map();
    lastSig = '';
  }
}

function onState(keys) {
  const ctx = current;
  if (!ctx) return;
  const touched = keys.some((k) => ['terrain', 'weather', 'hazard', 'cover', 'debris'].includes(k));
  if (!touched) return;
  if (flow && ctx.grid && flowData !== ctx.grid.data) {
    // 栅格重建过（数据数组换了）：流动按新地形作废
    stopFlow();
    flow = null;
    flowData = null;
    flowDone = false;
    ctx.overlays.highlight(null, CUT_RGB);
  }
  recompute(ctx);
}

export function registerDebris() {
  registerMessages(MODULE_ID, dict);
  if (!state.debris || state.debris.wCells == null) setState({ debris: { wCells: DEMO.wCells } });
  registerModule({
    id: MODULE_ID,
    group: 'hazard',
    name: '泥石流起动',
    onEnter,
    onLeave,
    onState,
  });
}

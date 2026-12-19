// flow.js —— C1 坡面水流（演示）模块外壳：面板、rAF 动画、临时着色层、C3 算例包导出与参考输出对照。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter / 面板构建里。
import { state } from '../core.js';
import { registerModule, registerMessages } from '../shell/index.js';
import {
  FLOW,
  MMH_TO_MS,
  DEPTH_STOPS,
  depthColor,
  sampleGridToBed,
  createFlowState,
  stepFlowN,
  flowStats,
  upsampleFlow,
} from './flow.core.js';
import { buildCaseBundle, validateReference, compareWithLocal } from './offlinecase.core.js';
import { REFERENCE_CASE, REFERENCE_CASE_SETUP } from '../data/reference-case.js';
import { dict } from './flow.i18n.js';

const MODULE_ID = 'flow';
const FIELD = 'flowDepth';

const params = {
  rainRate: FLOW.DEFAULT_RAIN_RATE,
  rainDuration: FLOW.DEFAULT_RAIN_DURATION,
  manning: FLOW.DEFAULT_MANNING,
  infil: FLOW.DEFAULT_INFIL,
  resolution: FLOW.RES_DEFAULT,
  boundary: 'open',
  speed: 2,
};

let current = null; // 当前 ctx
let handles = {}; // 面板控件句柄
let model = null; // 浅水状态（flow.core）
let bed = null; // 最近一次采样床面 { n, dx, z }
let gridRef = null; // 最近一次绑定的栅格对象
let running = false;
let rafId = 0;
let refFileInput = null;
let compareResultEl = null;
let compareMsgEl = null;
let compareHintEl = null;
let lastDiff = null;

function fmt(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// ---------------------------------------------------------------- 下载（纯浏览器 Blob，不发网络请求）
function downloadText(name, text, mime) {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') return;
  const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- 模型生命周期
function stopLoop() {
  if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
  rafId = 0;
  running = false;
}

function syncRunButton() {
  if (handles.run) handles.run.textContent = current.t(running ? 'flow.pause' : 'flow.run');
}

function resetSim() {
  stopLoop();
  if (!current) return;
  const grid = current.grid;
  gridRef = grid;
  bed = sampleGridToBed(grid, params.resolution);
  model = createFlowState({
    n: bed.n,
    dx: bed.dx,
    z: bed.z,
    rainRate: params.rainRate,
    rainDuration: params.rainDuration,
    manning: params.manning,
    infil: params.infil,
    boundary: params.boundary,
  });
  lastDiff = null;
  syncRunButton();
  render();
}

function applyParams() {
  if (!model) return;
  model.rainRate = params.rainRate;
  model.rainMps = params.rainRate * MMH_TO_MS;
  model.rainDuration = params.rainDuration;
  model.manning = params.manning;
  model.infil = params.infil;
  model.infilMps = params.infil * MMH_TO_MS;
  model.boundary = params.boundary;
}

// 把当前水深场写到外壳临时着色层，并刷新读数
function render() {
  if (!current || !model) return;
  const ctx = current;
  const stats = flowStats(model);
  const grid = ctx.grid;
  const up = upsampleFlow(model.h, model.n, grid.N);
  const hi = Math.max(stats.maxDepth, FLOW.WET_DISPLAY);
  ctx.fields.setField(FIELD, {
    data: up,
    min: 0,
    max: hi,
    color: (v, t2) => depthColor(t2),
    legend: {
      title: ctx.t('flow.legend'),
      unit: 'm',
      stops: DEPTH_STOPS.map(([t2, c]) => ({ t: t2, label: `${(t2 * hi * 1000).toFixed(2)} mm`, color: c })),
    },
  });
  ctx.fields.setActiveField(FIELD);
  if (handles.rTime) {
    handles.rTime.set(`${stats.t.toFixed(2)} s`);
    handles.rDepth.set(`${(stats.maxDepth * 1000).toFixed(2)} mm`);
    handles.rWet.set(`${stats.wetCount} / ${model.n * model.n}`);
    handles.rRain.set(`${stats.cumRain.toExponential(2)} m³`);
    handles.rMass.set(`${stats.massRelErr.toExponential(1)}`);
    handles.rOut.set(`${stats.cumOutflow.toExponential(2)} m³`);
  }
}

function tick(ts) {
  if (!current || !model || !running) return;
  if (current.grid !== gridRef) {
    resetSim();
    return;
  }
  const steps = Math.max(1, Math.min(FLOW.STEPS_PER_FRAME, Math.round(params.speed) || 2));
  stepFlowN(model, steps);
  render();
  if (!running) return;
  if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(tick);
}

function toggleRun() {
  if (!current) return;
  if (running) {
    stopLoop();
    rafId = 0;
    syncRunButton();
    return;
  }
  if (!model) resetSim();
  running = true;
  lastDiff = null;
  syncRunButton();
  if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(tick);
}

function stepOnce() {
  if (!current) return;
  if (!model) resetSim();
  stopLoop();
  syncRunButton();
  stepFlowN(model, 1);
  render();
}

// ---------------------------------------------------------------- C3：算例包导出
function caseBundle() {
  if (!current || !model || !bed) return null;
  const grid = current.grid;
  let landcover = null;
  if (state.tiles && state.tiles.N === bed.n && state.tiles.codes) {
    landcover = Array.from(state.tiles.codes);
  } else {
    landcover = new Array(bed.n * bed.n).fill(0);
  }
  return buildCaseBundle({
    n: bed.n,
    dx: bed.dx,
    z: bed.z,
    rain: [
      { t: 0, mmH: params.rainRate },
      { t: params.rainDuration, mmH: 0 },
    ],
    manning: params.manning,
    duration: Math.max(params.rainDuration, model.t),
    boundary: params.boundary,
    landcover,
    caseId: `flow-n${bed.n}`,
  });
}

function exportFile(name) {
  if (!model) resetSim();
  const bundle = caseBundle();
  if (!bundle) return;
  const mime = name.endsWith('.json') ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
  if (name === 'case.json') return downloadText(name, JSON.stringify(bundle.caseJson, null, 2), mime);
  if (name === 'rain.csv') return downloadText(name, bundle.rainCsv, 'text/csv;charset=utf-8');
  if (name === 'landcover.txt') return downloadText(name, bundle.landcoverTxt || '', mime);
  if (name === 'README.txt') return downloadText(name, bundle.readmeTxt, mime);
}

// ---------------------------------------------------------------- C3：参考输出对照
function renderDiffTable(ctx, diff, meta) {
  if (!compareResultEl) return;
  const t = ctx.t;
  const rows = [
    [t('flow.compare.maxDiff'), `${(diff.maxDepthDiff * 1000).toFixed(4)} mm`],
    [t('flow.compare.meanDiff'), `${(diff.meanDepthDiff * 1000).toFixed(4)} mm`],
    [t('flow.compare.rms'), `${(diff.rms * 1000).toFixed(4)} mm`],
    [t('flow.compare.wetLocal'), String(diff.wetAreaLocal)],
    [t('flow.compare.wetRef'), String(diff.wetAreaRef)],
  ];
  const title = meta && meta.title ? `<div class="panel-subtitle">${esc(meta.title)}</div>` : '';
  const table =
    `<div class="panel-subtitle">${esc(t('flow.compare.diffTitle'))}</div>` +
    `<table class="compare-table"><tbody>` +
    rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('') +
    `</tbody></table>`;
  compareResultEl.innerHTML = title + table;
  if (compareHintEl) compareHintEl.textContent = t('flow.compare.hint');
}

function showCompareMessage(text) {
  if (compareMsgEl) compareMsgEl.textContent = text;
}

function clearCompare() {
  lastDiff = null;
  if (compareResultEl) compareResultEl.innerHTML = '';
  if (compareHintEl) compareHintEl.textContent = '';
}

// 内置示意档案：用同一 CPU 内核在相同参数、相同床面上重跑到相同帧，再逐帧对照
function loadBuiltinReference() {
  if (!current) return;
  clearCompare();
  const res = validateReference(REFERENCE_CASE);
  if (!res.ok) {
    showCompareMessage(fmt(current.t('flow.compare.fail'), { reason: res.reason }));
    return;
  }
  const ref = res.case;
  const setup = REFERENCE_CASE_SETUP;
  const s = createFlowState({
    n: setup.n,
    dx: setup.dx,
    z: setup.z,
    rainRate: setup.rainRate,
    rainDuration: setup.rainDuration,
    manning: setup.manning,
    infil: setup.infil,
    boundary: setup.boundary,
  });
  let cur = 0;
  let diffLast = null;
  let frameIndex = 0;
  for (let f = 0; f < ref.times.length; f++) {
    const target = setup.steps[f];
    while (cur < target) {
      stepFlowN(s, 1);
      cur++;
    }
    const localFrame = s.h;
    if (localFrame.length === ref.depth[f].length) {
      diffLast = compareWithLocal(localFrame, ref.depth[f]);
      frameIndex = f;
    }
  }
  if (!diffLast) {
    showCompareMessage(fmt(current.t('flow.compare.needSameN'), { ref: ref.n, local: s.n }));
    return;
  }
  lastDiff = diffLast;
  compareMsgEl.textContent = `${current.t('flow.compare.ok')} · ${ref.caseId} · t = ${ref.times[frameIndex]} s`;
  renderDiffTable(current, diffLast, { title: ref.caseId });
  if (compareHintEl) compareHintEl.textContent = `${current.t('flow.compare.hint')}（${ref.note}）`;
}

function onReferenceText(text) {
  if (!current) return;
  clearCompare();
  const res = validateReference(text);
  if (!res.ok) {
    showCompareMessage(fmt(current.t('flow.compare.fail'), { reason: res.reason }));
    return;
  }
  const ref = res.case;
  if (!model) resetSim();
  const n = model.n;
  if (ref.n !== n) {
    showCompareMessage(fmt(current.t('flow.compare.needSameN'), { ref: ref.n, local: n }));
    return;
  }
  const refFrame = ref.depth[ref.depth.length - 1];
  const diff = compareWithLocal(model.h, refFrame);
  lastDiff = diff;
  compareMsgEl.textContent = `${current.t('flow.compare.ok')} · ${ref.caseId} · t = ${ref.times[ref.times.length - 1]} s`;
  renderDiffTable(current, diff, { title: ref.caseId });
  if (compareHintEl) compareHintEl.textContent = ref.note ? `${current.t('flow.compare.hint')}（${ref.note}）` : current.t('flow.compare.hint');
}

function onReferenceFile() {
  const file = refFileInput && refFileInput.files && refFileInput.files[0];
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
    .then((text) => onReferenceText(text))
    .catch(() => showCompareMessage(fmt(current.t('flow.compare.fail'), { reason: '读取失败' })));
  refFileInput.value = '';
}

// ---------------------------------------------------------------- 面板
function buildPanel(ctx) {
  const panel = ctx.panel;
  const t = ctx.t;
  handles = {};
  refFileInput = null;
  compareResultEl = null;
  compareMsgEl = null;
  compareHintEl = null;
  lastDiff = null;

  // 主操作条：开始 / 暂停、单步、重置
  panel.inSection({ el: ctx.actions, body: ctx.actions }, () => {
    handles.run = panel.button({ label: t('flow.run'), primary: true, onClick: toggleRun });
    panel.button({ label: t('flow.step'), onClick: stepOnce });
    panel.button({ label: t('flow.reset'), onClick: resetSim });
  });

  // 常驻标签：教学示意模型（非工程水文计算）
  panel.text(`<strong>${esc(t('flow.badge'))}</strong>`);

  panel.section(t('flow.sec.params'), { key: 'flow.params', defaultOpen: true });
  const sliders = [
    ['flow.rain', { min: 0, max: 150, step: 5, value: params.rainRate, unit: 'mm/h', onInput: (v) => ((params.rainRate = v), applyParams()) }],
    ['flow.duration', { min: 5, max: 60, step: 5, value: params.rainDuration, unit: 's', onInput: (v) => ((params.rainDuration = v), applyParams()) }],
    ['flow.manning', { min: 0.01, max: 0.1, step: 0.005, value: params.manning, unit: '', onInput: (v) => ((params.manning = v), applyParams()) }],
    ['flow.infil', { min: 0, max: 50, step: 5, value: params.infil, unit: 'mm/h', onInput: (v) => ((params.infil = v), applyParams()) }],
  ];
  for (const [key, opt] of sliders) panel.slider({ label: t(key), ...opt });
  panel.select({
    label: t('flow.res'),
    options: [
      { value: '64', label: t('flow.res.64') },
      { value: '96', label: t('flow.res.96') },
    ],
    value: String(params.resolution),
    onChange: (v) => {
      params.resolution = Number(v) === FLOW.RES_FINE ? FLOW.RES_FINE : FLOW.RES_DEFAULT;
      resetSim();
    },
  });
  panel.select({
    label: t('flow.boundary'),
    options: [
      { value: 'open', label: t('flow.boundary.open') },
      { value: 'closed', label: t('flow.boundary.closed') },
    ],
    value: params.boundary,
    onChange: (v) => {
      params.boundary = v === 'closed' ? 'closed' : 'open';
      applyParams();
    },
  });
  panel.select({
    label: t('flow.speed'),
    options: [
      { value: '1', label: t('flow.speed.1') },
      { value: '2', label: t('flow.speed.2') },
      { value: '4', label: t('flow.speed.4') },
    ],
    value: String(params.speed),
    onChange: (v) => {
      const s = Number(v);
      params.speed = s === 1 || s === 4 ? s : 2;
    },
  });
  panel.text(t('flow.params.note'));
  panel.text(t('flow.reset.note'));

  panel.section(t('flow.sec.read'), { key: 'flow.read' });
  handles.rTime = panel.readout({ label: t('flow.read.time'), value: '—' });
  handles.rDepth = panel.readout({ label: t('flow.read.maxDepth'), value: '—' });
  handles.rWet = panel.readout({ label: t('flow.read.wet'), value: '—' });
  handles.rRain = panel.readout({ label: t('flow.read.rain'), value: '—' });
  handles.rMass = panel.readout({ label: t('flow.read.mass'), value: '—' });
  handles.rOut = panel.readout({ label: t('flow.read.outflow'), value: '—' });

  // C3 外部算例包导出
  panel.section(t('flow.sec.export'), { key: 'flow.export' });
  panel.text(t('flow.export.note'));
  panel.button({ label: t('flow.export.case'), onClick: () => exportFile('case.json') });
  panel.button({ label: t('flow.export.rain'), onClick: () => exportFile('rain.csv') });
  panel.button({ label: t('flow.export.landcover'), onClick: () => exportFile('landcover.txt') });
  panel.button({ label: t('flow.export.readme'), onClick: () => exportFile('README.txt') });

  // C3 参考输出对照
  const cmpSec = panel.section(t('flow.sec.compare'), { key: 'flow.compare' });
  panel.inSection(cmpSec, () => {
    panel.text(t('flow.compare.note'));
    panel.button({ label: t('flow.compare.builtin'), onClick: loadBuiltinReference });
    panel.button({
      label: t('flow.compare.file'),
      onClick: () => {
        if (refFileInput) refFileInput.click();
      },
    });
    refFileInput = document.createElement('input');
    refFileInput.type = 'file';
    refFileInput.accept = 'application/json,.json';
    refFileInput.hidden = true;
    refFileInput.setAttribute('aria-hidden', 'true');
    refFileInput.addEventListener('change', onReferenceFile);
    cmpSec.body.appendChild(refFileInput);
    compareMsgEl = document.createElement('div');
    compareMsgEl.className = 'ctl-text';
    cmpSec.body.appendChild(compareMsgEl);
    compareResultEl = document.createElement('div');
    cmpSec.body.appendChild(compareResultEl);
    compareHintEl = document.createElement('div');
    compareHintEl.className = 'ctl-text';
    cmpSec.body.appendChild(compareHintEl);
    panel.text(t('flow.compare.localDir'));
  });
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  buildPanel(ctx);
  resetSim();
}

function onLeave() {
  stopLoop();
  const ctx = current;
  if (ctx) ctx.fields.clearField(FIELD);
  refFileInput = null;
  compareResultEl = null;
  compareMsgEl = null;
  compareHintEl = null;
  lastDiff = null;
  model = null;
  bed = null;
  gridRef = null;
  handles = {};
  current = null;
}

function onState(keys) {
  if (!current) return;
  if (keys.includes('terrain')) resetSim();
}

export function registerFlow() {
  registerMessages(MODULE_ID, dict);
  registerModule({
    id: MODULE_ID,
    group: 'hazard',
    name: '坡面水流（演示）',
    onEnter,
    onLeave,
    onState,
  });
}

// fos.js —— 04-A 边坡稳定（滑坡与垮塌）的外壳接入：参数面板、FoS 着色、滑区高亮、暴雨动画、垮塌动态、要点提示。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState, lerpColor } from '../core.js';
import { registerModule, registerMessages } from '../shell/index.js';
import {
  computeFoS,
  soilPhiDeg,
  rootCohesion,
  poreRatio,
  dominantCauseKey,
  COLLAPSE_DEG,
} from './fos.core.js';
import {
  createDynamics,
  stepDynamics,
  setMoisture,
  resetDynamics,
  dynamicsStats,
  zoneMasks,
  runoutMeters,
  DYNAMICS,
} from './fos.dynamics.js';
import { dict } from './fos.i18n.js';
import { clampCover } from './heat.core.js'; // 覆被四项之和不超过 1（与城市热岛共用）

const MODULE_ID = 'fos';
const FIELD = 'fos';
const FOS_MAX = 3; // 着色与图例的上限；平地的 99 截到 3
const SLIDE_HIGHLIGHT = [255, 70, 50];
const SOURCE_RGB = [200, 70, 25]; // 源区（高程比初始低）：橙红
const DEPOSIT_RGB = [30, 120, 180]; // 堆积区（高程比初始高）：蓝（与源区色盲可辨）
const STORM_MS = 1600;
const STEP_INTERVAL_MS = 90; // 垮塌动态每 90 ms 推进一步（演示设定）
const IDLE_RATIO = 0.005; // 本步搬运方量低于累计搬运方量的 0.5% 算「基本不动」
const MAX_IDLE_STEPS = 3; // 连续这么多步「基本不动」就停

// 着色：垮塌区深紫褐；FoS < 1 红（越低越暗）；1–1.3 黄；≥ 1.3 绿。
const COLLAPSE_RGB = [96, 28, 56];
const RAMP = [
  [0, [150, 20, 20]],
  [1, [226, 70, 50]],
];
const RAMP_WARN = [
  [0, [226, 70, 50]],
  [1, [240, 200, 70]],
];
// 稳定区改用蓝青色阶，避开红绿混淆（色盲友好）：黄（1.3 附近）→ 浅蓝 → 深蓝
const RAMP_SAFE = [
  [0, [240, 200, 70]],
  [0.25, [130, 190, 220]],
  [1, [30, 90, 150]],
];
function fosColor(v) {
  if (v < 0) return COLLAPSE_RGB;
  if (v < 1) return lerpColor(RAMP, v);
  if (v < 1.3) return lerpColor(RAMP_WARN, (v - 1) / 0.3);
  return lerpColor(RAMP_SAFE, Math.min(1, (v - 1.3) / (FOS_MAX - 1.3)));
}

let current = null;
let handles = {};
let last = null;
let stormFrame = 0;
let dyn = null; // 垮塌动态内核状态（坡面颗粒流元胞模型）
let dynData = null; // 建动态时的栅格数据数组；数组换了（栅格重建过）就重建动态
let collapseFrame = 0;
let running = false;
let idleSteps = 0;
let paused = false;

function currentParams() {
  return {
    rain: state.weather.rain,
    z: state.hazard.z,
    phiDeg: soilPhiDeg(state.hazard.soil),
    cr: rootCohesion(state.cover.forest),
    slopeGain: state.hazard.slopeGain,
  };
}

// 可动风化层厚度 reg（米）：面板上的独立参数；状态里缺这个键（旧的存档方案）时回退到默认值
function regParam() {
  const r = Number(state.hazard.reg);
  return r > 0 ? r : DYNAMICS.REG_DEFAULT_M;
}

// 动态状态跟着栅格数据数组走：就地改写（touchTerrain）换的是栅格对象、数据数组不变，动态接着算；
// 栅格重建（切地形、拖几何滑块）换的是数据数组，动态按新地形重建。
// 还没开始搬（steps = 0）时，含水率与风化层厚度跟着当前参数走：
// 重置之后、雨强变了但没触发 onState（如雨强本来就是 100 的那场暴雨）都靠这一条。
function ensureDynamics(ctx) {
  const grid = ctx.grid;
  if (!grid) return null;
  if (!dyn || dynData !== grid.data || dyn.N !== grid.N) {
    dyn = createDynamics(grid, { reg: regParam(), m: poreRatio(state.weather.rain) });
    dynData = grid.data;
  } else if (dyn.steps === 0) {
    const m = poreRatio(state.weather.rain);
    const reg = regParam();
    if (dyn.m0 !== m) {
      dyn.m0 = m;
      setMoisture(dyn, m);
    }
    if (dyn.reg0 !== reg) {
      dyn.reg0 = reg;
      dyn.reg.fill(reg);
    }
  }
  return dyn;
}

function recompute(ctx) {
  const grid = ctx.grid;
  if (!grid) return;
  const res = computeFoS(grid, currentParams());
  last = res;
  const total = res.fos.length;
  const data = new Float32Array(total);
  const mask = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    data[k] = res.collapse[k] ? -1 : Math.min(FOS_MAX, res.fos[k]);
    if (res.slide[k]) mask[k] = 1;
  }
  ctx.fields.setField(FIELD, {
    data,
    min: -1,
    max: FOS_MAX,
    color: fosColor,
    legend: {
      title: ctx.t('fos.legend'),
      unit: '',
      stops: [
        { t: 0, label: ctx.t('fos.legend.collapse'), color: COLLAPSE_RGB },
        { t: 0.25, label: '0', color: fosColor(0) },
        { t: 0.5, label: '1.0', color: fosColor(1) },
        { t: 0.575, label: '1.3', color: fosColor(1.3) },
        { t: 1, label: `≥ ${FOS_MAX}`, color: fosColor(FOS_MAX) },
      ],
    },
  });
  ctx.fields.setActiveField(FIELD);
  const d = ensureDynamics(ctx);
  if (d && d.steps > 0) {
    // 垮塌开始后：源区与堆积区用两种颜色标出，滑体前缘随时间推进
    const z = zoneMasks(d);
    ctx.overlays.highlight(z.source, SOURCE_RGB, z.deposit, DEPOSIT_RGB);
  } else {
    // highlight 传空掩膜等于清除
    ctx.overlays.highlight(res.slideCount > 0 ? mask : null, SLIDE_HIGHLIGHT);
  }
  updateReadouts(ctx, res);
  updateDynReadouts(ctx);
  syncDeposit();
  if (running) ctx.hint.set(ctx.t('fos.hint.running'));
  else if (d && d.steps > 0) ctx.hint.set(ctx.t(paused ? 'fos.hint.paused' : 'fos.hint.done'));
  else ctx.hint.set(`${ctx.t(`fos.cause.${dominantCauseKey(res, { z: state.hazard.z })}`)} ${ctx.t('fos.hint.play')}`);
}

function updateReadouts(ctx, res) {
  if (!handles.readM) return;
  handles.readM.set(res.m.toFixed(2));
  handles.readU.set(`${res.u.toFixed(1)} kPa`);
  handles.readCr.set(`${res.cr.toFixed(1)} kPa`);
  handles.readSlide.set(ctx.t('fos.read.unitArea').replace('{v}', (res.slideAreaM2 / 1e4).toFixed(1)));
  handles.readCollapse.set(ctx.t('fos.read.unitArea').replace('{v}', (res.collapseAreaM2 / 1e4).toFixed(1)));
  handles.readMin.set(res.minFoS.toFixed(2));
  handles.readMean.set(res.meanFoS.toFixed(2));
}

const fmtVolume = (ctx, v) => ctx.t('fos.read.unitVolume').replace('{v}', (v / 1e4).toFixed(2));

// 垮塌堆积区与方量写进共享状态 state.hazard.deposit：泥石流模块把它作为物源增量并入。
// 只在数值变了时写：写入本身会触发各模块的 onState，不能每步都换一个新对象。
function syncDeposit() {
  const st = dyn && dyn.steps > 0 ? dynamicsStats(dyn) : null;
  const areaM2 = st ? st.depositCells * dyn.cellM * dyn.cellM : 0;
  const volumeM3 = st ? st.depositVolumeM3 : 0;
  const cells = st ? st.depositCells : 0;
  const cur = state.hazard.deposit;
  if (cur && cur.areaM2 === areaM2 && cur.volumeM3 === volumeM3 && cur.cells === cells) return;
  if (!st && !cur) return; // 没垮塌过、也没写过：泥石流那边按「无堆积」处理
  setState({ hazard: { deposit: { areaM2, volumeM3, cells } } });
}

function updateDynReadouts(ctx) {
  if (!handles.readSrcVol) return;
  if (!dyn || dyn.steps === 0) {
    handles.readSrcVol.set('—');
    handles.readDepVol.set('—');
    handles.readRunout.set('—');
    handles.readFailed.set('—');
    handles.readBalance.set('—');
    return;
  }
  const s = dynamicsStats(dyn);
  handles.readSrcVol.set(fmtVolume(ctx, s.sourceVolumeM3));
  handles.readDepVol.set(fmtVolume(ctx, s.depositVolumeM3));
  handles.readRunout.set(`${runoutMeters(dyn).toFixed(0)} m`);
  handles.readFailed.set(ctx.t('fos.read.cells').replace('{n}', s.sourceCells));
  // 守恒误差在 1e-8 % 量级，4 位小数只会显示成 0.0000%，改用科学计数法
  handles.readBalance.set(`${(s.balanceError * 100).toExponential(2)}%`);
}

// 允许失稳的格点：稳定系数 FoS < 1（滑区）或坡度 ≥ 60°（陡崖垮塌区）。变红的格子就是开始搬运的格子。
function buildGate(res) {
  const total = res.slide.length;
  const gate = new Uint8Array(total);
  for (let k = 0; k < total; k++) gate[k] = res.slide[k] || res.collapse[k] ? 1 : 0;
  return gate;
}

// 推进一步：把新的高程写回栅格并重传（不重新生成栅格）。返回本步的搬运结果。
function runStep(ctx) {
  const d = ensureDynamics(ctx);
  if (!d || !last) return null;
  const res = stepDynamics(d, { cr: rootCohesion(state.cover.forest), gate: buildGate(last) });
  if (res.movedM3 > 0) {
    ctx.grid.data.set(d.h);
    ctx.touchTerrain();
  }
  return res;
}

function stopCollapse() {
  running = false;
  if (collapseFrame) cancelAnimationFrame(collapseFrame);
  collapseFrame = 0;
}

// 循环体：按 90 ms 一步推进；连续 MAX_IDLE_STEPS 步「基本不动」就停
function scheduleTick(ctx) {
  let lastAt = performance.now();
  let acc = 0;
  const tick = (now) => {
    collapseFrame = 0;
    if (!running || !current) return;
    acc += Math.min(240, Math.max(0, now - lastAt));
    lastAt = now;
    let stepped = false;
    while (running && acc >= STEP_INTERVAL_MS) {
      acc -= STEP_INTERVAL_MS;
      stepped = true;
      // 本步搬运方量低于累计搬运方量的 0.5% 就算「基本不动」，连续 MAX_IDLE_STEPS 步就停
      const res = runStep(current);
      const quiet = !res || !(res.movedM3 > 0) || res.movedM3 < dyn.movedM3 * IDLE_RATIO;
      if (quiet) idleSteps++;
      else idleSteps = 0;
      if (idleSteps >= MAX_IDLE_STEPS) stopCollapse();
    }
    if (stepped) recompute(current);
    if (running) collapseFrame = requestAnimationFrame(tick);
  };
  collapseFrame = requestAnimationFrame(tick);
}

function startCollapse(ctx) {
  if (running || !ctx.grid) return;
  ensureDynamics(ctx);
  running = true;
  paused = false;
  idleSteps = 0;
  scheduleTick(ctx);
}

function pauseCollapse(ctx) {
  if (!running) return;
  stopCollapse();
  paused = true;
  recompute(ctx);
}

// 重置：把地形恢复到垮塌前（高程、风化层、含水率回到初始状态；初始值按当前参数取）
function resetCollapse(ctx) {
  stopCollapse();
  paused = false;
  const d = ensureDynamics(ctx);
  if (d && d.steps > 0) {
    resetDynamics(d);
    d.reg0 = regParam();
    d.reg.fill(d.reg0);
    d.m0 = poreRatio(state.weather.rain);
    setMoisture(d, d.m0);
    ctx.grid.data.set(d.h);
    ctx.touchTerrain();
  }
  recompute(ctx);
}

// 「下一场暴雨」：降雨强度在 1.6 秒内拉到 100 mm/d（滑区随之扩大），随后自动开始垮塌。
function playStorm(ctx) {
  if (stormFrame) cancelAnimationFrame(stormFrame);
  const from = state.weather.rain;
  const t0 = performance.now();
  ctx.overlays.clearSettle();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / STORM_MS);
    const eased = p * p * (3 - 2 * p);
    setState({ weather: { rain: Math.round(from + (100 - from) * eased) } });
    if (p < 1) {
      stormFrame = requestAnimationFrame(step);
      return;
    }
    stormFrame = 0;
    startCollapse(ctx);
  };
  stormFrame = requestAnimationFrame(step);
}

function resetParams(ctx) {
  if (stormFrame) cancelAnimationFrame(stormFrame);
  stormFrame = 0;
  ctx.overlays.clearSettle();
  // 只复位本模块的参数。降雨强度与植被覆盖是共用状态（泥石流的物源量、城市热岛的绿地比例都读它们），不在这里动
  setState({ hazard: { z: 2, soil: 'loam', slopeGain: 1, reg: DYNAMICS.REG_DEFAULT_M } });
}

function syncControls() {
  if (handles.rain) handles.rain.set(state.weather.rain);
  if (handles.forest) handles.forest.set(state.cover.forest);
  if (handles.z) handles.z.set(state.hazard.z);
  if (handles.reg) handles.reg.set(regParam());
  if (handles.soil) handles.soil.set(state.hazard.soil);
  if (handles.gain) handles.gain.set(state.hazard.slopeGain);
}

function buildPanel(ctx) {
  const { panel, t } = ctx;
  handles = {};
  // 主操作挂到面板最顶上的主操作条里（与泥石流同口径）：分组默认收起时也一眼能找到
  if (ctx.actions) {
    panel.inSection({ el: ctx.actions, body: ctx.actions }, () => {
      panel.button({ label: t('fos.storm'), onClick: () => playStorm(ctx) });
      panel.button({ label: t('fos.collapse.start'), primary: true, onClick: () => startCollapse(ctx) });
      panel.button({ label: t('fos.collapse.pause'), onClick: () => pauseCollapse(ctx) });
      panel.button({ label: t('fos.collapse.reset'), onClick: () => resetCollapse(ctx) });
    });
  }
  panel.section(t('fos.sec.params'), { key: 'fos.params', defaultOpen: true });
  handles.rain = panel.slider({
    label: t('fos.rain'),
    min: 0,
    max: 100,
    step: 1,
    value: state.weather.rain,
    unit: 'mm/d',
    onInput: (v) => setState({ weather: { rain: v } }),
  });
  handles.forest = panel.slider({
    label: t('fos.forest'),
    min: 0,
    max: 1,
    step: 0.01,
    value: state.cover.forest,
    unit: '',
    onInput: (v) => setState({ cover: { forest: clampCover({ forest: v }, state.cover) } }),
  });
  handles.z = panel.slider({
    label: t('fos.z'),
    min: 1,
    max: 3,
    step: 0.1,
    value: state.hazard.z,
    unit: 'm',
    onInput: (v) => setState({ hazard: { z: v } }),
  });
  handles.reg = panel.slider({
    label: t('fos.reg'),
    min: 5,
    max: 30,
    step: 1,
    value: regParam(),
    unit: 'm',
    onInput: (v) => setState({ hazard: { reg: v } }),
  });
  handles.soil = panel.select({
    label: t('fos.soil'),
    options: [
      { value: 'sand', label: t('fos.soil.sand') },
      { value: 'loam', label: t('fos.soil.loam') },
      { value: 'clay', label: t('fos.soil.clay') },
    ],
    value: state.hazard.soil,
    onChange: (v) => setState({ hazard: { soil: v } }),
  });
  handles.gain = panel.slider({
    label: t('fos.gain'),
    min: 0.5,
    max: 2,
    step: 0.05,
    value: state.hazard.slopeGain,
    unit: '×',
    onInput: (v) => setState({ hazard: { slopeGain: v } }),
  });

  panel.button({ label: t('fos.reset'), onClick: () => resetParams(ctx) });

  panel.section(t('fos.sec.readout'), { key: 'fos.readout' });
  handles.readM = panel.readout({ label: t('fos.read.m'), value: '—' });
  handles.readU = panel.readout({ label: t('fos.read.u'), value: '—' });
  handles.readCr = panel.readout({ label: t('fos.read.cr'), value: '—' });
  handles.readSlide = panel.readout({ label: t('fos.read.slide'), value: '—' });
  handles.readCollapse = panel.readout({ label: t('fos.read.collapse'), value: '—' });
  handles.readMin = panel.readout({ label: t('fos.read.min'), value: '—' });
  handles.readMean = panel.readout({ label: t('fos.read.mean'), value: '—' });
  handles.readSrcVol = panel.readout({ label: t('fos.read.srcVol'), value: '—' });
  handles.readDepVol = panel.readout({ label: t('fos.read.depVol'), value: '—' });
  handles.readRunout = panel.readout({ label: t('fos.read.runout'), value: '—' });
  handles.readFailed = panel.readout({ label: t('fos.read.failed'), value: '—' });
  handles.readBalance = panel.readout({ label: t('fos.read.balance'), value: '—' });

  panel.section(t('fos.sec.note'), { key: 'fos.note' });
  panel.text(t('fos.note'));
  panel.text(t('fos.note.dyn'));
  panel.text(`${t('fos.hint')}${t('fos.hint.threshold').replace('{deg}', COLLAPSE_DEG)}`);
}

function onEnter(ctx) {
  current = ctx;
  buildPanel(ctx);
  ctx.overlays.clearSettle();
  const dataBefore = dynData;
  recompute(ctx);
  // 离开时循环停了但 running 还在（外壳换画质、换语言会重进模块）：接着算；
  // 离开期间栅格重建过（换地形、拖几何滑块）就不接着算了
  if (running) {
    if (dataBefore !== dynData) {
      running = false;
      paused = false;
    } else {
      scheduleTick(ctx);
    }
  }
}

function onLeave() {
  if (stormFrame) cancelAnimationFrame(stormFrame);
  stormFrame = 0;
  // 只停循环，不结束垮塌：模块被重新进入时在 onEnter 里接着算
  if (collapseFrame) cancelAnimationFrame(collapseFrame);
  collapseFrame = 0;
  current = null;
  handles = {};
  last = null;
}

function onState(keys) {
  const ctx = current;
  if (!ctx) return;
  const touched =
    keys.includes('terrain') || keys.includes('weather') || keys.includes('hazard') || keys.includes('cover');
  if (!touched) return;
  syncControls();
  if (dyn && ctx.grid && dynData !== ctx.grid.data) {
    // 栅格重建过（数据数组换了）：动态按新地形重建，正在进行的垮塌停掉
    stopCollapse();
    paused = false;
    dyn = null;
    dynData = null;
  } else if (dyn && keys.includes('weather')) {
    setMoisture(dyn, poreRatio(state.weather.rain));
  }
  recompute(ctx);
}

export function registerFos() {
  registerMessages(MODULE_ID, dict);
  registerModule({
    id: MODULE_ID,
    group: 'hazard',
    name: '边坡稳定（滑坡与垮塌）',
    onEnter,
    onLeave,
    onState,
  });
}

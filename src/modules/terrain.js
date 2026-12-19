// terrain.js —— 地形实验室模块（外壳接入）。
// 登记 14 个地形类型（7 种地貌进顶栏，7 个部位预设只在面板下拉里）；
// 面板含降水 / 流水侵蚀 / 风沙侵蚀 / 地形 / 等高线 / 剖面 / 标注 / 公式与出处分组；
// 降水、流水侵蚀、风沙侵蚀三个过程另有入口按键，排在面板最顶上。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState, sampleLine, hypsometricColor, lerpColor } from '../core.js';
import { registerTerrainType, registerModule, registerMessages, terrain } from '../shell/index.js';
import {
  LANDFORMS,
  PART_PRESETS,
  DUNE_KINDS,
  DUNE,
  TERRACE_ZONE,
  buildTerrain,
  partLabelsFor,
  streamPower,
  erodeStep,
  advanceErosion,
  approachErosion,
  ERODE_TAU_MS,
  ERODE_SNAP,
  channelPaths,
  duneScale,
  duneMetersPerUnit,
  duneSpacingM,
} from './terrain.core.js';
import { dict } from './terrain.i18n.js';
import { sheetSpec } from '../shell/render/atmosphere.js';
import { RAIN_MAX, INFILTRATE_STEP, INFILTRATE_TICK_MS, rainParticleCount } from './weather.core.js';
import { duneShowHeight as duneShowValue, duneRealHeight as duneRealValue } from './terrain.core.js';

const MODULE_ID = 'terrain-lab';
const ALL_TYPES = [...LANDFORMS, ...PART_PRESETS];
// 等高距快捷值与滑块范围按地貌给：沙丘（丘高 20–30 m）、海岸（沙滩 0–4 m、海崖 20–40 m）、平原（天然堤 6 m）、梯田（台阶 20 m）用细档，其余 25–500 m
const CONTOUR_PRESETS = { dune: [5, 10, 25, 50], karst: [5, 10, 25, 50], coast: [5, 10, 25, 50], plain: [1, 2, 5, 10], terrace: [10, 20, 25, 50], other: [50, 100, 200, 250] };
const CONTOUR_RANGE = { dune: { min: 5, max: 250, step: 5 }, karst: { min: 5, max: 250, step: 5 }, coast: { min: 5, max: 250, step: 5 }, plain: { min: 1, max: 100, step: 1 }, terrace: { min: 10, max: 250, step: 5 }, other: { min: 25, max: 500, step: 25 } };
const RIVER_COLOR = '#1f6fb2'; // 河网叠加色（数据色，不随主题变）
// 汇流累积 / 河流功率着色：浅蓝到深蓝的单调明度色阶（色盲友好、灰度可辨）
const FLOW_RAMP = [
  [0, [222, 235, 247]],
  [0.5, [107, 174, 214]],
  [1, [8, 48, 107]],
];
const MAX_INCISION_M = 500; // 累计下切封顶（演示设定），防止把山体挖穿
// 每步下切系数与单步封顶（演示设定）。默认系数 1.5、单步封顶 8 m 时，一步下切在整幅地形上不到 1 像素，
// 着色与等高线也几乎不动，看起来像没有侵蚀；放大到 4 倍系数、40 m 封顶后一步下切在画面上看得见。
const ERODE_KSTEP = 6;
const ERODE_MAX_DROP = 40;
const EROSION_TINT = [214, 28, 148]; // 被下切沟道的着色（数据色，不随主题变）：紫红色，与高程底色的绿 / 黄 / 褐都分得开
const EROSION_TINT_MIN_M = 0.05; // 累计下切超过这个值的格点才着色
const TINT_EVERY_MS = 120; // 侵蚀动画期间刷新下切着色的最小间隔
const RIVER_MIN_BRANCH_CELLS = 6; // 短于这个格数的支流不画（去掉杂乱短线）
const RIVER_SMOOTH = 2; // 河网折线的平滑遍数（两端不动，贴着沟道走）
const FLOW_TWEEN_MS = 320; // 成河阈值变化时，画面上的阈值从旧值过渡到新值的时长
const HOLD_STEP_MS = 120; // 长按期间每 120 ms 把目标值再推进一步（演示设定）
const RAIN_PARTICLES_MAX = 5000; // 雨强 100 mm/d 时的雨粒子数
const RAIN_SPEED = 1.2; // 雨丝下落速度（世界单位/秒）

// 模块自己的状态命名空间（不写进 core.js）：等高线、剖面切面、标注、流水侵蚀。
const DEFAULTS = {
  // userSet：用户手动设过等高距（拖滑块或点快捷值）。置位后切换地貌不再自动适配等高距
  contour: { interval: 100, half: false, indexLabels: true, slopeTicks: false, userSet: false },
  profile: { cutPlane: true },
  marks: { partLabels: true, kmGrid: true },
  flow: { show: false, threshold: 80, coloring: 'none' },
};
function ensureState() {
  const patch = {};
  for (const key of Object.keys(DEFAULTS)) if (!state[key]) patch[key] = { ...DEFAULTS[key] };
  if (Object.keys(patch).length) setState(patch);
}

// 累计下切量（米）存在 state.terrain.erosion = { key, N, data }：方案保存与调出都带上它。
// key 是地形几何参数的签名：几何参数一变，旧的下切量就不适用了（清零并写提示）。
// 签名一律取外壳导出的那一份（terrain.geometryKey），与高程修正层共用同一个函数，模块侧不再自己写一份。
function liveErosion() {
  const e = state.terrain.erosion;
  return e && e.key === terrain.geometryKey() ? e : null;
}

let current = null; // 当前 ctx
let shownType = null; // 面板是按哪种地形类型画的
let handles = {}; // 面板控件句柄
let flowCache = null;
let flowTimer = 0; // 河网补算的延时器
let lastFlowAt = 0; // 上一次算完河网的时间
let flowShown = false; // 上一次河网显示开关
let flowColoring = 'none'; // 上一次河网着色方式
let flowShownThreshold = 80; // 画面上正在显示的成河阈值（过渡动画期间在旧值与新值之间）
let flowTween = 0; // 阈值过渡动画的 rAF 句柄
let flowTweenFrom = 80; // 过渡起点（画面上的阈值）
let flowTweenTo = 80; // 过渡终点（滑块给出的阈值）
let flowTweenT0 = 0; // 过渡起点的时间
let tintAt = 0; // 上一次刷新下切着色的时间
const FLOW_GAP_MS = 150; // 连续拖滑块时河网最多每 150 ms 重算一次

// 侵蚀过程动画的状态：侵蚀层分「目标值」与「显示值」两套，目标值存在 state.terrain.erosion.data，
// 显示值是模块自己的一块数组（已经写进栅格的那部分下切量）。栅格数据数组换了（重建过）或几何签名变了，
// 显示值就按当前这一层重新对齐。
let shownErosion = null; // Float32Array：显示值（米）
let shownKey = ''; // 显示值对应的几何签名
let shownData = null; // 显示值对应的栅格数据数组
let lastStepMax = 0; // 最近一步的最大下切量（米），用来定「走完」的阈值
let animFrame = 0; // 侵蚀动画的 rAF 句柄
let animCtx = null; // 动画开始时的 ctx（模块被切走后动画仍要自己走完）
let animLast = 0; // 上一帧的时间
let holdTimer = 0; // 长按的定时器
let holdFired = false; // 本次按下期间长按已经追加过步骤：抬起触发的 click 不再重复推进一步
let lastReleaseAt = 0; // 最近一次松手的时间，用来认「长按后的那一下 click」
let flowHold = false; // 侵蚀动画期间：河网沿用动画开始时算好的那一份，结束后补算一次
let rainSig = ''; // 上一次交给叠加层的雨粒子签名
let infTimer = 0; // 下渗定时器

// ---------------------------------------------------------------- 小工具
// 一排可点的小按钮（等高距快捷值、剖面方向预设）
function chipRow(body, items, onPick) {
  const row = document.createElement('div');
  row.className = 'chip-row';
  const buttons = items.map((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = it.label;
    b.addEventListener('click', () => onPick(it.value));
    row.appendChild(b);
    return b;
  });
  body.appendChild(row);
  return {
    set(value) {
      items.forEach((it, i) => buttons[i].classList.toggle('on', it.value === value));
    },
  };
}

// ---------------------------------------------------------------- 降水
// 雨粒子：按共享的降水强度画雨丝（任意地貌下都看得到下雨），风向沿用气象沙盘里的那个风向
function applyRain(ctx) {
  const count = rainParticleCount(state.weather.rain, RAIN_PARTICLES_MAX);
  const sig = `${count}|${state.weather.windDirDeg}`;
  if (sig === rainSig) return;
  rainSig = sig;
  if (count > 0) ctx.overlays.rain({ count, dirDeg: state.weather.windDirDeg, speed: RAIN_SPEED });
  else ctx.overlays.clearRain();
}

function updateRainReadouts(ctx) {
  if (!handles.rainWet) return;
  const s = ctx.water.waterStats(ctx.grid);
  handles.rainWet.set(`${s.wetCells} ${ctx.t('unit.cells')}`);
  handles.rainVolume.set(`${s.volume.toFixed(0)} m³`);
}

// 点一次「下渗」：反复下渗直到没有积水；下渗期间下雨的话，雨水会继续补进来
function stopInfiltrate() {
  if (infTimer) {
    clearInterval(infTimer);
    infTimer = 0;
  }
}
function startInfiltrate() {
  if (!current || infTimer) return;
  infTimer = setInterval(() => {
    if (!current) {
      stopInfiltrate();
      return;
    }
    const more = current.water.infiltrate(INFILTRATE_STEP);
    updateRainReadouts(current);
    if (!more) stopInfiltrate();
  }, INFILTRATE_TICK_MS);
}

// ---------------------------------------------------------------- 过程入口
// 降水 / 流水侵蚀 / 风沙侵蚀三个入口按键：排在面板最顶上（主操作条里，「显示」分组之上），一眼可见。
// 按键只负责展开 / 收起对应的参数分组（分组本身仍按默认收起）；分组展开时按键换成选中态。
function buildEntries(ctx, secs) {
  const { panel, t } = ctx;
  const host = ctx.actions;
  if (!host) return;
  host.textContent = ''; // 换地貌重画面板时先清掉上一版按键
  const buttons = {};
  const sync = () => {
    for (const key of Object.keys(secs)) {
      const on = secs[key].isOpen();
      buttons[key].classList.toggle('on', on);
      buttons[key].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  };
  for (const key of Object.keys(secs)) {
    const sec = secs[key];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn entry-btn';
    b.textContent = t(`terrain.entry.${key}`);
    b.addEventListener('click', () => {
      const opening = !sec.isOpen();
      if (opening && panel.isCollapsed()) panel.setCollapsed(false); // 面板整体收起时按键浮在画布上：先展开面板
      sec.setOpen(opening);
      if (opening) sec.el.scrollIntoView({ block: 'start' }); // 分组滚到按键条正下方（主操作条吸在顶部，按键始终看得见）
    });
    host.appendChild(b);
    buttons[key] = b;
  }
  // 全部按键建好之后再登记：onOpenChange 登记时会按当前状态同步一次（点分组标题、按键都会跟着同步）
  for (const key of Object.keys(secs)) secs[key].onOpenChange(sync);
}

function setProfilePreset(kind, ctx) {
  if (kind === 'ew') setState({ ui: { ab: { a: [-0.85, 0], b: [0.85, 0] } } });
  else if (kind === 'ns') setState({ ui: { ab: { a: [0, -0.85], b: [0, 0.85] } } });
  else if (kind === 'diag') setState({ ui: { ab: { a: [-0.8, -0.8], b: [0.8, 0.8] } } });
  else {
    // 过最高点：沿东西向穿过当前栅格的最高点
    const grid = ctx.grid;
    if (!grid) return;
    let best = -Infinity;
    let bi = 0;
    let bj = 0;
    for (let j = 0; j < grid.N; j++) {
      for (let i = 0; i < grid.N; i++) {
        const h = grid.data[j * grid.N + i];
        if (h > best) {
          best = h;
          bi = i;
          bj = j;
        }
      }
    }
    const [, y] = grid.toWorld(bi, bj);
    setState({ ui: { ab: { a: [-0.9, y], b: [0.9, y] } } });
  }
}

// ---------------------------------------------------------------- 应用到视口
function applyContours(ctx) {
  const c = state.contour;
  ctx.overlays.contours({
    interval: c.interval,
    indexEvery: 5,
    half: c.half,
    indexLabels: c.indexLabels,
    slopeTicks: c.slopeTicks,
  });
  ctx.overlays.cutPlane({ on: !!state.profile.cutPlane });
}

// 公里格网由外壳按 state.marks.kmGrid 统一应用（开关在外壳的「显示」分组里，任何模块都能关）
const PART_KIND_ID = { 山顶: 'peak', 山脊: 'ridge', 山谷: 'valley', 鞍部: 'saddle', 陡崖: 'cliff', 盆地: 'basin' };
function applyMarks(ctx) {
  const grid = ctx.grid;
  const labels = state.marks.partLabels && grid ? partLabelsFor(state.terrain.type, grid, terrain.spec()) : [];
  const localized = labels.map((l) => {
    const id = PART_KIND_ID[l.kind];
    const name = id ? ctx.t(`terrain.name.part-${id}`) : l.kind;
    const m = /^(.*)\s(-?\d+)\s*m$/.exec(l.text);
    return { ...l, text: m ? `${name} ${m[2]} m` : name };
  });
  ctx.overlays.partLabels(localized);
}

function getFlow(ctx, threshold = state.flow.threshold) {
  const grid = ctx.grid;
  const key = `${terrain.version()}|${threshold}`;
  // 侵蚀动画期间（连续侵蚀）沿用动画开始时算好的河网：每步都重算河网会把帧率拖到 30 以下，
  // 河网与读数在动画结束后补算一次（flowHold 在动画结束时清掉）。
  const hit = flowHold ? flowCache && flowCache.threshold === threshold : flowCache && flowCache.key === key;
  if (!hit) {
    const sp = streamPower(grid, { threshold });
    // 画出来的河网：整张沟道网络都画（不设条数上限），短支剪掉，折线平滑，支流末端接上干流
    const paths = channelPaths(grid, sp, { minBranchCells: RIVER_MIN_BRANCH_CELLS, smooth: RIVER_SMOOTH });
    let cells = 0;
    let maxAcc = 0;
    for (let k = 0; k < sp.channel.length; k++) if (sp.channel[k]) cells++;
    for (let k = 0; k < sp.acc.length; k++) if (sp.acc[k] > maxAcc) maxAcc = sp.acc[k];
    // 河网总长按画出来的折线算（米）：与画面上的线一致，读数不会比看到的多
    const mpu = grid.metersPerUnit > 0 ? grid.metersPerUnit : 2000;
    let lengthM = 0;
    for (const p of paths) lengthM += p.length * mpu;
    flowCache = { key, threshold, sp, paths, cells, lengthM, maxArea: maxAcc * grid.cellM * grid.cellM };
  }
  return flowCache;
}

// 河网着色：沟道格按汇流累积（或河流功率）的对数上蓝色，其余格保留淡化后的高程底色。
// 字段数据直接存格点编号，color(v) 用它查预计算颜色。
function installFlowField(ctx, grid, sp, mode) {
  const total = grid.N * grid.N;
  const idx = new Float32Array(total);
  const val = new Float32Array(total);
  const colors = new Array(total);
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < total; k++) {
    idx[k] = k;
    let v = NaN;
    if (sp.channel[k]) v = mode === 'acc' ? Math.log10(Math.max(sp.A[k], 1)) : sp.omega[k] > 0 ? Math.log10(sp.omega[k]) : NaN;
    val[k] = v;
    if (Number.isFinite(v)) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  if (!(hi > lo)) hi = lo + 1;
  for (let k = 0; k < total; k++) {
    const base = hypsometricColor(grid.data[k]);
    const pale = [0, 1, 2].map((c) => Math.round(base[c] + (238 - base[c]) * 0.55));
    const v = val[k];
    colors[k] = Number.isFinite(v) ? lerpColor(FLOW_RAMP, (v - lo) / (hi - lo)) : pale;
  }
  ctx.fields.setField('flow', {
    data: idx,
    min: 0,
    max: total - 1,
    color: (v) => colors[Math.round(v)] || [200, 200, 200],
    legend: {
      title: ctx.t(mode === 'acc' ? 'terrain.flow.legend.acc' : 'terrain.flow.legend.omega'),
      unit: 'lg',
      stops: [0, 0.5, 1].map((t) => ({ t, label: (lo + (hi - lo) * t).toFixed(1), color: lerpColor(FLOW_RAMP, t) })),
    },
  });
  ctx.fields.setActiveField('flow');
}

function applyFlow(ctx) {
  const grid = ctx.grid;
  if (!grid) return;
  const f = state.flow;
  const fc = getFlow(ctx, flowShownThreshold);
  // 河网只画沟道线：animated 为 false，不生成沿沟道推进的粒子
  if (f.show) ctx.overlays.paths(fc.paths.map((p) => ({ points: p.points, color: RIVER_COLOR, animated: false })));
  else ctx.overlays.clearPaths();
  if (f.coloring === 'none') ctx.fields.setActiveField(state.terrain.coloring);
  else installFlowField(ctx, grid, fc.sp, f.coloring);
  if (handles.flowLength) {
    handles.flowLength.set(`${(fc.lengthM / 1000).toFixed(1)} km`);
    handles.flowArea.set(`${(fc.maxArea / 1e6).toFixed(2)} km²`);
    let drop = 0;
    const e = liveErosion();
    if (e) for (let k = 0; k < e.data.length; k++) if (e.data[k] > drop) drop = e.data[k];
    handles.flowDrop.set(`${drop.toFixed(1)} m`);
  }
}

// 成河阈值过渡动画：画面上的阈值从当前值缓动到滑块给出的新值，河网沿沟道逐段出现或消失，不整张跳变。
// 起点每次都取画面上当前的阈值，拖动中滑块连续给出新值时画面一直往前追，不会跳回。
function stopFlowTween() {
  if (flowTween) {
    cancelAnimationFrame(flowTween);
    flowTween = 0;
  }
}

function startFlowTween(ctx, to) {
  flowTweenFrom = flowShownThreshold;
  flowTweenTo = to;
  flowTweenT0 = performance.now();
  if (!flowTween) flowTween = requestAnimationFrame(flowTweenFrame);
}

function flowTweenFrame(now) {
  flowTween = 0;
  const ctx = current;
  if (!ctx) return;
  const t = Math.min(1, Math.max(0, (now - flowTweenT0) / FLOW_TWEEN_MS));
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // 缓入缓出
  const next = t >= 1 ? flowTweenTo : Math.round(flowTweenFrom + (flowTweenTo - flowTweenFrom) * eased);
  if (next !== flowShownThreshold) {
    flowShownThreshold = next;
    lastFlowAt = now;
    applyFlow(ctx);
  }
  if (t < 1) flowTween = requestAnimationFrame(flowTweenFrame);
}

// applyFlow 的节流入口。河网计算（填洼 + D8 汇流，257×257 约 30 ms）不必跟着每个滑块事件跑：
// 河网在画面上时按 FLOW_GAP_MS 节流，拖动中仍有更新；不在画面上时等几何稳定后再补算，只更新读数。
function requestFlow(ctx, immediate) {
  if (flowTimer) {
    clearTimeout(flowTimer);
    flowTimer = 0;
  }
  const now = performance.now();
  if (immediate || now - lastFlowAt >= FLOW_GAP_MS) {
    lastFlowAt = now;
    applyFlow(ctx);
    return;
  }
  const visible = state.flow.show || state.flow.coloring !== 'none';
  flowTimer = setTimeout(
    () => {
      flowTimer = 0;
      lastFlowAt = performance.now();
      if (current) applyFlow(current);
    },
    visible ? FLOW_GAP_MS - (now - lastFlowAt) : FLOW_GAP_MS,
  );
}

let erosionCleared = false; // 下切量刚被清零：onState 末尾写提示条（模块自己的 setHint 会盖掉）

// ---------------------------------------------------------------- 梯田：专用着色与泡田水
// 梯田不走通用高程色带：田坎用土色，田面按有无水区分（水面反光色 / 湿土色），埂顶单列，
// 下凹弧线从埂顶色过渡到田面色。相邻两级田面的明暗差 12%，2D 俯视图里没有光照也能分出层级。
const TERRACE_FIELD = 'terrace';
const TERRACE_PADDLE_M = 0.15; // 泡田水深（0.1–0.2 m）
const TERRACE_COLORS = {
  wet: [150, 196, 216], // 田面有水：水面反光色
  dry: [124, 108, 88], // 田面无水：湿土色
  bund: [176, 156, 110], // 埂顶
  riser: [118, 86, 58], // 田坎
};
const mixRgb = (a, b, t) => [0, 1, 2].map((c) => Math.round(a[c] + (b[c] - a[c]) * t));
const shadeRgb = (c, k) => c.map((v) => Math.round(v * k));

function terraceColor(info, wet) {
  if (info.zone === TERRACE_ZONE.BUND) return TERRACE_COLORS.bund;
  if (info.zone === TERRACE_ZONE.FOOT) return TERRACE_COLORS.riser;
  const k = info.level & 1 ? 0.88 : 1;
  const field = wet ? TERRACE_COLORS.wet : TERRACE_COLORS.dry;
  if (info.zone === TERRACE_ZONE.ARC) return shadeRgb(mixRgb(TERRACE_COLORS.bund, field, info.t), k);
  return shadeRgb(field, k);
}

let terraceSig = ''; // 已装字段的签名：栅格版本 | 有水格数

// 有水格数：与水域内核的有水判定一致（水面高于地表）。内核与栅格尺寸对不上时按无水算。
function countWet(ctx, grid) {
  const w = ctx.water.water;
  if (!w || w.N !== grid.N || !w.surface || w.surface.length !== grid.data.length) return 0;
  let n = 0;
  for (let k = 0; k < grid.data.length; k++) if (w.surface[k] > grid.data[k]) n++;
  return n;
}

// 装梯田着色字段：分区取自地形规格的 classify（与 heightAt 同一个采样器），有水与否取自水域内核。
// 字段数据存格点编号，color(v) 用它查预计算颜色。
function installTerraceField(ctx) {
  const grid = ctx.grid;
  const spec = terrain.spec();
  if (!grid || !spec || !spec.classify) return false;
  const total = grid.data.length;
  const w = ctx.water.water;
  const usable = !!w && w.N === grid.N && !!w.surface && w.surface.length === total;
  const idx = new Float32Array(total);
  const colors = new Array(total);
  let wetCells = 0;
  for (let j = 0; j < grid.N; j++) {
    for (let i = 0; i < grid.N; i++) {
      const k = j * grid.N + i;
      const [x, y] = grid.toWorld(i, j);
      const wet = usable && w.surface[k] > grid.data[k];
      if (wet) wetCells++;
      idx[k] = k;
      colors[k] = terraceColor(spec.classify(x, y), wet);
    }
  }
  const items = [
    [ctx.t('terrain.legend.wet'), TERRACE_COLORS.wet],
    [ctx.t('terrain.legend.dry'), TERRACE_COLORS.dry],
    [ctx.t('terrain.legend.bund'), TERRACE_COLORS.bund],
    [ctx.t('terrain.legend.riser'), TERRACE_COLORS.riser],
  ];
  const stops = [];
  items.forEach(([label, color], n) => {
    stops.push({ t: n / items.length, label, color });
    stops.push({ t: (n + 1) / items.length - 0.001, label: null, color });
  });
  ctx.fields.setField(TERRACE_FIELD, {
    data: idx,
    min: 0,
    max: total - 1,
    color: (v) => colors[Math.round(v)] || TERRACE_COLORS.dry,
    legend: { title: ctx.t('terrain.legend.terrace'), unit: '', stops },
  });
  terraceSig = `${terrain.version()}|${wetCells}`;
  if (state.terrain.coloring === TERRACE_FIELD) ctx.fields.setActiveField(TERRACE_FIELD);
  return true;
}

function updatePondReadouts(ctx) {
  if (!handles.pondWet) return;
  const s = ctx.water.waterStats(ctx.grid);
  handles.pondWet.set(`${s.wetCells} ${ctx.t('unit.cells')}`);
  handles.pondVolume.set(`${s.volume.toFixed(0)} m³`);
}

// 类型没变时的补装：栅格重建过（几何参数变了）或田面干湿变了才重装字段；用户手动改过的着色不动。
function refreshTerrace(ctx) {
  const grid = ctx.grid;
  if (!grid || state.terrain.type !== 'terrace') return;
  if (`${terrain.version()}|${countWet(ctx, grid)}` !== terraceSig) installTerraceField(ctx);
  updatePondReadouts(ctx);
}

// 梯田的着色与泡田水按地形类型同步。
// 切到梯田（setType）时：清掉上一地貌的积水，向能蓄水的田面注泡田水，把着色切到梯田场；切走时着色回到高程。
// 类型没变时只补装字段，用户手动改过的着色（坡度 / 单色 / 高程）保留。
function applyTerrace(ctx, typeChanged) {
  if (!typeChanged) {
    refreshTerrace(ctx);
    return;
  }
  if (state.terrain.type === 'terrace') {
    ctx.water.resetWater();
    ctx.water.fillTo(ctx.grid, TERRACE_PADDLE_M);
    installTerraceField(ctx);
    if (state.terrain.coloring !== TERRACE_FIELD) setState({ terrain: { coloring: TERRACE_FIELD } });
  } else {
    if (state.terrain.coloring === TERRACE_FIELD) setState({ terrain: { coloring: 'elevation' } });
    ctx.fields.clearField(TERRACE_FIELD);
    terraceSig = '';
  }
}

// 把显示值与当前栅格、当前侵蚀层对齐：栅格重建过（数据数组换了）、几何签名变了或显示值尺寸对不上，
// 就按当前这一层重新对齐——重建出来的栅格已经带上目标值，所以显示值直接等于目标值。
function syncErosionLayer(ctx) {
  const grid = ctx.grid;
  if (!grid) return null;
  const total = grid.N * grid.N;
  const key = terrain.geometryKey();
  if (shownData === grid.data && shownKey === key && shownErosion && shownErosion.length === total) return shownErosion;
  shownData = grid.data;
  shownKey = key;
  flowHold = false; // 栅格换了：沿用的河网作废，下一步重算
  shownErosion = new Float32Array(total);
  const e = liveErosion();
  if (e && e.N === grid.N && e.data && e.data.length === total) {
    for (let k = 0; k < total; k++) shownErosion[k] = e.data[k];
  }
  return shownErosion;
}

// 目标值数组：没有这一层（或尺寸对不上）就建一层并登记到 state.terrain.erosion。
// 登记走 ctx.setErosionLayer：不触发栅格重建，栅格由动画按显示值就地改写并重传。
function erosionTarget(ctx) {
  const grid = ctx.grid;
  const total = grid.N * grid.N;
  const e = liveErosion();
  if (e && e.N === grid.N && e.data && e.data.length === total) return e.data;
  const data = new Float32Array(total);
  ctx.setErosionLayer({ key: terrain.geometryKey(), N: grid.N, data });
  return data;
}

// 被下切的沟道在 3D 与 2D 里着上同一种颜色：下切量写在栅格里，但沟道只有一格宽，
// 不着色的话在整幅地形上几乎看不出哪里被切过。取显示值（动画期间跟着逐步长出来），没有显示值时取侵蚀层。
// 沟道只有一格宽（约 30 m），整幅地形上不到 3 像素：把紧邻的一圈格点也带上，下切的沟道才看得清。
// 这一圈只着色，不改高程。
function applyErosionTint(ctx) {
  const grid = ctx.grid;
  const e = liveErosion();
  const N = grid.N;
  const layer = e && e.N === N && e.data && e.data.length === N * N ? e.data : null;
  const src = shownErosion && shownErosion.length === N * N ? shownErosion : layer;
  if (!src) {
    ctx.overlays.highlight(null, null);
    return;
  }
  const cut = new Uint8Array(N * N);
  let any = 0;
  for (let k = 0; k < cut.length; k++) {
    if (src[k] > EROSION_TINT_MIN_M) {
      cut[k] = 1;
      any = 1;
    }
  }
  if (!any) {
    ctx.overlays.highlight(null, null);
    return;
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      let on = cut[j * N + i];
      for (let dj = -1; dj <= 1 && !on; dj++) {
        const jj = j + dj;
        if (jj < 0 || jj >= N) continue;
        for (let di = -1; di <= 1 && !on; di++) {
          const ii = i + di;
          if (ii < 0 || ii >= N) continue;
          if (cut[jj * N + ii]) on = 1;
        }
      }
      if (on) mask[j * N + i] = 1;
    }
  }
  ctx.overlays.highlight(mask, EROSION_TINT, null, null, { outline: false });
}

// 推进一步：目标值 += 本步下切量（单格封顶），显示值由动画追上去。
// 本步下切量按当前栅格的河网算；河网显示与读数在动画结束后补算一次，连续侵蚀期间按 A5 的节流刷新。
function erodeOneStep(ctx) {
  const grid = ctx.grid;
  if (!grid) return;
  syncErosionLayer(ctx);
  const sp = getFlow(ctx).sp;
  const drop = erodeStep(grid, sp, { kStep: ERODE_KSTEP, maxDrop: ERODE_MAX_DROP });
  const target = erosionTarget(ctx);
  lastStepMax = advanceErosion(target, drop, MAX_INCISION_M);
  const running = animFrame !== 0;
  startErosionAnim(ctx);
  if (running) requestFlow(ctx); // 动画期间又来一步：连续侵蚀，河网与读数按节流刷新
}

// 动画期间再次单击：目标值再前进一步，显示值接着逼近，不打断动画。
function startErosionAnim(ctx) {
  if (animFrame) return;
  animCtx = ctx;
  animLast = performance.now();
  flowHold = true; // 连续侵蚀期间河网沿用这一份，结束后补算
  ctx.beginStream({ lines: true }); // 动画期间只重传 3D 网格与着色；等高线与剖面照常跟着走
  animFrame = requestAnimationFrame(erosionFrame);
}

function erosionFrame(now) {
  animFrame = 0;
  const ctx = animCtx;
  const grid = ctx ? ctx.grid : null;
  const e = liveErosion();
  const target = e ? e.data : null;
  if (!ctx || !grid || !shownErosion || grid.data !== shownData || !target || target.length !== shownErosion.length) {
    // 栅格重建过或侵蚀层没了：动画作废，下次按新栅格重新对齐
    shownErosion = null;
    shownData = null;
    animCtx = null;
    flowHold = false;
    if (ctx) ctx.endStream();
    return;
  }
  const dt = Math.min(100, Math.max(0, now - animLast));
  animLast = now;
  const k = 1 - Math.exp(-dt / ERODE_TAU_MS);
  const res = approachErosion(grid.data, shownErosion, target, k, Math.max(1e-3, ERODE_SNAP * lastStepMax));
  ctx.touchTerrain(); // 每帧把显示值写回栅格并重传：3D 网格、等高线、剖面同步过渡
  // 下切着色跟着显示值长出来（按最小间隔刷新，走完时再刷一次）
  if (res.done || now - tintAt >= TINT_EVERY_MS) {
    tintAt = now;
    applyErosionTint(ctx);
  }
  if (res.done) {
    animCtx = null;
    flowHold = false;
    ctx.endStream(); // 结束后整体补刷一次：等高线、2D、剖面、图例、叠加层
    if (current === ctx) requestFlow(ctx, true); // 河网与读数在动画结束后补算一次
    return;
  }
  animFrame = requestAnimationFrame(erosionFrame);
}

// 「重置侵蚀」：立即把目标值与显示值清零，不走动画
function resetErosion() {
  stopHold();
  if (!state.terrain.erosion) return;
  stopErosionAnim();
  shownErosion = null;
  shownData = null;
  shownKey = '';
  flowHold = false;
  erosionCleared = true;
  setState({ terrain: { erosion: null } }); // 外壳按「无下切」重建栅格
  if (current) applyErosionTint(current); // 下切着色跟着清掉
}

// 长按连续侵蚀：按下后每 120 ms 把目标值再前进一步；松开、移出、取消时停止追加
function startHold(ctx) {
  stopHold();
  holdFired = false;
  holdTimer = setInterval(() => {
    holdFired = true;
    erodeOneStep(ctx);
  }, HOLD_STEP_MS);
}

function stopHold() {
  if (holdTimer) {
    clearInterval(holdTimer);
    holdTimer = 0;
  }
}

function stopErosionAnim() {
  if (animFrame) {
    cancelAnimationFrame(animFrame);
    animFrame = 0;
  }
  const ctx = animCtx;
  animCtx = null;
  flowHold = false;
  if (ctx) ctx.endStream();
}

// ---------------------------------------------------------------- 读数
// 沙丘读数：显示高度 / 实际丘高 / 显示比例一行写全，另给丘心间距、坡角、纸面比例尺与公里格网间距。
function updateDuneReadouts(ctx) {
  if (!handles.duneScale) return;
  const tn = state.terrain;
  const spec = terrain.spec();
  const show = spec ? duneShowValue(tn.duneShow) : DUNE.SHOW_DEFAULT;
  const real = spec ? duneRealValue(tn.duneA) : DUNE.A_DEFAULT;
  const k = duneScale(show, real);
  handles.duneScale.set(`${k.toFixed(2)}×（${show.toFixed(0)} m ÷ ${real.toFixed(0)} m）`);
  handles.duneSpacing.set(`${duneSpacingM(show, real).toFixed(0)} m`);
  handles.duneSlope.set(`${DUNE.ALPHA_W_DEG}° / ${DUNE.ALPHA_L_DEG}°`);
  const mpu = duneMetersPerUnit(show, real);
  handles.duneSheet.set(`1:${Math.round(sheetSpec(state.view.sheet, mpu).scaleDenom)}`);
  handles.duneKmStep.set(`${(spec && spec.kmStepM) || 1000} m`);
}

function updateReadouts(ctx) {
  const grid = ctx.grid;
  if (!grid || !handles.azimuth) return;
  const { a, b } = state.ui.ab;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) * (grid.metersPerUnit || ctx.WORLD.METERS_PER_UNIT); // 按该地貌的每单位米数换算
  // 高程标注按基准换算：沙丘地貌标相对沙床的净高，其余地貌基准为 0 即绝对高程
  const spec = terrain.spec();
  const datum = spec && Number.isFinite(spec.datumM) ? spec.datumM : 0;
  let az = (Math.atan2(dx, dy) * 180) / Math.PI; // 正北为 0°，顺时针
  if (az < 0) az += 360;
  if (az > 180) az -= 180; // 线段没有方向，报 0–180°
  handles.azimuth.set(`${az.toFixed(0)}°`);
  handles.posA.set(`x ${(((a[0] + 1) / 2) * 100).toFixed(0)}% · y ${(((a[1] + 1) / 2) * 100).toFixed(0)}%`);
  handles.posB.set(`x ${(((b[0] + 1) / 2) * 100).toFixed(0)}% · y ${(((b[1] + 1) / 2) * 100).toFixed(0)}%`);
  handles.length.set(`${len.toFixed(0)} m`);
  const line = sampleLine(grid, a, b);
  let hmax = -Infinity;
  let hmin = Infinity;
  let imax = 0;
  let dmax = 0;
  for (let k = 0; k < line.n; k++) {
    const v = line.h[k];
    if (v > hmax) {
      hmax = v;
      imax = k;
    }
    if (v < hmin) hmin = v;
    if (k > 0) {
      const d = Math.abs(v - line.h[k - 1]) / Math.max(line.dist[k] - line.dist[k - 1], 1e-6);
      if (d > dmax) dmax = d;
    }
  }
  handles.pmax.set(
    ctx
      .t('terrain.readout.peak')
      .replace('{h}', (hmax - datum).toFixed(0))
      .replace('{d}', line.dist[imax].toFixed(0)),
  );
  handles.pmin.set(`${(hmin - datum).toFixed(0)} m`);
  handles.pslope.set(`${((Math.atan(dmax) * 180) / Math.PI).toFixed(1)}°`);
}

function setHint(ctx) {
  const tn = state.terrain;
  if (tn.type === 'dune') ctx.hint.set(ctx.t('terrain.hint.dune'));
  else if (state.flow.show) ctx.hint.set(ctx.t('terrain.hint.flow'));
  else ctx.hint.set(ctx.t('terrain.hint.default'));
}

// ---------------------------------------------------------------- 面板
function rebuildPanel(ctx) {
  const { panel, t } = ctx;
  panel.clear(); // 换地形类型时整块重画：沙丘专属控件与说明文字只在该类型下出现
  const tn = state.terrain;
  const isDune = tn.type === 'dune';
  const isTerrace = tn.type === 'terrace';
  handles = {};
  shownType = tn.type;

  // 三个过程分组排在模块内容的最前面（紧跟面板顶上的入口按键）：点按键展开后参数就在按键下面，不用滚动去找

  // 「侵蚀一步」是主操作：挂到面板最顶上的主操作条里（与泥石流同口径），分组默认收起时也一眼能找到。
  // 单击推进一步（目标值 +1 步，显示值约 1 s 追上）；按住不放每 120 ms 再推进一步。
  // 长按已经追加过步骤时，松手后 1 秒内触发的 click 视为长按的收尾，不再重复推进一步。
  function stepButton() {
    return {
      label: t('terrain.flow.step'),
      primary: true,
      onClick: () => {
        if (holdFired && performance.now() - lastReleaseAt < 1000) {
          holdFired = false;
          return;
        }
        erodeOneStep(ctx);
      },
      onPress: () => startHold(ctx),
      onRelease: () => {
        lastReleaseAt = performance.now();
        stopHold();
      },
    };
  }

  // 降水
  const rainSec = panel.section(t('terrain.sec.rain'), { key: 'terrain.rain' });
  handles.rain = panel.slider({
    label: t('terrain.rain.intensity'),
    min: 0,
    max: RAIN_MAX,
    step: 1,
    value: state.weather.rain,
    unit: 'mm/d',
    onInput: (v) => setState({ weather: { rain: v } }),
  });
  handles.rainWet = panel.readout({ label: t('terrain.rain.wet'), value: '—' });
  handles.rainVolume = panel.readout({ label: t('terrain.rain.volume'), value: '—' });
  panel.button({ label: t('terrain.rain.infiltrate'), primary: true, onClick: startInfiltrate });
  panel.text(t('terrain.rain.note'));

  // 流水侵蚀
  const flowSec = panel.section(t('terrain.sec.flow'), { key: 'terrain.flow' });
  handles.flowShow = panel.checkbox({
    label: t('terrain.flow.show'),
    value: state.flow.show,
    onChange: (v) => setState({ flow: { show: v } }),
  });
  handles.flowThreshold = panel.slider({
    label: t('terrain.flow.threshold'),
    min: 20,
    max: 400,
    step: 10,
    value: state.flow.threshold,
    unit: t('unit.cells'),
    onInput: (v) => setState({ flow: { threshold: v } }),
  });
  handles.flowColoring = panel.select({
    label: t('terrain.flow.coloring'),
    options: [
      { value: 'none', label: t('terrain.flow.coloring.none') },
      { value: 'acc', label: t('terrain.flow.coloring.acc') },
      { value: 'omega', label: t('terrain.flow.coloring.omega') },
    ],
    value: state.flow.coloring,
    onChange: (v) => setState({ flow: { coloring: v } }),
  });
  // 「侵蚀一步」在面板顶上的主操作条里（见 stepButton）；分组里只留「重置侵蚀」
  panel.button({ label: t('terrain.flow.reset'), onClick: () => resetErosion() });
  handles.flowLength = panel.readout({ label: t('terrain.flow.length'), value: '—' });
  handles.flowArea = panel.readout({ label: t('terrain.flow.area'), value: '—' });
  handles.flowDrop = panel.readout({ label: t('terrain.flow.drop'), value: '0.0 m' });
  panel.text(t('terrain.flow.note'));

  // 风沙侵蚀（任何地貌下都有这一组）：沙丘地貌下风向同时决定沙脊走向；其余地貌只改尘埃粒子的飘移方向，不动地形几何
  const windSec = panel.section(t('terrain.sec.wind'), { key: 'terrain.wind' });
  handles.windDir = panel.slider({
    label: t('terrain.wind.dir'),
    min: 0,
    max: 360,
    step: 1,
    value: isDune ? tn.windDeg : state.weather.windDirDeg,
    unit: '°',
    // 沙丘走向与尘埃粒子共用同一个风向；气象沙盘里的风向滑块也会改到这里
    onInput: (v) => setState(isDune ? { terrain: { windDeg: v }, weather: { windDirDeg: v } } : { weather: { windDirDeg: v } }),
  });
  handles.windSpeed = panel.slider({
    label: t('terrain.wind.speed'),
    min: 0,
    max: 30,
    step: 0.5,
    value: state.weather.windSpeed,
    unit: 'm/s',
    onInput: (v) => setState({ weather: { windSpeed: v } }),
  });
  handles.dust = panel.slider({
    label: t('terrain.wind.dust'),
    min: 0,
    max: 1,
    step: 0.05,
    value: state.view.dust,
    unit: '',
    onInput: (v) => setState({ view: { dust: v } }),
  });
  panel.text(t(isDune ? 'terrain.wind.note' : 'terrain.wind.note.plain'));

  // 入口按键：排在面板最顶上的主操作条里
  buildEntries(ctx, { rain: rainSec, flow: flowSec, wind: windSec });
  // 主操作「侵蚀一步」与入口按键并排挂在主操作条里
  if (ctx.actions) panel.inSection({ el: ctx.actions, body: ctx.actions }, () => panel.button(stepButton()));

  // 地形
  const land = panel.section(t('terrain.sec.land'), { key: 'terrain.land', defaultOpen: true });
  handles.typeSel = panel.select({
    label: t('terrain.type'),
    options: ALL_TYPES.map((d) => ({
      value: d.id,
      label: d.order >= 100 ? t('terrain.type.presetPrefix') + t(`terrain.name.${d.id}`) : t(`terrain.name.${d.id}`),
    })),
    value: tn.type,
    onChange: (v) => terrain.setType(v),
  });
  if (isDune) {
    handles.duneKind = panel.select({
      label: t('terrain.duneKind'),
      options: DUNE_KINDS.map((k) => ({ value: k.id, label: t(`terrain.duneKind.${k.id}`) })),
      value: tn.duneKind,
      onChange: (v) => setState({ terrain: { duneKind: v } }),
    });
    handles.duneA = panel.slider({
      label: t('terrain.duneA'),
      min: DUNE.A_MIN,
      max: DUNE.A_MAX,
      step: 1,
      value: tn.duneA,
      unit: 'm',
      onInput: (v) => setState({ terrain: { duneA: v } }),
    });
    handles.duneShow = panel.slider({
      label: t('terrain.duneShow'),
      min: DUNE.SHOW_MIN,
      max: DUNE.SHOW_MAX,
      step: 1,
      value: tn.duneShow,
      unit: 'm',
      onInput: (v) => setState({ terrain: { duneShow: v } }),
    });
    handles.duneScale = panel.readout({ label: t('terrain.dune.scale'), value: '—' });
    handles.duneSpacing = panel.readout({ label: t('terrain.dune.spacing'), value: '—' });
    handles.duneSlope = panel.readout({ label: t('terrain.dune.slopes'), value: '—' });
    handles.duneSheet = panel.readout({ label: t('terrain.dune.sheet'), value: '—' });
    handles.duneKmStep = panel.readout({ label: t('terrain.dune.kmStep'), value: '—' });
    panel.text(t('terrain.dune.note'));
  }
  handles.relief = panel.slider({
    label: t('terrain.relief'),
    min: 0.2,
    max: 3,
    step: 0.05,
    value: tn.heightScale,
    unit: '×',
    onInput: (v) => setState({ terrain: { heightScale: v } }),
  });
  handles.detail = panel.slider({
    label: t('terrain.detail'),
    min: 0.25,
    max: 2,
    step: 0.25,
    value: tn.detail,
    unit: '×',
    onInput: (v) => setState({ terrain: { detail: v } }),
  });
  handles.seed = panel.readout({ label: t('terrain.seed'), value: tn.seed });
  // 随机再造走外壳的防护入口：有塑造改动时第一次点只上膛，再点一次才真的换种子（外壳没有这个入口时照旧直接换）
  panel.button({ label: t('terrain.random'), onClick: (btn) => (ctx.requestRandom ? ctx.requestRandom(btn) : terrain.randomSeed()) });
  handles.ve = panel.slider({
    label: t('terrain.ve'),
    min: 0.02,
    max: 3,
    step: 0.01,
    value: tn.ve,
    unit: '×',
    onInput: (v) => setState({ terrain: { ve: v } }),
  });
  panel.text(t(`terrain.desc.${tn.type}`));
  void land;

  // 泡田蓄水（只在梯田地貌下出现）：读数由水域内核给，进入模块、栅格重建与每次降雨后刷新
  if (isTerrace) {
    panel.section(t('terrain.sec.pond'), { key: 'terrain.pond' });
    handles.pondWet = panel.readout({ label: t('terrain.pond.wet'), value: '—' });
    handles.pondVolume = panel.readout({ label: t('terrain.pond.volume'), value: '—' });
    panel.text(t('terrain.pond.note'));
  }

  // 公式与出处：只写当前地貌的构造公式与合成说明；没有专属公式的地貌只显示合成说明
  panel.section(t('terrain.sec.note'), { key: 'terrain.note' });
  const noteKey = `terrain.note.${tn.type}`;
  const note = t(noteKey);
  if (note !== noteKey) panel.text(note);
  panel.text(t('terrain.note.synthetic'));

  // 等高线（档位与滑块范围按地貌给，见 CONTOUR_PRESETS / CONTOUR_RANGE）
  const csec = panel.section(t('terrain.sec.contour'), { key: 'terrain.contour' });
  const chips = CONTOUR_PRESETS[tn.type] || CONTOUR_PRESETS.other;
  const base = CONTOUR_RANGE[tn.type] || CONTOUR_RANGE.other;
  // 用户手动设的等高距可能落在当前地貌的档位范围之外（例如沙丘下设了 5 m 后切到高山）：滑块范围把当前值包进去，显示与 state 不脱节
  const range = { step: Math.min(base.step, Math.min(base.min, state.contour.interval)), min: Math.min(base.min, state.contour.interval), max: Math.max(base.max, state.contour.interval) };
  handles.intervalChips = chipRow(
    csec.body,
    chips.map((v) => ({ value: v, label: `${v} m` })),
    (v) => setState({ contour: { interval: v, userSet: true } }),
  );
  handles.intervalChips.set(state.contour.interval);
  handles.interval = panel.slider({
    label: t('terrain.contour.interval'),
    min: range.min,
    max: range.max,
    step: range.step,
    value: state.contour.interval,
    unit: 'm',
    onInput: (v) => setState({ contour: { interval: v, userSet: true } }),
  });
  handles.half = panel.checkbox({
    label: t('terrain.contour.half'),
    value: state.contour.half,
    onChange: (v) => setState({ contour: { half: v } }),
  });
  handles.indexLabels = panel.checkbox({
    label: t('terrain.contour.indexLabels'),
    value: state.contour.indexLabels,
    onChange: (v) => setState({ contour: { indexLabels: v } }),
  });
  handles.slopeTicks = panel.checkbox({
    label: t('terrain.contour.slopeTicks'),
    value: state.contour.slopeTicks,
    onChange: (v) => setState({ contour: { slopeTicks: v } }),
  });
  panel.text(t('terrain.contour.note'));

  // 剖面
  const psec = panel.section(t('terrain.sec.profile'), { key: 'terrain.profile' });
  handles.azimuth = panel.readout({ label: t('terrain.profile.azimuth'), value: '—' });
  handles.posA = panel.readout({ label: t('terrain.profile.posA'), value: '—' });
  handles.posB = panel.readout({ label: t('terrain.profile.posB'), value: '—' });
  handles.length = panel.readout({ label: t('terrain.profile.length'), value: '—' });
  handles.pmax = panel.readout({ label: t('terrain.profile.max'), value: '—' });
  handles.pmin = panel.readout({ label: t('terrain.profile.min'), value: '—' });
  handles.pslope = panel.readout({ label: t('terrain.profile.slope'), value: '—' });
  chipRow(
    psec.body,
    [
      { value: 'ew', label: t('terrain.profile.ew') },
      { value: 'ns', label: t('terrain.profile.ns') },
      { value: 'diag', label: t('terrain.profile.diag') },
      { value: 'peak', label: t('terrain.profile.peak') },
    ],
    (v) => setProfilePreset(v, ctx),
  );
  handles.cut = panel.checkbox({
    label: t('terrain.profile.cut'),
    value: state.profile.cutPlane,
    onChange: (v) => setState({ profile: { cutPlane: v } }),
  });
  panel.text(t('terrain.profile.note'));

  // 标注
  panel.section(t('terrain.sec.marks'), { key: 'terrain.marks' });
  handles.parts = panel.checkbox({
    label: t('terrain.marks.parts'),
    value: state.marks.partLabels,
    onChange: (v) => setState({ marks: { partLabels: v } }),
  });
  panel.text(t('terrain.marks.note'));
}

// 各地貌的自动等高距：沙丘丘高只有 20–30 m，用 5 m；喀斯特的溶沟深 18–26 m、石芽 2–8 m，用 10 m 才看得出坡面沟槽；
// 海岸的沙滩只有 0–4 m、海崖 20–40 m，用 10 m；平原的天然堤高 6 m、泛滥盆地与古河道 4.5–5 m，用 5 m；
// 梯田的台阶高 20 m，用 20 m 时每级田面内缘正好一条等高线；其余 100 m。
// 切地貌时自动落档；用户手动设过等高距（contour.userSet）之后不再覆盖。
const AUTO_CONTOUR = { dune: 5, karst: 10, coast: 10, plain: 5, terrace: 20 };
function fitContourToType(prevType) {
  if (state.contour.userSet) return;
  const type = state.terrain.type;
  const want = AUTO_CONTOUR[type] || 100;
  if (state.contour.interval !== want && (AUTO_CONTOUR[type] || AUTO_CONTOUR[prevType])) setState({ contour: { interval: want } });
}

function syncTerrainControls() {
  const tn = state.terrain;
  if (handles.typeSel) handles.typeSel.set(tn.type);
  if (handles.duneKind) handles.duneKind.set(tn.duneKind);
  if (handles.duneA) handles.duneA.set(tn.duneA);
  if (handles.duneShow) handles.duneShow.set(tn.duneShow);
  if (handles.relief) handles.relief.set(tn.heightScale);
  if (handles.detail) handles.detail.set(tn.detail);
  if (handles.seed) handles.seed.set(tn.seed);
  if (handles.ve) handles.ve.set(tn.ve);
  syncWindControls();
}

// 风沙侵蚀分组：风向在沙丘地貌下读地形参数（沙脊走向），其余地貌读共享的风向（只管尘埃粒子）
function syncWindControls() {
  if (!handles.windDir) return;
  handles.windDir.set(state.terrain.type === 'dune' ? state.terrain.windDeg : state.weather.windDirDeg);
  handles.windSpeed.set(state.weather.windSpeed);
  handles.dust.set(state.view.dust);
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  ensureState();
  const typeChanged = state.terrain.type !== shownType; // 在别的模块里换过地形类型时为 true
  rebuildPanel(ctx);
  fitContourToType(null);
  syncErosionLayer(ctx); // 离开期间栅格可能重建过：显示值按当前栅格与侵蚀层对齐
  // 梯田：进入模块时把田面补到泡田水深（类型刚切过来时由 applyTerrace 负责注水）
  if (!typeChanged && state.terrain.type === 'terrace') ctx.water.fillTo(ctx.grid, TERRACE_PADDLE_M);
  applyTerrace(ctx, typeChanged);
  applyContours(ctx);
  applyMarks(ctx);
  flowShown = state.flow.show;
  flowColoring = state.flow.coloring;
  flowShownThreshold = state.flow.threshold; // 进来时直接按滑块值显示，不走过渡
  lastFlowAt = performance.now();
  applyFlow(ctx);
  applyErosionTint(ctx); // 离开期间外壳清过叠加层：下切着色按当前侵蚀层补上
  applyRain(ctx);
  updateReadouts(ctx);
  updateDuneReadouts(ctx);
  updateRainReadouts(ctx);
  setHint(ctx);
}

function onLeave() {
  if (flowTimer) clearTimeout(flowTimer);
  flowTimer = 0;
  stopFlowTween(); // 阈值过渡动画不留到别的模块里
  stopHold(); // 长按的定时器不留到别的模块里
  stopInfiltrate(); // 下渗的定时器同理
  rainSig = ''; // 叠加层由外壳在切模块时清掉：下次进来按当前雨强重画
  current = null;
  handles = {};
}

// 外壳每加一次雨水后调用：田面干湿变了就重装梯田着色，积水读数跟着刷新
function onWater() {
  if (!current) return;
  refreshTerrace(current);
  updateRainReadouts(current);
}

function onState(keys) {
  const ctx = current;
  if (!ctx) return;
  if (keys.includes('terrain')) {
    const typeChanged = state.terrain.type !== shownType;
    if (typeChanged) {
      const prev = shownType;
      rebuildPanel(ctx);
      fitContourToType(prev);
    } else syncTerrainControls();
    applyTerrace(ctx, typeChanged);
    applyMarks(ctx);
    requestFlow(ctx, typeChanged); // 拖几何滑块时节流，换地形类型时立即算
    updateReadouts(ctx);
    updateDuneReadouts(ctx);
    setHint(ctx);
    // 几何参数变了：旧下切量不适用（本次重建已按「无下切」出栅格），清零并写提示
    const e = state.terrain.erosion;
    if (e && e.key !== terrain.geometryKey()) {
      erosionCleared = true;
      setState({ terrain: { erosion: null } });
    }
    applyErosionTint(ctx); // 栅格重建过：下切着色按当前栅格与侵蚀层重新对齐
  }
  if (keys.includes('contour')) {
    applyContours(ctx);
    if (handles.interval) handles.interval.set(state.contour.interval);
    if (handles.intervalChips) handles.intervalChips.set(state.contour.interval);
  }
  if (keys.includes('profile')) applyContours(ctx);
  if (keys.includes('marks')) applyMarks(ctx);
  if (keys.includes('flow')) {
    // 开关与着色方式立即生效；阈值变了走过渡动画：画面上的阈值从当前值缓动到新值，河网沿沟道逐段出现或消失
    const f = state.flow;
    const displayChanged = f.show !== flowShown || f.coloring !== flowColoring;
    flowShown = f.show;
    flowColoring = f.coloring;
    if (displayChanged) {
      stopFlowTween();
      flowShownThreshold = f.threshold;
      requestFlow(ctx, true);
    } else if (f.threshold !== flowShownThreshold) {
      if (f.show || f.coloring !== 'none') startFlowTween(ctx, f.threshold);
      else {
        // 河网不在画面上：不用过渡，按节流补算读数
        stopFlowTween();
        flowShownThreshold = f.threshold;
        requestFlow(ctx);
      }
    } else requestFlow(ctx);
    setHint(ctx);
  }
  if (keys.includes('ui')) updateReadouts(ctx);
  if (keys.includes('weather')) {
    syncWindControls();
    applyRain(ctx);
    if (handles.rain) handles.rain.set(state.weather.rain);
  }
  if (keys.includes('view')) syncWindControls();
  if (erosionCleared) {
    erosionCleared = false;
    ctx.hint.set(ctx.t('terrain.hint.erosionReset'));
  }
}

// ---------------------------------------------------------------- 登记
export function registerTerrainModule() {
  registerMessages(MODULE_ID, dict);
  ensureState();
  for (const d of ALL_TYPES) {
    registerTerrainType({
      id: d.id,
      name: d.name,
      order: d.order,
      inBar: d.order < 100, // 7 种地貌进顶栏，7 个部位预设只在面板下拉里
      defaults: {
        seed: d.seed,
        heightScale: 1,
        detail: 1,
        duneKind: 'barchan',
        windDeg: 0,
        duneA: DUNE.A_DEFAULT,
        duneShow: DUNE.SHOW_DEFAULT,
      },
      build: (params) => buildTerrain(d.id, params, liveErosion()),
    });
  }
  if (!terrain.current()) terrain.setType(LANDFORMS[0].id); // 启动时落在第一种地貌上
  registerModule({
    id: MODULE_ID,
    group: 'terrain',
    name: '地形与等高线',
    onEnter,
    onLeave,
    onState,
    onWater,
  });
}

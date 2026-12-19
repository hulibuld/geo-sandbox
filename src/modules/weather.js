// weather.js —— 05 气象沙盘的外壳接入：参数面板、温度场着色、雨粒子、风箭头、降水云团与雾、
// 降水蓄水与下渗、读数、温度-海拔曲线、公式与出处。
// import 时不碰 DOM，所有 DOM 操作都在 onEnter 里。
import { state, setState } from '../core.js';
import { registerModule, registerMessages } from '../shell/index.js';
import {
  RAIN_MAX,
  INFILTRATE_STEP,
  INFILTRATE_TICK_MS,
  TEMP_STOPS,
  tempColor,
  computeFields,
  weatherStats,
  summitTemp,
  parcelTemp,
  foehnCapElevation,
  rainParticleCount,
  fogWithRain,
} from './weather.core.js';
import { dict } from './weather.i18n.js';

const MODULE_ID = 'weather';
const FIELD = 'weather';
const RAIN_PARTICLES_MAX = 5000; // 雨强 100 mm/d 时的雨粒子数（叠加层上限 6000）
const RAIN_SPEED = 1.2; // 雨丝下落速度（世界单位/秒）
const CHART_H = 210; // 温度-海拔曲线画布高度（CSS 像素）

let current = null; // 当前 ctx
let handles = {}; // 面板控件句柄
let last = null; // 最近一次计算 { grid, f, stats }
let chartCanvas = null; // 温度-海拔曲线画布
let infTimer = 0; // 下渗定时器
let windSig = ''; // 上一次交给叠加层的风箭头签名
let rainSig = ''; // 上一次交给叠加层的雨粒子签名
let familyCache = '';

function fontFamily() {
  if (!familyCache) familyCache = window.getComputedStyle(document.body).fontFamily || 'sans-serif';
  return familyCache;
}

function setFont(c2, px, weight) {
  const fs = current.theme.fontScale();
  c2.font = `${weight || 400} ${(px * fs).toFixed(1)}px ${fontFamily()}`;
}

// 1-2-5 序列里不小于 x 的步长；非有限值返回 1
function niceStep(x) {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  const f = x / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// ---------------------------------------------------------------- 风向
// 沙丘地貌的沙脊走向与尘埃粒子共用同一个风向：沙丘地貌下把风向一并写进地形参数
function setWindDir(v) {
  if (state.terrain.type === 'dune') setState({ weather: { windDirDeg: v }, terrain: { windDeg: v } });
  else setState({ weather: { windDirDeg: v } });
}

// 「恢复初始」：把气象参数分组里的四个滑块拨回初始值；沙丘地貌下风向与地形的沙脊走向是同一个值，一并拨回
function resetParams() {
  const w = { rain: 0, t0: 20, windDirDeg: 0, windSpeed: 5 };
  if (state.terrain.type === 'dune') setState({ weather: w, terrain: { windDeg: 0 } });
  else setState({ weather: w });
}

// ---------------------------------------------------------------- 温度场着色
function installField(ctx, f, stats) {
  const lo = stats.tempMin;
  const hi = stats.tempMax;
  ctx.fields.setField(FIELD, {
    data: f.temp,
    min: lo,
    max: hi,
    color: (v, t) => tempColor(t),
    legend: {
      title: ctx.t('weather.legend'),
      unit: '℃',
      stops: TEMP_STOPS.map(([t, c]) => ({ t, label: (lo + (hi - lo) * t).toFixed(1), color: c })),
    },
  });
  ctx.fields.setActiveField(FIELD);
}

// ---------------------------------------------------------------- 叠加层与视口
function applyOverlays(ctx, grid, f) {
  const w = state.weather;
  const ws = `${w.windDirDeg}|${w.windSpeed}`;
  if (ws !== windSig) {
    windSig = ws;
    ctx.overlays.windArrows({ dirDeg: w.windDirDeg, speed: w.windSpeed });
  }
  const count = rainParticleCount(w.rain, RAIN_PARTICLES_MAX);
  const rs = `${count}|${w.windDirDeg}|${grid.N}`;
  if (rs !== rainSig) {
    rainSig = rs;
    if (count > 0) ctx.overlays.rain({ count, dirDeg: w.windDirDeg, speed: RAIN_SPEED, density: f.mult });
    else ctx.overlays.clearRain();
    if (ctx.webgl) ctx.viewport3d.setCloudField(count > 0 ? f.cloud : null);
  }
  // 外壳在 state.view.fog 变化时会自己把雾复位成设置值，这里按雨强重设
  ctx.viewport3d.setFog(fogWithRain(state.view.fog, w.rain));
}

// ---------------------------------------------------------------- 蓄水与下渗
// 降水蓄水由外壳按共享雨强驱动（任何模块里拉高降雨都会积水）；外壳每加一次水后调 onWater，这里只刷新积水读数。
function stopInfiltrate() {
  if (infTimer) clearInterval(infTimer);
  infTimer = 0;
}

// 点一次「下渗」：反复下渗直到没有积水；下渗期间下雨的话，雨水会继续补进来
function startInfiltrate() {
  if (!current || infTimer) return;
  infTimer = setInterval(() => {
    if (!current) {
      stopInfiltrate();
      return;
    }
    const more = current.water.infiltrate(INFILTRATE_STEP);
    updateWaterReadouts(current);
    if (!more) stopInfiltrate();
  }, INFILTRATE_TICK_MS);
}

function updateWaterReadouts(ctx) {
  if (!handles.rWet) return;
  const s = ctx.water.waterStats(ctx.grid);
  handles.rWet.set(ctx.t('weather.read.cells').replace('{n}', s.wetCells));
  handles.rArea.set(ctx.t('weather.read.areaVal').replace('{v}', (s.areaM2 / 1e4).toFixed(2)));
  handles.rDepth.set(`${s.meanDepth.toFixed(2)} / ${s.maxDepth.toFixed(2)} m`);
  handles.rVolume.set(`${s.volume.toFixed(0)} m³`);
}

// ---------------------------------------------------------------- 读数
function updateReadouts(ctx) {
  if (!handles.rWindward || !last) return;
  const s = last.stats;
  const w = state.weather;
  const total = s.windward + s.leeward + s.transition || 1;
  const pct = (n) => `${((n / total) * 100).toFixed(0)}%`;
  handles.t0.set(w.t0);
  if (handles.rain) handles.rain.set(w.rain);
  if (handles.rRain) handles.rRain.set(w.rain);
  handles.windDir.set(w.windDirDeg);
  handles.windSpeed.set(w.windSpeed);
  handles.rWindward.set(ctx.t('weather.read.cellsPct').replace('{n}', s.windward).replace('{p}', pct(s.windward)));
  handles.rLeeward.set(ctx.t('weather.read.cellsPct').replace('{n}', s.leeward).replace('{p}', pct(s.leeward)));
  handles.rTransition.set(ctx.t('weather.read.cellsPct').replace('{n}', s.transition).replace('{p}', pct(s.transition)));
  handles.rPrecipW.set(`${s.meanPrecipWindward.toFixed(1)} mm/d`);
  handles.rPrecipL.set(`${s.meanPrecipLeeward.toFixed(1)} mm/d`);
  handles.rSummit.set(`${s.summitH.toFixed(0)} m · ${s.summitT.toFixed(1)} ℃`);
  handles.rLowest.set(`${s.lowestH.toFixed(0)} m · ${s.lowestT.toFixed(1)} ℃`);
  handles.rDelta.set(`+${s.maxDelta.toFixed(1)} ℃`);
}

// ---------------------------------------------------------------- 温度-海拔曲线
// 两条在山顶相接的直线：迎风湿绝热 5.5℃/km、背风干绝热 9.8℃/km
function drawChart() {
  if (!chartCanvas || !current || !last) return;
  const ctx = current;
  chartCanvas.requestDraw((c2, w, h) => {
    const th = ctx.theme;
    const fs = th.fontScale();
    const t = ctx.t;
    const grid = last.grid;
    const t0 = state.weather.t0;
    const left = 42 * fs;
    const right = 12;
    const top = 46 * fs;
    const bottom = 30 * fs;
    const pw = Math.max(40, w - left - right);
    const ph = Math.max(40, h - top - bottom);
    const hLo = grid.min;
    const hHi = grid.max;
    const tSummit = summitTemp(grid, t0);
    const tWindLo = parcelTemp(grid, t0, hLo, 'windward');
    const tLeeLo = parcelTemp(grid, t0, hLo, 'lee');
    const span = Math.max(tLeeLo - tSummit, 1);
    const yMin = tSummit - span * 0.1;
    const yMax = tLeeLo + span * 0.1;
    const xOf = (hm) => left + ((hm - hLo) / (hHi - hLo || 1)) * pw;
    const yOf = (tc) => top + ((yMax - tc) / (yMax - yMin)) * ph;

    c2.textBaseline = 'alphabetic';
    c2.lineWidth = 1;
    setFont(c2, 10);
    // 网格与刻度（循环带上限，范围由数据决定）
    const xStep = niceStep((hHi - hLo) / 5);
    c2.textAlign = 'center';
    let guard = 0;
    for (let v = Math.ceil(hLo / xStep) * xStep; v <= hHi + 1e-9 && guard < 40; v += xStep, guard++) {
      const xx = Math.round(xOf(v)) + 0.5;
      c2.strokeStyle = th.get('grid');
      c2.beginPath();
      c2.moveTo(xx, top);
      c2.lineTo(xx, top + ph);
      c2.stroke();
      c2.fillStyle = th.get('muted');
      c2.fillText(String(Math.round(v)), xx, top + ph + 12 * fs);
    }
    const yStep = niceStep((yMax - yMin) / 4);
    c2.textAlign = 'right';
    guard = 0;
    for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax + 1e-9 && guard < 40; v += yStep, guard++) {
      const yy = Math.round(yOf(v)) + 0.5;
      c2.strokeStyle = th.get('grid');
      c2.beginPath();
      c2.moveTo(left, yy);
      c2.lineTo(left + pw, yy);
      c2.stroke();
      c2.fillStyle = th.get('muted');
      c2.fillText(v.toFixed(yStep < 1 ? 1 : 0), left - 4, yy + 3.5 * fs);
    }
    c2.strokeStyle = th.get('line');
    c2.beginPath();
    c2.moveTo(left + 0.5, top);
    c2.lineTo(left + 0.5, top + ph + 0.5);
    c2.lineTo(left + pw, top + ph + 0.5);
    c2.stroke();

    // 封顶位置：低于这个海拔的背风坡增温固定 +5℃
    const capH = foehnCapElevation(grid);
    if (capH != null) {
      const cx = Math.round(xOf(capH)) + 0.5;
      c2.strokeStyle = th.get('muted');
      c2.setLineDash([4, 3]);
      c2.beginPath();
      c2.moveTo(cx, top);
      c2.lineTo(cx, top + ph);
      c2.stroke();
      c2.setLineDash([]);
      setFont(c2, 9.5);
      c2.fillStyle = th.get('muted');
      c2.textAlign = cx > left + pw * 0.7 ? 'right' : 'left';
      c2.fillText(t('weather.chart.cap'), cx + (cx > left + pw * 0.7 ? -4 : 4), top + 10 * fs);
    }

    // 两条线
    c2.lineWidth = 2;
    c2.lineCap = 'round';
    c2.strokeStyle = th.get('accent');
    c2.beginPath();
    c2.moveTo(xOf(hLo), yOf(tWindLo));
    c2.lineTo(xOf(hHi), yOf(tSummit));
    c2.stroke();
    c2.strokeStyle = th.get('warn');
    c2.beginPath();
    c2.moveTo(xOf(hHi), yOf(tSummit));
    c2.lineTo(xOf(hLo), yOf(tLeeLo));
    c2.stroke();
    c2.lineCap = 'butt';

    // 山顶
    const sx = xOf(hHi);
    const sy = yOf(tSummit);
    c2.fillStyle = th.get('text');
    c2.beginPath();
    c2.arc(sx, sy, 3 * fs, 0, Math.PI * 2);
    c2.fill();
    setFont(c2, 10);
    c2.textAlign = 'right';
    c2.fillText(
      t('weather.chart.summitLabel')
        .replace('{name}', t('weather.chart.summit'))
        .replace('{h}', Math.round(hHi))
        .replace('{t}', tSummit.toFixed(1)),
      sx - 6 * fs,
      sy + 13 * fs,
    );

    // 坐标轴标题
    setFont(c2, 10.5);
    c2.fillStyle = th.get('muted');
    c2.textAlign = 'left';
    c2.fillText(t('weather.chart.axisY'), 2, top - 6 * fs);
    c2.textAlign = 'center';
    c2.fillText(t('weather.chart.axisX'), left + pw / 2, top + ph + 26 * fs);

    // 图例：面板窄，两项各占一行
    const items = [
      { text: t('weather.chart.windward'), color: th.get('accent') },
      { text: t('weather.chart.leeward'), color: th.get('warn') },
    ];
    setFont(c2, 10.5);
    c2.textAlign = 'left';
    items.forEach((it, n) => {
      const ly = (11 + n * 14) * fs;
      c2.strokeStyle = it.color;
      c2.lineWidth = 2;
      c2.beginPath();
      c2.moveTo(left, ly);
      c2.lineTo(left + 14 * fs, ly);
      c2.stroke();
      c2.fillStyle = th.get('text');
      c2.fillText(it.text, left + 18 * fs, ly + 3.5 * fs);
    });
    c2.lineWidth = 1;
  });
}

// ---------------------------------------------------------------- 计算
function recompute() {
  const ctx = current;
  const grid = ctx.grid;
  if (!grid) return;
  const w = state.weather;
  const f = computeFields(grid, { t0: w.t0, rain: w.rain, windDirDeg: w.windDirDeg });
  const stats = weatherStats(grid, f);
  last = { grid, f, stats };
  installField(ctx, f, stats);
  applyOverlays(ctx, grid, f);
  updateReadouts(ctx);
  updateWaterReadouts(ctx);
  if (handles.level) handles.level.set(ctx.water.water.level); // 栅格重建后水位回到地貌的初始值，滑块跟着走
  ctx.hint.set(ctx.t('weather.hint'));
  drawChart();
}

// ---------------------------------------------------------------- 面板
function buildPanel(ctx) {
  const { panel, t } = ctx;
  handles = {};

  // 主操作「降雨强度」挂到面板最顶上的主操作条里（与泥石流同口径）：分组默认收起时也一眼能找到
  if (ctx.actions) {
    panel.inSection({ el: ctx.actions, body: ctx.actions }, () => {
      handles.rain = panel.slider({
        label: t('weather.rain'),
        min: 0,
        max: RAIN_MAX,
        step: 1,
        value: state.weather.rain,
        unit: 'mm/d',
        onInput: (v) => setState({ weather: { rain: v } }),
      });
    });
    // 主操作条是 flex 容器：滑块行自己撑开宽度（模板里只给了按钮与入口按键的排布规则）
    const row = ctx.actions.lastElementChild;
    if (row) {
      row.style.flex = '1 1 220px';
      row.style.minWidth = '160px';
    }
  }

  panel.section(t('weather.sec.params'), { key: 'weather.params', defaultOpen: true });
  handles.t0 = panel.slider({
    label: t('weather.t0'),
    min: -10,
    max: 35,
    step: 0.5,
    value: state.weather.t0,
    unit: '℃',
    onInput: (v) => setState({ weather: { t0: v } }),
  });
  // 降雨强度的滑块在面板顶上；这里只读显示当前值
  handles.rRain = panel.readout({ label: t('weather.rain'), value: String(state.weather.rain) });
  handles.windDir = panel.slider({
    label: t('weather.wind.dir'),
    min: 0,
    max: 360,
    step: 1,
    value: state.weather.windDirDeg,
    unit: '°',
    onInput: setWindDir,
  });
  handles.windSpeed = panel.slider({
    label: t('weather.wind.speed'),
    min: 0,
    max: 30,
    step: 0.5,
    value: state.weather.windSpeed,
    unit: 'm/s',
    onInput: (v) => setState({ weather: { windSpeed: v } }),
  });
  panel.text(t('weather.params.note'));
  panel.button({ label: t('weather.reset'), onClick: resetParams });

  panel.section(t('weather.sec.read'), { key: 'weather.read' });
  handles.rWindward = panel.readout({ label: t('weather.read.windward'), value: '—' });
  handles.rLeeward = panel.readout({ label: t('weather.read.leeward'), value: '—' });
  handles.rTransition = panel.readout({ label: t('weather.read.transition'), value: '—' });
  handles.rPrecipW = panel.readout({ label: t('weather.read.precip.windward'), value: '—' });
  handles.rPrecipL = panel.readout({ label: t('weather.read.precip.leeward'), value: '—' });
  handles.rSummit = panel.readout({ label: t('weather.read.summit'), value: '—' });
  handles.rLowest = panel.readout({ label: t('weather.read.lowest'), value: '—' });
  handles.rDelta = panel.readout({ label: t('weather.read.delta'), value: '—' });

  panel.section(t('weather.sec.water'), { key: 'weather.water' });
  handles.rWet = panel.readout({ label: t('weather.read.wet'), value: '—' });
  handles.rArea = panel.readout({ label: t('weather.read.area'), value: '—' });
  handles.rDepth = panel.readout({ label: t('weather.read.depth'), value: '—' });
  handles.rVolume = panel.readout({ label: t('weather.read.volume'), value: '—' });
  // 水位滑块：只改全局水位，不动水域掩膜（无水地貌不会因为拖水位而凭空造水）
  handles.level = panel.slider({
    label: t('weather.level'),
    min: 0,
    max: 900,
    step: 5,
    value: ctx.water.water.level,
    unit: 'm',
    onInput: (v) => {
      ctx.water.setLevel(v);
      updateWaterReadouts(ctx);
    },
  });
  panel.button({ label: t('weather.infiltrate'), primary: true, onClick: startInfiltrate });
  panel.text(t('weather.water.note'));

  panel.section(t('weather.sec.chart'), { key: 'weather.chart' });
  chartCanvas = panel.canvas({ height: CHART_H, label: t('weather.sec.chart') });
  panel.text(t('weather.chart.note'));

  panel.section(t('weather.sec.note'), { key: 'weather.note' });
  panel.text(t('weather.note'));
}

// ---------------------------------------------------------------- 模块生命周期
function onEnter(ctx) {
  current = ctx;
  windSig = '';
  rainSig = '';
  buildPanel(ctx);
  recompute();
}

function onLeave() {
  const ctx = current;
  stopInfiltrate();
  if (ctx) {
    ctx.viewport3d.setFog(state.view.fog); // 雾回到设置值
    if (ctx.webgl) ctx.viewport3d.setCloudField(null);
    ctx.fields.clearField(FIELD);
  }
  current = null;
  handles = {};
  last = null;
  chartCanvas = null;
  windSig = '';
  rainSig = '';
}

function onState(keys) {
  if (!current) return;
  if (!keys.includes('weather') && !keys.includes('terrain') && !keys.includes('view')) return;
  recompute();
}

// 外壳每加一次雨水后调用：只刷新积水读数
function onWater() {
  if (current) updateWaterReadouts(current);
}

function onTheme() {
  drawChart();
}

export function registerWeather() {
  registerMessages(MODULE_ID, dict);
  registerModule({
    id: MODULE_ID,
    group: 'weather',
    name: '气象沙盘',
    onEnter,
    onLeave,
    onState,
    onWater,
    onTheme,
  });
}

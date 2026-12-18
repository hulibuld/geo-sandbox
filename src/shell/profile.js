// shell/profile.js —— 沿 A→B 的剖面图。
// 横轴：水平距离（米）；纵轴：海拔（米）。纵向按 VE 放大，图上标出 VE 与失真提示。
// 额外曲线（setSeries）与高程曲线共用横轴，量纲不同，走右侧纵轴。
// 颜色与字号取自 ctx.theme（文字、网格、坐标轴随主题变；高程曲线的颜色由主题变量给出）。
// 文字排布全部由两个不依赖 canvas 的纯函数决定（profilePlotRect / layoutProfile），
// 自测 scripts/smoke-profile.mjs 直接断言它们的输出：任何两段文字的包围盒不相交、不出画布、不压绘图区。
import { toCss } from './state.js';
import { t } from './i18n.js';

function niceStep(span, target) {
  if (!(span > 0)) return 1;
  const raw = span / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

function fmtTick(v, step) {
  const dec = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
  return v.toFixed(dec);
}

// ---------------------------------------------------------------- 文字排布（纯函数）
const PAD_TOP = 4; // 画布上沿到标题行
const PAD_BOTTOM = 3; // 最后一行文字到画布下沿
const PAD_SIDE = 3; // 画布左右沿到最外侧文字
const ROW_GAP = 2; // 相邻两行文字之间的最小间隔
const TITLE_PAD = 8; // 标题行左右留白
const SWATCH = 14; // 图例色线长度
const SWATCH_GAP = 6; // 图例色线与文字的间隔
const LEGEND_SEP = 26; // 图例两项之间的间隔

// 一行文字的包围盒高度：字号 × 1.2 向上取整
function lineH(fontSize) {
  return Math.ceil(fontSize * 1.2);
}

function intersects(a, b) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

// profilePlotRect：按文字尺寸算出绘图区矩形与各行的纵向位置。
// 输入：画布宽高、字号、量字函数（measure）、各类刻度文字、是否有额外曲线、端点标签、说明行行数（noteLines）。
// 输出：{ plot: {x, y, w, h}, rows: { title, notes, xTick, xTitle, legend }, tickGap }。
// 边距只由文字尺寸决定，不看刻度位置，所以绘图区与刻度互不依赖。
export function profilePlotRect({
  width,
  height,
  fontSize,
  measure,
  xTickLabels = [],
  yTickLabels = [],
  sTickLabels = [],
  hasSeries = false,
  endLabels = null,
  noteLines = 0,
}) {
  const lh = lineH(fontSize);
  const w = (s) => (s == null ? 0 : measure(String(s)));

  // 自下而上排底部各行：图例行（仅有额外曲线时）、横轴标题行、横轴刻度行
  let y = height - PAD_BOTTOM;
  const legend = hasSeries ? { y0: y - lh, y1: y } : null;
  if (legend) y = legend.y0 - ROW_GAP;
  const xTitle = { y0: y - lh, y1: y };
  y = xTitle.y0 - ROW_GAP;
  const xTick = { y0: y - lh, y1: y };
  const title = { y0: PAD_TOP, y1: PAD_TOP + lh };
  // 说明行：排在标题行下面，一行一条；行数由调用方按量字折行后给出
  const notes = [];
  let ny = title.y1 + ROW_GAP;
  for (let k = 0; k < Math.max(0, Math.floor(noteLines)); k++) {
    notes.push({ y0: ny, y1: ny + lh });
    ny += lh + ROW_GAP;
  }
  // 标题行与绘图区之间留一行高度：标题文字不贴着曲线；说明行再往下占各自的行
  const plotY = title.y1 + Math.ceil(fontSize * 1.4) + notes.length * (lh + ROW_GAP);
  // 绘图区底边到横轴刻度行：让最下面一个纵轴刻度文字不碰到横轴刻度
  const plotBottom = xTick.y0 - Math.ceil(fontSize * 0.8);

  const tickGap = Math.ceil(fontSize * 0.6); // 刻度文字与绘图区边线的间隔
  const colGap = Math.ceil(fontSize * 0.5); // 竖排纵轴标题与纵轴刻度列的间隔
  const yW = yTickLabels.reduce((m, s) => Math.max(m, w(s)), 0);
  const sW = sTickLabels.reduce((m, s) => Math.max(m, w(s)), 0);
  let left = PAD_SIDE + lh + colGap + yW + tickGap; // 竖排纵轴标题 + 纵轴刻度列
  let right = hasSeries ? tickGap + sW + PAD_SIDE : 8;
  // 首末刻度文字居中在刻度上，会探出绘图区；端点标签再往外排
  const firstW = xTickLabels.length ? w(xTickLabels[0]) : 0;
  const lastW = xTickLabels.length ? w(xTickLabels[xTickLabels.length - 1]) : 0;
  const endGap = Math.ceil(fontSize * 0.5);
  left = Math.max(left, PAD_SIDE + firstW / 2 + (endLabels ? endGap + w(endLabels.a) : 0));
  right = Math.max(right, PAD_SIDE + lastW / 2 + (endLabels ? endGap + w(endLabels.b) : 0));

  return {
    plot: { x: left, y: plotY, w: width - left - right, h: plotBottom - plotY },
    rows: { title, notes, xTick, xTitle, legend },
    tickGap,
  };
}

// wrapNotes：把说明文字按量字折成行（中文按字折）。每行宽度不超过 maxW；空串不占行。
function wrapNotes(notes, measure, maxW) {
  const out = [];
  for (const note of notes || []) {
    const s = String(note == null ? '' : note);
    if (!s) continue;
    let line = '';
    for (const ch of s) {
      const next = line + ch;
      if (line && measure(next) > maxW) {
        out.push(line);
        line = ch;
      } else {
        line = next;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

// nearestSampleIndex：按距离在升序的 dist 数组里找最近的一个采样点，返回下标；数组为空返回 -1。
export function nearestSampleIndex(dist, d) {
  const n = dist ? dist.length : 0;
  if (!n) return -1;
  if (!(d > dist[0])) return 0;
  if (d >= dist[n - 1]) return n - 1;
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (dist[mid] <= d) lo = mid;
    else hi = mid;
  }
  return d - dist[lo] <= dist[hi] - d ? lo : hi;
}

// fmtRead：读数写法。绝对值不小于 100 写整数，否则保留一位小数；不是有限数时写「—」。
export function fmtRead(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1);
}

// layoutProfile：算出每一段文字的包围盒与最终绘制位置。
// 输入：画布宽高、字号、量字函数、刻度数组（{ label, t }，t 为 0..1 的归一化位置）、
//       标题与说明文字、坐标轴标题、端点标签、图例项、说明行（notes：字符串数组，按量字折行后排在标题行下面）。
// 输出：{ plot, rows, texts: [{ id, text, x, y, align, baseline, rotate, bold, box }], dropped: [id], legend }。
// 规则：放不下就丢弃（标题 > 垂直夸张说明 > 右侧说明），不缩小字号；
//       任何一段文字都不得出画布、不得进绘图区、不得与已放置的文字相交。
export function layoutProfile({
  width,
  height,
  fontSize,
  measure,
  measureBold,
  xTicks = [],
  yTicks = [],
  sTicks = [],
  title = '',
  veText = '',
  disclaimer = '',
  axisX = '',
  axisY = '',
  endLabels = null,
  seriesLabels = [],
  hasSeries = false,
  notes = [],
}) {
  const bold = measureBold || measure;
  const lh = lineH(fontSize);
  const noteLines = wrapNotes(notes, measure, Math.max(1, width - TITLE_PAD * 2));
  const frame = profilePlotRect({
    width,
    height,
    fontSize,
    measure,
    xTickLabels: xTicks.map((k) => k.label),
    yTickLabels: yTicks.map((k) => k.label),
    sTickLabels: sTicks.map((k) => k.label),
    hasSeries,
    endLabels,
    noteLines: noteLines.length,
  });
  const plot = frame.plot;
  const rows = frame.rows;
  const plotBox = { x0: plot.x, y0: plot.y, x1: plot.x + plot.w, y1: plot.y + plot.h };
  const texts = [];
  const dropped = [];

  const within = (b) => b.x0 >= 0 && b.y0 >= 0 && b.x1 <= width && b.y1 <= height;
  const fits = (item) => {
    const b = item.box;
    return within(b) && !intersects(b, plotBox) && !texts.some((o) => intersects(b, o.box));
  };
  const place = (item) => {
    if (!fits(item)) {
      dropped.push(item.id);
      return false;
    }
    texts.push(item);
    return true;
  };
  const xOf = (tt) => plot.x + tt * plot.w;
  const yOf = (tt) => plot.y + plot.h - tt * plot.h;

  // 顶部标题行：标题 > 垂直夸张说明 > 右侧说明
  const ty = (rows.title.y0 + rows.title.y1) / 2;
  const leftEdge = TITLE_PAD;
  const rightEdge = width - TITLE_PAD;
  const gap = Math.ceil(fontSize * 1.2);
  const titleW = measure(title);
  place({
    id: 'title',
    text: title,
    x: leftEdge,
    y: ty,
    align: 'left',
    baseline: 'middle',
    box: { x0: leftEdge, y0: rows.title.y0, x1: leftEdge + titleW, y1: rows.title.y1 },
  });
  let cursor = leftEdge + titleW + gap;
  if (veText) {
    const veW = measure(veText);
    const item = {
      id: 've',
      text: veText,
      x: cursor,
      y: ty,
      align: 'left',
      baseline: 'middle',
      box: { x0: cursor, y0: rows.title.y0, x1: cursor + veW, y1: rows.title.y1 },
    };
    if (cursor + veW <= rightEdge && place(item)) cursor += veW + gap;
    else if (!dropped.includes('ve')) dropped.push('ve');
  }
  if (disclaimer) {
    const dW = measure(disclaimer);
    const item = {
      id: 'disclaimer',
      text: disclaimer,
      x: rightEdge,
      y: ty,
      align: 'right',
      baseline: 'middle',
      box: { x0: rightEdge - dW, y0: rows.title.y0, x1: rightEdge, y1: rows.title.y1 },
    };
    if (rightEdge - dW >= cursor) place(item);
    else if (!dropped.includes('disclaimer')) dropped.push('disclaimer');
  }

  // 说明行：标题行下面，一行一条，左对齐；放不下（出画布、压绘图区、与别的文字相交）就丢弃
  for (let k = 0; k < noteLines.length; k++) {
    const row = rows.notes[k];
    const w = measure(noteLines[k]);
    place({
      id: `note:${k}`,
      text: noteLines[k],
      x: leftEdge,
      y: (row.y0 + row.y1) / 2,
      align: 'left',
      baseline: 'middle',
      box: { x0: leftEdge, y0: row.y0, x1: leftEdge + w, y1: row.y1 },
    });
  }

  // 纵轴标题：竖排，占左侧独立一列
  if (axisY) {
    const aw = measure(axisY);
    const cy = plot.y + plot.h / 2;
    place({
      id: 'axisY',
      text: axisY,
      x: PAD_SIDE + lh / 2,
      y: cy,
      align: 'center',
      baseline: 'middle',
      rotate: -Math.PI / 2,
      box: { x0: PAD_SIDE, y0: cy - aw / 2, x1: PAD_SIDE + lh, y1: cy + aw / 2 },
    });
  }

  // 横轴标题：第二行底部，居中
  if (axisX) {
    const aw = measure(axisX);
    const cx = plot.x + plot.w / 2;
    place({
      id: 'axisX',
      text: axisX,
      x: cx,
      y: (rows.xTitle.y0 + rows.xTitle.y1) / 2,
      align: 'center',
      baseline: 'middle',
      box: { x0: cx - aw / 2, y0: rows.xTitle.y0, x1: cx + aw / 2, y1: rows.xTitle.y1 },
    });
  }

  // 纵轴刻度：左列右对齐
  for (const k of yTicks) {
    const y = yOf(k.t);
    const w = measure(k.label);
    const x1 = plot.x - frame.tickGap;
    place({
      id: `y:${k.label}`,
      text: k.label,
      x: x1,
      y,
      align: 'right',
      baseline: 'middle',
      box: { x0: x1 - w, y0: y - lh / 2, x1, y1: y + lh / 2 },
    });
  }

  // 额外曲线的纵轴刻度：右列左对齐
  for (const k of sTicks) {
    const y = yOf(k.t);
    const w = measure(k.label);
    const x0 = plot.x + plot.w + frame.tickGap;
    place({
      id: `s:${k.label}`,
      text: k.label,
      x: x0,
      y,
      align: 'left',
      baseline: 'middle',
      box: { x0, y0: y - lh / 2, x1: x0 + w, y1: y + lh / 2 },
    });
  }

  // 横轴刻度：第一行底部；末位刻度优先保留，放不下时挤掉与它相交的刻度
  const xItems = xTicks.map((k) => {
    const x = xOf(k.t);
    const w = measure(k.label);
    return {
      id: `x:${k.label}`,
      text: k.label,
      x,
      y: rows.xTick.y0,
      align: 'center',
      baseline: 'top',
      box: { x0: x - w / 2, y0: rows.xTick.y0, x1: x + w / 2, y1: rows.xTick.y1 },
    };
  });
  const xKept = [];
  for (const it of xItems) {
    if (place(it)) xKept.push(it);
  }
  if (xItems.length) {
    const last = xItems[xItems.length - 1];
    if (!xKept.includes(last)) {
      const clash = xKept.filter((o) => intersects(o.box, last.box));
      const others = texts.filter((o) => !xKept.includes(o) && intersects(o.box, last.box));
      if (within(last.box) && !intersects(last.box, plotBox) && others.length === 0) {
        for (const o of clash) {
          texts.splice(texts.indexOf(o), 1);
          xKept.splice(xKept.indexOf(o), 1);
          dropped.push(o.id);
        }
        texts.push(last);
        xKept.push(last);
        const i = dropped.indexOf(last.id);
        if (i >= 0) dropped.splice(i, 1);
      }
    }
  }

  // 端点标签：贴在绘图区左右两端外侧的第一行底部，避开曲线与刻度
  if (endLabels) {
    const y0 = rows.xTick.y0;
    const y1 = rows.xTick.y1;
    const cy = (y0 + y1) / 2;
    const endGap = Math.ceil(fontSize * 0.5);
    const firstX = xKept.length ? xKept[0].box.x0 : plot.x;
    const lastX = xKept.length ? xKept[xKept.length - 1].box.x1 : plot.x + plot.w;
    const aw = bold(endLabels.a);
    place({
      id: 'endA',
      text: endLabels.a,
      x: firstX - endGap,
      y: cy,
      align: 'right',
      baseline: 'middle',
      bold: true,
      box: { x0: firstX - endGap - aw, y0, x1: firstX - endGap, y1 },
    });
    const bw = bold(endLabels.b);
    place({
      id: 'endB',
      text: endLabels.b,
      x: lastX + endGap,
      y: cy,
      align: 'left',
      baseline: 'middle',
      bold: true,
      box: { x0: lastX + endGap, y0, x1: lastX + endGap + bw, y1 },
    });
  }

  // 额外曲线的图例：单独一行，自绘图区左端向右排
  const legend = [];
  if (rows.legend && seriesLabels.length) {
    const cy = (rows.legend.y0 + rows.legend.y1) / 2;
    let x = plot.x;
    for (const s of seriesLabels) {
      const w = measure(s.text);
      const lx0 = x + SWATCH + SWATCH_GAP;
      const item = {
        id: `series:${s.text}`,
        text: s.text,
        x: lx0,
        y: cy,
        align: 'left',
        baseline: 'middle',
        box: { x0: lx0, y0: rows.legend.y0, x1: lx0 + w, y1: rows.legend.y1 },
        css: s.css,
        swatch: { x0: x, x1: x + SWATCH, y: cy },
      };
      if (place(item)) {
        legend.push(item);
        x = lx0 + w + LEGEND_SEP;
      }
    }
  }

  return { plot, rows, texts, dropped, legend };
}

// filterLegendLabels：图例刻度标签的像素过滤。
// stops：[{ t, label }]（t 为 0..1 的位置比例）；heightPx：标签容器像素高；fontSize：标签字号。
// 与已保留标签的垂直间距小于「字号 × 1.3」就跳过；最高与最低两个必须保留。
// 返回保留下来的下标（按位置自下而上）。
export function filterLegendLabels({ stops, heightPx, fontSize }) {
  const minGap = fontSize * 1.3;
  const items = (stops || []).map((s, i) => ({
    index: i,
    pos: Math.min(1, Math.max(0, Number(s.t) || 0)) * heightPx,
  }));
  items.sort((a, b) => a.pos - b.pos || a.index - b.index);
  if (items.length <= 2) return items.map((it) => it.index);
  const kept = [items[0], items[items.length - 1]];
  for (let i = 1; i < items.length - 1; i++) {
    const it = items[i];
    if (kept.every((k) => Math.abs(k.pos - it.pos) >= minGap)) kept.push(it);
  }
  kept.sort((a, b) => a.pos - b.pos || a.index - b.index);
  return kept.map((it) => it.index);
}

// 默认档：悬停读数两次重算之间的最小间隔（毫秒）；精致档不限（每次指针事件都重算）。
// 每次重算都要把整张剖面图重画一遍（刻度、网格、文字、曲线），默认档按这个间隔节流。
export const HOVER_GAP_MS = 90;

export function createProfile(canvas, { theme, getQuality } = {}) {
  const ctx = canvas.getContext('2d');
  let line = null; // core.sampleLine 的返回值
  let ve = 1.6;
  let datum = 0; // 纵轴基准（米）：0 = 绝对高程；沙丘地貌取沙床基准，纵轴标相对沙床的净高
  let series = [];
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let dirty = true;
  let hover = null; // 指针位置（CSS 像素，相对画布左上角）；指针不在画布上时为 null
  let lastReadout = null; // 最近一次画出来的悬停读数（验收用）
  // 悬停读数的重算频率按画质档：默认档两次重算至少隔 HOVER_GAP_MS，精致档每次指针事件都重算
  const fineQuality = () => typeof getQuality === 'function' && getQuality() === 'fine';
  let hoverAt = -1e9; // 上一次接受悬停位置的时刻
  let hoverLater = null; // 被节流挡下的最后一个位置（到点补算，保证指针停在哪里读数就落到哪里）
  let hoverTimer = 0;
  let hoverAccepted = 0; // 接受下来的悬停位置数（验收用）
  let hoverSkipped = 0; // 被节流挡下的次数（验收用）

  // 悬停：指针在画布上移动（或按下）时记下位置，下一帧重画时画十字线与「距离、海拔」读数
  function pointerAt(e) {
    if (!e || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return null;
    const r = canvas.getBoundingClientRect();
    if (!r || !(r.width > 0)) return null;
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function takeHover(p) {
    hover = p;
    hoverAccepted++;
    dirty = true;
  }
  const onPointer = (e) => {
    const p = pointerAt(e);
    if (!p) return;
    const gap = fineQuality() ? 0 : HOVER_GAP_MS;
    const now = performance.now();
    if (!(gap > 0) || now - hoverAt >= gap) {
      hoverAt = now;
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        hoverTimer = 0;
      }
      hoverLater = null;
      takeHover(p);
      return;
    }
    hoverSkipped++;
    hoverLater = p;
    if (hoverTimer) return;
    hoverTimer = setTimeout(() => {
      hoverTimer = 0;
      const q = hoverLater;
      hoverLater = null;
      if (!q) return;
      hoverAt = performance.now();
      takeHover(q);
    }, Math.max(1, gap - (now - hoverAt)));
  };
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointerleave', () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = 0;
    }
    hoverLater = null;
    if (!hover) return;
    hover = null;
    dirty = true;
  });

  // 按绘图区算刻度与纵向比例。刻度带归一化位置（t），像素位置由排布结果换算。
  function computeScale(plot, hasSeries) {
    const n = line.n;
    const total = line.dist[n - 1] || 1;
    let hmin = Infinity;
    let hmax = -Infinity;
    for (let k = 0; k < n; k++) {
      const v = line.h[k] - datum; // 纵轴按基准换算（沙丘地貌是相对沙床的净高）
      if (v < hmin) hmin = v;
      if (v > hmax) hmax = v;
    }
    const relief = Math.max(hmax - hmin, 1);
    const pad = relief * 0.06;
    const need = relief + pad * 2;
    const pxPerM_h = plot.w / total;
    let pxPerM_v = ve * pxPerM_h;
    let yMin;
    let yMax;
    let eff = ve;
    if (need * pxPerM_v <= plot.h) {
      // 纵向严格按 VE 放大；数据放不满时把纵轴范围撑开
      const span = plot.h / pxPerM_v;
      const mid = (hmin + hmax) / 2;
      yMin = mid - span / 2;
      yMax = mid + span / 2;
    } else {
      // 图高不够：压缩纵向，实际夸张倍数变小，如实标出
      pxPerM_v = plot.h / need;
      yMin = hmin - pad;
      yMax = hmax + pad;
      eff = pxPerM_v / pxPerM_h;
    }
    const tOf = (h) => (h - yMin) / (yMax - yMin);

    const yStep = niceStep(yMax - yMin, 5);
    const yTicks = [];
    for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax + 1e-9; v += yStep) {
      yTicks.push({ label: fmtTick(v, yStep), t: tOf(v) });
    }
    const xStep = niceStep(total, 6);
    const xTicks = [];
    for (let d = 0; d <= total + 1e-9; d += xStep) {
      xTicks.push({ label: fmtTick(d, xStep), t: d / total });
    }

    let sTicks = [];
    let sLo = 0;
    let sHi = 1;
    if (hasSeries) {
      let smin = Infinity;
      let smax = -Infinity;
      for (const s of series) {
        for (let k = 0; k < s.values.length; k++) {
          const v = s.values[k];
          if (!Number.isFinite(v)) continue;
          if (v < smin) smin = v;
          if (v > smax) smax = v;
        }
      }
      if (!Number.isFinite(smin) || !Number.isFinite(smax)) {
        smin = 0;
        smax = 1;
      }
      if (smax - smin < 1e-9) {
        smin -= 0.5;
        smax += 0.5;
      }
      const sPad = (smax - smin) * 0.06;
      sLo = smin - sPad;
      sHi = smax + sPad;
      const sStep = niceStep(sHi - sLo, 4);
      for (let v = Math.ceil(sLo / sStep) * sStep; v <= sHi + 1e-9; v += sStep) {
        sTicks.push({ label: fmtTick(v, sStep), t: (v - sLo) / (sHi - sLo) });
      }
    }

    const veText = (Math.abs(eff - ve) > 0.02 * ve ? t('profile.veLimited') : t('profile.ve'))
      .replace('{ve}', ve.toFixed(2))
      .replace('{eff}', eff.toFixed(2));
    return { total, tOf, xTicks, yTicks, sTicks, sLo, sHi, veText };
  }

  function draw() {
    dirty = false;
    lastReadout = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (cssW <= 0 || cssH <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fs = 11 * theme.fontScale();
    const cText = theme.get('text');
    const cMuted = theme.get('muted');
    const cGrid = theme.get('grid');
    const cLine = theme.get('line');
    const cSurface = theme.get('surface');
    const cA = theme.get('bad');
    const cB = theme.get('accent');
    const font = `${fs}px sans-serif`;
    const boldFont = `bold ${fs}px sans-serif`;
    ctx.font = font;
    ctx.textBaseline = 'middle';
    const measure = (s) => ctx.measureText(String(s)).width;
    const measureBold = (s) => {
      ctx.font = boldFont;
      const w = ctx.measureText(String(s)).width;
      ctx.font = font;
      return w;
    };

    const hasSeries = series.length > 0;
    const base = {
      width: cssW,
      height: cssH,
      fontSize: fs,
      measure,
      measureBold,
      title: t('profile.title'),
      disclaimer: t('profile.disclaimer'),
      axisX: t('profile.axisX'),
      axisY: datum ? t('terrain.profile.axisRel') : t('profile.axisY'),
      endLabels: { a: 'A', b: 'B' },
      hasSeries,
      seriesLabels: series.map((s) => ({ text: s.unit ? `${s.name}（${s.unit}）` : s.name, css: s.css })),
    };

    const paint = (texts) => {
      for (const it of texts) {
        ctx.font = it.bold ? boldFont : font;
        ctx.textAlign = it.align;
        ctx.textBaseline = it.baseline;
        if (it.id === 've' || it.id.startsWith('series:')) ctx.fillStyle = cText;
        else if (it.id === 'endA') ctx.fillStyle = cA;
        else if (it.id === 'endB') ctx.fillStyle = cB;
        else ctx.fillStyle = cMuted;
        if (it.rotate) {
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.rotate);
          ctx.fillText(it.text, 0, 0);
          ctx.restore();
        } else {
          ctx.fillText(it.text, it.x, it.y);
        }
      }
    };

    if (!line || line.n < 2) {
      const layout = layoutProfile({ ...base, veText: '', xTicks: [], yTicks: [], sTicks: [] });
      if (layout.plot.w < 20 || layout.plot.h < 20) return;
      paint(layout.texts);
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = cMuted;
      ctx.fillText(t('profile.empty'), layout.plot.x + layout.plot.w / 2, layout.plot.y + layout.plot.h / 2);
      return;
    }

    // 刻度依赖绘图区、绘图区依赖刻度文字的宽度：迭代到稳定
    let plot = layoutProfile({ ...base, veText: '', xTicks: [], yTicks: [], sTicks: [] }).plot;
    let scale = computeScale(plot, hasSeries);
    let layout = layoutProfile({ ...base, veText: scale.veText, xTicks: scale.xTicks, yTicks: scale.yTicks, sTicks: scale.sTicks });
    for (let pass = 0; pass < 3; pass++) {
      const p = layout.plot;
      if (p.x === plot.x && p.y === plot.y && p.w === plot.w && p.h === plot.h) break;
      plot = p;
      scale = computeScale(plot, hasSeries);
      layout = layoutProfile({ ...base, veText: scale.veText, xTicks: scale.xTicks, yTicks: scale.yTicks, sTicks: scale.sTicks });
    }
    const area = layout.plot;
    if (area.w < 20 || area.h < 20) return;
    const X = (d) => area.x + (d / scale.total) * area.w;
    const Y = (h) => area.y + area.h - scale.tOf(h) * area.h;

    // 网格
    ctx.lineWidth = 1;
    ctx.strokeStyle = cGrid;
    for (const k of scale.yTicks) {
      const y = Math.round(area.y + area.h - k.t * area.h) + 0.5;
      ctx.beginPath();
      ctx.moveTo(area.x, y);
      ctx.lineTo(area.x + area.w, y);
      ctx.stroke();
    }
    for (const k of scale.xTicks) {
      const x = Math.round(area.x + k.t * area.w) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, area.y);
      ctx.lineTo(x, area.y + area.h);
      ctx.stroke();
    }

    // 高程曲线
    const n = line.n;
    ctx.beginPath();
    ctx.moveTo(X(line.dist[0]), area.y + area.h);
    for (let k = 0; k < n; k++) ctx.lineTo(X(line.dist[k]), Y(line.h[k] - datum));
    ctx.lineTo(X(line.dist[n - 1]), area.y + area.h);
    ctx.closePath();
    ctx.fillStyle = theme.get('profile-fill');
    ctx.fill();
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const x = X(line.dist[k]);
      const y = Y(line.h[k] - datum);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = theme.get('profile-line');
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 额外曲线（右侧纵轴）
    if (hasSeries) {
      const SY = (v) => area.y + area.h - ((v - scale.sLo) / (scale.sHi - scale.sLo)) * area.h;
      for (const s of series) {
        const m = s.values.length;
        if (m < 2) continue;
        ctx.beginPath();
        let pen = false;
        for (let k = 0; k < m; k++) {
          const v = s.values[k];
          if (!Number.isFinite(v)) {
            pen = false;
            continue;
          }
          const x = area.x + (k / (m - 1)) * area.w;
          const y = SY(v);
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
        ctx.strokeStyle = s.css;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // 外框
    ctx.strokeStyle = cLine;
    ctx.lineWidth = 1;
    ctx.strokeRect(area.x + 0.5, area.y + 0.5, area.w, area.h);

    // 文字与图例色线
    paint(layout.texts);
    for (const item of layout.legend) {
      ctx.strokeStyle = item.css;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(item.swatch.x0, item.swatch.y);
      ctx.lineTo(item.swatch.x1, item.swatch.y);
      ctx.stroke();
    }

    // 悬停十字线与读数：指针在绘图区内时，按横轴位置取最近的采样点，写出「距离、海拔」
    if (hover) {
      const inside = hover.x >= area.x - 2 && hover.x <= area.x + area.w + 2 && hover.y >= area.y - 2 && hover.y <= area.y + area.h + 2;
      const dRaw = ((hover.x - area.x) / area.w) * scale.total;
      const k = inside ? nearestSampleIndex(line.dist, Math.min(scale.total, Math.max(0, dRaw))) : -1;
      if (k >= 0) {
        const d = line.dist[k];
        const h = line.h[k] - datum;
        const px = X(d);
        const py = Y(h);
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = cMuted;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(Math.round(px) + 0.5, area.y);
        ctx.lineTo(Math.round(px) + 0.5, area.y + area.h);
        ctx.moveTo(area.x, Math.round(py) + 0.5);
        ctx.lineTo(area.x + area.w, Math.round(py) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2.5, fs * 0.3), 0, Math.PI * 2);
        ctx.fillStyle = theme.get('profile-line');
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = cSurface;
        ctx.stroke();
        const text = t('profile.readout').replace('{d}', fmtRead(d)).replace('{h}', fmtRead(h));
        ctx.font = font;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const bw = ctx.measureText(text).width + 12;
        const bh = Math.ceil(fs * 1.2) + 6;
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
        ctx.fillStyle = cSurface;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = cLine;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        ctx.fillStyle = cText;
        ctx.fillText(text, bx + 6, by + bh / 2);
        ctx.restore();
        lastReadout = { dist: d, elevation: h, x: px, y: py, text };
      }
    }
  }

  return {
    // line：core.sampleLine 的返回值；ve：当前垂直夸张；nextDatum：纵轴基准（米），省略 = 0 即绝对高程
    setLine(next, nextVe, nextDatum) {
      line = next;
      ve = nextVe;
      const d = Number(nextDatum);
      datum = Number.isFinite(d) ? d : 0;
      dirty = true;
    },

    // 额外曲线：[{ name, unit, color, values }]，values 与高程曲线同横轴（长度不必等于采样点数）
    setSeries(list) {
      series = (list || []).map((s) => ({
        name: s.name || '',
        unit: s.unit || '',
        css: toCss(s.color),
        values: s.values || [],
      }));
      dirty = true;
    },

    clearSeries() {
      series = [];
      dirty = true;
    },

    // 主题或字体大小变化后强制重画
    invalidate() {
      dirty = true;
    },

    resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return false;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(1, Math.round(w * nextDpr));
      const ph = Math.max(1, Math.round(h * nextDpr));
      if (pw === canvas.width && ph === canvas.height && w === cssW && h === cssH) return false; // 尺寸没变就不重设：重设画布尺寸会清空内容
      dpr = nextDpr;
      cssW = w;
      cssH = h;
      canvas.width = pw;
      canvas.height = ph;
      dirty = true;
      return true;
    },

    draw() {
      if (dirty) draw();
    },

    // 最近一次画出来的悬停读数（验收用）：{ dist, elevation, x, y, text }；指针不在绘图区时为 null
    readout() {
      return lastReadout ? { ...lastReadout } : null;
    },

    // 悬停读数的重算统计（验收用）：接受下来的位置数、被节流挡下的次数、当前档位的最小间隔（毫秒）
    hoverStats() {
      return { accepted: hoverAccepted, skipped: hoverSkipped, gapMs: fineQuality() ? 0 : HOVER_GAP_MS };
    },
  };
}

// svg.core.js —— 把栅格等高线导出成 SVG（静态灰阶，不引外部颜色）。
// 约束：纯函数，不碰 DOM、不碰 three、不发起网络请求。
import { contourSegments } from '../core.js';

// 内置灰阶调色表：每层换一档深浅，不依赖外部样式
const STROKES = ['#4a4a4a', '#5c5c5c', '#6e6e6e', '#7f7f7f', '#585858', '#8c8c8c', '#676767', '#767676', '#525252', '#909090'];

// autoLevels(grid, count)：在 min–max 之间取约 count 条等距“整”的等高线高程（1 / 2 / 5 × 10^k）
export function autoLevels(grid, count = 10) {
  if (!grid || !(grid.max > grid.min)) return [];
  const span = grid.max - grid.min;
  const raw = span / (count + 1);
  if (!(raw > 0)) return [];
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const start = Math.ceil((grid.min + 1e-9) / step) * step;
  const out = [];
  for (let v = start; v < grid.max; v += step) out.push(Math.round(v * 1e6) / 1e6);
  if (!out.length) out.push(Math.round(((grid.min + grid.max) / 2) * 1e6) / 1e6);
  return out;
}

// contoursToSvg(grid, levels?) → string
// 坐标：x 由域坐标线性映到栅格列 i，y 映到行 j（SVG 的 y 轴向下，与 PNG 行序一致）。
export function contoursToSvg(grid, levels) {
  const N = grid.N;
  const lv = Array.isArray(levels) && levels.length ? levels : autoLevels(grid, 10);
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="${N}" height="${N}">`);
  parts.push(`<title>Contours (${lv.length} levels)</title>`);
  parts.push(`<rect x="0" y="0" width="${N}" height="${N}" fill="#ffffff" stroke="#cfcfcf" stroke-width="0.5"/>`);
  const scale = (N - 1) / 2;
  for (let idx = 0; idx < lv.length; idx++) {
    const level = lv[idx];
    const seg = contourSegments(grid, level);
    if (!seg.length) continue;
    const d = [];
    for (let k = 0; k < seg.length; k += 4) {
      const x0 = (seg[k] + 1) * scale;
      const y0 = (seg[k + 1] + 1) * scale;
      const x1 = (seg[k + 2] + 1) * scale;
      const y1 = (seg[k + 3] + 1) * scale;
      d.push(`M ${x0.toFixed(2)} ${y0.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    }
    const stroke = STROKES[idx % STROKES.length];
    const width = idx % 5 === 0 ? 1 : 0.6;
    parts.push(`<path d="${d.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" data-level="${level}"/>`);
  }
  parts.push('</svg>');
  return parts.join('\n');
}

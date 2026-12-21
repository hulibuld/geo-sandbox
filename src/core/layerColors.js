// src/core/layerColors.js —— 9 专题图层的取色公式（与地形着色器里各图层的取色写法一一对应），
// 供图例与软件 3D 兜底渲染共用，保证图例、地表与降级画面永远对得上。
const sstep = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// legendColor(layer, v)：图层 layer 在归一化取值 v（0–1）处的颜色，返回 [r, g, b]（0–1）。
export function legendColor(layer, v) {
  if (layer === 1) return mix3(mix3([0.78, 0.15, 0.12], [0.94, 0.79, 0.26], sstep(0.28, 0.35, v)), [0.20, 0.61, 0.36], sstep(0.40, 0.47, v));
  if (layer === 2) return mix3(mix3([0.28, 0.62, 0.36], [0.94, 0.84, 0.28], sstep(0.15, 0.5, v)), [0.82, 0.18, 0.12], sstep(0.5, 0.88, v));
  if (layer === 3) {
    const a = v * 6.2831853;
    return [0.5 + 0.44 * Math.cos(a), 0.5 + 0.44 * Math.cos(a - 2.094), 0.5 + 0.44 * Math.cos(a + 2.094)];
  }
  if (layer === 4) return mix3(mix3([0.68, 0.72, 0.66], [0.16, 0.48, 0.76], sstep(0.04, 0.70, v)), [0.05, 0.20, 0.56], sstep(0.72, 0.98, v));
  if (layer === 5) {
    const e = Math.floor(Math.max(0, Math.min(0.999, v)) * 6) / 5;
    const c = mix3(mix3([0.26, 0.56, 0.36], [0.84, 0.78, 0.44], sstep(0, 0.42, e)), [0.62, 0.42, 0.28], sstep(0.42, 0.78, e));
    return mix3(c, [0.92, 0.91, 0.89], sstep(0.78, 1.0, e));
  }
  if (layer === 6) return mix3(mix3([0.15, 0.36, 0.78], [0.92, 0.91, 0.82], sstep(0, 0.5, v)), [0.84, 0.20, 0.14], sstep(0.5, 1.0, v));
  if (layer === 7) return mix3(mix3([0.84, 0.88, 0.80], [0.12, 0.45, 0.68], sstep(0, 0.65, v)), [0.05, 0.18, 0.48], sstep(0.65, 1.0, v));
  return mix3(mix3([0.12, 0.42, 0.84], [0.90, 0.90, 0.88], sstep(0.14, 0.49, v)), [0.86, 0.16, 0.12], sstep(0.51, 0.86, v));
}

export const legendCss = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;

// elevRamp(t)：真实地貌层的分层设色（绿 → 黄绿 → 赭黄 → 棕 → 灰白），t 为归一化高程。
const ELEV_STOPS = [
  [0.0, [0.26, 0.56, 0.36]],
  [0.25, [0.53, 0.66, 0.40]],
  [0.45, [0.84, 0.78, 0.44]],
  [0.65, [0.73, 0.60, 0.36]],
  [0.82, [0.62, 0.42, 0.28]],
  [1.0, [0.92, 0.91, 0.89]],
];
export function elevRamp(t) {
  const v = Math.max(0, Math.min(1, t));
  for (let i = 1; i < ELEV_STOPS.length; i++) {
    if (v <= ELEV_STOPS[i][0]) {
      const [t0, c0] = ELEV_STOPS[i - 1];
      const [t1, c1] = ELEV_STOPS[i];
      return mix3(c0, c1, (v - t0) / (t1 - t0 || 1));
    }
  }
  return ELEV_STOPS[ELEV_STOPS.length - 1][1];
}

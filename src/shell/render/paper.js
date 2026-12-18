// shell/render/paper.js —— 三种纸面风格的样式表与表面颜色判定。
// 约束：不 import three、不碰 DOM、不碰 WebGL，Node 里可直接 import 做自测。
// 颜色用 0xrrggbb（sRGB）写，判定结果一律换算成线性 0–1，直接写进顶点色缓冲。

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

export function hexToLinear(hex) {
  return [srgbToLinear(((hex >> 16) & 255) / 255), srgbToLinear(((hex >> 8) & 255) / 255), srgbToLinear((hex & 255) / 255)];
}

export function hexToCss(hex) {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

// 单色着色用的唯一颜色
export const MONO_COLOR = 0x8f9aa5;

// surface 为 null 表示沿用字段顶点色（分层设色 / 坡度着色）；否则整个表面用这一种颜色。
// background 为 null 表示画布保持透明，露出外壳的视口背景。
// hemi 是半球光相对基准强度的倍率；contourMid / contourIndex 是 3D 等高线层的线宽与颜色。
// wallColor 不为空时四壁与底面统一用这一种纸色、不吃光照（否则侧壁会被环境光染灰）。
// edgeAlways 为 true 时不在线框模式下也勾棱线。
export const PAPERS = {
  atlas: {
    id: 'atlas',
    surface: null,
    wallTint: 0.62,
    background: null,
    hemi: 1,
    contourMid: { color: 0x1a1a1a, width: 1, opacity: 0.38 },
    contourIndex: { color: 0x111111, width: 2.4, opacity: 0.82 },
    edge: { color: 0xffffff, width: 1.6, opacity: 0.9 },
    grid: { color: 0x1c2530, width: 1.2, opacity: 0.85 }, // 浅色主题下的线色，深色主题见 gridStyle
    dust: 0xd8c49a,
  },
  pen: {
    id: 'pen',
    surface: 0xf3ead6,
    wallColor: 0xe6dcc4, // 四壁与底面：奶油色略深一档
    background: 0xf3ead6,
    hemi: 1,
    contourMid: { color: 0x2a2622, width: 1.1, opacity: 0.9 },
    contourIndex: { color: 0x15120f, width: 3, opacity: 1 },
    edge: { color: 0x15120f, width: 2, opacity: 1 }, // 棱线用墨线
    edgeAlways: true,
    grid: { color: 0x3a342c, width: 1.2, opacity: 0.85 },
    dust: 0x8a7a5c,
  },
  plaster: {
    id: 'plaster',
    surface: 0xe8e4dc,
    wallTint: 1,
    background: 0xd9d6cf,
    hemi: 0.2,
    contourMid: { color: 0x8f8a80, width: 0.9, opacity: 0.3 },
    contourIndex: { color: 0x7c776e, width: 1.2, opacity: 0.45 },
    edge: { color: 0x4a4640, width: 1.4, opacity: 0.9 },
    grid: { color: 0x6f6a62, width: 1.2, opacity: 0.85 },
    dust: 0x9a958c,
  },
};

export const PAPER_IDS = Object.keys(PAPERS);
export const PAPER_DEFAULT = 'atlas';

export function paperStyle(id) {
  return PAPERS[id] || PAPERS[PAPER_DEFAULT];
}

// 深色主题下的网格线：浅色线
export const GRID_DARK = { color: 0xe8eef5, width: 1.2, opacity: 0.85 };

// gridStyle(style, dark)：顶面网格线的线宽与颜色。
// 画布透明、露出主题渐变的纸面（atlas）按主题取线色：深色主题用浅色线，浅色主题用深色线；
// 自带纸底的两种纸面背景固定，线色不随主题变。
export function gridStyle(style, dark) {
  return style.background === null && dark ? GRID_DARK : style.grid;
}

// surfaceColor(style, coloring, base)：表面一个顶点该用什么颜色（线性 0–1）。
// base 是字段顶点色（线性 0–1）；纸面自带颜色或单色着色时覆盖 base。
// 纸面与着色模式都不覆盖且 base 为空时返回 null，表示保留缓冲里已有的颜色。
export function surfaceColor(style, coloring, base) {
  if (style.surface !== null) return hexToLinear(style.surface);
  if (coloring === 'mono') return hexToLinear(MONO_COLOR);
  return base || null;
}

// wireNodeColors(N, style, coloring, base, fallbackHex)：线框网格线的逐节点颜色（线性 0–1，长度 N*N*3）。
// 分层设色 / 坡度着色沿用字段顶点色，线色随高程变化；单色着色与自带底色的纸面所有节点取同一个颜色；
// 还没有字段顶点色（或长度与栅格不符）时退回按主题取的网格线色 fallbackHex。
export function wireNodeColors(N, style, coloring, base, fallbackHex) {
  const out = new Float32Array(N * N * 3);
  const src = surfaceColor(style, coloring, base && base.length === N * N * 3 ? base : null);
  if (src === null) {
    fillUniform(out, hexToLinear(fallbackHex));
  } else if (src === base) {
    out.set(base);
  } else {
    fillUniform(out, src);
  }
  return out;
}

function fillUniform(out, c) {
  for (let i = 0; i < out.length; i += 3) {
    out[i] = c[0];
    out[i + 1] = c[1];
    out[i + 2] = c[2];
  }
}

// wireEdgeStyle(style, themeCss, fallback)：四壁与底面棱线的线色、线宽、不透明度。
// 画布透明、露出主题渐变的纸面（background 为 null）用主题里的中性色 themeCss，深浅两种主题下都看得见；
// 读不到主题色时退回 fallback（按主题取的网格线色）。
// 自带纸底的两种纸面背景固定，沿用纸面自带的棱线样式。
export function wireEdgeStyle(style, themeCss, fallback) {
  if (style.background !== null) return style.edge;
  const css = typeof themeCss === 'string' ? themeCss.trim() : '';
  return css ? { css, width: style.edge.width, opacity: style.edge.opacity } : fallback;
}

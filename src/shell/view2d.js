// shell/view2d.js —— 2D 俯视图：当前字段栅格底图 + 水体层 + 等高线（计曲线、首曲线、间曲线、示坡线）
// + 公里格网 + 计曲线高程标注 + 部位标注 + 可拖动 A/B 端点。
// 与 3D 共用同一份栅格、同一批等高线线段；栅格节点与屏幕像素的对应关系按节点位置精确对齐。
// 本文件下半部分的纯函数（颜色解析、公里格网线位置、水体层数据）不依赖 DOM，可在 Node 里直接自测。
import { WORLD, state } from '../core.js';
import { water } from '../water.js';

const HL_MIX = 0.6;
const HANDLE_R = 9;
const HIT_R = 16;
const COL_A = '#e8452c';
const COL_B = '#2f6fed';
const KM_STEP_M = 1000; // 公里格网步长（米）
const WATER_DEPTH_REF = 40; // 水深着色参考深度（米）：达到这个深度即取最深色
const PAPER_TINT = { pen: [247, 239, 216], plaster: [233, 233, 229] }; // 纸面色调，与主题表面色按比例混合
const PAPER_MIX = 0.86;
// 部位标注的圆点颜色取哪个主题色
const PART_KIND_TOKEN = { 山顶: 'accent', 山脊: 'warn', 山谷: 'good', 鞍部: 'muted', 陡崖: 'bad', 盆地: 'text' };

// 标注在屏幕上的固定字号（CSS 像素，再乘字体档位系数）：3D 精灵按它定尺寸，2D 俯视图用同一套字号，两边一样大
export const LABEL_FONT_PX = 15; // 计曲线高程标注
export const PART_FONT_PX = 16; // 部位标注

// ---------------------------------------------------------------- 纯函数
// parseCssColor：把 '#rgb' / '#rrggbb' / 'rgb(...)' / 'rgba(...)' 解析成 [r,g,b,a]；认不出来返回 null。
export function parseCssColor(css) {
  if (Array.isArray(css) && css.length >= 3) {
    const a = css.length > 3 && css[3] != null ? Number(css[3]) : 1;
    return [Number(css[0]) || 0, Number(css[1]) || 0, Number(css[2]) || 0, Number.isFinite(a) ? a : 1];
  }
  if (typeof css !== 'string') return null;
  const s = css.trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) {
    return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16), 1];
  }
  m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) {
    return [
      parseInt(m[1].slice(0, 2), 16),
      parseInt(m[1].slice(2, 4), 16),
      parseInt(m[1].slice(4, 6), 16),
      1,
    ];
  }
  m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(s);
  if (!m) m = /^rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(s);
  if (m) {
    const a = m[4] == null ? 1 : Number(m[4]);
    return [Number(m[1]), Number(m[2]), Number(m[3]), Number.isFinite(a) ? a : 1];
  }
  return null;
}

// rgbaCss：[r,g,b,a] -> 'rgba(r,g,b,a)'；rgb 为 null 时返回 'currentColor'（跟随画布的 CSS color，不写死颜色）。
export function rgbaCss(rgb, alpha) {
  if (!rgb) return 'currentColor';
  const a = alpha == null ? (rgb[3] == null ? 1 : rgb[3]) : alpha;
  return `rgba(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])},${a})`;
}

// mixRgb：两个颜色按 t（0–1）线性混合，返回 [r,g,b]；任一为 null 时返回另一个。
export function mixRgb(a, b, t) {
  if (!a) return b ? [b[0], b[1], b[2]] : null;
  if (!b) return [a[0], a[1], a[2]];
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

// partKindToken：部位种类对应的主题色名；不认识的种类按正文色处理。
export function partKindToken(kind) {
  return PART_KIND_TOKEN[kind] || 'text';
}

// resolvePaper：把 state.view 里的纸面风格归一成 'atlas' | 'pen' | 'plaster'；键不存在按 'atlas'。
export function resolvePaper(view) {
  const p = view && view.paper;
  return p === 'pen' || p === 'plaster' ? p : 'atlas';
}

// kmGridLines：公里格网线位置。线落在整 stepMeters 处，域坐标 = 米 / 每单位米数；
// labels 是从西边（x 线）/ 南边（y 线）起算的公里数。4 km 的域、步长 1 km 时共 5 条线。
// metersPerUnit：每单位米数，默认取当前世界尺度；沙丘地貌按地貌取（域宽约 1.1 km 时步长用 200 m）。
export function kmGridLines(stepMeters = KM_STEP_M, metersPerUnit = WORLD.METERS_PER_UNIT) {
  const half = WORLD.HALF;
  const mpu = metersPerUnit > 0 ? metersPerUnit : WORLD.METERS_PER_UNIT;
  const spanM = half * 2 * mpu;
  const step = stepMeters > 0 ? stepMeters : KM_STEP_M;
  const count = Math.floor(spanM / step + 1e-9);
  const xs = [];
  const labels = [];
  for (let k = 0; k <= count; k++) {
    const m = -half * mpu + k * step;
    xs.push(m / mpu);
    labels.push(String(Math.round((k * step) / 100) / 10));
  }
  return { xs, ys: xs.slice(), labels, count: xs.length };
}

// waterLayerData：把水域内核的状态摊成 2D 要画的逐格数据。
// 有水判定与 water.surface 一致：surface[i] 不是 -Infinity 且水面高于地表才算有水；尺寸与当前栅格对不上时返回 null。
export function waterLayerData(grid, w) {
  if (!grid || !w || !w.surface || w.N !== grid.N || w.surface.length !== grid.N * grid.N) return null;
  const N = grid.N;
  const total = N * N;
  const h = grid.data;
  const wet = new Uint8Array(total);
  const depth = new Float32Array(total);
  let maxDepth = 0;
  for (let i = 0; i < total; i++) {
    const s = w.surface[i];
    if (s === -Infinity) continue;
    const d = s - h[i];
    if (!(d > 0)) continue;
    wet[i] = 1;
    depth[i] = d;
    if (d > maxDepth) maxDepth = d;
  }
  return { N, wet, depth, maxDepth };
}

// waterShade：按水深取颜色，浅 → 深；返回 [r,g,b,a]（0–255），无水返回全 0。
export function waterShade(depth, shallow, deep, ref = WATER_DEPTH_REF) {
  if (!(depth > 0) || !shallow || !deep) return [0, 0, 0, 0];
  const t = depth / ref >= 1 ? 1 : depth / ref;
  const c = mixRgb(shallow, deep, t);
  return [c[0], c[1], c[2], Math.round(255 * (0.55 + 0.4 * t))];
}

// hillshadeLayer(grid, { azDeg, altDeg, strength })：按栅格算晕渲层（判读模式看立体感用）。
// 光从 azDeg 方位（0 = 北，90 = 东，默认西北 315°）、altDeg 高度角照来；坡面越朝向光源越亮、背向越暗，平地不动。
// 返回与栅格同布局（idx = j*N + i）的 RGBA（Uint8ClampedArray，N*N*4）：亮处白底半透明、暗处黑底半透明，
// 平地全透明；栅格不可用时返回 null。strength 是最大不透明度（0–1）。
export const HILLSHADE_AZ_DEG = 315;
export const HILLSHADE_ALT_DEG = 45;
export const HILLSHADE_STRENGTH = 0.5; // 最大不透明度：够看出立体感，又不把底图颜色压死
export function hillshadeLayer(grid, { azDeg = HILLSHADE_AZ_DEG, altDeg = HILLSHADE_ALT_DEG, strength = HILLSHADE_STRENGTH } = {}) {
  if (!grid || !grid.data || !(grid.N > 1)) return null;
  const N = grid.N;
  const d = grid.data;
  const total = N * N;
  const cellM = grid.cellM > 0 ? grid.cellM : (2 / (N - 1)) * WORLD.METERS_PER_UNIT;
  const az = (azDeg * Math.PI) / 180;
  const alt = (altDeg * Math.PI) / 180;
  const lx = Math.sin(az) * Math.cos(alt); // 指向光源：东向分量
  const ly = Math.cos(az) * Math.cos(alt); // 北向分量
  const lz = Math.sin(alt); // 竖向分量
  const k = strength > 0 ? Math.min(1, strength) : 0;
  const out = new Uint8ClampedArray(total * 4);
  for (let j = 0; j < N; j++) {
    const j0 = j > 0 ? j - 1 : 0;
    const j1 = j < N - 1 ? j + 1 : N - 1;
    for (let i = 0; i < N; i++) {
      const i0 = i > 0 ? i - 1 : 0;
      const i1 = i < N - 1 ? i + 1 : N - 1;
      const gx = (d[j * N + i1] - d[j * N + i0]) / ((i1 - i0) * cellM); // 米/米
      const gy = (d[j1 * N + i] - d[j0 * N + i]) / ((j1 - j0) * cellM);
      const inv = 1 / Math.sqrt(1 + gx * gx + gy * gy);
      const shade = (-gx * lx - gy * ly + lz) * inv; // 法线 · 指向光源
      const v = shade / lz - 1; // 相对平地的明暗：0 = 平地
      const p = (j * N + i) * 4;
      const lit = v >= 0;
      out[p] = lit ? 255 : 0;
      out[p + 1] = lit ? 255 : 0;
      out[p + 2] = lit ? 255 : 0;
      out[p + 3] = Math.round(255 * Math.min(1, Math.abs(v)) * k);
    }
  }
  return out;
}

// ---------------------------------------------------------------- 视图
export function createView2D(canvas, { onAB, theme }) {
  const ctx = canvas.getContext('2d');
  const baseCanvas = document.createElement('canvas'); // N×N 底图
  const baseCtx = baseCanvas.getContext('2d');
  const waterCanvas = document.createElement('canvas'); // N×N 水体层
  const waterCtx = waterCanvas.getContext('2d');
  const contourCanvas = document.createElement('canvas'); // 线划与注记缓存层（设备像素）
  const contourCtx = contourCanvas.getContext('2d');
  const shadeCanvas = document.createElement('canvas'); // N×N 晕渲层
  const shadeCtx = shadeCanvas.getContext('2d');

  let grid = null;
  let baseRGB = null; // Uint8ClampedArray(N*N*3)
  let hlMask = null;
  let hlRgb = null;
  let hlMask2 = null; // 第二路高亮（源区 / 堆积区这类双通道标注的第二路）
  let hlRgb2 = null;
  let indexSeg = null;
  let midSeg = null;
  let halfSeg = null;
  let tickSeg = null;
  let outlineSeg = null;
  let outlineSeg2 = null;
  let indexLabels = [];
  let partLabels = [];
  let labelsVisible = true; // 顶上「图上文字」开关：关掉后公里数、高程注记、部位标注与 A/B 字母都不画
  let textMoving = false; // 拖动 A/B 端点期间暂时收起文字
  // 图上文字此刻画不画：总开关关掉或正在拖端点时不画
  function textShown() {
    return labelsVisible && !textMoving;
  }
  let kmGrid = false;
  let kmStepM = KM_STEP_M; // 公里格网步长（米）：由外壳按地貌传进来，沙丘世界取 200 m
  // 公里格网的每单位米数：跟当前栅格走（沙丘地貌不是 2000）
  function kmMetersPerUnit() {
    return grid && grid.metersPerUnit > 0 ? grid.metersPerUnit : WORLD.METERS_PER_UNIT;
  }
  let paths = [];
  let abA = [-0.6, -0.5];
  let abB = [0.6, 0.5];
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let mapX = 0;
  let mapY = 0;
  let mapS = 0; // 地图方形区域的边长（CSS 像素）
  let baseDirty = true;
  let contourDirty = true;
  let waterDirty = true;
  let waterGrid = null; // 水体层缓存对应的栅格
  let waterVersion = -1; // 水体层缓存对应的 water.version
  let waterHas = false; // 当前是否有可画的水体层
  let hillshade = false; // 2D 晕渲层开关（由外壳按 state.marks.hillshade 传进来）
  let shadeDirty = true;
  let shadeGrid = null; // 晕渲层缓存对应的栅格
  let shadeHas = false;
  let layerPaper = '';
  let dragging = null; // 'a' | 'b' | null
  let editMode = null; // 塑造模式：{ radiusM, onStart(x, y), onMove(x, y), onEnd() }；null = 关闭
  let painting = false; // 塑造模式下指针按着（正在落笔）
  let cursor = null; // 塑造模式下指针所在的域坐标

  const sx = (x) => mapX + ((x + WORLD.HALF) / (2 * WORLD.HALF)) * mapS;
  const sy = (y) => mapY + ((WORLD.HALF - y) / (2 * WORLD.HALF)) * mapS;

  function themeColor(name) {
    if (theme && typeof theme.get === 'function') {
      const v = theme.get(name);
      if (v) return v;
    }
    return '';
  }

  function themeRGB(name) {
    return parseCssColor(themeColor(name));
  }

  function paperStyle() {
    return resolvePaper(state.view);
  }

  // 纸面底色：atlas 保持透明（沿用页面背景）；pen 走奶油纸色；plaster 走单色浅灰。两者都与主题表面色混合。
  function paperRGB(paper) {
    const base = themeRGB('surface');
    const tint = PAPER_TINT[paper];
    if (!base || !tint) return base;
    return mixRgb(base, tint, PAPER_MIX);
  }

  // 线划与注记的样式：颜色一律取主题色，线宽与字号随纸面风格和字体档位变化。
  function inkStyle(paper) {
    const ink = themeRGB('text');
    const muted = themeRGB('muted') || ink;
    const paperC = paperRGB(paper);
    const haloRGB = paper === 'atlas' ? themeRGB('surface') : paperC;
    const halo = rgbaCss(haloRGB, paper === 'atlas' ? 0.82 : 0.9);
    const plate = rgbaCss(haloRGB, 0.74); // 注记底衬：半透明，压在任何设色上都读得出来
    if (paper === 'pen') {
      // 针笔图版：计曲线更粗更黑，首曲线更细
      return {
        mid: rgbaCss(ink, 0.5),
        midW: 0.8,
        midDash: [3, 3],
        index: rgbaCss(ink, 0.95),
        indexW: 2.2,
        half: rgbaCss(ink, 0.4),
        halfW: 0.7,
        halfDash: [9, 5],
        tick: rgbaCss(ink, 0.8),
        tickW: 0.9,
        grid: rgbaCss(ink, 0.5),
        gridW: 1.2,
        gridLabel: rgbaCss(ink, 0.95),
        label: rgbaCss(ink, 0.95),
        halo,
        plate,
        frame: rgbaCss(ink, 0.6),
      };
    }
    if (paper === 'plaster') {
      return {
        mid: rgbaCss(ink, 0.42),
        midW: 0.9,
        midDash: [3, 3],
        index: rgbaCss(ink, 0.78),
        indexW: 1.6,
        half: rgbaCss(ink, 0.32),
        halfW: 0.8,
        halfDash: [9, 5],
        tick: rgbaCss(ink, 0.7),
        tickW: 1,
        grid: rgbaCss(muted, 0.55),
        gridW: 1.2,
        gridLabel: rgbaCss(ink, 0.9),
        label: rgbaCss(ink, 0.9),
        halo,
        plate,
        frame: rgbaCss(muted, 0.6),
      };
    }
    return {
      mid: rgbaCss(ink, 0.45),
      midW: 1,
      midDash: [3, 3],
      index: rgbaCss(ink, 0.8),
      indexW: 1.5,
      half: rgbaCss(ink, 0.34),
      halfW: 0.9,
      halfDash: [9, 5],
      tick: rgbaCss(ink, 0.7),
      tickW: 1,
      grid: rgbaCss(muted, 0.55),
      gridW: 1.2,
      gridLabel: rgbaCss(ink, 0.9),
      label: rgbaCss(ink, 0.9),
      halo,
      plate,
      frame: rgbaCss(ink, 0.5),
    };
  }

  function layout() {
    const pad = 12;
    mapS = Math.max(0, Math.min(cssW, cssH) - pad * 2);
    mapX = (cssW - mapS) / 2;
    mapY = (cssH - mapS) / 2;
  }

  function rebuildBase() {
    const N = grid.N;
    if (baseCanvas.width !== N || baseCanvas.height !== N) {
      baseCanvas.width = N;
      baseCanvas.height = N;
    }
    const img = baseCtx.createImageData(N, N);
    const d = img.data;
    const useHl = hlMask && hlRgb && hlMask.length === N * N;
    const useHl2 = hlMask2 && hlRgb2 && hlMask2.length === N * N;
    for (let row = 0; row < N; row++) {
      const srcRow = (N - 1 - row) * N; // 图像第 0 行在上，对应 y 最大的一行
      for (let i = 0; i < N; i++) {
        const s = (srcRow + i) * 3;
        const p = (row * N + i) * 4;
        let r = baseRGB[s];
        let g = baseRGB[s + 1];
        let b = baseRGB[s + 2];
        if (useHl && hlMask[srcRow + i] > 0) {
          r += (hlRgb[0] - r) * HL_MIX;
          g += (hlRgb[1] - g) * HL_MIX;
          b += (hlRgb[2] - b) * HL_MIX;
        }
        if (useHl2 && hlMask2[srcRow + i] > 0) {
          r += (hlRgb2[0] - r) * HL_MIX;
          g += (hlRgb2[1] - g) * HL_MIX;
          b += (hlRgb2[2] - b) * HL_MIX;
        }
        d[p] = r;
        d[p + 1] = g;
        d[p + 2] = b;
        d[p + 3] = 255;
      }
    }
    baseCtx.putImageData(img, 0, 0);
    baseDirty = false;
  }

  // 水体层：有水格子按水深着色（浅 → 深）。尺寸与当前栅格不一致时整层跳过。
  function rebuildWaterLayer() {
    waterGrid = grid;
    waterVersion = water.version;
    waterDirty = false;
    const data = waterLayerData(grid, water);
    if (!data) {
      waterHas = false;
      return;
    }
    const N = data.N;
    if (waterCanvas.width !== N || waterCanvas.height !== N) {
      waterCanvas.width = N;
      waterCanvas.height = N;
    }
    const accent = themeRGB('accent');
    const surface = themeRGB('surface');
    const shallow = accent ? mixRgb(accent, surface, 0.4) : null;
    const deep = accent ? mixRgb(accent, [0, 0, 0], 0.45) : null;
    const img = waterCtx.createImageData(N, N);
    const d = img.data;
    if (shallow && deep) {
      for (let row = 0; row < N; row++) {
        const srcRow = (N - 1 - row) * N;
        for (let i = 0; i < N; i++) {
          if (!data.wet[srcRow + i]) continue;
          const c = waterShade(data.depth[srcRow + i], shallow, deep);
          const p = (row * N + i) * 4;
          d[p] = c[0];
          d[p + 1] = c[1];
          d[p + 2] = c[2];
          d[p + 3] = c[3];
        }
      }
    }
    waterCtx.putImageData(img, 0, 0);
    waterHas = true;
  }

  // 晕渲层：坡面朝向光源处提亮、背光处压暗，平地不动；叠在底图之上、水体层之下。
  // 图像第 0 行在上（对应 y 最大的一行），与底图、水体层同一套翻转。
  function rebuildHillshade() {
    shadeGrid = grid;
    shadeDirty = false;
    const layer = hillshadeLayer(grid);
    if (!layer) {
      shadeHas = false;
      return;
    }
    const N = grid.N;
    if (shadeCanvas.width !== N || shadeCanvas.height !== N) {
      shadeCanvas.width = N;
      shadeCanvas.height = N;
    }
    const img = shadeCtx.createImageData(N, N);
    const d = img.data;
    for (let row = 0; row < N; row++) {
      const srcRow = (N - 1 - row) * N;
      for (let i = 0; i < N; i++) {
        const s = (srcRow + i) * 4;
        const p = (row * N + i) * 4;
        d[p] = layer[s];
        d[p + 1] = layer[s + 1];
        d[p + 2] = layer[s + 2];
        d[p + 3] = layer[s + 3];
      }
    }
    shadeCtx.putImageData(img, 0, 0);
    shadeHas = true;
  }

  function strokeSegs(c, seg) {
    c.beginPath();
    for (let k = 0; k < seg.length; k += 4) {
      c.moveTo(sx(seg[k]), sy(seg[k + 1]));
      c.lineTo(sx(seg[k + 2]), sy(seg[k + 3]));
    }
    c.stroke();
  }

  // 公里格网线：步长按地貌取（默认每 1000 m 一条；沙丘世界只有约 1.1 km，步长取 200 m），线色取主题网格色。
  function drawKmGridLines(c, st) {
    const g = kmGridLines(kmStepM, kmMetersPerUnit());
    c.setLineDash([]);
    c.lineWidth = st.gridW;
    c.strokeStyle = st.grid;
    c.beginPath();
    for (const x of g.xs) {
      const px = sx(x);
      c.moveTo(px, mapY);
      c.lineTo(px, mapY + mapS);
    }
    for (const y of g.ys) {
      const py = sy(y);
      c.moveTo(mapX, py);
      c.lineTo(mapX + mapS, py);
    }
    c.stroke();
  }

  // 公里数标注：写在图框内侧、紧贴对应的线；出图框或与已放标注重叠的位置放弃。
  // 返回已占用的矩形 [x, y, w, h]，给计曲线标注避让用。
  function drawKmLabels(c, st) {
    if (!textShown()) return null;
    const g = kmGridLines(kmStepM, kmMetersPerUnit());
    const fontPx = Math.max(11, Math.round(11 * theme.fontScale()));
    const last = g.labels.length - 1;
    const gap = 6;
    const boxH = fontPx + 6;
    const placed = [];
    c.font = `600 ${fontPx}px sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const put = (text, ax, cy, side) => {
      const boxW = c.measureText(text).width + 10;
      const x0 = side > 0 ? ax + gap : ax - gap - boxW;
      const y0 = cy - boxH / 2;
      if (x0 < mapX || x0 + boxW > mapX + mapS || y0 < mapY || y0 + boxH > mapY + mapS) return false;
      for (const p of placed) {
        if (x0 < p[0] + p[2] && x0 + boxW > p[0] && y0 < p[1] + p[3] && y0 + boxH > p[1]) return false;
      }
      placed.push([x0, y0, boxW, boxH]);
      c.fillStyle = st.plate;
      c.fillRect(x0, y0, boxW, boxH);
      c.lineWidth = 3;
      c.strokeStyle = st.halo;
      c.strokeText(text, x0 + boxW / 2, cy);
      c.fillStyle = st.gridLabel;
      c.fillText(text, x0 + boxW / 2, cy);
      return true;
    };
    // 竖线的公里数写在图框上部：位置压在顶边那条横线的标注之下，避开左上角
    const topBand = mapY + gap + boxH + gap + boxH / 2;
    const bottomBand = mapY + mapS - gap - boxH - gap - boxH / 2;
    for (let k = 0; k <= last; k++) {
      const text = `${g.labels[k]} km`;
      const px = sx(g.xs[k]);
      const side = k === last ? -1 : 1; // 最东边那条线贴着图框，标注写在线的西侧（框内）
      put(text, px, topBand, side) || put(text, px, topBand, -side) || put(text, px, bottomBand, side);
    }
    // 横线的公里数写在图框左侧、紧贴线的上方；顶边那条写在线的下方（框内）
    for (let k = 0; k <= last; k++) {
      const text = `${g.labels[k]} km`;
      const py = sy(g.ys[k]);
      const above = py - gap - boxH / 2;
      const below = py + gap + boxH / 2;
      if (k === last) put(text, mapX, below, 1) || put(text, mapX, above, 1);
      else put(text, mapX, above, 1) || put(text, mapX, below, 1);
    }
    return placed;
  }

  // 计曲线高程标注：沿用上游算好的取点；这里再按实际字宽做一次屏幕空间避让（互相重叠、出图框、
  // 压到公里数标注的都跳过）。标注画的是完整高程值，垫半透明底衬再描边，压在任何设色上都读得出来。
  function drawIndexLabels(c, st, taken) {
    if (!textShown() || !indexLabels.length) return;
    const fontPx = Math.max(8, Math.round(LABEL_FONT_PX * theme.fontScale()));
    const boxH = fontPx + 6;
    c.font = `600 ${fontPx}px sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const placed = taken ? taken.slice() : [];
    for (const lab of indexLabels) {
      if (!lab || lab.text == null) continue;
      const text = String(lab.text);
      const px = sx(lab.x);
      const py = sy(lab.y);
      const boxW = c.measureText(text).width + 10;
      if (px - boxW / 2 < mapX || px + boxW / 2 > mapX + mapS || py - boxH / 2 < mapY || py + boxH / 2 > mapY + mapS) continue;
      let clash = false;
      for (const p of placed) {
        const cx = p[0] + p[2] / 2;
        const cy = p[1] + p[3] / 2;
        if (Math.abs(cx - px) < (p[2] + boxW) / 2 && Math.abs(cy - py) < (p[3] + boxH) / 2) {
          clash = true;
          break;
        }
      }
      if (clash) continue;
      placed.push([px - boxW / 2, py - boxH / 2, boxW, boxH]);
      c.fillStyle = st.plate;
      c.fillRect(px - boxW / 2, py - boxH / 2, boxW, boxH);
      c.lineWidth = 3;
      c.strokeStyle = st.halo;
      c.strokeText(text, px, py);
      c.fillStyle = st.label;
      c.fillText(text, px, py);
    }
  }

  // 部位标注：圆点落在部位位置上，文字（自带海拔）写在圆点上方。
  function drawPartLabels(c, st) {
    if (!textShown() || !partLabels.length) return;
    const fs = theme.fontScale();
    const fontPx = Math.max(8, Math.round(PART_FONT_PX * fs));
    const dotR = 3.2 * fs;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const lab of partLabels) {
      if (!lab) continue;
      const px = sx(lab.x);
      const py = sy(lab.y);
      const dot = themeRGB(partKindToken(lab.kind));
      c.beginPath();
      c.arc(px, py, dotR, 0, Math.PI * 2);
      c.fillStyle = rgbaCss(dot, 1);
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = st.halo;
      c.stroke();
      if (lab.text == null || lab.text === '') continue;
      c.font = `600 ${fontPx}px sans-serif`;
      const ty = py - dotR - fontPx * 0.75;
      c.lineWidth = 3;
      c.strokeStyle = st.halo;
      c.strokeText(lab.text, px, ty);
      c.fillStyle = st.label;
      c.fillText(lab.text, px, ty);
    }
  }

  function rebuildContourLayer(paper) {
    // 尺寸没变就不重设：重设画布宽高会整幅重新分配并清空内容
    if (contourCanvas.width !== canvas.width || contourCanvas.height !== canvas.height) {
      contourCanvas.width = canvas.width;
      contourCanvas.height = canvas.height;
    }
    const c = contourCtx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, cssW, cssH);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const st = inkStyle(paper);
    layerPaper = paper;
    if (kmGrid) drawKmGridLines(c, st);
    if (midSeg && midSeg.length) {
      c.setLineDash(st.midDash);
      c.lineWidth = st.midW;
      c.strokeStyle = st.mid;
      strokeSegs(c, midSeg);
    }
    if (halfSeg && halfSeg.length) {
      // 间曲线：虚线，线型比首曲线长、线更细更淡，与首曲线区分得开
      c.setLineDash(st.halfDash);
      c.lineWidth = st.halfW;
      c.strokeStyle = st.half;
      strokeSegs(c, halfSeg);
    }
    if (indexSeg && indexSeg.length) {
      c.setLineDash([]);
      c.lineWidth = st.indexW;
      c.strokeStyle = st.index;
      strokeSegs(c, indexSeg);
    }
    if (tickSeg && tickSeg.length) {
      c.setLineDash([]);
      c.lineWidth = st.tickW;
      c.strokeStyle = st.tick;
      strokeSegs(c, tickSeg);
    }
    c.setLineDash([]);
    if (paper !== 'atlas') {
      // 针笔图版与石膏白模：给图幅加一圈图框
      c.lineWidth = 1;
      c.strokeStyle = st.frame;
      c.strokeRect(mapX, mapY, mapS, mapS);
    }
    // 公里数与高程标注都画在线划之上，线不会从字上穿过去
    const kmRects = kmGrid ? drawKmLabels(c, st) : null;
    drawIndexLabels(c, st, kmRects);
    drawPartLabels(c, st);
    contourDirty = false;
  }

  function drawHandle(x, y, label, color) {
    const px = sx(x);
    const py = sy(y);
    ctx.beginPath();
    ctx.arc(px, py, HANDLE_R, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    if (!textShown()) return; // 文字收起时端点标记只留圆点
    ctx.font = `bold ${12 * theme.fontScale()}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px, py + 0.5);
  }

  const api = {
    el: canvas,

    setGrid(next) {
      if (grid !== next) {
        grid = next;
        baseDirty = true;
        contourDirty = true;
        waterDirty = true;
        shadeDirty = true;
      }
    },

    // 底图颜色：sRGB 0–255 的 Uint8ClampedArray(N*N*3)，与栅格同布局
    setBase(rgb) {
      baseRGB = rgb;
      baseDirty = true;
    },

    setContours(index, mid) {
      indexSeg = index && index.length ? index : null;
      midSeg = mid && mid.length ? mid : null;
      contourDirty = true;
    },

    // 间曲线线段（虚线）
    setHalfContours(seg) {
      halfSeg = seg && seg.length ? seg : null;
      contourDirty = true;
    },

    // 示坡线线段
    setSlopeTicks(seg) {
      tickSeg = seg && seg.length ? seg : null;
      contourDirty = true;
    },

    // 计曲线高程标注 [{ x, y, text }]，域坐标
    setIndexLabels(list) {
      indexLabels = Array.isArray(list) ? list.slice() : [];
      contourDirty = true;
    },

    // 图上文字的总开关：关掉后公里数、高程注记、部位标注与 A/B 字母都不画（线条照常）
    setLabelsVisible(on) {
      const next = on !== false;
      if (next === labelsVisible) return;
      labelsVisible = next;
      contourDirty = true;
    },

    // 公里格网开关；stepMeters 可选，按地貌给步长（米），省略沿用当前值
    setKmGrid(on, stepMeters) {
      kmGrid = !!on;
      const s = Number(stepMeters);
      if (Number.isFinite(s) && s > 0) kmStepM = s;
      contourDirty = true;
    },

    // 2D 晕渲层开关：叠在底图之上、水体层之下；关闭时整层不画
    setHillshade(on) {
      hillshade = !!on;
      shadeDirty = true;
    },

    // 晕渲层当前是否开着（验收用）
    hillshade: () => hillshade,

    // 塑造模式：笔刷的指针事件改由 opts 接管（A/B 端点暂停拖动），指针处画笔刷半径圈。
    // opts = { radiusM, onStart(x, y), onMove(x, y), onEnd() }；传 null 退出塑造模式。
    setEditMode(opts) {
      editMode = opts || null;
      painting = false;
      cursor = null;
      canvas.style.cursor = editMode ? 'crosshair' : 'default';
      contourDirty = true;
    },

    // 部位标注 [{ x, y, text, kind }]，域坐标
    setPartLabels(list) {
      partLabels = Array.isArray(list) ? list.slice() : [];
      contourDirty = true;
    },

    setHighlight(mask, rgb, mask2, rgb2) {
      hlMask = mask && mask.length ? mask : null;
      hlRgb = rgb || null;
      hlMask2 = mask2 && mask2.length ? mask2 : null;
      hlRgb2 = rgb2 || null;
      baseDirty = true;
    },

    setOutline(seg, seg2) {
      outlineSeg = seg && seg.length ? seg : null;
      outlineSeg2 = seg2 && seg2.length ? seg2 : null;
    },

    // paths: [{ points: [[x,y],...], css, animated }]
    setPaths(list) {
      paths = list || [];
    },

    hasAnimatedPaths() {
      return paths.some((p) => p.animated);
    },

    setAB(a, b) {
      abA = [a[0], a[1]];
      abB = [b[0], b[1]];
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
      layout();
      contourDirty = true;
      return true;
    },

    // time：秒，用于路径虚线流动
    draw(time = 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!grid || !baseRGB || mapS <= 0) return;
      const paper = paperStyle();
      if (baseDirty) rebuildBase();
      if (contourDirty || paper !== layerPaper) rebuildContourLayer(paper);
      if (waterDirty || waterGrid !== grid || waterVersion !== water.version) rebuildWaterLayer();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (paper !== 'atlas') {
        const paperC = paperRGB(paper);
        if (paperC) {
          ctx.fillStyle = rgbaCss(paperC, 1);
          ctx.fillRect(0, 0, cssW, cssH);
        }
      }
      // 栅格节点落在像素中心：图像两端各外扩半格，保证与等高线严格对齐
      const cell = mapS / (grid.N - 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(baseCanvas, mapX - cell / 2, mapY - cell / 2, mapS + cell, mapS + cell);
      if (hillshade) {
        if (shadeDirty || shadeGrid !== grid) rebuildHillshade();
        if (shadeHas) ctx.drawImage(shadeCanvas, mapX - cell / 2, mapY - cell / 2, mapS + cell, mapS + cell);
      }
      if (waterHas) ctx.drawImage(waterCanvas, mapX - cell / 2, mapY - cell / 2, mapS + cell, mapS + cell);
      ctx.drawImage(contourCanvas, 0, 0, cssW, cssH);

      if (outlineSeg) {
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = `rgb(${hlRgb ? hlRgb.join(',') : '255,255,255'})`;
        strokeSegs(ctx, outlineSeg);
      }

      if (outlineSeg2) {
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = `rgb(${hlRgb2 ? hlRgb2.join(',') : '255,255,255'})`;
        strokeSegs(ctx, outlineSeg2);
      }

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const p of paths) {
        if (!p.points || p.points.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(sx(p.points[0][0]), sy(p.points[0][1]));
        for (let k = 1; k < p.points.length; k++) ctx.lineTo(sx(p.points[k][0]), sy(p.points[k][1]));
        ctx.strokeStyle = p.css;
        ctx.lineWidth = 2;
        if (p.animated) {
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -time * 40;
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      ctx.strokeStyle = COL_A;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx(abA[0]), sy(abA[1]));
      ctx.lineTo(sx(abB[0]), sy(abB[1]));
      ctx.stroke();
      drawHandle(abA[0], abA[1], 'A', COL_A);
      drawHandle(abB[0], abB[1], 'B', COL_B);

      // 塑造模式：指针处画笔刷半径圈（半径按当前地貌的每单位米数换算成像素）
      if (editMode && cursor) {
        const rPx = (((editMode.radiusM || 0) / kmMetersPerUnit()) / (2 * WORLD.HALF)) * mapS;
        if (rPx > 0) {
          const ring = themeRGB('accent') || [255, 255, 255];
          ctx.beginPath();
          ctx.arc(sx(cursor[0]), sy(cursor[1]), rPx, 0, Math.PI * 2);
          ctx.lineWidth = 3;
          ctx.strokeStyle = rgbaCss(themeRGB('surface') || [255, 255, 255], 0.9);
          ctx.stroke();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = rgbaCss(ring, 1);
          ctx.stroke();
        }
      }
    },

    // 导出当前 2D 画面：先按当前状态重画一遍，再把画布叠到视口底色上（atlas 纸面下画布本身是透明的）。
    // 画布没有 toDataURL（极简 DOM 环境）时返回空串，外壳据此不触发下载。
    exportPNG() {
      api.draw(performance.now() / 1000);
      const w = canvas.width;
      const h = canvas.height;
      if (!(w > 0 && h > 0)) return '';
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const g = out.getContext('2d');
      const bg = themeRGB('viewport');
      if (bg) {
        g.fillStyle = rgbaCss(bg, 1);
        g.fillRect(0, 0, w, h);
      }
      g.drawImage(canvas, 0, 0);
      return typeof out.toDataURL === 'function' ? out.toDataURL('image/png') : '';
    },
  };

  // ------------------------------------------------------------ A/B 拖动
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function pick(px, py) {
    const da = Math.hypot(px - sx(abA[0]), py - sy(abA[1]));
    const db = Math.hypot(px - sx(abB[0]), py - sy(abB[1]));
    if (da > HIT_R && db > HIT_R) return null;
    return da <= db ? 'a' : 'b';
  }

  function toWorld(px, py) {
    const clamp = (v) => Math.min(WORLD.HALF, Math.max(-WORLD.HALF, v));
    return [clamp(((px - mapX) / mapS) * 2 * WORLD.HALF - WORLD.HALF), clamp(WORLD.HALF - ((py - mapY) / mapS) * 2 * WORLD.HALF)];
  }

  // 指针是否落在图幅内：塑造模式下在图幅外按下不落笔
  function inMap(px, py) {
    return px >= mapX && px <= mapX + mapS && py >= mapY && py <= mapY + mapS;
  }

  canvas.style.touchAction = 'none';
  // 键盘操作 2D 俯视图：方向键移动 A 端点，Alt + 方向键移动 B 端点（每次 0.05 世界单位，域半宽 1）
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    if (editMode) return;
    let dx = 0;
    let dy = 0;
    const step = 0.05;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = step;
    else if (e.key === 'ArrowDown') dy = -step;
    else return;
    e.preventDefault();
    const clamp = (v) => Math.min(WORLD.HALF, Math.max(-WORLD.HALF, v));
    const which = e.altKey ? 'b' : 'a';
    const p = which === 'a' ? abA : abB;
    const q = [clamp(p[0] + dx), clamp(p[1] + dy)];
    if (onAB) onAB(which === 'a' ? q : abA, which === 'b' ? q : abB);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = local(e);
    if (editMode) {
      if (painting || !inMap(px, py)) return;
      const p = toWorld(px, py);
      painting = true;
      cursor = p;
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      if (editMode.onStart) editMode.onStart(p[0], p[1]);
      e.preventDefault();
      return;
    }
    const hit = pick(px, py);
    if (!hit) return;
    dragging = hit;
    textMoving = true; // 拖端点期间收起图上的文字
    canvas.style.cursor = 'grabbing';
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    const [px, py] = local(e);
    if (editMode) {
      const p = toWorld(px, py);
      cursor = p;
      if (painting && editMode.onMove) editMode.onMove(p[0], p[1]);
      return;
    }
    if (!dragging) {
      canvas.style.cursor = pick(px, py) ? 'grab' : 'default';
      return;
    }
    const p = toWorld(px, py);
    if (onAB) onAB(dragging === 'a' ? p : abA, dragging === 'b' ? p : abB);
  });
  canvas.addEventListener('pointerleave', () => {
    if (editMode && !painting) cursor = null;
  });
  const end = (e) => {
    if (editMode) {
      if (!painting) return;
      painting = false;
      if (editMode.onEnd) editMode.onEnd();
      if (canvas.releasePointerCapture && canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      return;
    }
    if (!dragging) return;
    dragging = null;
    textMoving = false; // 停手：文字恢复
    canvas.style.cursor = 'default';
    if (canvas.releasePointerCapture && canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  return api;
}

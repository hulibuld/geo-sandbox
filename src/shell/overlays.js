// shell/overlays.js —— 叠加层：等高线（含间曲线、计曲线高程标注、示坡线）、雨粒子、风箭头、路径、高亮掩膜、
// 部位标注、剖面切面。
// 模块不直接碰 three.js，一律通过这里；2D 俯视图同步绘制等高线、路径、高亮、标注。
// 文件上半部分的纯函数（等高线分层、间曲线、示坡线方向、标注取点与避让、切面几何）不依赖 DOM 与 three，可在 Node 里直接自测。
import {
  BufferGeometry,
  BufferAttribute,
  LineSegments,
  LineBasicMaterial,
  LineDashedMaterial,
  Points,
  PointsMaterial,
  Mesh,
  MeshBasicMaterial,
  CylinderGeometry,
  ConeGeometry,
  InstancedMesh,
  Group,
  Sprite,
  SpriteMaterial,
  Vector3,
  Quaternion,
  Matrix4,
  Color,
  CanvasTexture,
  DoubleSide,
  DynamicDrawUsage,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from 'three';
import { WORLD, state, contourSegments } from '../core.js';
import { water } from '../water.js';
import { toRgb, toCss } from './state.js';
import { parseCssColor, rgbaCss, partKindToken, LABEL_FONT_PX, PART_FONT_PX } from './view2d.js';

const MAX_RAIN = 6000;
const RAIN_TOP = 0.55; // 雨粒子生成高度（地表以上，世界单位）
const RAIN_SLANT = 0.3; // 雨丝水平/竖直位移比
const RAIN_LEN = 0.07; // 雨丝长度（世界单位）
const TAU = Math.PI * 2;
const WIND_N = 7; // 风箭头每边个数
const WIND_HEIGHT = 0.3; // 风箭头离地高度（世界单位）
const PATH_HALF_WIDTH = 0.007;
const PATH_DOT_SPEED = 0.25; // 路径粒子推进速度（世界单位/秒）

// 间曲线只画在坡度不超过这个值的地方，陡坡上等高线本来就密，不再插半距线
export const HALF_MAX_SLOPE_DEG = 30;
const TICK_SPACING = 0.12; // 示坡线沿等高线的间距（世界单位）
const TICK_LENGTH = 0.03; // 示坡线长度（世界单位）
const MIN_GRADIENT = 1e-4; // 梯度小于这个值（米/米）时没有坡向可指，不画示坡线
const LABEL_SPACING = 0.36; // 计曲线标注沿线取候选点的间距（世界单位）
export const LABEL_BOX_W = 0.15; // 标注包围盒宽（世界单位）
export const LABEL_BOX_H = 0.055; // 标注包围盒高（世界单位）
export const LABEL_MARGIN = 0.03; // 标注中心离图框的最小距离（世界单位）
const LABEL_MAX_PER_LEVEL = 3; // 每个高程层最多保留的标注数
const LABEL_MIN_DIST = 0.22; // 任意两个标注中心的最小间距（世界单位）
const CUT_SAMPLES = 96; // 切面沿 A—B 的取样列数
const HALF_DASH = 0.022; // 3D 间曲线虚线段长（世界单位）
const HALF_GAP = 0.016; // 3D 间曲线虚线间隔（世界单位）
const LABEL_LIFT = 0.05; // 3D 标注离地高度（世界单位）
const LABEL_PLATE_GAP_PX = 2; // 计曲线高程数字与部位标注牌之间留的最小间隙（CSS 像素）
const CUT_OPACITY = 0.35;
// 部位标注：贴地投影（色环 + 同色色斑）、抬到地表之上的圆点、圆点上方的文字牌
export const PART_DOT_PX = 13; // 圆点直径（CSS 像素，再乘字体档位系数）
export const PART_DOT_GAP_PX = 3; // 文字牌底边离圆点上沿的间隙（CSS 像素）
export const PART_DOT_LIFT = 0.07; // 圆点中心离地表的高度（世界单位）
export const PART_DOT_REACH = 0.025; // 量圆点脚下地表最高点时的取样半径（世界单位）
export const PART_RING_R = 0.05; // 贴地色环外半径（世界单位）
export const PART_RING_INNER = 0.62; // 色环内半径占外半径的比例；内圈是半透明的同色色斑
export const PART_RING_SEG = 28; // 色环分段数
const PART_STEM_R = 0.0035; // 圆点到地表的引线半径（世界单位）
const PART_RING_LIFT = 3; // 贴地投影抬离地表的量（v3.LIFT 的倍数）
const PART_MARKER_DOT = 0.74; // 圆点贴图里实心圆占贴图半径的比例（外圈是衬底色描边）

// ---------------------------------------------------------------- 纯函数：雨落地
// 雨丝落到地表：干地上溅起几根短线（溅落），落在水面上是一圈扩散的涟漪——与积水衔接。
export const SPLASH_MAX = 360; // 同时存在的溅落 / 涟漪个数上限
export const SPLASH_SEG = 10; // 涟漪圆环的分段数
export const SPLASH_CROWN = 3; // 落地溅起的短线根数
export const SPLASH_VERTS = SPLASH_SEG * 2; // 每个槽位的顶点数（圆环满编；溅落只用前 SPLASH_CROWN 段）
export const SPLASH_LIFE = 0.42; // 生命时长（秒）
export const SPLASH_R = 0.03; // 涟漪最大半径（世界单位）
export const SPLASH_H = 0.018; // 溅起高度（世界单位）
export const SPLASH_RATE = 900; // 每秒最多生成多少个（池子 360、寿命 0.42 秒时正好周转得开）
// 画质两档的槽位上限：默认档只要精致档的三分之一（生成速率同比例降，落地时的水面 / 地表取样也少三分之二），
// 精致档保持满池。溅落与涟漪是雨丝的附属效果，默认档减量后仍看得出落地。
export const SPLASH_CAP_DEFAULT = 120;
export function splashCap(quality) {
  return quality === 'default' ? SPLASH_CAP_DEFAULT : SPLASH_MAX;
}

// landKind(surfaceM, groundM)：落点有水（水面高于地表）返回 1（涟漪），否则返回 0（溅落）。
export function landKind(surfaceM, groundM) {
  return Number.isFinite(surfaceM) && surfaceM > groundM ? 1 : 0;
}

// writeSplash(out, base, kind, p, phase, x, y, z)：把一个槽位的顶点写进 out（从 base 起；x、y、z 是世界坐标）。
// p ∈ [0,1) 是生命进度：涟漪半径随 p 线性长大；溅落的三根短线先升后落（sin）。没用到的那几段写成同一点（零长度线段，不画）。
export function writeSplash(out, base, kind, p, phase, x, y, z) {
  const q = p < 0 ? 0 : p > 1 ? 1 : p;
  let o = base;
  if (kind === 1) {
    const r = SPLASH_R * (0.2 + 0.8 * q);
    for (let k = 0; k < SPLASH_SEG; k++) {
      const a0 = phase + (k / SPLASH_SEG) * TAU;
      const a1 = phase + ((k + 1) / SPLASH_SEG) * TAU;
      out[o++] = x + r * Math.cos(a0);
      out[o++] = y;
      out[o++] = z + r * Math.sin(a0);
      out[o++] = x + r * Math.cos(a1);
      out[o++] = y;
      out[o++] = z + r * Math.sin(a1);
    }
    return;
  }
  const len = SPLASH_H * Math.sin(Math.PI * q);
  for (let k = 0; k < SPLASH_CROWN; k++) {
    const a = phase + (k / SPLASH_CROWN) * TAU;
    out[o++] = x;
    out[o++] = y;
    out[o++] = z;
    out[o++] = x + Math.cos(a) * len * 0.6;
    out[o++] = y + len;
    out[o++] = z + Math.sin(a) * len * 0.6;
  }
  for (let k = SPLASH_CROWN * 2; k < SPLASH_VERTS; k++) {
    out[o++] = x;
    out[o++] = y;
    out[o++] = z;
  }
}

function niceStep(span, target) {
  if (!(span > 0)) return 1;
  const raw = span / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// 自动等高距：按地形起伏取整到 1/2/5×10^k，目标约 12 条等高线
export function autoContourInterval(grid) {
  return niceStep(Math.max(grid.max - grid.min, 1), 12);
}

// ---------------------------------------------------------------- 纯函数：等高线分层
// contourLevels：落在 (grid.min, grid.max) 内的等高距整数倍高程，升序。
export function contourLevels(grid, interval) {
  const levels = [];
  if (!grid || !(interval > 0)) return levels;
  const k0 = Math.floor(grid.min / interval) + 1; // 第一个严格大于 min 的整数倍
  const k1 = Math.ceil(grid.max / interval) - 1; // 最后一个严格小于 max 的整数倍
  for (let k = k0; k <= k1; k++) levels.push(k * interval);
  return levels;
}

// isIndexLevel：level 是不是计曲线（等高距 × indexEvery 的整数倍，含 0 m）。
export function isIndexLevel(level, interval, indexEvery) {
  const every = interval * indexEvery;
  if (!(every > 0)) return false;
  const q = level / every;
  return Math.abs(q - Math.round(q)) < 1e-6;
}

function concatSeg(a, b) {
  if (!a || !a.length) return b && b.length ? b : null;
  if (!b || !b.length) return a;
  const out = new Float32Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

// buildContourLayers：按等高距与计曲线间隔把等高线分成计曲线与首曲线两批线段。
// 返回 { index, mid, indexParts }，indexParts 是逐条计曲线 [{ level, seg }]，给高程标注取点用。
export function buildContourLayers(grid, interval, indexEvery) {
  const out = { index: null, mid: null, indexParts: [] };
  if (!grid || !(interval > 0)) return out;
  for (const level of contourLevels(grid, interval)) {
    const seg = contourSegments(grid, level);
    if (!seg.length) continue;
    if (isIndexLevel(level, interval, indexEvery)) {
      out.index = concatSeg(out.index, seg);
      out.indexParts.push({ level, seg });
    } else {
      out.mid = concatSeg(out.mid, seg);
    }
  }
  return out;
}

// halfContourLevels：间曲线高程 = 二分之一等高距的奇数倍（偶数倍就是首曲线/计曲线本身，不重复画）。
export function halfContourLevels(grid, interval) {
  const levels = [];
  if (!grid || !(interval > 0)) return levels;
  const half = interval / 2;
  const k0 = Math.floor(grid.min / half) + 1;
  const k1 = Math.ceil(grid.max / half) - 1;
  for (let k = k0; k <= k1; k++) {
    if (k % 2 === 0) continue;
    levels.push(k * half);
  }
  return levels;
}

function nodeIndex(v, N) {
  const i = Math.round((v + WORLD.HALF) * 0.5 * (N - 1));
  return i < 0 ? 0 : i > N - 1 ? N - 1 : i;
}

// halfContourSegments：间曲线线段。坡度超过 maxSlopeDeg 的线段丢弃（陡坡上等高线本来就密）。
export function halfContourSegments(grid, interval, maxSlopeDeg = HALF_MAX_SLOPE_DEG) {
  if (!grid || !(interval > 0)) return new Float32Array(0);
  const N = grid.N;
  const out = [];
  for (const level of halfContourLevels(grid, interval)) {
    const seg = contourSegments(grid, level);
    for (let k = 0; k < seg.length; k += 4) {
      const mx = (seg[k] + seg[k + 2]) / 2;
      const my = (seg[k + 1] + seg[k + 3]) / 2;
      if (grid.slopeDeg(nodeIndex(mx, N), nodeIndex(my, N)) > maxSlopeDeg) continue;
      out.push(seg[k], seg[k + 1], seg[k + 2], seg[k + 3]);
    }
  }
  return Float32Array.from(out);
}

// ---------------------------------------------------------------- 纯函数：示坡线
// gridGradient：栅格在某点的坡度梯度 [dz/dx, dz/dy]（米/米），中央差分，步长取一个格距。
export function gridGradient(grid, x, y) {
  const d = 2 / (grid.N - 1); // 一个格距（世界单位）
  const dm = d * (grid.metersPerUnit || WORLD.METERS_PER_UNIT); // 同一个格距（米），按该地貌的每单位米数算
  const gx = (grid.sample(x + d, y) - grid.sample(x - d, y)) / (2 * dm);
  const gy = (grid.sample(x, y + d) - grid.sample(x, y - d)) / (2 * dm);
  return [gx, gy];
}

// slopeTickSegments：示坡线。取点在线段中点里挑，方向取栅格梯度的反方向（指向坡度降低的方向），
// 不凭线段走向猜。任意两根示坡线的间距不小于 spacing（按空间位置筛，不依赖线段的排列顺序）；
// 梯度太平（没有坡向）或线端出域的丢弃。返回 [x1,y1,x2,y2,...]。
export function slopeTickSegments(grid, seg, { spacing = TICK_SPACING, length = TICK_LENGTH } = {}) {
  if (!grid || !seg || !seg.length) return new Float32Array(0);
  const cell = spacing > 0 ? spacing : TICK_SPACING;
  const out = [];
  const placed = []; // 已放置示坡线的起点
  const buckets = new Map(); // 粗网格 -> 落在该格里的起点下标，查 3×3 邻格即可覆盖 cell 距离内
  const key = (cx, cy) => cx * 4096 + cy;
  for (let k = 0; k < seg.length; k += 4) {
    const mx = (seg[k] + seg[k + 2]) / 2;
    const my = (seg[k + 1] + seg[k + 3]) / 2;
    const cx = Math.floor((mx + WORLD.HALF) / cell);
    const cy = Math.floor((my + WORLD.HALF) / cell);
    let clash = false;
    for (let dj = -1; dj <= 1 && !clash; dj++) {
      for (let di = -1; di <= 1 && !clash; di++) {
        const list = buckets.get(key(cx + di, cy + dj));
        if (!list) continue;
        for (const id of list) {
          if (Math.hypot(placed[id][0] - mx, placed[id][1] - my) < cell) {
            clash = true;
            break;
          }
        }
      }
    }
    if (clash) continue;
    const [gx, gy] = gridGradient(grid, mx, my);
    const g = Math.hypot(gx, gy);
    if (!(g > MIN_GRADIENT)) continue;
    const ex = mx - (gx / g) * length;
    const ey = my - (gy / g) * length;
    if (Math.abs(ex) > WORLD.HALF || Math.abs(ey) > WORLD.HALF) continue;
    placed.push([mx, my]);
    const kk = key(cx, cy);
    const bucket = buckets.get(kk);
    if (bucket) bucket.push(placed.length - 1);
    else buckets.set(kk, [placed.length - 1]);
    out.push(mx, my, ex, ey);
  }
  return Float32Array.from(out);
}

// ---------------------------------------------------------------- 纯函数：计曲线高程标注
// formatLevel：高程数值写法，整数米；带负号，0 写「0」。
export function formatLevel(level) {
  return String(Math.round(level));
}

// indexLabelPoints：沿每条计曲线按 spacing 取候选点，再按下面三条取舍：
// 1）标注值 0 m 这条等高线不标高程数字（海平面本身就是 0，标出来没有信息量；按基准换算后同理）；
// 2）每个高程层最多保留 LABEL_MAX_PER_LEVEL 个，沿线尽量均匀取；
// 3）任意两个标注中心的间距不小于 LABEL_MIN_DIST，贴到图框、包围盒出图框或间距不够的候选点直接舍弃。
// datum：标注基准（米），默认 0 = 标绝对高程；沙丘地貌取沙床基准，标相对沙床的净高。
// 返回 [{ x, y, text, level }]，域坐标。
export function indexLabelPoints(
  grid,
  indexParts,
  { spacing = LABEL_SPACING, boxW = LABEL_BOX_W, boxH = LABEL_BOX_H, margin = LABEL_MARGIN, datum = 0 } = {},
) {
  const labels = [];
  if (!grid || !indexParts || !indexParts.length) return labels;
  const lim = WORLD.HALF - margin;
  const placed = [];
  for (const part of indexParts) {
    const seg = part.seg;
    if (!seg || !seg.length) continue;
    const shown = part.level - datum; // 标注值（相对基准）
    if (Math.abs(shown) < 1e-9) continue; // 0 m 这条等高线不标高程数字
    // 沿线取候选点；中心离图框太近、包围盒出图框的先丢掉
    const cands = [];
    let acc = spacing * 0.5;
    for (let k = 0; k < seg.length; k += 4) {
      const len = Math.hypot(seg[k + 2] - seg[k], seg[k + 3] - seg[k + 1]);
      acc += len;
      if (acc < spacing) continue;
      acc -= spacing;
      const x = (seg[k] + seg[k + 2]) / 2;
      const y = (seg[k + 1] + seg[k + 3]) / 2;
      if (Math.abs(x) > lim || Math.abs(y) > lim) continue;
      if (Math.abs(x) + boxW / 2 > WORLD.HALF || Math.abs(y) + boxH / 2 > WORLD.HALF) continue;
      cands.push({ x, y });
    }
    // 每个高程层最多留 LABEL_MAX_PER_LEVEL 个：按候选点沿线的顺序均匀取
    const n = Math.min(LABEL_MAX_PER_LEVEL, cands.length);
    for (let i = 0; i < n; i++) {
      const c = cands[Math.floor(((i + 0.5) * cands.length) / n)];
      let clash = false;
      for (const p of placed) {
        if (Math.hypot(p.x - c.x, p.y - c.y) < LABEL_MIN_DIST) {
          clash = true;
          break;
        }
        if (Math.abs(p.x - c.x) < boxW && Math.abs(p.y - c.y) < boxH) {
          clash = true;
          break;
        }
      }
      if (clash) continue; // 间距不够就舍弃，不缩小字号、不叠在一起
      placed.push({ x: c.x, y: c.y });
      labels.push({ x: c.x, y: c.y, text: formatLevel(shown), level: part.level });
    }
  }
  return labels;
}

// ---------------------------------------------------------------- 纯函数：剖面切面
// cutPlaneBaseMeters：切面下沿的默认高程（米），取当前栅格的最低点。
export function cutPlaneBaseMeters(grid) {
  return grid ? grid.min : 0;
}

// cutPlaneGeometry：沿 A—B 均匀取 n 列，每列上沿取地表高程、下沿取基底高程（米）。
// 返回 { n, x, y, top, bottom }，x/y 是域坐标。
export function cutPlaneGeometry(grid, a, b, baseMeters, samples = CUT_SAMPLES) {
  const n = Math.max(2, Math.floor(samples));
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const top = new Float32Array(n);
  const bottom = new Float32Array(n);
  if (!grid) return { n, x, y, top, bottom };
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    x[k] = a[0] + (b[0] - a[0]) * t;
    y[k] = a[1] + (b[1] - a[1]) * t;
    top[k] = grid.sample(x[k], y[k]);
    bottom[k] = baseMeters;
  }
  return { n, x, y, top, bottom };
}

// ---------------------------------------------------------------- 纯函数：部位标注
// normalizePartLabels：过滤掉缺坐标或缺文字的项，坐标夹到域内，kind 缺省按 '' 处理；rank（取牌位置时的优先级）原样带下来。
export function normalizePartLabels(list) {
  const out = [];
  if (!Array.isArray(list)) return out;
  const clamp = (v) => Math.min(WORLD.HALF, Math.max(-WORLD.HALF, Number(v) || 0));
  for (const it of list) {
    if (!it || !Number.isFinite(Number(it.x)) || !Number.isFinite(Number(it.y))) continue;
    if (it.text == null || it.text === '') continue;
    out.push({ x: clamp(it.x), y: clamp(it.y), text: String(it.text), kind: it.kind == null ? '' : String(it.kind), rank: Number(it.rank) || 0 });
  }
  return out;
}

// 贴地投影的几何：按极坐标取点，逐点贴地（groundY(x, y) + lift），分内圈色斑与外圈色环两组三角形。
// groundY：地表高度取值器（世界单位，域坐标入参）；顶点坐标夹在域内，不会伸到图块外面。
export function partRingGeometry(groundY, x, y, { r = PART_RING_R, inner = PART_RING_INNER, seg = PART_RING_SEG, lift = 0 } = {}) {
  const clamp = (v) => Math.min(WORLD.HALF, Math.max(-WORLD.HALF, v));
  const radii = [0, 0.5 * inner * r, inner * r, 0.5 * (inner + 1) * r, r];
  const pos = [];
  const put = (px, py) => {
    const qx = clamp(px);
    const qy = clamp(py);
    pos.push(qx, groundY(qx, qy) + lift, -qy);
  };
  put(x, y);
  for (let k = 1; k < radii.length; k++) {
    for (let s = 0; s < seg; s++) {
      const th = (s / seg) * Math.PI * 2;
      put(x + radii[k] * Math.cos(th), y + radii[k] * Math.sin(th));
    }
  }
  const row = (k) => 1 + (k - 1) * seg;
  const band = (k0, k1) => {
    const out = [];
    for (let s = 0; s < seg; s++) {
      const s1 = (s + 1) % seg;
      const a = row(k0) + s;
      const b = row(k0) + s1;
      const c = row(k1) + s;
      const d = row(k1) + s1;
      out.push(a, b, c, b, d, c);
    }
    return out;
  };
  const spot = [];
  for (let s = 0; s < seg; s++) spot.push(0, row(1) + s, row(1) + ((s + 1) % seg));
  spot.push(...band(1, 2));
  return { position: Float32Array.from(pos), spot: Uint16Array.from(spot), ring: Uint16Array.from([...band(2, 3), ...band(3, 4)]) };
}

// 圆点中心的高度：取圆点脚下（半径 r 内）地表最高点再加抬升量，整颗圆点都在地表之上。
export function partDotHeight(groundY, x, y, { r = PART_DOT_REACH, lift = PART_DOT_LIFT } = {}) {
  let top = groundY(x, y);
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    top = Math.max(top, groundY(x + r * Math.cos(th), y + r * Math.sin(th)));
  }
  return top + lift;
}

// ---------------------------------------------------------------- 纯函数：标注遮挡
// 标注被地形挡住了没有：从标注点朝相机方向逐段取样，射线低于地表就是被挡住。
// groundY：地表高度取值器（世界单位，域坐标入参）；(px, py, pz) 是标注点的 three 坐标（y 为高度，z = −域 y）；
// (dx, dy, dz) 是从标注点指向相机的方向（不必归一化）。取样走出图块即视为没被挡住（再往外只有背景）。
export const LABEL_OCCLUSION_STEP = 0.005; // 取样步长（世界单位，约 10 m）
export const LABEL_OCCLUSION_EPS = 0.002; // 射线低于地表超过这个量才算挡住（贴着地表时不误判）

export function labelOccluded(groundY, px, py, pz, dx, dy, dz, { step = LABEL_OCCLUSION_STEP, eps = LABEL_OCCLUSION_EPS, limit = WORLD.HALF } = {}) {
  const len = Math.hypot(dx, dy, dz);
  if (!(len > 0) || !(step > 0)) return false;
  const ux = dx / len;
  const uy = dy / len;
  const uz = dz / len;
  // 最多走 8 个世界单位（域宽 2，斜穿不到 3）；走出图块就停
  for (let t = step; t < 8; t += step) {
    const x = px + ux * t;
    const y = py + uy * t;
    const z = pz + uz * t;
    if (x < -limit || x > limit || z < -limit || z > limit) return false;
    if (y < groundY(x, -z) - eps) return true;
  }
  return false;
}

// ---------------------------------------------------------------- 纯函数：部位标注牌的屏幕空间避让
// 圆点钉在真实部位上不动，文字牌在屏幕空间里就近找位置：不压别的牌子、不压任何圆点、不出屏；牌子紧挨着自己的圆点，不画引线。
// 候选位置按「离圆点由近到远」的固定顺序试（正上 → 右上 → 左上 → 右 → 左 → 右下 → 左下 → 正下，轮次由内到外），
// 先排的标注拿离自己最近的位置，后排的绕开它；全部候选都被占时取被压面积最小的那个。全程确定，没有随机量。
export const PART_PLATE_GAP_PX = 4; // 牌子之间、牌子与圆点之间的最小间隙（CSS 像素）
export const PART_PLATE_RINGS = 4; // 候选位置分几圈

// 候选位置：牌子中心相对圆点的偏移（像素，y 向下）
export function partPlateSlots(w, h, dotR) {
  const out = [];
  const step = h + 2 * PART_PLATE_GAP_PX;
  for (let ring = 0; ring < PART_PLATE_RINGS; ring++) {
    const ox = dotR + PART_PLATE_GAP_PX + w / 2 + ring * step;
    const oy = dotR + PART_PLATE_GAP_PX + h / 2 + ring * step;
    out.push([0, -oy], [ox, -oy], [-ox, -oy], [ox, 0], [-ox, 0], [ox, oy], [-ox, oy], [0, oy]);
  }
  return out;
}

// items：[{ x, y, w, h, dotR, pri }]（x、y = 圆点在屏幕上的位置，w、h = 牌子在屏幕上的宽高，pri = 优先级，越大越先排）
// view：{ w, h } 视口尺寸（像素）；省略时不做「不出屏」的夹取。
// 返回 [{ cx, cy, l, t, r, b }]：牌子中心与外框（像素，y 向下）。
export function layoutPartPlates(items, view) {
  const n = items.length;
  const order = items.map((_, k) => k).sort((a, b) => (items[b].pri || 0) - (items[a].pri || 0) || items[a].y - items[b].y || items[a].x - items[b].x || a - b);
  const placed = [];
  const out = new Array(n);
  const G = PART_PLATE_GAP_PX;
  // 一块牌子（外框 l t r b）与已放好的牌子（留 G 的间隙）、与任何圆点压了多少面积
  const clash = (l, t, r, b) => {
    let area = 0;
    for (const p of placed) {
      const w = Math.min(r + G, p.r) - Math.max(l - G, p.l);
      const h = Math.min(b + G, p.b) - Math.max(t - G, p.t);
      if (w > 0 && h > 0) area += w * h;
    }
    for (const it of items) {
      const px = Math.min(r, Math.max(l, it.x));
      const py = Math.min(b, Math.max(t, it.y));
      const d = Math.hypot(it.x - px, it.y - py);
      if (d < it.dotR + G) area += (it.dotR + G - d) * (it.dotR + G - d);
    }
    return area;
  };
  for (const k of order) {
    const it = items[k];
    let best = null;
    for (const [dx, dy] of partPlateSlots(it.w, it.h, it.dotR)) {
      let l = it.x + dx - it.w / 2;
      let r = it.x + dx + it.w / 2;
      let t = it.y + dy - it.h / 2;
      let b = it.y + dy + it.h / 2;
      if (view) {
        const sx = l < 0 ? -l : r > view.w ? view.w - r : 0;
        const sy = t < 0 ? -t : b > view.h ? view.h - b : 0;
        l += sx;
        r += sx;
        t += sy;
        b += sy;
      }
      const cost = clash(l, t, r, b);
      if (!best || cost < best.cost) best = { l, t, r, b, cost };
      if (cost === 0) break;
    }
    placed.push(best);
    out[k] = { cx: (best.l + best.r) / 2, cy: (best.t + best.b) / 2, l: best.l, t: best.t, r: best.r, b: best.b };
  }
  return out;
}

let dotTexture = null;
function getDotTexture() {
  if (dotTexture) return dotTexture;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 2, 16, 16, 15);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  dotTexture = new CanvasTexture(c);
  return dotTexture;
}

// 圆点贴图：实心圆 + 一圈衬底色描边，按「填充色 | 描边色」缓存（种类与主题的组合很少）
const markerTextures = new Map();
function getMarkerTexture(fill, halo) {
  const key = `${fill}|${halo}`;
  let tex = markerTextures.get(key);
  if (tex) return tex;
  const S = 64;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2);
  g.fillStyle = halo;
  g.fill();
  g.beginPath();
  g.arc(S / 2, S / 2, (S / 2 - 1) * PART_MARKER_DOT, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = LinearMipmapLinearFilter;
  markerTextures.set(key, tex);
  return tex;
}

function threeColor(rgb) {
  return new Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, SRGBColorSpace);
}

function disposeObject(obj) {
  if (!obj) return;
  if (obj.parent) obj.parent.remove(obj);
  if (obj.geometry) obj.geometry.dispose();
  if (obj.material) obj.material.dispose();
}

// 精灵的几何体是 three 内部共享的，只释放自己建的纹理与材质
// 精灵材质回收复用：重建标注时把材质整批销毁会让 three 把精灵的着色器程序销毁重编
// （实测侵蚀动画结束时卡约 250 ms）。材质进池后只换纹理，程序不重建。
// 两池材质的深度测试都关掉：标注露出来时整块画在最上层，不被地形切掉半截；
// 被地形挡住时整块不画，由每帧的遮挡判断决定（见 updateSpriteScales）。
const spriteMaterialPool = [];
const partSpriteMaterialPool = [];

function disposeSprite(sp) {
  if (!sp) return;
  if (sp.parent) sp.parent.remove(sp);
  const mat = sp.material;
  if (mat) {
    if (mat.map && !mat.userData.sharedMap) mat.map.dispose();
    mat.map = null;
    (mat.userData.pool || spriteMaterialPool).push(mat);
  }
}

// 程序化文字精灵：文字与衬底都画在 canvas 上，不取任何外部图片或字体。
// 纹理按屏幕尺寸 × 像素比生成（一个纹素对一个设备像素），精灵缩放每帧按 v3.pxPerUnit 重算，
// 所以标注在屏幕上始终是固定字号，拉近拉远都不会糊也不会忽大忽小。
function drawTextTexture(text, { color, halo, screenPx, pixelRatio = 1, anisotropy = 1 }) {
  const fontPx = Math.max(8, Math.round(screenPx * pixelRatio));
  const pad = Math.round(fontPx * 0.45);
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = `${fontPx}px sans-serif`;
  const textW = Math.ceil(probe.measureText(text).width);
  const c = document.createElement('canvas');
  c.width = Math.max(2, textW + pad * 2);
  c.height = Math.max(2, Math.round(fontPx * 1.4) + pad);
  const g = c.getContext('2d');
  g.font = `${fontPx}px sans-serif`;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.lineJoin = 'round';
  const cy = c.height / 2;
  g.lineWidth = Math.max(2, fontPx * 0.24);
  g.strokeStyle = halo;
  g.strokeText(text, pad, cy);
  g.fillStyle = color;
  g.fillText(text, pad, cy);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.anisotropy = Math.max(1, anisotropy);
  return { tex, screenH: (screenPx * c.height) / fontPx, aspect: c.width / c.height }; // screenH：精灵整块在屏幕上的高度（CSS 像素）
}

// alwaysOnTop 为 true 的牌子用另一池材质（圆点旁的文字牌重建得更勤）；两池都不测深度。
// 深度测试关掉后牌子不会被地形切掉半截；被地形整个挡住时由每帧的遮挡判断隐藏。
function makeTextSprite(text, { color, halo, screenPx, pixelRatio = 1, anisotropy = 1, alwaysOnTop = false }) {
  const { tex, screenH, aspect } = drawTextTexture(text, { color, halo, screenPx, pixelRatio, anisotropy });
  const pool = alwaysOnTop ? partSpriteMaterialPool : spriteMaterialPool;
  const mat = pool.pop() || new SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true });
  mat.userData.pool = pool;
  mat.map = tex;
  mat.needsUpdate = true; // 池里拿出来的材质换过纹理：让 three 重新取一次程序（命中缓存，不重编）
  const sp = new Sprite(mat);
  // 底边中点落在标注点上：整块牌子都在地面之上，不会被脚下这块地形切掉下半截
  sp.center.set(0.5, 0);
  sp.userData.screenH = screenH;
  sp.userData.aspect = aspect;
  sp.renderOrder = 20;
  return sp;
}

// 部位标注的圆点：屏幕定尺寸的实心圆，depthTest 关闭——露出来时整颗圆点完整画出，不会卡进模型里；
// 被地形挡住时由每帧的遮挡判断隐藏。screenPx 是圆点实心部分在屏幕上的直径（CSS 像素）。
function makeDotSprite(fill, halo, screenPx, anisotropy = 1) {
  const mat = new SpriteMaterial({ map: getMarkerTexture(fill, halo), depthTest: false, depthWrite: false, transparent: true });
  mat.userData.sharedMap = true; // 贴图按颜色缓存、多个圆点共用，回收时不释放
  const sp = new Sprite(mat);
  sp.userData.screenH = screenPx / PART_MARKER_DOT;
  sp.userData.aspect = 1;
  sp.renderOrder = 15; // 排在文字牌（20）之前：两个标注挨得近时，文字压在圆点上，圆点不盖住文字
  return sp;
}

// 部位标注的贴地投影：色环（不透明）与内圈色斑（半透明），逐点贴地并抬离地表 lift，polygonOffset 再往镜头方向推一点。
function makeGroundMesh(position, index, rgb, opacity) {
  const geom = new BufferGeometry();
  geom.setAttribute('position', new BufferAttribute(position, 3));
  geom.setIndex(new BufferAttribute(index, 1));
  const mat = new MeshBasicMaterial({
    color: threeColor(rgb),
    transparent: true,
    opacity,
    side: DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return mesh;
}

// 圆点到地表的引线：从贴地投影中心竖直伸到圆点中心。
function makeStem(x, y, y0, y1, rgb) {
  const len = Math.max(1e-4, y1 - y0);
  const geom = new CylinderGeometry(PART_STEM_R, PART_STEM_R, len, 6);
  geom.translate(0, len / 2, 0); // 底端在原点，沿 +Y 伸出
  const mat = new MeshBasicMaterial({ color: threeColor(rgb), transparent: true, opacity: 0.85, depthWrite: false });
  const mesh = new Mesh(geom, mat);
  mesh.position.set(x, y0, -y);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return mesh;
}

// createOverlays({ v3, v2, getGrid, rainScale, onChange, theme, getQuality })
// v3：viewport3d；v2：view2d；getGrid()：当前栅格；rainScale()：雨粒子数量的倍率（低性能档 0.5）；
// theme：外壳的主题取值器（get(name) / fontScale()），缺省时 3D 标注用中性色；
// getQuality()：'default' | 'fine'，缺省按 'fine'；只作为画质档的取值器对外暴露，叠加层不再按档位隐藏任何对象；
// onChange(what)：叠加层变化时通知外壳重绘。
export function createOverlays({ v3, v2, getGrid, rainScale, onChange, theme, getQuality }) {
  const notify = (what) => {
    if (onChange) onChange(what);
  };
  const scale = typeof rainScale === 'function' ? rainScale : () => 1;
  const quality = typeof getQuality === 'function' ? getQuality : () => 'fine';

  let contourInterval = null; // null = 自动；0 = 不画；>0 = 固定等高距（米）
  let contourIndexEvery = 5;
  let contourHalf = false; // 间曲线
  let contourIndexLabels = true; // 计曲线高程标注
  let contourSlopeTicks = false; // 示坡线
  let contourDatum = 0; // 计曲线高程标注的基准（米）：0 = 绝对高程；沙丘地貌取沙床基准，标相对沙床的净高
  let rain = null;
  let splash = null; // 雨落地的溅落 / 涟漪槽位池
  let wind = null;
  let paths = [];
  let highlight = null;
  let settle = null; // { mask, drop（米）, ms, t（已过毫秒） }

  let extras = { grid: null, interval: -1, indexEvery: -1, flags: '', datum: -1, data: null }; // 等高线附加层的缓存
  let halfLayer = null; // 3D 间曲线
  let tickLayer = null; // 3D 示坡线
  let indexSprites = []; // 3D 计曲线高程标注
  let extrasHidden = false; // 交互期间计曲线标注先收起来（见 hideContourExtras）
  let labelsVisible = true; // 顶上「图上文字」开关：关掉后部位标注与计曲线高程数字都不画
  let textMoving = false; // 相机拖动 / 旋转 / 缩放期间暂时收起文字，停手后恢复
  let partLabels = []; // 部位标注 [{ x, y, text, kind, rank }]
  let partSprites = []; // 3D 部位标注的文字牌
  let partDots = []; // 3D 部位标注的圆点
  let partMeshes = []; // 3D 部位标注的贴地投影（色环、色斑）与圆点到地表的竖线
  let partSlots = []; // 3D 部位标注的成套物件 [{ x, y, dotY, sp, dot, dotPx, rank, text }]
  let partLayout = []; // 最近一次排布的结果（屏幕像素），给 partLayout() 读
  let viewCam = null; // 渲染时由 three 传进来的相机与渲染器（viewport3d 不对外暴露它们）
  let viewRenderer = null;
  let cutPlaneOn = false;
  let cutPlaneBase = null; // 切面下沿高程（米）；null = 取栅格最低点
  let cutPlaneMesh = null;
  let lastGrid = null;
  let lastABKey = '';
  let paused = false; // 交互期间（滑块拖动）不按栅格变化重算附加层：等高线、标注、切面等停手后补算
  let lastThemeSig = '';
  let lastSpritePr = 1; // 生成标注纹理时用的像素比

  // 主题色：优先用外壳传进来的 theme；没传时退回读 :root 上的同名 CSS 变量（与 theme.get 同一份来源）。
  // 缓存按 data-theme 与 --font-scale 失效，外观或字体档位切换后自动重读。
  const cssCache = { sig: '', map: new Map() };
  function cssVar(name) {
    if (typeof document === 'undefined' || typeof window === 'undefined') return '';
    const root = document.documentElement;
    const sig = `${root.getAttribute('data-theme') || ''}|${root.style.getPropertyValue('--font-scale') || ''}`;
    if (cssCache.sig !== sig) {
      cssCache.sig = sig;
      cssCache.map.clear();
    }
    if (!cssCache.map.has(name)) {
      cssCache.map.set(name, window.getComputedStyle(root).getPropertyValue(`--${name}`).trim());
    }
    return cssCache.map.get(name);
  }

  function themeRGB(name) {
    if (theme && typeof theme.get === 'function') {
      const rgb = parseCssColor(theme.get(name));
      if (rgb) return rgb;
    }
    return parseCssColor(cssVar(name));
  }

  function fontScale() {
    if (theme && typeof theme.fontScale === 'function') {
      const f = theme.fontScale();
      if (f > 0) return f;
    }
    const f = parseFloat(cssVar('font-scale'));
    return Number.isFinite(f) && f > 0 ? f : 1;
  }

  function themeSignature() {
    const t = themeRGB('text');
    const s = themeRGB('surface');
    const a = themeRGB('accent');
    return `${t ? t.join(',') : ''}|${s ? s.join(',') : ''}|${a ? a.join(',') : ''}|${fontScale()}`;
  }

  // ------------------------------------------------------------ 等高线
  function contourSpec() {
    const grid = getGrid();
    let interval = 0;
    if (contourInterval == null) interval = grid ? autoContourInterval(grid) : 0;
    else interval = contourInterval;
    return { interval, indexEvery: contourIndexEvery, half: contourHalf, indexLabels: contourIndexLabels, slopeTicks: contourSlopeTicks };
  }

  // 等高线附加层：间曲线、示坡线、计曲线标注。与 3D / 2D 的首批等高线用同一套分层规则。
  // 缓存键带上三个开关，切换开关时不会拿到旧结果；垂直夸张只影响贴地高度，不影响这里的线段坐标。
  function contourExtras() {
    const grid = getGrid();
    const { interval, indexEvery } = contourSpec();
    if (!grid || !(interval > 0)) return null;
    const flags = `${contourHalf ? 1 : 0}${contourIndexLabels ? 1 : 0}${contourSlopeTicks ? 1 : 0}`;
    if (
      extras.grid === grid &&
      extras.interval === interval &&
      extras.indexEvery === indexEvery &&
      extras.flags === flags &&
      extras.datum === contourDatum
    ) {
      return extras.data;
    }
    const layers = buildContourLayers(grid, interval, indexEvery);
    const data = {
      layers,
      half: contourHalf ? halfContourSegments(grid, interval) : null,
      ticks: contourSlopeTicks ? slopeTickSegments(grid, layers.index) : null,
      // 计曲线高程标注：按标注基准换算（沙丘地貌标相对沙床的净高，其余地貌基准为 0 即绝对高程）
      labels: contourIndexLabels ? indexLabelPoints(grid, layers.indexParts, { datum: contourDatum }) : null,
    };
    extras = { grid, interval, indexEvery, flags, datum: contourDatum, data };
    return data;
  }

  function ensureLineLayers() {
    if (!v3.ok || halfLayer) return;
    halfLayer = new LineSegments(
      new BufferGeometry(),
      new LineDashedMaterial({
        color: 0x000000,
        dashSize: HALF_DASH,
        gapSize: HALF_GAP,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    tickLayer = new LineSegments(
      new BufferGeometry(),
      new LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false }),
    );
    for (const o of [halfLayer, tickLayer]) {
      o.frustumCulled = false;
      o.visible = false;
      v3.group.add(o);
    }
    const ink = themeRGB('text');
    if (ink) {
      halfLayer.material.color.copy(threeColor(ink));
      tickLayer.material.color.copy(threeColor(ink));
    }
  }

  // 贴地线段层：线段两端都按 v3.groundY 贴地，再抬离地表 lift
  function setGroundLines(layer, seg, lift) {
    if (!layer) return;
    const n = seg && seg.length ? seg.length / 4 : 0;
    if (!n || !v3.ok) {
      layer.visible = false;
      return;
    }
    const arr = new Float32Array(n * 6);
    for (let s = 0; s < n; s++) {
      const q = s * 4;
      const p = s * 6;
      arr[p] = seg[q];
      arr[p + 1] = v3.groundY(seg[q], seg[q + 1]) + lift;
      arr[p + 2] = -seg[q + 1];
      arr[p + 3] = seg[q + 2];
      arr[p + 4] = v3.groundY(seg[q + 2], seg[q + 3]) + lift;
      arr[p + 5] = -seg[q + 3];
    }
    layer.geometry.dispose();
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(arr, 3));
    layer.geometry = geom;
    if (layer.material.isLineDashedMaterial) layer.computeLineDistances();
    layer.visible = true;
  }

  function clearSprites(list) {
    for (const sp of list) disposeSprite(sp);
    return [];
  }

  // 渲染器的像素比与最大各向异性：纹理按像素比生成，各向异性过滤按渲染器上限给
  function spritePixelRatio() {
    return typeof v3.pixelRatio === 'function' && v3.pixelRatio() > 0 ? v3.pixelRatio() : 1;
  }

  function spriteAnisotropy() {
    return typeof v3.maxAnisotropy === 'function' && v3.maxAnisotropy() > 0 ? v3.maxAnisotropy() : 1;
  }

  // 从标注点指向相机的方向：正交相机各像素方向相同（取相机朝向的反方向），透视相机按「相机位置 − 标注点」。
  // 拿不到相机时退回视口给的基向量（按正交处理）。
  const dirVec = new Vector3();
  function dirToCamera(p) {
    if (viewCam) {
      if (viewCam.isOrthographicCamera) return viewCam.getWorldDirection(dirVec).negate();
      return dirVec.copy(p).sub(viewCam.position).normalize();
    }
    const basis = typeof v3.viewBasis === 'function' ? v3.viewBasis() : null;
    if (!basis) return null;
    return dirVec.set(-basis.fwd[0], -basis.fwd[1], -basis.fwd[2]);
  }

  // 标注被地形挡住了没有（标注点朝相机方向的地形高过射线）
  function hiddenByTerrain(p) {
    const d = dirToCamera(p);
    if (!d) return false;
    return labelOccluded(v3.groundY, p.x, p.y, p.z, d.x, d.y, d.z);
  }

  // 标注是屏幕定尺寸：每帧按当前相机下 1 个世界单位的像素数重算精灵缩放；部位标注的文字牌顺带按屏幕投影排一次位置。
  // 精灵的深度测试是关掉的（露出来时整块画在最上层，不被地形切掉半截），被地形挡住时整块隐藏，由这里逐帧判断。
  function updateSpriteScales() {
    if (!indexSprites.length && !partSprites.length && !partDots.length) return;
    const px = typeof v3.pxPerUnit === 'function' ? v3.pxPerUnit() : 0;
    if (!(px > 0)) return;
    for (const list of [indexSprites, partSprites, partDots]) {
      // 拖动 / 旋转 / 缩放期间，以及「图上文字」关掉时，文字一律不画（圆点与色环照常）
      const held = !labelsVisible || textMoving || (list === indexSprites && extrasHidden);
      for (const sp of list) {
        const h = sp.userData.screenH / px;
        sp.scale.set(h * sp.userData.aspect, h, 1);
        sp.visible = !held && !hiddenByTerrain(sp.position);
      }
    }
    layoutPartLabels(px);
    hideIndexUnderPlates();
  }

  // 计曲线高程数字让位给部位标注牌：数字的屏幕框压到任何一块牌子时整块不画（牌子是主标注，数字是辅助读数）。
  // 数字的深度测试关掉后整块浮在地表之上，碰上牌子时再叠在一起会互相压住文字。
  function hideIndexUnderPlates() {
    if (!partLayout.length || !indexSprites.length) return;
    const origin = { x: 0, y: 0, z: 0, px: 1 };
    for (const sp of indexSprites) {
      if (!sp.visible) continue;
      const p = partScreenPoint(sp.position.x, sp.position.y, sp.position.z, origin);
      if (!p) continue;
      const w = sp.scale.x * p.ppu;
      const h = sp.scale.y * p.ppu;
      const l = p.sx - w / 2;
      const r = p.sx + w / 2;
      const t = p.sy - h; // 精灵的底边中点落在锚点上：屏幕上是向上长的
      const b = p.sy;
      for (const box of partLayout) {
        if (l < box.r + LABEL_PLATE_GAP_PX && r > box.l - LABEL_PLATE_GAP_PX && t < box.b + LABEL_PLATE_GAP_PX && b > box.t - LABEL_PLATE_GAP_PX) {
          sp.visible = false;
          break;
        }
      }
    }
  }

  // 渲染时 three 会把相机与渲染器传给物件的 onBeforeRender：挂在第一枚色环上取下来，
  // 标注牌就能按真实屏幕投影排位置（viewport3d 不对外暴露相机，叠加层只能这样拿）。
  function captureView(renderer, scene, camera) {
    viewRenderer = renderer;
    viewCam = camera;
  }

  const projVec = new Vector3();

  // 标注锚点投到屏幕：返回 { sx, sy, ppu }（CSS 像素，y 向下；ppu = 锚点所在深度上 1 个世界单位对应的像素数）。量不出来时返回 null。
  // 投影按齐次坐标算：正交相机 clip.w = 1（像素数与深度无关），透视相机 clip.w = −z_view（越远越小）。
  function partScreenPoint(x, y, z, origin) {
    if (viewCam && viewRenderer && viewRenderer.domElement) {
      const w = viewRenderer.domElement.clientWidth;
      const h = viewRenderer.domElement.clientHeight;
      projVec.set(x, y, z).applyMatrix4(viewCam.matrixWorldInverse);
      const e = viewCam.projectionMatrix.elements;
      const cw = e[3] * projVec.x + e[7] * projVec.y + e[11] * projVec.z + e[15];
      if (w > 0 && h > 0 && cw > 1e-6) {
        const ndcX = (e[0] * projVec.x + e[8] * projVec.z + e[12]) / cw;
        const ndcY = (e[5] * projVec.y + e[9] * projVec.z + e[13]) / cw;
        return { sx: (0.5 + 0.5 * ndcX) * w, sy: (0.5 - 0.5 * ndcY) * h, ppu: (0.5 * h * e[5]) / cw, w, h };
      }
    }
    // 兜底：首帧还没渲染过、相机还没拿到时，按相机基向量做正交投影（只用于相对位置，屏幕尺寸未知、不做不出屏夹取）
    const basis = typeof v3.viewBasis === 'function' ? v3.viewBasis() : null;
    if (!basis) return null;
    const [rx, ry, rz] = basis.right;
    const [ux, uy, uz] = basis.up;
    const dx = x - origin.x;
    const dy = y - origin.y;
    const dz = z - origin.z;
    return { sx: (dx * rx + dy * ry + dz * rz) * origin.px, sy: -(dx * ux + dy * uy + dz * uz) * origin.px, ppu: origin.px, w: 0, h: 0 };
  }

  // 部位标注牌的屏幕空间避让：圆点留在真实部位上，牌子按屏幕投影就近错开，紧挨着自己的圆点（不画引线）。
  function layoutPartLabels(px) {
    if (!partSlots.length) {
      partLayout = [];
      return;
    }
    const first = partSlots[0];
    const origin = { x: first.x, y: first.dotY, z: -first.y, px };
    const pts = [];
    for (const s of partSlots) {
      const p = partScreenPoint(s.x, s.dotY, -s.y, origin);
      if (!p) return; // 屏幕投影量不出来：牌子停在圆点正上方
      pts.push(p);
    }
    const view = pts[0].w > 0 && pts[0].h > 0 ? { w: pts[0].w, h: pts[0].h } : null;
    const items = partSlots.map((s, k) => {
      const kk = pts[k].ppu / px; // 该深度上牌子的实际屏幕尺寸相对标称尺寸的倍数（正交投影恒为 1）
      return { x: pts[k].sx, y: pts[k].sy, w: s.sp.userData.screenH * s.sp.userData.aspect * kk, h: s.sp.userData.screenH * kk, dotR: (s.dotPx / 2) * kk, pri: s.rank };
    });
    const boxes = layoutPartPlates(items, view);
    const report = [];
    for (let k = 0; k < partSlots.length; k++) {
      const s = partSlots[k];
      const it = items[k];
      const b = boxes[k];
      const dx = b.cx - it.x; // 牌子中心相对圆点的屏幕偏移（右为正）
      const dyUp = it.y - b.cy; // 上为正
      // 精灵的 center：牌子中心落在圆点 + 偏移处（精灵缩放按标称像素定，屏幕尺寸 = 标称 × kk）
      s.sp.center.set(0.5 - dx / it.w, 0.5 - dyUp / it.h, 0);
      report.push({ text: s.text, ax: it.x, ay: it.y, dotR: it.dotR, l: b.l, t: b.t, r: b.r, b: b.b });
    }
    partLayout = view ? report : []; // 兜底路径只有相对位置，不是屏幕坐标，不对外报
  }

  function rebuildIndexSprites(list) {
    indexSprites = clearSprites(indexSprites);
    if (!list || !list.length || !v3.ok) return;
    const screenPx = LABEL_FONT_PX * fontScale();
    const pixelRatio = spritePixelRatio();
    const anisotropy = spriteAnisotropy();
    const color = rgbaCss(themeRGB('text'), 1);
    const halo = rgbaCss(themeRGB('surface'), 0.85);
    for (const lab of list) {
      const sp = makeTextSprite(lab.text, { color, halo, screenPx, pixelRatio, anisotropy });
      sp.position.set(lab.x, v3.groundY(lab.x, lab.y) + LABEL_LIFT, -lab.y);
      if (!indexSprites.length) sp.onBeforeRender = captureView; // 第一个物件上取相机：遮挡判断要用
      v3.group.add(sp);
      indexSprites.push(sp);
    }
    extrasHidden = false; // 重建过：标注按当前相机重新显示
    updateSpriteScales();
  }

  // 部位标注的 3D 物件：贴地投影（与圆点同色的色环 + 色斑）、圆点到地表的竖线、抬到地表之上的圆点、文字牌。
  // 圆点与文字牌关掉深度测试：露出来时整颗圆点、整块牌子完整画出，不会卡进模型里；
  // 被地形挡住时整块隐藏（每帧按当前相机判断，见 updateSpriteScales）。
  // 贴地投影与竖线开着深度测试，贴着地表走，被前面的山体挡住时自然不可见。
  function clearPartMarkers() {
    for (const sp of partDots) {
      if (sp.parent) sp.parent.remove(sp);
      sp.material.dispose(); // 贴图是按颜色缓存的共用贴图，不释放
    }
    partDots = [];
    for (const o of partMeshes) disposeObject(o);
    partMeshes = [];
    partSlots = [];
    partLayout = [];
  }

  function rebuildPartSprites() {
    partSprites = clearSprites(partSprites);
    clearPartMarkers();
    if (!partLabels.length || !v3.ok) return;
    const screenPx = PART_FONT_PX * fontScale();
    const dotPx = PART_DOT_PX * fontScale();
    const pixelRatio = spritePixelRatio();
    const anisotropy = spriteAnisotropy();
    const color = rgbaCss(themeRGB('text'), 1);
    const halo = rgbaCss(themeRGB('surface'), 0.85);
    const dotHalo = rgbaCss(themeRGB('surface'), 0.95);
    const lift = v3.LIFT * PART_RING_LIFT;
    for (const lab of partLabels) {
      const rgb = themeRGB(partKindToken(lab.kind)) || [255, 255, 255];
      const fill = rgbaCss(rgb, 1);
      const dotY = partDotHeight(v3.groundY, lab.x, lab.y);
      const sp = makeTextSprite(lab.text, { color, halo, screenPx, pixelRatio, anisotropy, alwaysOnTop: true });
      sp.position.set(lab.x, dotY, -lab.y);
      // 默认位置：牌子挂在圆点正上方（每帧再按屏幕投影避让一次）
      sp.center.set(0.5, -(dotPx / 2 + PART_DOT_GAP_PX) / sp.userData.screenH);
      v3.group.add(sp);
      partSprites.push(sp);
      const dot = makeDotSprite(fill, dotHalo, dotPx, anisotropy);
      dot.position.set(lab.x, dotY, -lab.y);
      if (!partDots.length) dot.onBeforeRender = captureView; // 第一个物件上取相机：遮挡判断要用
      v3.group.add(dot);
      partDots.push(dot);
      const geom = partRingGeometry(v3.groundY, lab.x, lab.y, { lift });
      const ring = makeGroundMesh(geom.position, geom.ring, rgb, 0.95);
      const spot = makeGroundMesh(geom.position, geom.spot, rgb, 0.3);
      const stem = makeStem(lab.x, lab.y, v3.groundY(lab.x, lab.y) + lift, dotY, rgb);
      for (const o of [ring, spot, stem]) {
        v3.group.add(o);
        partMeshes.push(o);
      }
      if (!partSlots.length) ring.onBeforeRender = captureView;
      partSlots.push({ x: lab.x, y: lab.y, dotY, sp, dot, dotPx, rank: lab.rank, text: lab.text });
    }
    updateSpriteScales();
  }

  function applyContourExtras() {
    const data = contourExtras();
    ensureLineLayers();
    // 3D 与 2D 都画；画质档不影响叠加层
    v2.setHalfContours(data ? data.half : null);
    v2.setSlopeTicks(data ? data.ticks : null);
    v2.setIndexLabels(data ? data.labels : null);
    setGroundLines(halfLayer, data ? data.half : null, v3.LIFT);
    setGroundLines(tickLayer, data ? data.ticks : null, v3.LIFT * 1.5);
    rebuildIndexSprites(data ? data.labels : null);
  }

  // ------------------------------------------------------------ 剖面切面
  function currentAB() {
    const ab = state.ui && state.ui.ab;
    if (!ab || !ab.a || !ab.b) return null;
    return { a: [ab.a[0], ab.a[1]], b: [ab.b[0], ab.b[1]] };
  }

  function visualY(meters) {
    const ve = state.terrain && Number.isFinite(state.terrain.ve) ? state.terrain.ve : 1;
    const grid = getGrid();
    const mpu = grid && grid.metersPerUnit > 0 ? grid.metersPerUnit : WORLD.METERS_PER_UNIT; // 按该地貌的每单位米数换算
    return (meters * ve) / mpu;
  }

  function disposeCutPlane() {
    if (!cutPlaneMesh) return;
    if (cutPlaneMesh.parent) cutPlaneMesh.parent.remove(cutPlaneMesh);
    if (cutPlaneMesh.geometry) cutPlaneMesh.geometry.dispose(); // 材质是复用的（见 cutPlaneMaterial），只释放几何体
    cutPlaneMesh = null;
  }

  // 切面材质复用：每次重建切面都新建材质会让 three 把着色器程序销毁重编（实测约 100 ms）
  let cutPlaneMat = null;
  function cutPlaneMaterial() {
    const color = threeColor(themeRGB('accent') || [255, 255, 255]);
    if (!cutPlaneMat) {
      cutPlaneMat = new MeshBasicMaterial({
        color,
        transparent: true,
        opacity: CUT_OPACITY,
        side: DoubleSide,
        depthWrite: false,
      });
    } else {
      cutPlaneMat.color.copy(color);
    }
    return cutPlaneMat;
  }

  function rebuildCutPlane() {
    disposeCutPlane();
    if (!cutPlaneOn || !v3.ok) return;
    const grid = getGrid();
    const ab = currentAB();
    if (!grid || !ab) return;
    const base = cutPlaneBase != null && Number.isFinite(cutPlaneBase) ? cutPlaneBase : cutPlaneBaseMeters(grid);
    const g = cutPlaneGeometry(grid, ab.a, ab.b, base, CUT_SAMPLES);
    const n = g.n;
    const pos = new Float32Array(n * 6);
    const lift = v3.LIFT * 2;
    const baseY = visualY(base);
    for (let k = 0; k < n; k++) {
      const p = k * 6;
      pos[p] = g.x[k];
      pos[p + 1] = v3.groundY(g.x[k], g.y[k]) + lift;
      pos[p + 2] = -g.y[k];
      pos[p + 3] = g.x[k];
      pos[p + 4] = baseY;
      pos[p + 5] = -g.y[k];
    }
    const idx = new Uint32Array((n - 1) * 6);
    let q = 0;
    for (let k = 0; k < n - 1; k++) {
      const a = k * 2;
      idx[q++] = a;
      idx[q++] = a + 1;
      idx[q++] = a + 2;
      idx[q++] = a + 1;
      idx[q++] = a + 3;
      idx[q++] = a + 2;
    }
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(pos, 3));
    geom.setIndex(new BufferAttribute(idx, 1));
    const mat = cutPlaneMaterial();
    cutPlaneMesh = new Mesh(geom, mat);
    cutPlaneMesh.frustumCulled = false;
    cutPlaneMesh.renderOrder = 5;
    v3.group.add(cutPlaneMesh);
  }

  // 贴地对象整体刷新：栅格、垂直夸张、纸面/主题、画质变化后都要跟着动
  function refresh3d() {
    applyContourExtras();
    rebuildPartSprites();
    rebuildCutPlane();
  }

  // ------------------------------------------------------------ 雨
  function sampleRainXY(out) {
    const grid = getGrid();
    const d = rain.density;
    if (!d || !grid || d.length !== grid.N * grid.N || !(rain.densityMax > 0)) {
      out[0] = Math.random() * 2 - 1;
      out[1] = Math.random() * 2 - 1;
      return;
    }
    const total = d.length;
    for (let t = 0; t < 8; t++) {
      const idx = Math.floor(Math.random() * total);
      if (Math.random() * rain.densityMax < d[idx]) {
        const i = idx % grid.N;
        const j = (idx / grid.N) | 0;
        out[0] = -1 + (2 * i) / (grid.N - 1);
        out[1] = -1 + (2 * j) / (grid.N - 1);
        return;
      }
    }
    out[0] = Math.random() * 2 - 1;
    out[1] = Math.random() * 2 - 1;
  }

  function respawnRain(i, fresh) {
    const tmp = [0, 0];
    sampleRainXY(tmp);
    rain.px[i] = tmp[0];
    rain.py[i] = tmp[1];
    rain.z[i] = fresh ? Math.random() * RAIN_TOP : RAIN_TOP * (0.6 + 0.4 * Math.random());
    rain.gh[i] = v3.groundY(rain.px[i], rain.py[i]); // 换了位置，贴地高度当场重算
  }

  function clearRain() {
    clearSplash();
    if (!rain) return;
    disposeObject(rain.obj);
    rain = null;
  }

  // ------------------------------------------------------------ 雨落地：溅落与涟漪
  // 落点有水（积水或河道水面）时在水面画一圈扩散的涟漪，干地上溅起三根短线；两者共用一个定长槽位池。
  function buildSplash() {
    clearSplash();
    const cap = splashCap(quality()); // 按当前画质档取槽位上限（默认档 120，精致档 360）
    const pos = new Float32Array(cap * SPLASH_VERTS * 3);
    const geom = new BufferGeometry();
    const attr = new BufferAttribute(pos, 3);
    attr.setUsage(DynamicDrawUsage);
    geom.setAttribute('position', attr);
    const mat = new LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.7, depthWrite: false });
    const obj = new LineSegments(geom, mat);
    obj.frustumCulled = false;
    v3.group.add(obj);
    splash = {
      cap,
      rate: SPLASH_RATE * (cap / SPLASH_MAX), // 生成速率跟着池子大小走：周转得开，又不多做落地取样
      pos,
      attr,
      obj,
      head: 0,
      budget: 0,
      x: new Float32Array(cap),
      y: new Float32Array(cap),
      h: new Float32Array(cap),
      kind: new Uint8Array(cap),
      age: new Float32Array(cap).fill(-1),
      life: new Float32Array(cap),
      phase: new Float32Array(cap),
    };
  }

  function clearSplash() {
    if (!splash) return;
    disposeObject(splash.obj);
    splash = null;
  }

  // 落点处的水面高度（米）；没有水时返回 null。
  // 按水域内核自己的边长取格（3D 渲染栅格可能比水域栅格密，两者边长不同时照样能查到水面）
  function waterSurfaceM(x, y) {
    const N = water.N;
    if (!water.surface || !(N > 1) || water.surface.length !== N * N) return null;
    let i = Math.round((x + WORLD.HALF) * 0.5 * (N - 1));
    let j = Math.round((y + WORLD.HALF) * 0.5 * (N - 1));
    if (i < 0) i = 0;
    else if (i > N - 1) i = N - 1;
    if (j < 0) j = 0;
    else if (j > N - 1) j = N - 1;
    const s = water.surface[j * N + i];
    return s === -Infinity ? null : s;
  }

  // 一根雨丝落到地表：按预算留一个槽位（有水画涟漪、干地画溅落），高度取水面或地表
  function landRain(i) {
    if (!splash || splash.budget < 1) return;
    splash.budget -= 1;
    const x = rain.px[i];
    const y = rain.py[i];
    const grid = getGrid();
    const surfaceM = waterSurfaceM(x, y);
    const groundM = grid ? grid.sample(x, y) : NaN;
    const kind = landKind(surfaceM, groundM);
    const s = splash.head;
    splash.head = (s + 1) % splash.cap;
    splash.x[s] = x;
    splash.y[s] = y;
    splash.kind[s] = kind;
    splash.age[s] = 0;
    splash.life[s] = SPLASH_LIFE * (0.75 + 0.5 * Math.random());
    splash.phase[s] = Math.random() * TAU;
    splash.h[s] = (kind === 1 ? visualY(surfaceM) : v3.groundY(x, y)) + v3.LIFT * 2;
  }

  function updateSplash(dt) {
    if (!splash) return;
    const cap = splash.cap;
    splash.budget = Math.min(cap, splash.budget + splash.rate * dt);
    const { age, life, kind, phase, x, y, h, pos } = splash;
    const span = SPLASH_VERTS * 3;
    for (let s = 0; s < cap; s++) {
      const a0 = age[s];
      if (a0 < 0) continue; // 空槽位：顶点停在原点（零长度线段，不画）
      const base = s * span;
      const a = a0 + dt;
      const p = a / life[s];
      if (p >= 1) {
        age[s] = -1;
        for (let v = 0; v < span; v++) pos[base + v] = 0;
        continue;
      }
      age[s] = a;
      writeSplash(pos, base, kind[s], p, phase[s], x[s], h[s], -y[s]);
    }
    splash.attr.needsUpdate = true;
  }

  function updateRain(dt) {
    const { n, px, py, z, gh, pos } = rain;
    const fall = rain.speed * dt;
    rain.frame ^= 1; // 贴地高度隔帧更新：这一帧只重算一半粒子，另一半沿用上一帧的高度
    for (let i = 0; i < n; i++) {
      z[i] -= fall;
      px[i] += rain.cx * RAIN_SLANT * fall;
      py[i] += rain.cy * RAIN_SLANT * fall;
      if (z[i] <= 0 || px[i] < -1 || px[i] > 1 || py[i] < -1 || py[i] > 1) {
        // 落到图幅内地表上：留一个溅落 / 涟漪；飘出图幅的不算落地
        if (z[i] <= 0 && px[i] >= -1 && px[i] <= 1 && py[i] >= -1 && py[i] <= 1) landRain(i);
        respawnRain(i, false);
      } else if ((i & 1) === rain.frame) gh[i] = v3.groundY(px[i], py[i]);
      const hx = px[i];
      const hy = py[i];
      const hz = gh[i] + z[i];
      const p = i * 6;
      pos[p] = hx;
      pos[p + 1] = hz;
      pos[p + 2] = -hy;
      pos[p + 3] = hx - rain.dx * RAIN_LEN;
      pos[p + 4] = hz - rain.dy * RAIN_LEN;
      pos[p + 5] = -hy - rain.dz * RAIN_LEN;
    }
    rain.attr.needsUpdate = true;
  }

  // ------------------------------------------------------------ 风箭头
  function clearWindArrows() {
    if (!wind) return;
    if (wind.group.parent) wind.group.parent.remove(wind.group);
    for (const o of wind.objects) disposeObject(o);
    wind = null;
  }

  function buildWind() {
    if (!wind || !v3.ok) return;
    const th = (wind.dirDeg * Math.PI) / 180;
    const dir = new Vector3(Math.cos(th), 0, -Math.sin(th)); // 风吹去的方向
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir);
    const len = Math.min(0.42, Math.max(0.1, 0.1 + 0.022 * wind.speed));
    const m4 = new Matrix4();
    const p = new Vector3();
    const s = new Vector3();
    const span = 0.84;
    let k = 0;
    for (let j = 0; j < WIND_N; j++) {
      for (let i = 0; i < WIND_N; i++) {
        const x = -span + (2 * span * i) / (WIND_N - 1);
        const y = -span + (2 * span * j) / (WIND_N - 1);
        p.set(x, v3.groundY(x, y) + WIND_HEIGHT, -y);
        m4.compose(p, q, s.set(1, len, 1));
        wind.shafts.setMatrixAt(k, m4);
        p.addScaledVector(dir, len);
        m4.compose(p, q, s.set(1, 1, 1));
        wind.heads.setMatrixAt(k, m4);
        k++;
      }
    }
    wind.shafts.instanceMatrix.needsUpdate = true;
    wind.heads.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------ 路径
  // 路径材质按「颜色 + 是否带粒子」缓存复用：条带每步重画时新建材质会让 three 把着色器程序整个销毁重建
  // （实测泥石流流动期间每帧多花约 250 ms），复用材质后只重建几何体。
  const pathMaterials = new Map();
  function pathMaterial(rgb, animated) {
    const key = `${rgb.join(',')}|${animated ? 1 : 0}`;
    let mat = pathMaterials.get(key);
    if (!mat) {
      mat = new MeshBasicMaterial({
        color: threeColor(rgb),
        side: DoubleSide,
        transparent: animated,
        opacity: animated ? 0.5 : 0.95,
        depthWrite: !animated,
      });
      pathMaterials.set(key, mat);
    }
    return mat;
  }
  const pathDotMaterials = new Map();
  function pathDotMaterial(rgb) {
    const key = rgb.join(',');
    let mat = pathDotMaterials.get(key);
    if (!mat) {
      mat = new PointsMaterial({
        size: 7,
        sizeAttenuation: false,
        map: getDotTexture(),
        color: threeColor(rgb),
        transparent: true,
        depthWrite: false,
      });
      pathDotMaterials.set(key, mat);
    }
    return mat;
  }

  function clearPathObjects(entry) {
    for (const o of [entry.mesh, entry.dots]) {
      if (!o) continue;
      if (o.parent) o.parent.remove(o);
      if (o.geometry) o.geometry.dispose(); // 材质是缓存复用的（见 pathMaterial），这里只释放几何体
    }
    entry.mesh = null;
    entry.dots = null;
  }

  function buildPath(entry) {
    clearPathObjects(entry);
    const pts = entry.points;
    const cum = [0];
    for (let k = 1; k < pts.length; k++) {
      cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    const total = cum[cum.length - 1];
    entry.total = total;
    if (!(total > 0) || !v3.ok) return;
    // 按弧长等距重采样，条带贴合地表
    const step = Math.max(0.004, Math.min(0.016, total / 6));
    const m = Math.max(2, Math.ceil(total / step) + 1);
    const xs = new Float32Array(m);
    const ys = new Float32Array(m);
    let seg = 0;
    for (let k = 0; k < m; k++) {
      const d = (k / (m - 1)) * total;
      while (seg < pts.length - 2 && cum[seg + 1] < d) seg++;
      const span = cum[seg + 1] - cum[seg];
      const f = span > 0 ? (d - cum[seg]) / span : 0;
      xs[k] = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f;
      ys[k] = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f;
    }
    entry.xs = xs;
    entry.ys = ys;
    const pos = new Float32Array(m * 6);
    const lift = v3.LIFT * 2;
    for (let k = 0; k < m; k++) {
      const k0 = k > 0 ? k - 1 : 0;
      const k1 = k < m - 1 ? k + 1 : m - 1;
      let tx = xs[k1] - xs[k0];
      let ty = ys[k1] - ys[k0];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const lx = xs[k] - ty * PATH_HALF_WIDTH;
      const ly = ys[k] + tx * PATH_HALF_WIDTH;
      const rx = xs[k] + ty * PATH_HALF_WIDTH;
      const ry = ys[k] - tx * PATH_HALF_WIDTH;
      const p = k * 6;
      pos[p] = lx;
      pos[p + 1] = v3.groundY(lx, ly) + lift;
      pos[p + 2] = -ly;
      pos[p + 3] = rx;
      pos[p + 4] = v3.groundY(rx, ry) + lift;
      pos[p + 5] = -ry;
    }
    const idx = new Uint32Array((m - 1) * 6);
    let q = 0;
    for (let k = 0; k < m - 1; k++) {
      const a = k * 2;
      idx[q++] = a;
      idx[q++] = a + 1;
      idx[q++] = a + 2;
      idx[q++] = a + 1;
      idx[q++] = a + 3;
      idx[q++] = a + 2;
    }
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(pos, 3));
    geom.setIndex(new BufferAttribute(idx, 1));
    const mat = pathMaterial(entry.rgb, entry.animated);
    entry.mesh = new Mesh(geom, mat);
    entry.mesh.frustumCulled = false;
    v3.group.add(entry.mesh);

    if (entry.animated) {
      const count = Math.max(4, Math.min(60, Math.round(total / 0.12)));
      const dotPos = new Float32Array(count * 3);
      const dotGeom = new BufferGeometry();
      const attr = new BufferAttribute(dotPos, 3);
      attr.setUsage(DynamicDrawUsage);
      dotGeom.setAttribute('position', attr);
      const dotMat = pathDotMaterial(entry.rgb);
      entry.dots = new Points(dotGeom, dotMat);
      entry.dots.frustumCulled = false;
      entry.dotPos = dotPos;
      entry.dotCount = count;
      entry.phase = 0;
      v3.group.add(entry.dots);
      updatePathDots(entry);
    }
  }

  function updatePathDots(entry) {
    const { xs, ys, dotPos, dotCount } = entry;
    const m = xs.length;
    const lift = v3.LIFT * 3;
    for (let k = 0; k < dotCount; k++) {
      let u = k / dotCount + entry.phase;
      u -= Math.floor(u);
      const f = u * (m - 1);
      const i0 = Math.min(m - 2, Math.floor(f));
      const t = f - i0;
      const x = xs[i0] + (xs[i0 + 1] - xs[i0]) * t;
      const y = ys[i0] + (ys[i0 + 1] - ys[i0]) * t;
      dotPos[k * 3] = x;
      dotPos[k * 3 + 1] = v3.groundY(x, y) + lift;
      dotPos[k * 3 + 2] = -y;
    }
    entry.dots.geometry.attributes.position.needsUpdate = true;
  }

  function clearPaths() {
    for (const p of paths) clearPathObjects(p);
    paths = [];
    v2.setPaths([]);
  }

  // ------------------------------------------------------------ 高亮
  function applyHighlight() {
    if (highlight) {
      v3.setHighlight(highlight.mask, highlight.rgb, highlight.mask2, highlight.rgb2);
      v3.setOutline(highlight.outline, highlight.outline2);
      // 2D 俯视图与 3D 一样画两路：源区与堆积区各一个颜色、各自描边
      v2.setHighlight(highlight.mask, highlight.rgb, highlight.mask2, highlight.rgb2);
      v2.setOutline(highlight.outline, highlight.outline2);
    } else {
      v3.setHighlight(null, null);
      v3.setOutline(null);
      v2.setHighlight(null, null);
      v2.setOutline(null);
    }
  }

  // 掩膜描边：mask 为 0/1 掩膜时取 0.5 等值线
  function outlineOf(mask, grid) {
    if (!mask || !grid || mask.length !== grid.N * grid.N) return null;
    const data = mask instanceof Float32Array ? mask : Float32Array.from(mask);
    return contourSegments({ N: grid.N, data }, 0.5);
  }

  // ------------------------------------------------------------ 滑体下沉
  // p ∈ [0,1]：缓出三次曲线，把下沉量从 0 推到 drop
  function applySettle(p) {
    if (!settle) {
      v3.setSettle(null, 0);
      return;
    }
    const eased = 1 - (1 - p) * (1 - p) * (1 - p);
    v3.setSettle(settle.mask, settle.drop * eased);
  }

  function clearSettle() {
    if (!settle) return;
    settle = null;
    v3.setSettle(null, 0);
  }

  // 起步：按当前栅格与等高线规格把附加层放一遍（栅格还没建好时只是清空）
  refresh3d();
  lastGrid = getGrid();
  lastThemeSig = themeSignature();
  lastSpritePr = spritePixelRatio();
  const ab0 = currentAB();
  lastABKey = ab0 ? `${ab0.a[0]}|${ab0.a[1]}|${ab0.b[0]}|${ab0.b[1]}` : '';

  // ------------------------------------------------------------ 对外接口
  return {
    // 等高线：interval 为等高距（米），indexEvery 为计曲线间隔。
    // interval 省略 = 自动等高距；interval = 0 = 不画；计曲线 = 高程为 interval×indexEvery 整数倍的等高线（含 0 m）。
    // half = 间曲线（二分之一等高距、虚线，默认关）；indexLabels = 计曲线高程标注（默认开）；slopeTicks = 示坡线（默认关）。
    contours({ interval, indexEvery, half, indexLabels, slopeTicks } = {}) {
      contourInterval = interval == null ? null : Math.max(0, Number(interval) || 0);
      if (indexEvery != null) contourIndexEvery = Math.max(1, Math.floor(indexEvery) || 1);
      if (half != null) contourHalf = !!half;
      if (indexLabels != null) contourIndexLabels = !!indexLabels;
      if (slopeTicks != null) contourSlopeTicks = !!slopeTicks;
      applyContourExtras();
      notify('contours');
    },

    // 计曲线高程标注的基准（米）：0 = 标绝对高程；沙丘地貌传沙床基准，标相对沙床的净高。只改标注，不改数据。
    setDatum(m) {
      const v = Number(m);
      const next = Number.isFinite(v) ? v : 0;
      if (next === contourDatum) return;
      contourDatum = next;
      applyContourExtras();
      notify('datum');
    },

    // 部位标注：[{ x, y, text, kind }]，域坐标，text 里自带海拔；3D 用文字精灵，2D 画在俯视图对应位置。
    partLabels(list) {
      partLabels = normalizePartLabels(list);
      rebuildPartSprites();
      v2.setPartLabels(partLabels);
      notify('partLabels');
    },

    // 最近一次 3D 部位标注牌的屏幕排布（自测与验收用）：[{ text, ax, ay, dotR, l, t, r, b }]，
    // 屏幕 CSS 像素、y 向下；ax / ay 是圆点（真实部位）的位置，l / t / r / b 是牌子外框。
    partLayout() {
      return partLayout.map((p) => ({ ...p }));
    },

    clearPartLabels() {
      partLabels = [];
      partSprites = clearSprites(partSprites);
      clearPartMarkers();
      v2.setPartLabels([]);
      notify('partLabels');
    },

    // 剖面切面：3D 里沿 A—B 画出从地表到基底的半透明竖直面片。on 省略按开；base 可选，指定下沿高程（米）。
    cutPlane({ on, base } = {}) {
      cutPlaneOn = on !== false;
      cutPlaneBase = base == null || !Number.isFinite(Number(base)) ? null : Number(base);
      rebuildCutPlane();
      notify('cutPlane');
    },

    clearCutPlane() {
      cutPlaneOn = false;
      disposeCutPlane();
      notify('cutPlane');
    },

    // 雨粒子：count 粒子数（上限 6000）；dirDeg 风吹去的方向（0 = +x，逆时针）；speed 下落速度（世界单位/秒）；
    // density 可给与栅格同尺寸的 Float32Array，按其权重做迎风坡加密。
    rain({ count = 1500, dirDeg = 0, speed = 1.2, density = null } = {}) {
      clearRain();
      const n = Math.max(0, Math.min(MAX_RAIN, Math.floor(count * scale()) || 0));
      if (!n || !v3.ok) {
        notify('rain');
        return;
      }
      const th = (dirDeg * Math.PI) / 180;
      const fx = Math.cos(th) * RAIN_SLANT;
      const fy = Math.sin(th) * RAIN_SLANT;
      const fl = Math.hypot(fx, 1, fy);
      const pos = new Float32Array(n * 6);
      const geom = new BufferGeometry();
      const attr = new BufferAttribute(pos, 3);
      attr.setUsage(DynamicDrawUsage);
      geom.setAttribute('position', attr);
      const mat = new LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.75, depthWrite: false });
      const obj = new LineSegments(geom, mat);
      obj.frustumCulled = false;
      v3.group.add(obj);
      let densityMax = 0;
      if (density && density.length) for (let k = 0; k < density.length; k++) if (density[k] > densityMax) densityMax = density[k];
      rain = {
        n,
        speed: Math.max(0.05, Number(speed) || 1.2),
        density,
        densityMax,
        cx: Math.cos(th),
        cy: Math.sin(th),
        dx: fx / fl,
        dy: -1 / fl,
        dz: -fy / fl,
        pos,
        attr,
        obj,
        px: new Float32Array(n),
        py: new Float32Array(n),
        z: new Float32Array(n),
        gh: new Float32Array(n), // 贴地高度缓存（世界单位），隔帧更新
        frame: 0,
      };
      for (let i = 0; i < n; i++) respawnRain(i, true);
      buildSplash(); // 雨落地：溅落 / 涟漪槽位池跟着雨粒子一起建
      updateRain(0);
      notify('rain');
    },

    clearRain() {
      clearRain();
      notify('rain');
    },

    // 风箭头：dirDeg 风吹去的方向（0 = +x，逆时针）；speed 风速（m/s），决定箭头长度。箭头指向风吹去的方向。
    windArrows({ dirDeg = 0, speed = 5 } = {}) {
      clearWindArrows();
      if (!v3.ok) {
        notify('wind');
        return;
      }
      const count = WIND_N * WIND_N;
      const shaftGeom = new CylinderGeometry(0.005, 0.005, 1, 6);
      shaftGeom.translate(0, 0.5, 0); // 底端在原点，沿 +Y 伸出
      const headGeom = new ConeGeometry(0.018, 0.05, 10);
      headGeom.translate(0, 0.025, 0);
      const mat = new MeshBasicMaterial({ color: 0xfff1a8 });
      const shafts = new InstancedMesh(shaftGeom, mat, count);
      const heads = new InstancedMesh(headGeom, mat, count);
      shafts.frustumCulled = false;
      heads.frustumCulled = false;
      const group = new Group();
      group.add(shafts, heads);
      v3.group.add(group);
      wind = { dirDeg: Number(dirDeg) || 0, speed: Number(speed) || 0, group, shafts, heads, objects: [shafts, heads] };
      buildWind();
      notify('wind');
    },

    clearWindArrows() {
      clearWindArrows();
      notify('wind');
    },

    // 路径：[{ points: [[x,y],...], color, animated }]，沿地表铺条带；animated 为 true 时有粒子沿路径推进。
    paths(list) {
      clearPaths();
      for (const p of list || []) {
        if (!p || !p.points || p.points.length < 2) continue;
        const entry = {
          points: p.points.map((pt) => [pt[0], pt[1]]),
          rgb: toRgb(p.color),
          css: toCss(p.color),
          animated: !!p.animated,
          mesh: null,
          dots: null,
          xs: null,
          ys: null,
          total: 0,
          phase: 0,
        };
        buildPath(entry);
        paths.push(entry);
      }
      v2.setPaths(paths);
      notify('paths');
    },

    clearPaths() {
      clearPaths();
      notify('paths');
    },

    // 高亮：mask 为与栅格同尺寸的 0/1 掩膜，3D 与 2D 都提亮并描边。
    // mask2 / color2 可选：第二路高亮（源区 / 堆积区这类双通道标注），3D 与 2D 都画。
    // 第五个参数可选：{ outline: false } 时只提亮、不描边（被下切的沟道用：描边会在沟道两侧再勾一圈线）。
    highlight(mask, color, mask2, color2, { outline = true } = {}) {
      const grid = getGrid();
      highlight = null;
      const ok1 = mask && grid && mask.length === grid.N * grid.N;
      const ok2 = mask2 && grid && mask2.length === grid.N * grid.N;
      if (ok1 || ok2) {
        highlight = {
          mask: ok1 ? mask : null,
          rgb: toRgb(color),
          outline: ok1 && outline ? outlineOf(mask, grid) : null,
          mask2: ok2 ? mask2 : null,
          rgb2: toRgb(color2),
          outline2: ok2 && outline ? outlineOf(mask2, grid) : null,
          noOutline: !outline,
        };
      }
      applyHighlight();
      notify('highlight');
    },

    // 滑体下沉：mask=1 的 3D 网格顶点沿竖直方向下沉 drop 米，ms 毫秒内缓动到位（省略 ms 取 600）。
    // 只动 3D 网格顶点，2D 俯视图不动；不改 grid.data、不改 heightAt。mask 尺寸不符或 drop 为 0 时等于复位。
    settle({ mask, drop, ms = 600 } = {}) {
      const grid = getGrid();
      const d = Number(drop);
      if (!mask || !grid || mask.length !== grid.N * grid.N || !Number.isFinite(d) || d === 0) {
        clearSettle();
        notify('settle');
        return;
      }
      settle = { mask, drop: d, ms: Math.max(0, Number(ms) || 0), t: 0 };
      applySettle(settle.ms > 0 ? 0 : 1);
      notify('settle');
    },

    // 复位滑体下沉
    clearSettle() {
      clearSettle();
      notify('settle');
    },

    // 清掉雨、风、路径、高亮、滑体下沉、部位标注与剖面切面，等高线恢复自动等高距与默认开关
    clear() {
      clearRain();
      clearWindArrows();
      clearPaths();
      clearSettle();
      highlight = null;
      contourInterval = null;
      contourIndexEvery = 5;
      contourHalf = false;
      contourIndexLabels = true;
      contourSlopeTicks = false;
      partLabels = [];
      partSprites = clearSprites(partSprites);
      clearPartMarkers();
      cutPlaneOn = false;
      disposeCutPlane();
      v2.setPartLabels([]);
      applyHighlight();
      refresh3d();
      notify('all');
    },

    // ------------------------------------------------------------ 外壳内部使用
    // 当前等高线规格：{ interval（0 = 不画）, indexEvery, half, indexLabels, slopeTicks }
    contourSpec,

    // 当前栅格与等高距下的分层结果 { index, mid, indexParts }，与附加层用的是同一份缓存；外壳直接取，不再自己重算一遍
    contourLayers() {
      const data = contourExtras();
      return data ? data.layers : null;
    },

    // 当前画质档（'default' | 'fine'）；叠加层不再按档位隐藏任何对象，外壳要读档位时用这个取值器
    quality,

    // 栅格或 VE 变化后重建贴地对象；滑体下沉一并复位，不让下沉量残留到新地形上
    rebuild() {
      clearSettle();
      buildWind();
      for (const p of paths) buildPath(p);
      const grid = getGrid();
      const fits = (m) => m && grid && m.length === grid.N * grid.N;
      if (highlight && !fits(highlight.mask) && !fits(highlight.mask2)) highlight = null;
      if (highlight) {
        const draw = !highlight.noOutline;
        highlight.outline = draw && fits(highlight.mask) ? outlineOf(highlight.mask, grid) : null;
        highlight.outline2 = draw && fits(highlight.mask2) ? outlineOf(highlight.mask2, grid) : null;
      }
      applyHighlight();
      lastGrid = grid;
      lastThemeSig = themeSignature();
      refresh3d();
    },

    // 每帧推进动画；返回是否有需要持续重绘的 2D 动画
    tick(dt) {
      // 画质档换了：溅落 / 涟漪的槽位上限跟着换（默认档 120、精致档 360），重建槽位池
      if (splash && splash.cap !== splashCap(quality())) buildSplash();
      if (rain) updateRain(dt);
      if (splash) updateSplash(dt);
      if (settle && settle.t < settle.ms) {
        settle.t += dt * 1000;
        applySettle(Math.min(1, settle.t / settle.ms));
      }
      let animated = false;
      for (const p of paths) {
        if (!p.animated) continue;
        animated = true;
        if (p.dots && p.total > 0) {
          p.phase += (dt * PATH_DOT_SPEED) / p.total;
          updatePathDots(p);
        }
      }
      // A/B 端点被拖动时切面要跟着走；栅格、主题或字体档位变了要整体刷新一次
      const ab = currentAB();
      const abKey = ab ? `${ab.a[0]}|${ab.a[1]}|${ab.b[0]}|${ab.b[1]}` : '';
      if (abKey !== lastABKey) {
        lastABKey = abKey;
        if (cutPlaneOn) {
          rebuildCutPlane();
          notify('cutPlane');
        }
      }
      const grid = getGrid();
      const sig = themeSignature();
      if (!paused && (grid !== lastGrid || sig !== lastThemeSig)) {
        lastGrid = grid;
        lastThemeSig = sig;
        refresh3d();
        notify('extras');
      }
      // 像素比变了（画质档切换 / 窗口跨显示器）：按新像素比重建标注纹理
      const pr = spritePixelRatio();
      if (pr !== lastSpritePr) {
        lastSpritePr = pr;
        refresh3d();
      }
      // 每帧把标注的屏幕尺寸同步到当前相机（正交 zoom 或透视距离都影响 pxPerUnit）
      updateSpriteScales();
      return animated;
    },

    hasRain: () => !!rain,

    // 溅落 / 涟漪槽位池的当前规格（验收用）：{ cap 槽位上限, rate 每秒生成上限, active 正在画的个数 }；没下雨时为 null
    splashInfo() {
      if (!splash) return null;
      let active = 0;
      for (let s = 0; s < splash.cap; s++) if (splash.age[s] >= 0) active++;
      return { cap: splash.cap, rate: splash.rate, active };
    },

    // 交互期间（滑块拖动）暂停按栅格变化重算附加层；停手后外壳调用 setPaused(false)，下一次 tick 自动补算
    setPaused(on) {
      paused = !!on;
    },

    // 图上文字的总开关：关掉后部位标注与计曲线高程数字都不画（2D 同理），圆点与色环保留
    setLabelsVisible(on) {
      labelsVisible = on !== false;
      v2.setLabelsVisible(labelsVisible);
      updateSpriteScales();
    },

    // 相机正在被拖动 / 旋转 / 缩放：文字先收起，停手后恢复（不改总开关）
    setInteracting(on) {
      const next = !!on;
      if (next === textMoving) return;
      textMoving = next;
      updateSpriteScales();
    },

    // 交互期间栅格已按减半边长重建：间曲线、示坡线、计曲线高程标注还贴着旧高程，先收起来；
    // 停手后外壳整体重刷（rebuild）时按新栅格重算并恢复显示
    hideContourExtras() {
      if (halfLayer) halfLayer.visible = false;
      if (tickLayer) tickLayer.visible = false;
      extrasHidden = true; // 每帧的遮挡判断按这个标志保持收起，重建标注时清掉
      for (const sp of indexSprites) sp.visible = false;
    },
  };
}

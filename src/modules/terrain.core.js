// terrain.core.js —— 地形模块的纯计算部分：7 种地貌、7 个部位判读预设、沙丘 3 子型的解析形状，
// 以及部位标注定位、D8 河网与河流功率下切。
// 约束：不 import 外壳、不碰 DOM、不碰 three、不发起任何网络请求，Node 里可直接 import 做自测。
// 约定：heightAt(x, y) 输出米；x、y ∈ [-1,1] 对应现实 4 km × 4 km；0 m 为海平面。

import { WORLD, D8, d8Flow, makeNoise } from '../core.js';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 低于海平面的部分用指数压缩成海底：h ≥ 0 不变，h < 0 时压向 -SEA_DEPTH，h = 0 处斜率连续为 1。
const SEA_DEPTH = 160;
const squeeze = (h) => (h >= 0 ? h : -SEA_DEPTH * (1 - Math.exp(h / SEA_DEPTH)));

// ---------------------------------------------------------------- 登记项
// 7 种地貌（进顶栏按钮）；order < 100。
export const LANDFORMS = [
  { id: 'alpine', name: '高山峡谷', order: 1, seed: 11 },
  { id: 'karst', name: '喀斯特峰林', order: 2, seed: 23 },
  { id: 'volcano', name: '火山锥', order: 3, seed: 37 },
  { id: 'coast', name: '海岸岬湾', order: 4, seed: 41 },
  { id: 'plain', name: '平原河网', order: 5, seed: 53 },
  { id: 'terrace', name: '丘陵梯田', order: 6, seed: 67 },
  { id: 'dune', name: '风沙·沙丘', order: 7, seed: 71 },
];

// 7 个部位判读预设（只在面板下拉里出现，不进顶栏）；order ≥ 100。
export const PART_PRESETS = [
  { id: 'part-mixed', name: '复合地形', order: 101, seed: 5 },
  { id: 'part-peak', name: '山顶', order: 102, seed: 7 },
  { id: 'part-ridge', name: '山脊', order: 103, seed: 9 },
  { id: 'part-valley', name: '山谷', order: 104, seed: 13 },
  { id: 'part-saddle', name: '鞍部', order: 105, seed: 17 },
  { id: 'part-cliff', name: '陡崖', order: 106, seed: 19 },
  { id: 'part-basin', name: '盆地', order: 107, seed: 29 },
];

// 沙丘 3 子型（同一地形类型下的参数）。
export const DUNE_KINDS = [
  { id: 'barchan', name: '新月形沙丘' },
  { id: 'transverse', name: '横向沙丘链' },
  { id: 'longitudinal', name: '纵向沙垄' },
];

// 沙丘参数（米 / 度）。坡角取沙粒休止角口径：迎风 12°、背风 32°。
// 数据保持真实量级：丘高 20–30 m、丘心格距 1000 ÷ k（k 为显示比例）、沙丘链波长与沙垄垄距 250 m。
// 画面上看起来更大，是因为沙丘地貌的每单位米数取 2000 ÷ k（见 duneMetersPerUnit）。
export const DUNE = {
  A_MIN: 20,
  A_MAX: 30,
  A_DEFAULT: 25,
  SHOW_MIN: 30, // 显示高度（米）下限
  SHOW_MAX: 150, // 显示高度（米）上限
  SHOW_DEFAULT: 90, // 显示高度默认值
  ALPHA_W_DEG: 12, // 迎风坡角（10–15°，缓凸）
  ALPHA_L_DEG: 32, // 背风坡角（28–34°，陡，滑落面）
  BED_M: 203, // 沙床基准面的绝对高程（米）；丘高 A 相对它起算。取 203 是为了让 5 m / 10 m 等高线不落在沙床起伏里
  SPACING_NUM: 1000, // 丘心格距（米）= SPACING_NUM ÷ 显示比例 k；域宽 4000 ÷ k，丘心先落在 4×4 = 16 个格点上
  KEEP_P: 0.55, // 新月形：每个格点保留丘心的概率（其余格点留空沙床）
  MIN_COUNT: 6, // 新月形丘心个数下限
  MAX_COUNT: 11, // 新月形丘心个数上限（不超过 16）
  JITTER: 0.24, // 新月形丘心在格点内的随机抖动幅度（占格距的比例）
  SIZE_MIN: 0.82, // 新月形单丘高度系数下限：丘高 = 系数 × 实际丘高，系数 0.82–1.0
  ROT_DEG: 8, // 新月形单丘走向相对风向的随机偏转（度）
  CHAIN_KEEP_P: 0.32, // 横向沙丘链 / 纵向沙垄：每段按种子保留的概率
  CHAIN_MIN_COUNT: 6, // 横向沙丘链 / 纵向沙垄的段数下限
  CHAIN_MAX_COUNT: 10, // 横向沙丘链 / 纵向沙垄的段数上限（不超过 16）
  CHAIN_SEG_M: 250, // 段长（米）：沿脊线 / 垄线的走向切成一段一段
  CHAIN_TAPER_M: 60, // 段两端的收尖长度（米）
  CHAIN_JITTER: 0.2, // 段中心沿走向的随机抖动幅度（占段长的比例）
  TRANSVERSE_LAMBDA: 250, // 横向沙丘链沿风向波长（220–280 m）
  LONGITUDINAL_S: 250, // 纵向沙垄垂直风向垄距（220–280 m）
  RIPPLE_M: [5, 15], // 沙波纹波长范围（米）：只进材质层细节，不进高程
  KM_STEP_M: 200, // 沙丘世界的公里格网间距（米）：域宽只有约 1.1 km，1 km 间距画不出一条
};

// 背风坡水平跨度 Ll = A / tan32°；迎风坡水平跨度 Lw = A / tan12°。
export function leeSpan(A) {
  return A / Math.tan(DUNE.ALPHA_L_DEG * DEG);
}
export function windSpan(A) {
  return A / Math.tan(DUNE.ALPHA_W_DEG * DEG);
}

// 实际丘高（米）：夹在 20–30 m 之间。
export function duneRealHeight(v) {
  const a = Number(v);
  return Number.isFinite(a) ? Math.min(DUNE.A_MAX, Math.max(DUNE.A_MIN, a)) : DUNE.A_DEFAULT;
}

// 显示高度（米）：夹在 30–150 m 之间。
export function duneShowHeight(v) {
  const s = Number(v);
  return Number.isFinite(s) ? Math.min(DUNE.SHOW_MAX, Math.max(DUNE.SHOW_MIN, s)) : DUNE.SHOW_DEFAULT;
}

// 显示比例 k = 显示高度 ÷ 实际丘高（默认 90 ÷ 25 = 3.6；实际丘高取默认 25 m 时上限 150 ÷ 25 = 6）。
export function duneScale(showM, realM) {
  const real = duneRealHeight(realM);
  return duneShowHeight(showM) / real;
}

// 沙丘地貌的每单位米数 = 2000 ÷ k：世界单位不变，画面上看起来是「显示高度」那么高的沙丘。
export function duneMetersPerUnit(showM, realM) {
  return WORLD.BASE_METERS_PER_UNIT / duneScale(showM, realM);
}

// 丘心格距（米）= 1000 ÷ k（默认 k = 3.6 时 278 m）。
export function duneSpacingM(showM, realM) {
  return DUNE.SPACING_NUM / duneScale(showM, realM);
}

// 整数格点哈希 → [0,1)。沙丘格点的取舍与抖动只用它，不依赖求值顺序。
function hash2(i, j, seed) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---------------------------------------------------------------- 通用：域扭曲与细节
// 域扭曲（2 八度 fbm）与细节（5 八度 fbm，按细节滑块缩放振幅与八度数）。
function makeWarp(noise, seed) {
  const t = seed * 0.137;
  return (x, y) => [
    x * 2.4 + t + 0.3 * noise.fbm(x * 1.05 + 3.7, y * 1.05 - 5.2, 2),
    y * 2.4 - t + 0.3 * noise.fbm(x * 1.05 - 8.1, y * 1.05 + 2.3, 2),
  ];
}

function makeDetail(noise, amp, detail, warp, k = 0.085) {
  const oct = Math.max(1, Math.min(8, Math.round(5 * detail)));
  return (x, y) => {
    const [u, m] = warp(x, y);
    return amp * k * detail * noise.fbm(u, m, oct);
  };
}

function gauss(x, y, cx, cy, s) {
  const dx = x - cx;
  const dy = y - cy;
  return Math.exp(-(dx * dx + dy * dy) / (s * s));
}

// ---------------------------------------------------------------- 1 高山峡谷
// 脊状噪声给出山脊与陡坡；一条沿 x 方向摆动的主谷按线性坡面下切到 62 m 的谷底，
// 谷坡是直线 → 横剖面呈 V 形。谷底是平的水道（初始水域就在这里）。
// 八度数取 5、基频取 0.35（噪声格距约 2.4 km）：900 m 的起伏配 2 km 量级的山体波长，
// 坡度中位数才落在 30–45°；基频再高会把半幅山体推到 60° 以上。
export const ALPINE_FLOOR_M = 62;
export const ALPINE_WATER_M = 67;
function makeAlpine(p, noise) {
  const amp = 900 * p.heightScale;
  const warp = makeWarp(noise, p.seed);
  const detail = makeDetail(noise, amp, p.detail, warp, 0.05);
  const ph1 = p.seed * 1.31;
  const ph2 = p.seed * 2.17;
  const CH = 0.02; // 水道半宽（世界单位，80 m 宽）
  const W = 0.32; // 谷坡水平跨度（世界单位，640 m）
  return (x, y) => {
    const [u, m] = warp(x, y);
    const r = noise.ridged(u * 0.35 + 1.3, m * 0.35 - 0.7, 5);
    const out = 130 + amp * Math.pow(r, 1.25) + detail(x, y);
    const yc = 0.16 * Math.sin(2.3 * x + ph1) + 0.05 * Math.sin(5.3 * x + ph2);
    const d = Math.abs(y - yc);
    if (d >= W) return squeeze(out);
    const v = d <= CH ? 0 : (d - CH) / (W - CH);
    return squeeze(ALPINE_FLOOR_M + (out - ALPINE_FLOOR_M) * v);
  };
}

// ---------------------------------------------------------------- 2 喀斯特峰林
// 合成地形（固定种子生成）：每个胞元一个随机椭圆锥体，剖面 h = A·(1 − d^p)^q，d 为归一化椭圆距离，
// 峰顶浑圆、峰腰陡、峰脚缓。约四成胞元是峰丛：在峰体外加一圈宽基座（高为峰高的 0.3–0.45），相邻基座连成共同底座。
// 峰间负地形：溶蚀洼地（底平、封闭）、沿胞元边界的槽谷、槽谷交汇处的落水洞。
// 坡面细节：溶沟（沿坡向的放射状浅槽，深 18–26 m）与石芽（2–8 m 小凸起）。
export const KARST = {
  CELL: 3.0, // 每世界单位的胞元数（胞元间距约 667 m）
  JITTER: 0.8, // 峰心在胞元内的抖动幅度
  MAIN_FRAC: 0.35, // 主峰占比
  A_MAIN: [250, 380], // 主峰相对高度（米）
  A_SUB: [120, 220], // 次峰相对高度（米）
  FOOT: [60, 90], // 峰脚地面高程（米）
  RATIO: [1.0, 1.8], // 长短轴比
  P: [1.6, 2.2], // 剖面指数 p
  Q: [1.45, 1.8], // 剖面指数 q
  CLUSTER_FRAC: 0.4, // 峰丛胞元占比
  BASE: [0.3, 0.45], // 基座高 ÷ 峰高
  BASE_R: 1.7, // 基座半径 ÷ 峰体半径
  SUMMIT_DEG: 25, // 峰顶 3×3 邻域坡度的设计上限（度）
  SLOPE_DEG: 60, // 峰腰最大坡度的设计上限（度）
  B_BASE: 100, // 短半轴（米）≈ B_BASE + B_PER_A·峰高，再乘 0.9–1.15 的随机系数
  B_PER_A: 0.65,
  TROUGH_M: 26, // 槽谷深度（米）
  TROUGH_W: 0.3, // 槽谷半宽（归一化距离）
  SINK_M: 38, // 落水洞深度（米）
  SINK_W: 0.45, // 落水洞半径（归一化距离）
  DOLINE_M: [32, 56], // 溶蚀洼地深度（米）
  DOLINE_R: [0.08, 0.14], // 溶蚀洼地半径（世界单位）
  DOLINE_FRAC: 0.6, // 有洼地的格点占比
  GROOVE_M: 26, // 溶沟深度（米）
  GROOVE_N: [4, 6], // 每个峰体的溶沟条数
  GROOVE_W: [0.3, 0.36], // 溶沟半宽（占一个扇区的比例，按峰体椭圆参数角计）
  TEETH_M: 8, // 石芽最大凸起（米）
  GROOVE_SHADE: 0.2, // 材质层：溶沟底色压暗的比例（溶沟另进高程，这里只是让截图里更醒目）
  TEETH_SHADE: 0.12, // 材质层：石芽提亮的比例（石芽小于栅格分辨率，只在底色明暗上表达）
};

// 一个胞元的峰体参数。mpu 是每单位米数（由 buildTerrain 显式传入，不读全局值）。
// 短半轴 b 先按峰高给出一个目标值，再受两个坡度上限约束：
// 峰顶 3×3 邻域的坡度（超限时先在 p 的范围内加大 p，峰顶更圆；仍不够再加大 b）、峰腰的最大坡度。
function makeKarstCell(ci, cj, seed, mpu) {
  const r = (k) => hash2(ci, cj, seed + k);
  const isMain = r(5) < KARST.MAIN_FRAC;
  const A = isMain
    ? KARST.A_MAIN[0] + (KARST.A_MAIN[1] - KARST.A_MAIN[0]) * r(6)
    : KARST.A_SUB[0] + (KARST.A_SUB[1] - KARST.A_SUB[0]) * r(7);
  const qe = KARST.Q[0] + (KARST.Q[1] - KARST.Q[0]) * r(9);
  const ratio = KARST.RATIO[0] + (KARST.RATIO[1] - KARST.RATIO[0]) * r(4);
  const cell = WORLD.cellMeters(WORLD.N_DEFAULT, mpu);
  // 沿短轴（最陡方向）距峰顶 d 米处的高差
  const drop = (b, d, pe) => (d >= b ? A : A * (1 - Math.pow(1 - Math.pow(d / b, pe), qe)));
  // 峰顶落在格点上时，3×3 邻域里最陡的两处：轴向邻格（跨 2 格）与对角邻格
  const summitSlope = (b, pe) =>
    Math.max(drop(b, 2 * cell, pe) / (2 * cell), (Math.SQRT2 * (drop(b, cell * Math.sqrt(5), pe) - drop(b, cell, pe))) / (2 * cell));
  const tanSummit = Math.tan(KARST.SUMMIT_DEG * DEG);
  const ok = (b, pe) => summitSlope(b, pe) <= tanSummit;
  const pe0 = KARST.P[0] + (KARST.P[1] - KARST.P[0]) * r(8);
  let b = (KARST.B_BASE + KARST.B_PER_A * A) * (0.9 + 0.25 * r(10));
  let pe = pe0;
  if (!ok(b, pe)) {
    let lo = pe0;
    let hi = KARST.P[1];
    if (ok(b, hi)) {
      for (let it = 0; it < 40; it++) {
        const mid = (lo + hi) / 2;
        if (ok(b, mid)) hi = mid;
        else lo = mid;
      }
      pe = hi;
    } else {
      pe = KARST.P[1];
      lo = b;
      hi = 1600;
      for (let it = 0; it < 40; it++) {
        const mid = (lo + hi) / 2;
        if (ok(mid, pe)) hi = mid;
        else lo = mid;
      }
      b = hi;
    }
  }
  // 剖面 h = A·(1 − d^p)^q 的最大斜率出现在 d^p = (p − 1)/(p·q − 1) 处
  const tStar = (pe - 1) / (pe * qe - 1);
  const kMax = pe * qe * Math.pow(tStar, (pe - 1) / pe) * Math.pow(1 - tStar, qe - 1);
  b = Math.max(b, (kMax * A) / Math.tan(KARST.SLOPE_DEG * DEG));
  const a = b * ratio;
  const phi = r(3) * Math.PI;
  // 溶沟：4–6 条沿坡向的放射状浅槽，方位在各自的扇区内随机偏移；
  // 半宽按扇区比例取，沟与沟之间留得下脊线。129 栅格加 3×3 平滑下，半宽小于约 3 格的沟会被抹平
  const nG = KARST.GROOVE_N[0] + Math.floor(r(15) * (KARST.GROOVE_N[1] - KARST.GROOVE_N[0] + 1));
  const sector = TAU / nG;
  const grooves = [];
  for (let k = 0; k < nG; k++) {
    grooves.push({
      az: (k + 0.5 + 0.3 * (r(20 + k) - 0.5)) * sector,
      w: (KARST.GROOVE_W[0] + (KARST.GROOVE_W[1] - KARST.GROOVE_W[0]) * r(40 + k)) * sector,
      d: 0.7 + 0.3 * r(60 + k),
    });
  }
  return {
    x: ci + 0.5 + (r(1) - 0.5) * KARST.JITTER,
    y: cj + 0.5 + (r(2) - 0.5) * KARST.JITTER,
    cos: Math.cos(phi),
    sin: Math.sin(phi),
    aU: (a / mpu) * KARST.CELL, // 半轴换算成胞元坐标
    bU: (b / mpu) * KARST.CELL,
    A,
    pe,
    qe,
    cluster: r(11) < KARST.CLUSTER_FRAC,
    base: KARST.BASE[0] + (KARST.BASE[1] - KARST.BASE[0]) * r(12),
    grooves,
  };
}

function makeKarst(p, noise, mpu) {
  const hs = p.heightScale;
  const warp = makeWarp(noise, p.seed);
  const detail = makeDetail(noise, 380 * hs, p.detail, warp, 0.05);
  const cache = new Map();
  const cellOf = (ci, cj) => {
    const key = (ci + 4096) * 8192 + (cj + 4096);
    let c = cache.get(key);
    if (!c) {
      c = makeKarstCell(ci, cj, p.seed, mpu);
      cache.set(key, c);
    }
    return c;
  };
  const F = KARST.CELL;
  const DF = 1.9; // 洼地层每世界单位的格点数
  const at = (x, y) => {
    const fx = x * F;
    const fy = y * F;
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fy);
    let top = 0; // 最高的峰面（米，相对峰脚地面）
    let topA = 1; // 该峰体的峰高
    let topD = 9; // 到该峰心的归一化椭圆距离
    let topU = 0;
    let topV = 0;
    let topC = null;
    let d1 = Infinity;
    let d2 = Infinity;
    let d3 = Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const c = cellOf(i0 + di, j0 + dj);
        const px = fx - c.x;
        const py = fy - c.y;
        const u = (px * c.cos + py * c.sin) / c.aU; // 沿长轴
        const v = (-px * c.sin + py * c.cos) / c.bU; // 沿短轴
        const d = Math.hypot(u, v);
        if (d < d1) {
          d3 = d2;
          d2 = d1;
          d1 = d;
        } else if (d < d2) {
          d3 = d2;
          d2 = d;
        } else if (d < d3) d3 = d;
        let hk = 0;
        if (d < 1) hk = c.A * hs * Math.pow(1 - Math.pow(d, c.pe), c.qe);
        if (c.cluster && d < KARST.BASE_R) {
          // 峰体与基座按 4 范数取大：峰脚平滑过渡，不出现折角
          const t = 1 - (d / KARST.BASE_R) * (d / KARST.BASE_R);
          const ped = c.A * hs * c.base * t * t;
          hk = Math.pow(hk ** 4 + ped ** 4, 0.25);
        }
        if (hk > top) {
          top = hk;
          topA = c.A * hs;
          topD = d;
          topU = u;
          topV = v;
          topC = c;
        }
      }
    }
    // 峰脚地面：60–90 m 的缓起伏
    const foot = KARST.FOOT[0] + (KARST.FOOT[1] - KARST.FOOT[0]) * (0.5 + 0.5 * noise.fbm(x * 1.2 + 2.2, y * 1.2 - 1.3, 2));
    // 负地形只落在峰体之外（归一化距离 > 0.95），到 1.45 处完全放开
    const open = smooth(0.95, 1.45, d1);
    // 槽谷：沿胞元边界（d2 − d1 小），由低频噪声挑出其中一部分
    const trough =
      KARST.TROUGH_M * (1 - smooth(0, KARST.TROUGH_W, d2 - d1)) * smooth(-0.05, 0.2, noise.fbm(x * 1.5 - 6.1, y * 1.5 + 3.9, 2));
    // 落水洞：胞元三岔交汇处（d1 ≈ d2 ≈ d3）
    const sink =
      KARST.SINK_M *
      (1 - smooth(0, KARST.SINK_W, Math.max(d2 - d1, d3 - d1))) *
      smooth(0.05, 0.3, noise.fbm(x * 1.7 + 9.4, y * 1.7 + 0.8, 2));
    // 溶蚀洼地：另一层抖动格点，中心 45% 是平底
    const gx = x * DF + 5.5;
    const gy = y * DF - 3.3;
    const gi = Math.floor(gx);
    const gj = Math.floor(gy);
    let doline = 0;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const ci = gi + di;
        const cj = gj + dj;
        if (hash2(ci, cj, p.seed + 47) >= KARST.DOLINE_FRAC) continue;
        const px = ci + 0.5 + (hash2(ci, cj, p.seed + 41) - 0.5) * 0.8;
        const py = cj + 0.5 + (hash2(ci, cj, p.seed + 43) - 0.5) * 0.8;
        const rr = KARST.DOLINE_R[0] + (KARST.DOLINE_R[1] - KARST.DOLINE_R[0]) * hash2(ci, cj, p.seed + 44);
        const dd = KARST.DOLINE_M[0] + (KARST.DOLINE_M[1] - KARST.DOLINE_M[0]) * hash2(ci, cj, p.seed + 45);
        const s = Math.hypot(px - gx, py - gy) / (rr * DF);
        if (s < 1) doline = Math.max(doline, dd * (1 - smooth(0.45, 1, s)));
      }
    }
    const carve = Math.max(trough, sink, doline);
    // 溶沟：只随方位角变化（沿坡向不变）的噪声，脊状噪声的脊线处下切，在峰腰最深
    let groove = 0;
    if (topC && topD > 0.25 && topD < 0.95) {
      // 起点按离峰心的米数算（80–140 m 外才起沟），小峰的峰顶邻域也不受溶沟影响
      const distM = (Math.hypot(topU * topC.aU, topV * topC.bU) * mpu) / KARST.CELL;
      const env = smooth(80, 140, distM) * (1 - smooth(0.7, 0.95, topD));
      if (env > 0) {
        const ang = Math.atan2(topV, topU);
        for (const g of topC.grooves) {
          let d = Math.abs(ang - g.az) % TAU;
          if (d > Math.PI) d = TAU - d;
          if (d < g.w) groove = Math.max(groove, g.d * 0.5 * (1 + Math.cos((Math.PI * d) / g.w)));
        }
        groove *= KARST.GROOVE_M * env;
      }
    }
    // 石芽：2–8 m 的小凸起；峰顶附近不出现
    const teeth = KARST.TEETH_M * smooth(0.1, 0.55, noise.fbm(x * 24 + 3.1, y * 24 - 7.3, 2));
    const teethK = 0.3 * (1 - smooth(0.02, 0.22, top / topA)) + 0.7 * smooth(0.15, 0.45, topD);
    // 细节噪声在峰顶附近压到 1/8，保证峰顶圆缓
    const detailK = 0.5 * (0.125 + 0.875 * smooth(0.1, 0.5, topD));
    const h = foot + top - carve * open + teeth * teethK - groove + detailK * detail(x, y);
    return { h: squeeze(h), groove, teeth: teeth * teethK };
  };
  // 材质层细节（只扰动底色明暗，不进高程）：溶沟压暗、石芽提亮。
  // 石芽只有 2–8 m，小于 31 m 栅格的表达极限，高程上被 3×3 平滑抹掉后只在底色上表达。
  const ripple = (x, y) => {
    const s = at(x, y);
    return 1 - KARST.GROOVE_SHADE * (s.groove / KARST.GROOVE_M) + KARST.TEETH_SHADE * (s.teeth / KARST.TEETH_M);
  };
  return { heightAt: (x, y) => at(x, y).h, ripple };
}

// ---------------------------------------------------------------- 3 火山锥
// 合成地形（固定种子生成）：凹形剖面的锥体（上陡下缓）、不规则火口缘与缺口、按种子概率出现的侧锥、
// 14–22 条不等距的放射状冲沟（沟间脊呈刃状）、从缺口流出的熔岩流舌、锥脚外的缓坡裙。
export function volcanoCenter(seed) {
  return [0.08 * Math.sin(seed * 1.7), 0.06 * Math.cos(seed * 2.3)];
}
export const VOLCANO_CRATER_R = 0.085; // 火口平均半径（世界单位）
export const VOLCANO_R = 0.95; // 主锥底半径（世界单位）
export const VOLCANO_BASE_M = 110; // 锥脚地面高程（米）
export const VOLCANO_TOP_DEG = 30.5; // 上段坡度（r ≤ T1·R）
export const VOLCANO_FOOT_DEG = 6; // 锥脚处坡度
export const VOLCANO_T1 = 0.55; // 上段结束位置（占底半径的比例）
export const VOLCANO_M = 2.5; // 下段凹形指数：坡度 ∝ (1 − u)^M
export const VOLCANO_APRON_DEG = 4.5; // 锥脚外缓坡裙的坡度
// 侧锥不是火山必然有的形态：按种子概率出现（不是每次随机生成都有）。
export const VOLCANO_SIDE_P = 0.5;
export const VOLCANO_SIDE_DIST = [0.82, 0.92]; // 侧锥中心离主锥中心占底半径的比例范围：鞍部位置随它变

// 锥体剖面：t = r/R ∈ [0, 1] 处相对锥脚的高度（米）。mpu 是每单位米数，由调用方显式传入。
// 上段是 30.5° 的直坡；下段坡度从 30.5° 连续降到 6°（凹形）；t ≥ 1 之外是 4.5° 的缓坡裙。
export function volcanoProfile(t, mpu) {
  const S = mpu * VOLCANO_R;
  const sTop = Math.tan(VOLCANO_TOP_DEG * DEG);
  const sFoot = Math.tan(VOLCANO_FOOT_DEG * DEG);
  const span = 1 - VOLCANO_T1;
  if (t >= VOLCANO_T1) {
    const u = Math.min(1, (t - VOLCANO_T1) / span);
    return ((sTop - sFoot) * S * span * Math.pow(1 - u, VOLCANO_M + 1)) / (VOLCANO_M + 1) + sFoot * S * (1 - Math.min(1, t));
  }
  const low = ((sTop - sFoot) * S * span) / (VOLCANO_M + 1) + sFoot * S * span;
  return low + sTop * S * (VOLCANO_T1 - t);
}
// 火口缘相对锥脚的高度（米）：按默认每单位米数算的常量，供自测与外部引用；构造时按传入的每单位米数重算。
export const VOLCANO_H_M = volcanoProfile(VOLCANO_CRATER_R / VOLCANO_R, WORLD.BASE_METERS_PER_UNIT);

const wrapPi = (a) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};

// 由种子确定的布局：冲沟方位、缺口、侧锥、熔岩流舌的位置与尺寸。
// mpu 是每单位米数；省略时取默认每单位米数（自测与外部引用用），构造时由 buildTerrain 显式传入。
export function volcanoLayout(seed, mpu = WORLD.BASE_METERS_PER_UNIT) {
  const [cx, cy] = volcanoCenter(seed);
  const H = volcanoProfile(VOLCANO_CRATER_R / VOLCANO_R, mpu); // 火口缘相对锥脚的高度（米）
  const h = (k) => hash2(k, 977, seed);
  const count = 15 + Math.floor(h(1) * 8); // 冲沟条数 15–22
  const gullies = [];
  for (let k = 0; k < count; k++) {
    gullies.push({
      az: wrapPi(((k + 0.5 + 0.62 * (h(10 + k) - 0.5)) / count) * TAU), // 不等距：每条在各自的扇区内随机偏移
      wob: 0.03 + 0.04 * h(40 + k), // 冲沟随半径的摆动幅度（弧度）
      freq: 5 + 4 * h(70 + k),
      ph: TAU * h(100 + k),
    });
  }
  const breach = gullies[0]; // 缺口开在 0 号冲沟的方位上，熔岩沿这条冲沟流出
  const sideAz = wrapPi(breach.az + (h(4) < 0.5 ? -1 : 1) * (75 + 90 * h(3)) * DEG);
  // 侧锥：按种子概率出现；离中心的距离、半径与高度都随种子变，它与主锥之间的鞍部位置因此不固定。
  // 没有侧锥时 side 为 null。
  const sideOn = h(12) < VOLCANO_SIDE_P;
  const [dMin, dMax] = VOLCANO_SIDE_DIST;
  const sideDist = dMin + (dMax - dMin) * h(11);
  const side = sideOn
    ? {
        x: cx + sideDist * VOLCANO_R * Math.cos(sideAz), // 落在主锥下段（坡度已缓到 13° 以下），锥顶才高出它与主锥之间的鞍部
        y: cy + sideDist * VOLCANO_R * Math.sin(sideAz),
        r: 0.19 + 0.02 * h(13),
        heightM: H * (0.3 + 0.05 * h(6)), // 主锥高度的 0.30–0.35
        craterR: 0.045,
        dist: sideDist,
        az: sideAz,
      }
    : null;
  return {
    center: [cx, cy],
    gullies,
    breach: { az: breach.az, halfWidth: 20 * DEG, depthM: 62 + 38 * h(5) }, // 缺口半深宽约 34°，深 62–100 m
    side,
    tongue: {
      az: breach.az,
      r0: VOLCANO_CRATER_R,
      length: 0.5 + 0.3 * h(7), // 0.5–0.8 单位
      halfWidth: 0.04 + 0.01 * h(8), // 宽 0.08–0.1 单位
      heightM: 12 + 3 * h(9), // 高出地面 12–15 m
    },
  };
}

function makeVolcano(p, noise, mpu) {
  const hs = p.heightScale;
  const L = volcanoLayout(p.seed, mpu);
  const [cx, cy] = L.center;
  const warp = makeWarp(noise, p.seed);
  const detail = makeDetail(noise, volcanoProfile(VOLCANO_CRATER_R / VOLCANO_R, mpu) * hs, p.detail, warp);
  const R = VOLCANO_R;
  const tanApron = Math.tan(VOLCANO_APRON_DEG * DEG);
  const hsh = (k) => TAU * hash2(k, 31, p.seed);
  const a1 = hsh(1);
  const a2 = hsh(2);
  const a3 = hsh(3); // 火口缘半径的起伏相位
  const b1 = hsh(4);
  const b2 = hsh(5);
  const b3 = hsh(6); // 火口缘高程的起伏相位
  const w1 = hsh(7);
  const w2 = hsh(8); // 锥体轮廓的相位
  const gullyAz = (g, r) => g.az + g.wob * Math.sin(r * g.freq + g.ph);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx);
    // 锥体轮廓略呈椭圆，整体不对称
    const rr = r * (1 + 0.07 * Math.cos(th - w1) + 0.04 * Math.cos(2 * th - w2));
    let h =
      rr < R
        ? VOLCANO_BASE_M + hs * volcanoProfile(rr / R, mpu)
        : VOLCANO_BASE_M - (rr - R) * mpu * tanApron;
    // 火口：半径随方位起伏，碗形，缘部圆滑
    const rc = VOLCANO_CRATER_R * (1 + 0.06 * Math.cos(th - a1) + 0.035 * Math.cos(2 * th - a2) + 0.02 * Math.cos(3 * th - a3));
    if (r < rc) {
      const s = r / rc;
      h -= 210 * hs * Math.pow(1 - s * s, 1.5);
    }
    // 火口缘高程起伏
    const bump = 20 * Math.cos(th - b1) + 12 * Math.cos(2 * th - b2) + 8 * Math.cos(3 * th - b3);
    h += bump * hs * Math.exp(-(((r - rc) / 0.045) ** 2));
    // 缺口：切穿火口缘并向下延伸成一段浅槽（熔岩流舌就顺着它流出）
    const dth = Math.abs(wrapPi(th - L.breach.az));
    if (dth < 1.4 * L.breach.halfWidth) {
      const notch = 1 - smooth(0.3 * L.breach.halfWidth, 1.4 * L.breach.halfWidth, dth);
      h -= L.breach.depthM * hs * notch * (1 - smooth(0.9 * VOLCANO_CRATER_R, VOLCANO_CRATER_R + 0.16, r));
    }
    // 侧锥：叠在主锥下段坡面上，带自己的小火口（按种子概率出现，没有时 ds 为无穷大）
    const ds = L.side ? Math.hypot(x - L.side.x, y - L.side.y) : Infinity;
    if (L.side && ds < L.side.r) {
      const d = ds / L.side.r;
      h += L.side.heightM * hs * Math.pow(1 - Math.pow(d, 1.3), 1.15);
      if (ds < L.side.craterR) {
        const q = ds / L.side.craterR;
        h -= 0.22 * L.side.heightM * hs * Math.pow(1 - q * q, 1.5);
      }
    }
    // 冲沟：到左右两条相邻冲沟的角距离决定 V 形剖面，沟间脊在正中（刃状）
    let dL = Infinity;
    let dR = Infinity;
    for (const g of L.gullies) {
      const d = wrapPi(th - gullyAz(g, r));
      if (d >= 0) {
        if (d < dR) dR = d;
      } else if (-d < dL) dL = -d;
    }
    // 冲沟在侧锥范围内收掉：侧锥是后生的锥体，不带主锥的冲沟；没有侧锥时这一带照常带冲沟
    const env = smooth(0.16 * R, 0.46 * R, r) * (1 - smooth(0.62 * R, 0.9 * R, r)) * (L.side ? smooth(0.7 * L.side.r, L.side.r, ds) : 1);
    const gully = 32 * hs * env * Math.max(0, 1 - (2 * Math.min(dL, dR)) / (dL + dR));
    // 熔岩流舌：沿 0 号冲沟流出，填平这条冲沟并高出两侧地面；前缘是半圆形舌状，边缘陡
    const sT = r - L.tongue.r0;
    let tongue = 0;
    if (sT > 0 && sT < L.tongue.length) {
      const front = 0.6 * L.tongue.halfWidth;
      let hw = L.tongue.halfWidth * (0.62 + 0.38 * Math.sqrt(sT / L.tongue.length));
      if (sT > L.tongue.length - front) hw *= Math.sqrt(Math.max(0, 1 - ((sT - (L.tongue.length - front)) / front) ** 2));
      if (hw > 1e-4) {
        const w = Math.abs(r * wrapPi(th - gullyAz(L.gullies[0], r)));
        tongue = (1 - smooth(0.78 * hw, hw, w)) * smooth(0, 0.03, sT);
      }
    }
    h += L.tongue.heightM * tongue - gully * (1 - tongue) + 0.14 * detail(x, y);
    return squeeze(h);
  };
}

// ================================================================ 海岸与平原共用：折线、样条、线段索引
// 折线：pts 为世界坐标 [x0,y0,x1,y1,…]，cum 为顶点累积弧长，S 为总长，n 为顶点数。
function makePath(pts) {
  const n = pts.length / 2;
  const cum = new Float64Array(n);
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]);
  return { pts, cum, S: cum[n - 1], n };
}

// Catmull-Rom 样条穿过控制点，按 step（世界单位）取样成折线。
function splinePath(ctrl, step) {
  const n = ctrl.length / 2;
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const a = i > 0 ? i - 1 : i;
    const b = i + 2 < n ? i + 2 : i + 1;
    const x0 = ctrl[2 * a];
    const y0 = ctrl[2 * a + 1];
    const x1 = ctrl[2 * i];
    const y1 = ctrl[2 * i + 1];
    const x2 = ctrl[2 * i + 2];
    const y2 = ctrl[2 * i + 3];
    const x3 = ctrl[2 * b];
    const y3 = ctrl[2 * b + 1];
    const m = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(
        0.5 * (2 * x1 + (x2 - x0) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (3 * x1 - x0 - 3 * x2 + x3) * t3),
        0.5 * (2 * y1 + (y2 - y0) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (3 * y1 - y0 - 3 * y2 + y3) * t3),
      );
    }
  }
  out.push(ctrl[2 * n - 2], ctrl[2 * n - 1]);
  return makePath(Float64Array.from(out));
}

// 正弦生成曲线：方向角 θ(s) = phi + omega·sin(2πs/L + psi)，按弧长积分成折线。走出 out（默认域外 1.25）即停。
function sineGeneratedPath(x0, y0, phi, omega, L, psi, ds, out = 1.25) {
  const pts = [x0, y0];
  let x = x0;
  let y = y0;
  for (let s = 0; s < 14; s += ds) {
    const th = phi + omega * Math.sin((TAU * s) / L + psi);
    x += Math.cos(th) * ds;
    y += Math.sin(th) * ds;
    pts.push(x, y);
    if (Math.abs(x) > out || Math.abs(y) > out) break;
  }
  return makePath(Float64Array.from(pts));
}

// 按弧长在折线上取点，返回 [x, y, 方向角]。
function pointAt(path, s) {
  const { cum, pts, n } = path;
  if (s <= 0) s = 0;
  if (s >= path.S) s = path.S;
  let lo = 0;
  let hi = n - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  const seg = cum[lo + 1] - cum[lo];
  const t = seg > 0 ? (s - cum[lo]) / seg : 0;
  const dx = pts[2 * lo + 2] - pts[2 * lo];
  const dy = pts[2 * lo + 3] - pts[2 * lo + 1];
  return [pts[2 * lo] + dx * t, pts[2 * lo + 1] + dy * t, Math.atan2(dy, dx)];
}

// 线段索引：把若干折线装进均匀桶格。query(x, y) 返回到最近线段的距离 d（世界单位；超出 reach 为 Infinity）、
// 所在折线 k、顶点号 v、段内参数 t——沿程属性按 v、t 线性插值。返回的是同一个对象，逐次查询覆盖。
function makeSegIndex(paths, reach, G = 40) {
  const cell = 2 / G;
  const lists = new Array(G * G);
  for (let i = 0; i < lists.length; i++) lists[i] = [];
  let count = 0;
  for (const p of paths) count += p.n - 1;
  const seg = new Float64Array(count * 5); // x1, y1, dx, dy, len²
  const meta = new Int32Array(count * 2); // 折线号, 顶点号
  const cOf = (v) => {
    const c = Math.floor((v + 1) / cell);
    return c < 0 ? 0 : c > G - 1 ? G - 1 : c;
  };
  let id = 0;
  for (let k = 0; k < paths.length; k++) {
    const { pts, n } = paths[k];
    for (let v = 0; v < n - 1; v++, id++) {
      const x1 = pts[2 * v];
      const y1 = pts[2 * v + 1];
      const dx = pts[2 * v + 2] - x1;
      const dy = pts[2 * v + 3] - y1;
      seg.set([x1, y1, dx, dy, dx * dx + dy * dy], id * 5);
      meta[id * 2] = k;
      meta[id * 2 + 1] = v;
      const i0 = cOf(Math.min(x1, x1 + dx) - reach);
      const i1 = cOf(Math.max(x1, x1 + dx) + reach);
      const j0 = cOf(Math.min(y1, y1 + dy) - reach);
      const j1 = cOf(Math.max(y1, y1 + dy) + reach);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) lists[j * G + i].push(id);
    }
  }
  const res = { d: Infinity, k: -1, v: 0, t: 0 };
  return (x, y) => {
    let ci = Math.floor((x + 1) / cell);
    let cj = Math.floor((y + 1) / cell);
    if (ci < 0) ci = 0;
    else if (ci > G - 1) ci = G - 1;
    if (cj < 0) cj = 0;
    else if (cj > G - 1) cj = G - 1;
    const list = lists[cj * G + ci];
    let best = reach * reach;
    let bid = -1;
    let bt = 0;
    for (let n = 0; n < list.length; n++) {
      const q = list[n] * 5;
      const px = x - seg[q];
      const py = y - seg[q + 1];
      const dx = seg[q + 2];
      const dy = seg[q + 3];
      const l2 = seg[q + 4];
      let t = l2 > 0 ? (px * dx + py * dy) / l2 : 0;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const ex = px - dx * t;
      const ey = py - dy * t;
      const d2 = ex * ex + ey * ey;
      if (d2 < best) {
        best = d2;
        bid = list[n];
        bt = t;
      }
    }
    if (bid < 0) {
      res.d = Infinity;
      res.k = -1;
      return res;
    }
    res.d = Math.sqrt(best);
    res.k = meta[bid * 2];
    res.v = meta[bid * 2 + 1];
    res.t = bt;
    return res;
  };
}

// 沿程属性：按线段索引返回的 v、t 在顶点数组上线性插值。
function attrAt(arr, q) {
  return arr[q.v] + (arr[q.v + 1] - arr[q.v]) * q.t;
}

// ---------------------------------------------------------------- 4 海岸岬湾
// 岸线是带岬角突起的噪声曲线：d < 0 是海（海床 7% 坡），0 ≤ d < 沙滩宽是缓坡沙滩，
// 随后 32 m 水平内升到崖顶成海崖，向内陆是缓升的台地与丘陵。岬角处沙滩窄、崖高；海湾处沙滩宽。
// 合成地形（固定种子生成）：先造陆地——区域坡面 + 低起伏丘陵 + 两条谷间脊——再切主谷与支谷，
// 谷底从内陆 60 m 降到海面以下；最后让海面淹没所有低于 0 m 的部分：主谷成了溺谷海湾，支谷成了分叉小湾，
// 谷间山脊的末端成了岬角。岬角外侧（朝外海）切出 20–40 m 的海崖，湾内沿水线做 2–4° 的缓沙滩；
// 湾口外留岛屿，湾口一侧从岬角伸出一道沙嘴。
export const COAST = {
  Y_BASE: -0.45, // 区域坡面过 0 m 的 y（基准岸线）
  LAND_SLOPE: 0.035, // 陆地一侧的区域坡度
  SEA_SLOPE: 0.08, // 海床坡度
  HILL_M: 34, // 丘陵振幅（米）
  CAPE_M: 14, // 外海沿岸台地的抬升（米）
  RIDGE_M: 42, // 谷间脊（岬角）高度（米）
  MAIN_HEAD_M: 60, // 主谷谷底（内陆端）
  MAIN_MOUTH_M: -32, // 主谷谷底（河口外）
  BAY_HEAD_T: 0.18, // 主谷谷底降到 0 m 的位置（占主谷长度的比例）
  TRIB_HEAD_M: 45, // 支谷谷底（上游端）
  FLOOR_FRAC: 0.12, // 谷底平段占谷半宽的比例
  CLIFF_M: 30, // 海崖高度上限（米），沿海岸在 20–40 m 间起伏
  CLIFF_MIN_M: 8, // 海崖高度下限（米）
  CLIFF_BACK: [6, 12], // 后方 180 m 处陆地高程低于 6 m 不立崖、高于 12 m 立满崖（米）
  CLIFF_FALL_M: 0.4, // 海崖剖面的高程尺度（米）：越小崖越陡
  BEACH_DEG: 3, // 湾内沙滩坡度（2–4°）
  BEACH_W_M: 80, // 沙滩宽度（米）
  BLUFF: 1, // 沙滩后方陡坎的坡度（米/米），沙滩与自然坡面在此交接
  SPIT_W: 0.035, // 沙嘴根部水面宽（世界单位）
  SPIT_M: 4, // 沙嘴脊高（米）
  EXPOSED_Y: [-0.52, -0.3], // y 低于此区间：朝外海的暴露岸（海崖）；高于：湾内（沙滩）
};

// smoothstep 的反函数：3u² − 2u³ = q 的解 u ∈ [0,1]。
const invSmooth = (q) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp01(q)) / 3);

// 海岸布局：河谷网（主谷 1、支谷 4、次级支谷 3）、岛屿 6、沙嘴 1。全部由 seed 与起伏倍数推出。
// mpu 是每单位米数；省略时取默认每单位米数（自测与外部引用用），构造时由 buildTerrain 显式传入。
export function coastLayout(seed, heightScale = 1, mpu = WORLD.BASE_METERS_PER_UNIT) {
  const noise = makeNoise(seed);
  const s = (k) => Math.sin(seed * k);
  const mx = -0.04 + 0.08 * Math.cos(seed * 1.1); // 主谷河口
  // 主谷自北向南蜿蜒入海；三个弯道的外侧各汇入一条支谷
  const ctrl = [0.05 + 0.08 * s(0.7), 0.97, 0.34 + 0.06 * s(1.3), 0.74, -0.2 + 0.08 * s(0.9), 0.5, 0.3 + 0.06 * s(1.7), 0.24, -0.24 + 0.06 * s(2.1), -0.02, 0.2 + 0.05 * s(2.9), -0.28, mx, -0.68];
  const main = splinePath(ctrl, 0.01);
  const apexOf = (cx, cy) => {
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < main.n; i++) {
      const d = Math.hypot(main.pts[2 * i] - cx, main.pts[2 * i + 1] - cy);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  const mainFloor = (t) =>
    t <= COAST.BAY_HEAD_T ? COAST.MAIN_HEAD_M * (1 - t / COAST.BAY_HEAD_T) : (COAST.MAIN_MOUTH_M * (t - COAST.BAY_HEAD_T)) / (1 - COAST.BAY_HEAD_T);
  // 陆地：区域坡面 + 丘陵（向海一侧衰减，含岸线尺度的小起伏）+ 两条谷间脊
  const ridges = [
    { x: ctrl[10] + 0.24, y: -0.38, sx: 0.14, sy: 0.3, h: COAST.RIDGE_M },
    { x: mx - 0.36, y: -0.38, sx: 0.12, sy: 0.3, h: COAST.RIDGE_M * 0.9 },
  ];
  const landAt = (x, y) => {
    const dy = y - COAST.Y_BASE;
    let h = dy * mpu * (dy >= 0 ? COAST.LAND_SLOPE : COAST.SEA_SLOPE);
    const hillK = 0.3 + 0.7 * smooth(-0.75, -0.1, y);
    h +=
      COAST.HILL_M *
      hillK *
      (0.65 * noise.fbm(x * 1.5 + 3.3, y * 1.5 - 1.7, 3) + 0.5 * (noise.ridged(x * 2.1 - 5.1, y * 2.1 + 2.9, 2) - 0.5));
    h += 6 * noise.fbm(x * 6.5 + 1.3, y * 6.5 + 8.1, 3);
    // 外海沿岸的台地：岸线以内 300 m 抬到 +CAPE_M，再向内陆 500 m 内退回区域坡面（岬角有高度，海崖才立得住）
    h += COAST.CAPE_M * smooth(COAST.Y_BASE - 0.03, COAST.Y_BASE + 0.17, y) * (1 - smooth(-0.2, 0.05, y));
    for (const r of ridges) {
      const dx = (x - r.x) / r.sx;
      const dyy = (y - r.y) / r.sy;
      h += r.h * Math.exp(-(dx * dx + dyy * dyy));
    }
    return h * heightScale;
  };
  const valleys = [];
  const addValley = (path, floorAt, wAt, chan) => {
    const floor = new Float64Array(path.n);
    const w = new Float64Array(path.n);
    const dw = new Float64Array(path.n); // 水线到中线的横向距离（世界单位）；0 = 该处谷底不低于海面
    const gw = new Float64Array(path.n); // 水线处的自然坡度（米/米）
    let maxW = 0;
    for (let i = 0; i < path.n; i++) {
      const t = path.S > 0 ? path.cum[i] / path.S : 0;
      floor[i] = floorAt(t);
      w[i] = wAt(t);
      if (w[i] > maxW) maxW = w[i];
      if (floor[i] < 0) {
        const land0 = landAt(path.pts[2 * i], path.pts[2 * i + 1]);
        const q = land0 > floor[i] ? -floor[i] / (land0 - floor[i]) : 1;
        if (q < 1) {
          const u = invSmooth(q);
          const tw = COAST.FLOOR_FRAC + (1 - COAST.FLOOR_FRAC) * u;
          dw[i] = tw * w[i];
          gw[i] = ((land0 - floor[i]) * (6 * u * (1 - u))) / ((1 - COAST.FLOOR_FRAC) * w[i] * mpu);
        }
      }
    }
    valleys.push({ path, floor, w, dw, gw, chan, maxW: maxW + 0.01 });
  };
  // 谷宽沿程带噪声：谷肩不是等宽的，溺谷的岸线才不是两条平行线
  const wob = (t, k) => 1 + 0.24 * noise.fbm(t * 7 + k, 0.31 * seed, 2);
  addValley(main, mainFloor, (t) => (0.045 + 0.19 * Math.pow(t, 1.25)) * wob(t, 1.7), { depthM: 3.5, inner: 0.008, outer: 0.02, fade: true });
  // 支谷纵剖面：下段平缓（淹没得长），近源头陡升到当地地面（谷头不留深槽）
  const gProf = (t) => (Math.pow(t, 1.8) * (1 + 3 * Math.pow(t, 6))) / 4;
  const headFloor = (head) => Math.max(COAST.TRIB_HEAD_M, landAt(head[0], head[1]) - 4);
  // 谷线在两段中部各偏出一个控制点：支谷不是直的
  const bend = (a, b, off) => {
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const nl = Math.hypot(nx, ny) || 1;
    return [(a[0] + b[0]) / 2 + (off * nx) / nl, (a[1] + b[1]) / 2 + (off * ny) / nl];
  };
  // 支谷汇在主谷弯道的外侧（弯顶），谷底从汇入点的主谷谷底抬到支谷源头
  const trib = (ci, mid, head, wJ) => {
    const vi = apexOf(ctrl[2 * ci], ctrl[2 * ci + 1]);
    const tJ = main.cum[vi] / main.S;
    const j = [main.pts[2 * vi], main.pts[2 * vi + 1]];
    const b1 = bend(j, mid, 0.07 * s(6.3 + ci));
    const b2 = bend(mid, head, 0.08 * s(8.1 + ci));
    const path = splinePath([j[0], j[1], b1[0], b1[1], mid[0], mid[1], b2[0], b2[1], head[0], head[1]], 0.01);
    const fj = mainFloor(tJ);
    const fh = headFloor(head);
    addValley(
      path,
      (t) => fj + (fh - fj) * gProf(t),
      (t) => (wJ + (0.022 - wJ) * t) * wob(t, 5.3 + ci),
      { depthM: 1.6, inner: 0.006, outer: 0.014, fade: true },
    );
    return path;
  };
  const t1 = trib(2, [-0.48 + 0.06 * s(3.1), 0.4 + 0.05 * s(2.3)], [-0.9, 0.8], 0.1);
  const t2 = trib(3, [0.58 + 0.06 * s(1.9), 0.14 + 0.05 * s(2.9)], [0.92, 0.5], 0.1);
  const t3 = trib(4, [-0.52 + 0.05 * s(2.7), -0.1 + 0.04 * s(1.3)], [-0.92, 0.14], 0.1);
  const t4 = trib(5, [0.52 + 0.05 * s(4.7), -0.24 + 0.04 * s(2.1)], [0.93, -0.1], 0.085);
  // 次级支谷：汇入支谷的下段，汇入处谷底取上一级谷在该处的谷底
  const sub = (parent, tJ, mid, head) => {
    const j = pointAt(parent, tJ * parent.S);
    const pv = valleys.find((v) => v.path === parent);
    let vi = 0;
    while (vi < parent.n - 2 && parent.cum[vi + 1] < tJ * parent.S) vi++;
    const fj = pv.floor[vi];
    const fh = headFloor(head);
    const b1 = bend(j, mid, 0.05 * s(7.9 + tJ));
    const b2 = bend(mid, head, 0.05 * s(9.7 + tJ));
    const path = splinePath([j[0], j[1], b1[0], b1[1], mid[0], mid[1], b2[0], b2[1], head[0], head[1]], 0.01);
    addValley(
      path,
      (t) => fj + (fh - fj) * gProf(t),
      (t) => (0.055 + (0.02 - 0.055) * t) * wob(t, 9.1 + tJ),
      { depthM: 1.2, inner: 0.005, outer: 0.012, fade: true },
    );
  };
  sub(t1, 0.2, [-0.36 + 0.05 * s(4.3), 0.62], [-0.34 + 0.06 * s(3.7), 0.84]);
  sub(t2, 0.2, [0.5 + 0.05 * s(5.9), 0.44], [0.5 + 0.06 * s(1.1), 0.74]);
  sub(t3, 0.2, [-0.56, -0.2 + 0.04 * s(6.1)], [-0.8, -0.14]);
  const isl = (x, y, r, e, rot, h, k) => ({ x, y, r, e, rot, h, p1: 1.7 * s(k), p2: 4.1 * s(k + 2.3) });
  const islands = [
    isl(mx - 0.36, -0.74, 0.1, 1.3, 0.3, 26 + 12 * (0.5 + 0.5 * s(4.1)), 1),
    isl(mx + 0.24, -0.82, 0.085, 1.2, -0.4, 32 + 12 * (0.5 + 0.5 * s(5.3)), 2),
    isl(mx + 0.62, -0.64, 0.11, 1.5, 0.8, 38 + 16 * (0.5 + 0.5 * s(6.7)), 3),
    isl(mx - 0.66, -0.58, 0.04, 1.2, 1.1, 14, 4), // 礁屿
    isl(mx + 0.4, -0.74, 0.045, 1.3, 0.2, 16, 5),
    isl(mx - 0.08, -0.93, 0.035, 1.1, 2.0, 12, 6),
  ];
  // 沙嘴：从河口东侧岬角根部伸向湾口，末端向西弯；不封口，湾口留 300 m 缺口
  const spit = splinePath([mx + 0.33, -0.47, mx + 0.2, -0.55, mx + 0.08, -0.6, mx - 0.02, -0.63], 0.006);
  const hw = COAST.SPIT_W / 2; // 水面宽 → 剖面半宽
  return { valleys, islands, spit, spitHalf: hw, landAt, noise };
}

function makeCoast(p, noise, mpu) {
  const L = coastLayout(p.seed, p.heightScale, mpu);
  const warp = makeWarp(noise, p.seed);
  const detail = makeDetail(noise, 150 * p.heightScale, p.detail, warp);
  const hs = p.heightScale;
  const idxs = L.valleys.map((v) => makeSegIndex([v.path], v.maxW));
  const spitIdx = makeSegIndex([L.spit], 3 * L.spitHalf);
  const tanB = Math.tan(COAST.BEACH_DEG * DEG);
  const Wb = COAST.BEACH_W_M;
  const ns = L.noise;
  return (x, y) => {
    let h = L.landAt(x, y);
    let backIsl = 0; // 岛屿按自身高度给海崖一个后援高度
    for (const isl of L.islands) {
      const dx = x - isl.x;
      const dy = y - isl.y;
      if (Math.abs(dx) > 0.26 || Math.abs(dy) > 0.26) continue;
      const c = Math.cos(isl.rot);
      const sn = Math.sin(isl.rot);
      const u = dx * c + dy * sn;
      const v = (-dx * sn + dy * c) / isl.e;
      const az = Math.atan2(v, u);
      // 岛岸不是椭圆：半径随方位角起伏
      const rho = Math.hypot(u, v) / (isl.r * (1 + 0.2 * Math.sin(3 * az + isl.p1) + 0.12 * Math.sin(5 * az + isl.p2)));
      if (rho < 1.5) {
        backIsl = hs * isl.h * 0.6;
        h = Math.max(h, hs * isl.h * (rho < 1 ? Math.pow(1 - rho * rho, 1.3) : -3 * (rho - 1)));
      }
    }
    for (let k = 0; k < idxs.length; k++) {
      const q = idxs[k](x, y);
      if (q.k < 0) continue;
      const v = L.valleys[k];
      const t = q.d / attrAt(v.w, q);
      if (t >= 1) continue;
      const fl = attrAt(v.floor, q);
      const u = clamp01((t - COAST.FLOOR_FRAC) / (1 - COAST.FLOOR_FRAC));
      let hv = fl + (h - fl) * u * u * (3 - 2 * u);
      // 谷底河道：主谷的河道一直保留到河口，河口外收掉
      const ch = v.chan;
      if (q.d < ch.outer) hv -= ch.depthM * hs * (1 - smooth(ch.inner, ch.outer, q.d)) * (ch.fade ? 1 - smooth(0.86, 1, q.v / (v.path.n - 1)) : 1);
      // 湾内沙滩：沿水线两侧各 BEACH_W_M 做成 3° 的缓坡，沙滩后方与近岸水下以陡坎接回自然坡面
      const dw = attrAt(v.dw, q);
      if (dw > 0) {
        const Dm = (q.d - dw) * mpu; // 离水线的横向距离（米），陆侧为正
        const a = Math.abs(Dm);
        const ramp = a <= Wb ? tanB * Dm : Dm > 0 ? tanB * Wb + (a - Wb) * COAST.BLUFF : -tanB * Wb - (a - Wb) * COAST.BLUFF;
        hv = Dm >= 0 ? Math.min(hv, ramp) : Math.max(hv, ramp);
      }
      if (hv < h) h = hv;
    }
    // 岬角海崖：朝外海、且后方陆地够高（岬角与岛屿）的岸段，0 m 以上在 1–2 m 高差内拔到崖顶；
    // 崖高不超过后方 180 m 处陆地的自然高度（不留一圈比腹地还高的海崖埂）。低平的岸段不立崖。
    const E0 = 1 - smooth(COAST.EXPOSED_Y[0], COAST.EXPOSED_Y[1], y);
    if (E0 > 0 && h > 0) {
      const e = 0.03;
      const gx = L.landAt(x + e, y) - L.landAt(x - e, y);
      const gy = L.landAt(x, y + e) - L.landAt(x, y - e);
      const gn = Math.hypot(gx, gy);
      const back = Math.max(backIsl, gn > 1e-6 ? L.landAt(x + (0.09 * gx) / gn, y + (0.09 * gy) / gn) : L.landAt(x, y + 0.09));
      const E = E0 * smooth(COAST.CLIFF_BACK[0], COAST.CLIFF_BACK[1], back);
      const Hc = Math.min(COAST.CLIFF_M * (1 + 0.33 * ns.fbm(x * 2.1 + 7.7, y * 0.6 - 3.1, 2)), COAST.CLIFF_MIN_M + 0.9 * back);
      const hc = Hc * (1 - Math.exp(-h / COAST.CLIFF_FALL_M));
      if (hc > h) h += E * (hc - h);
    }
    // 沙嘴：脊高 SPIT_M 的低沙脊，水面宽从根部向末端收窄；两侧水下是 1.2 的陡坡
    const qs = spitIdx(x, y);
    if (qs.k >= 0) {
      const hw = L.spitHalf * (0.3 + 0.7 * (1 - smooth(0.45, 1, qs.v / (L.spit.n - 1))));
      const prof = qs.d < hw ? COAST.SPIT_M * (1 - (qs.d / hw) * (qs.d / hw)) : -(qs.d - hw) * mpu * 1.2;
      if (prof > h) h = prof;
    }
    return squeeze(h + 0.25 * detail(x, y) * clamp01(Math.abs(h) / 15));
  };
}

// ---------------------------------------------------------------- 5 平原河网
// 合成地形（固定种子生成）：近水平平原（基准 100 m、起伏 ±2.5 m）上叠出一套河网。
// 主河道是正弦生成曲线 θ(s) = φ + ω·sin(2πs/λ)：流向自西北向东南，ω 取到域内蜿蜒系数 2.2 左右；
// 3 条支流（同样的曲线、较小的摆幅）汇入主河道；一个弯顶的内侧被汊道切出江心洲；
// 3 个弯顶外侧各留一个牛轭湖；主河道两侧是天然堤，堤外有泛滥盆地，西南角有一条古河道。
// 河谷、天然堤与洼地的高差按「一眼看得出起伏」放大：主河床比平原低 22 m，天然堤高出平原 6 m，泛滥盆地深 4.5 m，古河道深 5 m。
// 初始水域 = 高程低于 92 m 的格子：只有河网与牛轭湖有水，泛滥盆地与古河道高于水位、不蓄水。
export const PLAIN = {
  BASE_M: 100, // 平原基准面
  RELIEF_M: 2.5, // 平原起伏幅度
  WATER_M: 92, // 初始水位
  MAIN_BED_M: 78, // 主河道河床：比平原低 22 m
  MAIN_HALF: 0.006, // 主河道河床半宽
  MAIN_BANK: 0.034, // 主河道河岸水平跨度
  TRIB_BED_M: [84, 92], // 支流河床：汇入处 → 上游端
  TRIB_HALF: 0.004,
  TRIB_BANK: 0.022,
  CHUTE_HALF: 0.005, // 汊道河床半宽
  CHUTE_BANK: 0.026,
  LEVEE_M: 6, // 天然堤高度（米），沿程在 4.8–7.2 m 间起伏
  LEVEE_W: 0.075, // 天然堤背水坡水平跨度
  OXBOW_BED_M: 84,
  OXBOW_HALF: 0.007,
  OXBOW_BANK: 0.024,
  OXBOW_OFFSET: 0.085, // 牛轭湖中线离主河道中线的距离
  BASIN_M: 4.5, // 泛滥盆地深度
  PALEO_M: 5, // 古河道深度
  PALEO_HALF: 0.018,
};
export const PLAIN_WATER_M = PLAIN.WATER_M;

// 折线落在域内（|x| ≤ 1 且 |y| ≤ 1）的部分：弧长、两端弦长、蜿蜒系数。
function inDomain(path) {
  let len = 0;
  let first = -1;
  let last = -1;
  for (let i = 0; i < path.n - 1; i++) {
    if (Math.abs(path.pts[2 * i]) > 1 || Math.abs(path.pts[2 * i + 1]) > 1) continue;
    if (first < 0) first = i;
    last = i;
    len += Math.hypot(path.pts[2 * i + 2] - path.pts[2 * i], path.pts[2 * i + 3] - path.pts[2 * i + 1]);
  }
  if (first < 0) return { len: 0, chord: 0, sin: 0 };
  const chord = Math.hypot(path.pts[2 * last + 2] - path.pts[2 * first], path.pts[2 * last + 3] - path.pts[2 * first + 1]);
  return { len, chord, sin: chord > 0 ? len / chord : 0 };
}

// 平原布局：主河道 1、支流 3、汊道 1、牛轭湖 3、泛滥盆地 2、古河道 1。全部由 seed 推出。
export function plainLayout(seed) {
  const s = (k) => Math.sin(seed * k);
  const PHI = (-20 + 3 * s(0.7)) * DEG; // 主河道流向：倾角 17–23°
  const OMEGA = 1.62; // 摆幅（弧度）：长河道的蜿蜒系数 ≈ 1/J0(ω) ≈ 2.26
  const LAMBDA = 0.72; // 弧长波长
  const x0 = -1.15;
  const y0 = -Math.tan(PHI) * 1.15 - 0.1; // 起点在弯顶槽底，轴线（槽底以左一个振幅）过域中部
  const main = sineGeneratedPath(x0, y0, PHI, OMEGA, LAMBDA, 0, 0.002, 1.2);
  // 弯顶：弧长 s = k·λ/2 处（摆角回到流向），奇数 k 在左岸、偶数 k 在右岸。
  // 起点是槽底（落在过起点的直线上），轴线在这条直线以左半个振幅处：按到轴线的横向距离定左右。
  const latOf = (x, y) => (y - y0) * Math.cos(PHI) - (x - x0) * Math.sin(PHI);
  let latMax = 0;
  for (let i = 0; i < main.n; i++) latMax = Math.max(latMax, latOf(main.pts[2 * i], main.pts[2 * i + 1]));
  const apex = (k) => {
    const p = pointAt(main, (k * LAMBDA) / 2);
    const sg = latOf(p[0], p[1]) - latMax / 2 >= 0 ? 1 : -1;
    return { k, x: p[0], y: p[1], s: (k * LAMBDA) / 2, sg, out: [Math.sin(PHI) * -sg, Math.cos(PHI) * sg] };
  };
  // 牛轭湖：把弯顶两侧各 λ/4 的河段沿外法线外推，中段外推得多、两端少
  const oxbowPath = (k) => {
    const a = apex(k);
    const pts = [];
    for (let u = -LAMBDA / 4; u <= LAMBDA / 4 + 1e-9; u += 0.005) {
      const p = pointAt(main, a.s + u);
      const off = PLAIN.OXBOW_OFFSET * (0.85 + 0.15 * Math.cos((TAU * u) / LAMBDA));
      pts.push(p[0] - Math.sin(p[2]) * a.sg * off, p[1] + Math.cos(p[2]) * a.sg * off);
    }
    return makePath(Float64Array.from(pts));
  };
  // 汊道：弯顶两侧各 λ/4.5 处的弦线，略向弯顶凸出，围出江心洲
  const chutePath = (k) => {
    const a = apex(k);
    const p1 = pointAt(main, a.s - LAMBDA / 4.5);
    const p2 = pointAt(main, a.s + LAMBDA / 4.5);
    const mx = (p1[0] + p2[0]) / 2;
    const my = (p1[1] + p2[1]) / 2;
    return splinePath([p1[0], p1[1], mx + 0.12 * (a.x - mx), my + 0.12 * (a.y - my), p2[0], p2[1]], 0.005);
  };
  // 支流：自汇入点（主河道上离目标点最近的顶点）沿指向域边目标点的方向生成
  const nearestOn = (x, y) => {
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < main.n; i++) {
      const d = Math.hypot(main.pts[2 * i] - x, main.pts[2 * i + 1] - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  const trib = (tx, ty, ex, ey, omega, lambda, psi) => {
    const i = nearestOn(tx, ty);
    return sineGeneratedPath(main.pts[2 * i], main.pts[2 * i + 1], Math.atan2(ey - main.pts[2 * i + 1], ex - main.pts[2 * i]), omega, lambda, psi, 0.002, 1.02);
  };
  const tribs = [
    trib(-0.1, 0.05, -0.2, 1.05, 1.36, 0.45, 0.6 * s(2.3)), // 北岸支流
    trib(0.42, -0.15, 0.3, -1.05, 1.4, 0.42, 0.6 * s(3.1)), // 南岸支流
    trib(-0.86, 0.22, -0.98, -1.05, 1.32, 0.48, 0.6 * s(4.7)), // 西南支流
  ];
  const oxbows = [oxbowPath(4), oxbowPath(8), oxbowPath(11)];
  const chute = chutePath(6);
  const basinAt = (k, dist) => {
    const a = apex(k);
    return { x: a.x + a.out[0] * dist, y: a.y + a.out[1] * dist, ax: [Math.cos(PHI), Math.sin(PHI)], sx: 0.12, sy: 0.06 };
  };
  const basins = [basinAt(9, 0.2), basinAt(6, 0.2)];
  const paleo = sineGeneratedPath(-0.7, -0.42, -38 * DEG, 1.35, 0.5, 1.1, 0.004, 1.05);
  const stats = {
    main: inDomain(main),
    tribs: tribs.map(inDomain),
    chute: inDomain(chute),
  };
  return { main, tribs, chute, oxbows, basins, paleo, stats, phi: PHI, omega: OMEGA, lambda: LAMBDA };
}

// 河槽剖面：d ≤ half 为河床，其后 bank 宽度内线性升到岸顶 ground；没削到地面时返回 +Infinity。
function channelProfile(d, bed, half, bank, ground) {
  if (d >= half + bank) return Infinity;
  return d <= half ? bed : bed + (ground - bed) * ((d - half) / bank);
}

function makePlain(p, noise) {
  const L = plainLayout(p.seed);
  const warp = makeWarp(noise, p.seed);
  const hs = p.heightScale;
  const idxMain = makeSegIndex([L.main], PLAIN.MAIN_HALF + PLAIN.MAIN_BANK + PLAIN.LEVEE_W + 0.004);
  const idxTrib = makeSegIndex(L.tribs, PLAIN.TRIB_HALF + PLAIN.TRIB_BANK + 0.004);
  const idxChute = makeSegIndex([L.chute], PLAIN.CHUTE_HALF + PLAIN.CHUTE_BANK + 0.004);
  const idxOxbow = makeSegIndex(L.oxbows, PLAIN.OXBOW_HALF + PLAIN.OXBOW_BANK + 0.004);
  const idxPaleo = makeSegIndex([L.paleo], PLAIN.PALEO_HALF + 0.03);
  const tribBed = L.tribs.map((t) => {
    const arr = new Float64Array(t.n);
    for (let i = 0; i < t.n; i++) arr[i] = PLAIN.TRIB_BED_M[0] + (PLAIN.TRIB_BED_M[1] - PLAIN.TRIB_BED_M[0]) * (t.cum[i] / t.S);
    return arr;
  });
  const ns = noise;
  return (x, y) => {
    const [u, m] = warp(x, y);
    let h = PLAIN.BASE_M + PLAIN.RELIEF_M * hs * ns.fbm(u * 0.7, m * 0.7, 4);
    // 泛滥盆地：堤外 200–500 m 的浅洼地
    for (const b of L.basins) {
      const dx = x - b.x;
      const dy = y - b.y;
      if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) continue;
      const a1 = (dx * b.ax[0] + dy * b.ax[1]) / b.sx;
      const a2 = (-dx * b.ax[1] + dy * b.ax[0]) / b.sy;
      h -= PLAIN.BASIN_M * hs * Math.exp(-(a1 * a1 + a2 * a2));
    }
    // 古河道：部分淤积的旧河槽，底平、边缓
    const qp = idxPaleo(x, y);
    if (qp.k >= 0) h -= PLAIN.PALEO_M * hs * (1 - smooth(PLAIN.PALEO_HALF, PLAIN.PALEO_HALF + 0.03, qp.d));
    // 天然堤：主河道两岸自岸顶向外 130 m 内比平原高 1.6–2.4 m
    const qm = idxMain(x, y);
    let g = h;
    if (qm.k >= 0) {
      const d0 = PLAIN.MAIN_HALF + PLAIN.MAIN_BANK;
      const crest = PLAIN.LEVEE_M * hs * (1 + 0.2 * ns.fbm(x * 3.1 + 2.2, y * 3.1 - 4.4, 2));
      g = h + crest * (1 - smooth(d0, d0 + PLAIN.LEVEE_W, qm.d));
    }
    h = g;
    // 河网：主河道、汊道、支流、牛轭湖，逐条取低
    if (qm.k >= 0) h = Math.min(h, channelProfile(qm.d, PLAIN.MAIN_BED_M, PLAIN.MAIN_HALF, PLAIN.MAIN_BANK, g));
    const qc = idxChute(x, y);
    if (qc.k >= 0) h = Math.min(h, channelProfile(qc.d, PLAIN.MAIN_BED_M, PLAIN.CHUTE_HALF, PLAIN.CHUTE_BANK, g));
    const qt = idxTrib(x, y);
    if (qt.k >= 0) h = Math.min(h, channelProfile(qt.d, attrAt(tribBed[qt.k], qt), PLAIN.TRIB_HALF, PLAIN.TRIB_BANK, g));
    const qo = idxOxbow(x, y);
    if (qo.k >= 0) h = Math.min(h, channelProfile(qo.d, PLAIN.OXBOW_BED_M, PLAIN.OXBOW_HALF, PLAIN.OXBOW_BANK, g));
    return squeeze(h);
  };
}

// ---------------------------------------------------------------- 6 丘陵梯田
// 合成地形（固定种子生成）：低频噪声缓丘，把高程按等高线量化成台阶，每级一条田面。
// 一级田面从低到高依次是：埂顶（这一圈的最高点）→ 下凹弧线（四分之一椭圆）→ 田面（中心比边缘再低的浅碟）→ 上一级田坎的坡脚。
// 田坎面是坡脚格与上一级埂顶格之间的一格，落差 STEP_M + BUND_M。
// 各带的宽度按当地坡度换算成栅格格数：坡缓处田面宽、坡陡处窄。
export const TERRACE = {
  STEP_M: 20, // 台阶高差（米）：放大到 3D 里一眼看得出一级级台阶
  BUND_M: 0.55, // 埂顶高出田面边缘（0.4–0.6 m）
  DISH_M: 0.15, // 田面中心比田面边缘低（0.1–0.2 m）
  BASE_M: 180, // 最低一级田面的高程
  RELIEF_M: 200, // 缓丘起伏（米）：台阶高差的两倍关系不变，默认 10 级，再乘起伏倍数
  FREQ: 0.7, // 缓丘噪声基频（每世界单位）
  OCT: 2, // 缓丘噪声八度数
  BUND_CELLS: 1.5, // 埂带宽度（格）；取 1.5 格是为了让埂顶在斜向等高线上也连得通
  ARC_CELLS: 2, // 下凹弧线的水平跨度（格）
  FOOT_CELLS: 1, // 田坎坡脚宽度（格）
};
export const TERRACE_STEP_M = TERRACE.STEP_M;
// 弧深：四分之一椭圆弧的中点相对弦的下垂量 = BUND_M·(√2 − 1) ≈ 0.23 m
export const TERRACE_ARC_M = TERRACE.BUND_M * (Math.SQRT2 - 1);
// 分区编码：田面 / 埂顶 / 下凹弧线 / 田坎坡脚
export const TERRACE_ZONE = { FIELD: 0, BUND: 1, ARC: 2, FOOT: 3 };

// 采样器：sample(x, y, out) 写 out.h / out.level（台阶序号）/ out.zone / out.t（带内进度：弧线取 0–1 的横向位置，埂顶侧为 0；田面取 0–1 的横向位置）。
// mpu 是每单位米数，由 buildTerrain 显式传入，不读全局值。
// 缓丘先在 65×65 的粗格上量出噪声的极值，再线性拉到 RELIEF_M：起伏与级数不随种子漂移。
function terraceSampler(p, noise, mpu) {
  const F = TERRACE.FREQ;
  const ph = p.seed * 0.37;
  const OCT = TERRACE.OCT;
  const STEP = TERRACE.STEP_M;
  const CELL = WORLD.cellMeters(WORLD.N_DUNE, mpu); // 梯田固定用 257 栅格
  const EPS = (0.5 * CELL) / mpu; // 梯度差分半步（世界单位）
  const raw = (x, y) => noise.fbm(x * F + ph, y * F - ph, OCT);
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j <= 64; j++) {
    for (let i = 0; i <= 64; i++) {
      const v = raw(-1 + i / 32, -1 + j / 32);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  const span = hi - lo || 1;
  const relief = TERRACE.RELIEF_M * p.heightScale;
  // 两端各留 1.5 m：细栅格上的极值略超出粗格量程时也不会多出半级
  const h0 = (x, y) => TERRACE.BASE_M + 1.5 + ((raw(x, y) - lo) / span) * (relief - 3);
  const STEP_W = 2 / (WORLD.N_DUNE - 1); // 栅格步长（世界单位）
  return (x, y, out) => {
    const base = h0(x, y);
    const gx = (h0(x + EPS, y) - h0(x - EPS, y)) / (2 * EPS * mpu);
    const gy = (h0(x, y + EPS) - h0(x, y - EPS)) / (2 * EPS * mpu);
    const c = (Math.hypot(gx, gy) * CELL) / STEP; // 每走一格，带内位置 f 的增量
    const q = (base - TERRACE.BASE_M) / STEP;
    const k = Math.floor(q);
    const f = q - k;
    const E = TERRACE.BASE_M + k * STEP;
    let wB = Math.min(TERRACE.BUND_CELLS * c, 0.45);
    let wA = Math.min(TERRACE.ARC_CELLS * c, 0.25);
    let wF = Math.min(TERRACE.FOOT_CELLS * c, 0.15);
    const sum = wB + wA + wF;
    if (sum > 0.9) {
      const s = 0.9 / sum;
      wB *= s;
      wA *= s;
      wF *= s;
    }
    // 图幅最外一圈也筑埂：田面被切到图幅边界时，边界上的田面才仍是封闭的洼地
    const edge = Math.min(1 - Math.abs(x), 1 - Math.abs(y));
    out.level = k;
    if (edge < 0.5 * STEP_W || f < wB) {
      out.zone = TERRACE_ZONE.BUND;
      out.t = 0;
      out.h = E + TERRACE.BUND_M;
    } else if (f < wB + wA) {
      const s = (f - wB) / wA;
      out.zone = TERRACE_ZONE.ARC;
      out.t = s;
      out.h = E + TERRACE.BUND_M * (1 - Math.sqrt(1 - (1 - s) * (1 - s)));
    } else if (f < 1 - wF) {
      const u = (f - wB - wA) / (1 - wB - wA - wF);
      out.zone = TERRACE_ZONE.FIELD;
      out.t = u;
      out.h = E - TERRACE.DISH_M * 4 * u * (1 - u);
    } else {
      out.zone = TERRACE_ZONE.FOOT;
      out.t = 0;
      out.h = E;
    }
    return out;
  };
}

function makeTerrace(p, noise, mpu) {
  const sample = terraceSampler(p, noise, mpu);
  const out = { h: 0, level: 0, zone: 0, t: 0 };
  return (x, y) => squeeze(sample(x, y, out).h);
}

// 分区判读：给界面着色与自测用。返回 { level, zone, t }，与 heightAt 用同一个采样器。
function makeTerraceClassifier(p, noise, mpu) {
  const sample = terraceSampler(p, noise, mpu);
  return (x, y) => {
    const o = sample(x, y, { h: 0, level: 0, zone: 0, t: 0 });
    return { level: o.level, zone: o.zone, t: o.t };
  };
}

// ---------------------------------------------------------------- 7 风沙·沙丘（3 子型）
// 坐标先换算成米：X = mpu·x、Y = mpu·y（mpu 是沙丘地貌的每单位米数，2000 ÷ k）；s 沿风向、t 垂直风向。
function duneA(p) {
  return duneRealHeight(p.duneA);
}

function makeDune(p, noise) {
  const A = duneA(p);
  const k = duneScale(p.duneShow, A);
  const mpu = duneMetersPerUnit(p.duneShow, A);
  const th = (Number(p.windDeg) || 0) * DEG;
  const wx = Math.cos(th);
  const wy = Math.sin(th);
  const nx = -wy;
  const ny = wx;
  const Lw = windSpan(A);
  const Ll = leeSpan(A);
  const kind = p.duneKind || 'barchan';
  // 沙床整体起伏 ≤ ±2 m；细节噪声 2 层 fbm、振幅取 0.06A（规格上限 0.15A）。
  // 取小值是为了让 5 m 等高线跟着沙丘轮廓走，而不是被沙波纹搅成一团。
  const bed = (x, y) =>
    DUNE.BED_M + 2 * noise.fbm(x * 1.3 + 5.1, y * 1.3 + 0.4, 2) + 0.06 * A * noise.fbm(x * 14 + 1.7, y * 14 - 2.9, 2);
  const toSt = (x, y) => {
    const X = x * mpu;
    const Y = y * mpu;
    return [X * wx + Y * wy, X * nx + Y * ny];
  };

  // 横向沙丘链 / 纵向沙垄：脊线（垄线）按 250 m 的间距排开，再沿走向切成 250 m 的段，段按种子取舍成
  // CHAIN_MIN_COUNT–CHAIN_MAX_COUNT 段（不超过 16）；每段两端收尖、丘高略有不同，段与段之间留出平坦的丘间地。
  // 密度与新月形一起降下来：不再整幅铺满，只留下若干段沙脊。
  if (kind === 'transverse' || kind === 'longitudinal') {
    const SEG = DUNE.CHAIN_SEG_M;
    const spacing = kind === 'transverse' ? DUNE.TRANSVERSE_LAMBDA : DUNE.LONGITUDINAL_S;
    const along = kind === 'transverse' ? 'm' : 'n'; // 沿走向的格号：横向链沿 t 切段，纵向垄沿 s 切段
    const across = kind === 'transverse' ? 'n' : 'm'; // 脊线 / 垄线的线号
    const phase = hash2(1, 1, p.seed + 71) * spacing; // 脊线 / 垄线整体的相位（米）
    const meanderAt = (t) => 26 * noise.fbm(t / 420 + 3.3, 0.37 * p.seed, 2); // 脊线蜿蜒（米）
    const wobAt = (s) => 0.6 * noise.fbm(s / 700 + 9.4, 0.21 * p.seed, 2); // 垄线微弯（弧度）
    // 脊线 / 垄线上一点（s、t，米）对应的域坐标
    const toWorld = (s, t) => [(s * wx + t * nx) / mpu, (s * wy + t * ny) / mpu];
    const inDomain = (s, t) => {
      const [x, y] = toWorld(s, t);
      return Math.abs(x) <= 1 && Math.abs(y) <= 1;
    };
    // 候选段：脊线 / 垄线确实穿过图幅的那些（段中心沿走向取 5 个点，有一点落在图幅内才算）
    const reach = mpu * Math.SQRT2 + SEG;
    const nMax = Math.ceil(reach / spacing) + 1;
    const mMax = Math.ceil(reach / SEG) + 1;
    const scored = [];
    for (let n = -nMax; n <= nMax; n++) {
      for (let m = -mMax; m <= mMax; m++) {
        const c0 = (kind === 'transverse' ? m : n) * SEG;
        let inside = false;
        for (let k = 0; k < 5 && !inside; k++) {
          const pos = c0 + (k / 2 - 1) * SEG * 0.4;
          if (kind === 'transverse') inside = inDomain(phase + n * spacing + meanderAt(pos), pos);
          else inside = inDomain(pos, phase + m * spacing - (wobAt(pos) * spacing) / TAU);
        }
        if (inside) scored.push({ n, m, u: hash2(n, m, p.seed + (kind === 'transverse' ? 11 : 23)) });
      }
    }
    scored.sort((a, b) => a.u - b.u); // 取舍只看哈希值，与求值顺序无关
    const count = Math.max(DUNE.CHAIN_MIN_COUNT, Math.min(DUNE.CHAIN_MAX_COUNT, scored.filter((c) => c.u < DUNE.CHAIN_KEEP_P).length));
    const cells = scored.slice(0, count).map((c) => ({
      line: c[across],
      c0: c[along] * SEG + (hash2(c.n, c.m, p.seed + 37) - 0.5) * 2 * DUNE.CHAIN_JITTER * SEG, // 段中心沿走向的位置（米）
      a: (DUNE.SIZE_MIN + (1 - DUNE.SIZE_MIN) * hash2(c.n, c.m, p.seed + 53)) * A, // 段丘高（米）
    }));
    const byLine = new Map();
    for (const c of cells) {
      if (!byLine.has(c.line)) byLine.set(c.line, []);
      byLine.get(c.line).push(c);
    }
    const window = (d) => smooth(SEG / 2, SEG / 2 - DUNE.CHAIN_TAPER_M, Math.abs(d)); // 段两端收尖到沙床
    const top = (line, pos, prof) => {
      const list = byLine.get(line);
      if (!list) return 0;
      let v = 0;
      for (const c of list) {
        const w = window(pos - c.c0);
        if (w > 0) v = Math.max(v, c.a * prof * w);
      }
      return v;
    };

    if (kind === 'transverse') {
      return (x, y) => {
        const [s, t] = toSt(x, y);
        const q = s - phase - meanderAt(t);
        const n = Math.round(q / spacing);
        const d = q - n * spacing; // 离脊顶的距离（米）：迎风侧为负
        // 迎风坡 Lw（12°）→ 脊顶 → 背风坡 Ll（32°），其余是平坦的丘间地
        const prof = d <= 0 ? (d >= -Lw ? 1 + d / Lw : 0) : d < Ll ? 1 - d / Ll : 0;
        return bed(x, y) + (prof > 0 ? top(n, t, prof) : 0);
      };
    }

    return (x, y) => {
      const [s, t] = toSt(x, y);
      const q = (t - phase) / spacing + wobAt(s) / TAU;
      const m = Math.round(q);
      const ridge = Math.pow(0.5 + 0.5 * Math.cos(TAU * (q - m)), 1.5);
      return bed(x, y) + (ridge > 0 ? top(m, s, ridge) : 0);
    };
  }

  // 新月形：离散单丘。丘心先落在 4×4 的格点上（格距 P = 1000 ÷ k，最多 16 个），再按种子取舍成 MIN_COUNT–MAX_COUNT 个，
  // 每个丘心在格点内随机抖动、丘高与宽窄逐丘不同、走向相对风向略有偏转：不排成整齐的阵列。
  // 格号在 {-2,-1,0,1} 之外的丘心在域外，整格不摆丘，免得域外沙丘的丘翼从图幅边缘探进来、被当成多出来的沙丘。
  const P = DUNE.SPACING_NUM / k;
  const scored = [];
  for (let gj = -2; gj <= 1; gj++) {
    for (let gi = -2; gi <= 1; gi++) scored.push({ gi, gj, u: hash2(gi, gj, p.seed + 11) });
  }
  scored.sort((a, b) => a.u - b.u); // 取舍只看哈希值，与求值顺序无关
  const count = Math.max(DUNE.MIN_COUNT, Math.min(DUNE.MAX_COUNT, scored.filter((c) => c.u < DUNE.KEEP_P).length));
  const cells = scored.slice(0, count).map(({ gi, gj }) => {
    const a = (DUNE.SIZE_MIN + (1 - DUNE.SIZE_MIN) * hash2(gi, gj, p.seed + 53)) * A; // 单丘丘高（米）
    const rot = (hash2(gi, gj, p.seed + 97) - 0.5) * 2 * DUNE.ROT_DEG * DEG;
    return {
      s: (gi + 0.5 + (hash2(gi, gj, p.seed + 23) - 0.5) * 2 * DUNE.JITTER) * P,
      t: (gj + 0.5 + (hash2(gi, gj, p.seed + 37) - 0.5) * 2 * DUNE.JITTER) * P,
      a,
      Lw: windSpan(a), // 迎风坡水平跨度：按单丘丘高算，坡角保持 12°
      Ll: leeSpan(a), // 背风坡水平跨度：坡角保持 32°
      Wd: 1.5 * a * (0.85 + 0.3 * hash2(gi, gj, p.seed + 71)), // 丘宽 W ≈ 3A 的半宽
      horn: 1.5 * a * (0.7 + 0.6 * hash2(gi, gj, p.seed + 89)), // 翼长 ≈ 1.5A
      cr: Math.cos(rot),
      sr: Math.sin(rot),
    };
  });
  const REACH = Lw + 1.5 * A * 1.3 * 3.24 + Ll; // 单丘在顺风方向可能伸到的最远距离（米）
  return (x, y) => {
    const [s, t] = toSt(x, y);
    let top = 0;
    for (const c of cells) {
      const d0s = s - c.s;
      const d0t = t - c.t;
      if (Math.abs(d0s) > REACH || Math.abs(d0t) > REACH) continue;
      const ds = d0s * c.cr + d0t * c.sr; // 换到单丘自己的迎风—横风坐标
      const dt = -d0s * c.sr + d0t * c.cr;
      const a = Math.abs(dt) / c.Wd;
      if (a > 1.8) continue;
      const q = ds - c.horn * a * a; // 两翼沿 +s 后掠
      if (q <= -c.Lw || q >= c.Ll) continue;
      const prof = q <= 0 ? 1 - Math.pow(-q / c.Lw, 1.3) : 1 - q / c.Ll;
      const hh = c.a * Math.exp(-a * a) * prof;
      if (hh > top) top = hh;
    }
    return bed(x, y) + top;
  };
}

// 沙波纹（材质层细节）：波长 5–15 m 的顺风细纹，只扰动材质底色的明暗，不进高程。
// 单格间距 cellM 米时，波长取 3 格（低于 3 格会混叠）；3 格超过 15 m 时不画（表达不出 5–15 m 的细纹）。
// 返回 (x, y) → 亮度系数（1 ± 振幅），域坐标。
export function makeDuneRipple({ mpu, windDeg, cellM, seed = 1, noise = null }) {
  const [lo, hi] = DUNE.RIPPLE_M;
  const lambda = 3 * cellM;
  if (!(lambda >= lo && lambda <= hi)) return null;
  const th = (Number(windDeg) || 0) * DEG;
  const wx = Math.cos(th);
  const wy = Math.sin(th);
  const nx = -wy;
  const ny = wx;
  const ph = 0.37 * seed;
  return (x, y) => {
    const X = x * mpu;
    const Y = y * mpu;
    const s = X * wx + Y * wy;
    const t = X * nx + Y * ny;
    // 纹线垂直风向、沿风向重复；相位随横向位置缓慢摆动，避免整幅平行直线
    const wob = noise ? 1.4 * noise.fbm(t / (lambda * 9) + ph, s / (lambda * 40) - ph, 2) : 0;
    return 1 + 0.045 * Math.sin((TAU * s) / lambda + wob);
  };
}

// ---------------------------------------------------------------- 部位判读预设
// 解析形状：山顶=高斯包，山脊=旋转一维高斯脊，山谷=沿一条线掏槽，鞍部=两个高斯包，
// 陡崖=线性台地 + 阶跃，盆地=碗形，复合地形=以上要素同图。每个预设带固定的标注锚点。
function makePart(id, p, noise) {
  const amp = 400 * p.heightScale;
  const warp = makeWarp(noise, p.seed);
  const detail = makeDetail(noise, amp, p.detail, warp);
  const phi = 0.5 + 0.15 * Math.sin(p.seed);
  const sp = Math.sin(phi);
  const cp = Math.cos(phi);
  const perp = (x, y) => x * sp - y * cp; // 垂直于脊线 / 谷线的距离
  const along = (x, y) => x * cp + y * sp;
  let shape;
  let anchors = [];
  switch (id) {
    case 'part-peak':
      shape = (x, y) => 120 + amp * (gauss(x, y, -0.25, 0.1, 0.42) + 0.8 * gauss(x, y, 0.45, -0.3, 0.3));
      anchors = [{ x: -0.25, y: 0.1, kind: '山顶' }, { x: 0.45, y: -0.3, kind: '山顶' }];
      break;
    case 'part-ridge':
      shape = (x, y) => 110 + amp * Math.exp(-((perp(x, y) / 0.2) ** 2)) * (0.78 + 0.22 * Math.cos(along(x, y) * 1.6));
      anchors = [{ x: 0, y: 0, kind: '山脊' }];
      break;
    case 'part-valley':
      shape = (x, y) => 60 + amp * (1 - 0.85 * Math.exp(-((perp(x, y) / 0.17) ** 2)));
      anchors = [{ x: 0, y: 0, kind: '山谷' }];
      break;
    case 'part-saddle':
      shape = (x, y) => 110 + amp * (gauss(x, y, -0.42, 0, 0.3) + gauss(x, y, 0.42, 0, 0.3));
      anchors = [{ x: -0.42, y: 0, kind: '山顶' }, { x: 0.42, y: 0, kind: '山顶' }, { x: 0, y: 0, kind: '鞍部' }];
      break;
    case 'part-cliff':
      shape = (x, y) => 140 + 0.65 * amp * smooth(-0.035, 0.035, perp(x, y)) + 0.15 * amp * perp(x, y);
      anchors = [{ x: 0, y: 0, kind: '陡崖' }];
      break;
    case 'part-basin':
      shape = (x, y) => 90 + 0.95 * amp * smooth(0.25, 0.85, Math.hypot(x, y));
      anchors = [{ x: 0, y: 0, kind: '盆地' }];
      break;
    default: {
      // 复合地形：两个山顶（中间是鞍部）、一条山脊、一条山谷、一处陡崖、一个盆地
      const ridgeC = { x: -0.25, y: 0.42 };
      shape = (x, y) => {
        let h = 180;
        h += 1.3 * amp * gauss(x, y, -0.48, -0.42, 0.26);
        h += 1.05 * amp * gauss(x, y, 0.18, -0.52, 0.22);
        h += 0.8 * amp * Math.exp(-(((x - ridgeC.x) * 0.3 - (y - ridgeC.y) * 0.95) ** 2) / (0.12 * 0.12));
        h -= 0.4 * amp * Math.exp(-(((y - (-0.05 + 0.1 * x)) / 0.1) ** 2));
        h += 0.5 * amp * smooth(0.55, 0.6, x) * (1 - 0.5 * smooth(0.2, 0.5, Math.abs(y))); // 陡崖：200 m 的台阶压在 100 m 宽的带里，平滑后实测 ≥ 60°
        h -= 0.3 * amp * gauss(x, y, 0.42, 0.38, 0.2);
        return h;
      };
      anchors = [
        { x: -0.48, y: -0.42, kind: '山顶' },
        { x: 0.18, y: -0.52, kind: '山顶' },
        { x: -0.15, y: -0.47, kind: '鞍部' },
        { x: -0.25, y: 0.42, kind: '山脊' },
        { x: 0.0, y: -0.05, kind: '山谷' },
        { x: 0.575, y: 0.0, kind: '陡崖' },
        { x: 0.42, y: 0.38, kind: '盆地' },
      ];
      break;
    }
  }
  return { heightAt: (x, y) => squeeze(shape(x, y) + 0.5 * detail(x, y)), anchors };
}

// ---------------------------------------------------------------- 侵蚀场叠加
// 流水侵蚀把累计下切量（米）从基础形状里减掉。下切量按栅格节点存，采样用双线性插值。
function makeErosionSampler(erosion) {
  if (!erosion || !erosion.data || !(erosion.N > 1)) return () => 0;
  const { N, data } = erosion;
  const step = 2 / (N - 1);
  return (x, y) => {
    let fx = (x + WORLD.HALF) / step;
    let fy = (y + WORLD.HALF) / step;
    if (fx < 0) fx = 0;
    else if (fx > N - 1) fx = N - 1;
    if (fy < 0) fy = 0;
    else if (fy > N - 1) fy = N - 1;
    let i0 = Math.floor(fx);
    let j0 = Math.floor(fy);
    if (i0 > N - 2) i0 = N - 2;
    if (j0 > N - 2) j0 = N - 2;
    const tx = fx - i0;
    const ty = fy - j0;
    const r0 = j0 * N + i0;
    const r1 = r0 + N;
    const a = data[r0] + (data[r0 + 1] - data[r0]) * tx;
    const b = data[r1] + (data[r1 + 1] - data[r1]) * tx;
    return a + (b - a) * ty;
  };
}

// ---------------------------------------------------------------- 对外：按类型生成
// buildTerrain(id, params, erosion?) → { heightAt, N, smooth, waterLevel, anchors, classify, metersPerUnit, datumM, kmStepM, ripple }
// params: { seed, heightScale, detail, duneKind, windDeg, duneA, duneShow }
// waterLevel：初始水域的水位（米），null = 该地貌初始无水。
// classify：可选的分区判读函数 (x, y) → { level, zone, t }，只有梯田给。
// metersPerUnit：每单位米数，默认 2000，只有沙丘取 2000 ÷ 显示比例（同时挂在 heightAt 上，makeGrid 据此算单格间距）。
// 这个值先按类型算出来，再显式传进各构造器；构造器不读全局可变的每单位米数。
// datumM：高程标注的基准（米），默认 0（绝对高程）；沙丘取沙床基准，高程标注改写相对沙床的净高。
// kmStepM：公里格网间距（米），默认 1000；沙丘世界只有约 1.1 km，取 200。
// ripple：可选的材质层细节扰动 (x, y) → 亮度系数，只有沙丘给（沙波纹，不进高程）。
export function buildTerrain(id, params = {}, erosion = null) {
  const p = {
    seed: params.seed == null ? 1 : Number(params.seed) || 1,
    heightScale: params.heightScale == null ? 1 : Number(params.heightScale),
    detail: params.detail == null ? 1 : Number(params.detail),
    duneKind: params.duneKind || 'barchan',
    windDeg: params.windDeg == null ? 0 : Number(params.windDeg) || 0,
    duneA: params.duneA == null ? DUNE.A_DEFAULT : Number(params.duneA),
    duneShow: params.duneShow == null ? DUNE.SHOW_DEFAULT : Number(params.duneShow),
  };
  const noise = makeNoise(p.seed);
  // 每单位米数先按本类型算出来，再显式传进各构造器：构造器不读全局可变值，
  // 同一 seed 无论从哪种地貌切过来，生成的地形都一样。
  const metersPerUnit = id === 'dune' ? duneMetersPerUnit(p.duneShow, p.duneA) : WORLD.BASE_METERS_PER_UNIT;
  let base;
  let N = WORLD.N_DEFAULT;
  let smoothGrid = true;
  let waterLevel = null;
  let anchors = [];
  let classify = null; // 可选：分区判读（梯田的田面 / 田埂 / 田坎），供界面着色与自测用
  let datumM = 0;
  let kmStepM = 1000;
  let ripple = null;
  switch (id) {
    case 'alpine':
      base = makeAlpine(p, noise);
      waterLevel = ALPINE_WATER_M;
      break;
    case 'karst': {
      const k = makeKarst(p, noise, metersPerUnit);
      base = k.heightAt;
      ripple = k.ripple;
      break;
    }
    case 'volcano':
      base = makeVolcano(p, noise, metersPerUnit);
      break;
    case 'coast':
      base = makeCoast(p, noise, metersPerUnit);
      N = WORLD.N_DUNE; // 沙嘴只有 40–60 m 宽、海崖只有二三十米高，129 栅格加平滑会把它们抹掉
      smoothGrid = false;
      break;
    case 'plain':
      base = makePlain(p, noise);
      waterLevel = PLAIN_WATER_M;
      N = WORLD.N_DUNE; // 支流只有 30–40 m 宽，129 栅格加平滑会把河网抹断
      smoothGrid = false;
      break;
    case 'terrace':
      base = makeTerrace(p, noise, metersPerUnit);
      classify = makeTerraceClassifier(p, noise, metersPerUnit);
      N = WORLD.N_DUNE; // 田埂与田坎只有 1–2 格宽，129 栅格加平滑会把台阶抹圆
      smoothGrid = false;
      break;
    case 'dune':
      base = makeDune(p, noise);
      N = WORLD.N_DUNE;
      smoothGrid = false; // 平滑会把 32° 滑落面抹平
      datumM = DUNE.BED_M; // 高程标注相对沙床起算
      kmStepM = DUNE.KM_STEP_M;
      ripple = makeDuneRipple({
        mpu: metersPerUnit,
        windDeg: p.windDeg,
        cellM: WORLD.cellMeters(N, metersPerUnit),
        seed: p.seed,
        noise,
      });
      break;
    default: {
      const part = makePart(id, p, noise);
      base = part.heightAt;
      anchors = part.anchors;
      break;
    }
  }
  const cut = makeErosionSampler(erosion);
  const heightAt = cut === null ? base : (x, y) => base(x, y) - cut(x, y);
  // 挂在 heightAt 上：makeGrid 不改调用方就能按该地貌的每单位米数算单格间距
  heightAt.metersPerUnit = metersPerUnit;
  return { heightAt, N, smooth: smoothGrid, waterLevel, anchors, classify, metersPerUnit, datumM, kmStepM, ripple };
}

// 初始水域掩膜：高程低于水位的格子记 1。level 为 null 时返回 null（该地貌初始无水）。
export function waterMaskBelow(grid, level) {
  if (!(level > -Infinity) || !grid) return null;
  const mask = new Uint8Array(grid.N * grid.N);
  for (let k = 0; k < mask.length; k++) mask[k] = grid.data[k] < level ? 1 : 0;
  return mask;
}

// ---------------------------------------------------------------- 部位标注定位
// 判据全部在两遍 3×3 高斯平滑后的高程上量（单格噪声冒充不了山脊或山谷），坡度取原栅格：
//   山顶 = 3×3 局部极大、半径 R1 内没有更高的格点，且比半径 RP 环上的平均高出至少 P 米；
//   盆地 = 对称的局部极小、比半径 RP 环上的平均低至少 P 米，且是封闭的（16 个方位在 RP 内都至少升高 D/2；
//          河谷谷底、海湾海底沿谷线方向不升高，不算盆地）；
//   山脊 = 沿最大负曲率方向（横剖面）两侧都只降不升，且两侧降幅都不小于 D 米；
//          脊线方向至少一侧不下降（脊线还在延伸；四周都降的是山顶），且比半径 RP 环上的平均高出至少 D 米
//          （平原上 6 m 的天然堤不算山脊）；
//   山谷 = 沿最大正曲率方向两侧都只升不降，且两侧升幅都不小于 D 米；
//          谷线方向至少一侧升高不到 D 米（封闭的坑是盆地，不是山谷）；
//   鞍部 = 横剖面两侧都降、纵剖面两侧都升（四项都不小于 D 米）；
//   陡崖 = 原栅格坡度 ≥ 60°、9×9 邻域里陡格不少于 6 个，且陡带是有限宽的一级台阶：
//          沿坡向向上、向下各约 190 m 与 280 m 处的坡度平均都不超过 45°（整面山坡都是 50–65° 的不算陡崖）。
// 阈值随起伏缩放：P = max(30 m, 0.12 × 起伏)，D = max(15 m, 0.05 × 起伏)；
// 平原上几米的天然堤、梯田上 20 m 的田坎不再被标成山顶或山脊。
// 任意两个标注的间距不小于 PART_MIN_SEP（世界单位）。每一类只留一个：按显著度从高到低取该类里最典型的那个，
// 撞上最小间距就往下找（不会因为最显著的那个挨着别的标注而整类缺席）。
// 返回 [{ x, y, kind, score, rank }]，域坐标；text 由调用方按栅格高程补。
const PART_MIN_SEP = 0.2; // 任意两个标注的最小间距（世界单位，400 m）
export const PART_MAX = 6; // 一幅图最多标几个：每类一个，共 6 类
const PART_KIND_ORDER = ['山顶', '盆地', '陡崖', '鞍部', '山脊', '山谷'];
const PART_KIND_BIAS = { 山顶: 1, 陡崖: 0.9, 盆地: 0.85, 鞍部: 0.8, 山脊: 0.7, 山谷: 0.7 }; // 放不下时的取舍权重
const PART_SNAP_R = 0.14; // 预设锚点在栅格上就近找真实部位的搜索半径（世界单位）
const PART_SNAP_SEP = 0.12; // 预设锚点吸附后与已定标注的最小间距（世界单位）
const CLIFF_MIN_DEG = 60; // 陡崖：陡带本身的坡度下限（度）
const CLIFF_MIN_CELLS = 6; // 陡崖：9×9 邻域里陡格不少于几个
const CLIFF_EDGE_DEG = 45; // 陡崖：陡带上下两侧的坡度上限（度）
const CLIFF_EDGE_R = 0.09; // 陡崖：量陡带上下两侧坡度的距离（世界单位，约 180 m）

// 3×3 高斯平滑（可多遍）
function smoothField(data, N, passes) {
  let src = Float32Array.from(data);
  for (let p = 0; p < passes; p++) {
    const dst = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      const j0 = j > 0 ? j - 1 : 0;
      const j1 = j < N - 1 ? j + 1 : N - 1;
      for (let i = 0; i < N; i++) {
        const i0 = i > 0 ? i - 1 : 0;
        const i1 = i < N - 1 ? i + 1 : N - 1;
        dst[j * N + i] =
          (src[j0 * N + i0] + 2 * src[j0 * N + i] + src[j0 * N + i1] + 2 * src[j * N + i0] + 4 * src[j * N + i] + 2 * src[j * N + i1] + src[j1 * N + i0] + 2 * src[j1 * N + i] + src[j1 * N + i1]) / 16;
      }
    }
    src = dst;
  }
  return src;
}

// 部位定位用的场：平滑高程、取样、逐格剖面量
function partField(grid) {
  const N = grid.N;
  const cell = grid.cellM;
  const step = 2 / (N - 1);
  const relief = Math.max(1, grid.max - grid.min);
  const sm = smoothField(grid.data, N, 2);
  const clampI = (v) => (v < 0 ? 0 : v > N - 1 ? N - 1 : v);
  const at = (i, j) => sm[clampI(j) * N + clampI(i)];
  const atF = (fi, fj) => {
    const fx = clampI(fi);
    const fy = clampI(fj);
    let i0 = Math.floor(fx);
    let j0 = Math.floor(fy);
    if (i0 > N - 2) i0 = N - 2;
    if (j0 > N - 2) j0 = N - 2;
    const tx = fx - i0;
    const ty = fy - j0;
    const r0 = j0 * N + i0;
    const r1 = r0 + N;
    const a = sm[r0] + (sm[r0 + 1] - sm[r0]) * tx;
    const b = sm[r1] + (sm[r1 + 1] - sm[r1]) * tx;
    return a + (b - a) * ty;
  };
  const K = Math.max(4, Math.round(0.1 / step)); // 横剖面半宽（格，约 200 m）
  const R1 = Math.max(3, Math.round(0.12 / step)); // 支配半径（格，约 240 m）：这个半径内没有更高的点才算山顶
  const RP = Math.max(6, Math.round(0.22 / step)); // 显著度环半径（格，约 440 m）
  const MARGIN = K + 1; // 离图框至少这么远：剖面取样不出界
  const P = Math.max(30, 0.12 * relief); // 山顶 / 盆地的最小显著度（米）
  const D = Math.max(15, 0.05 * relief); // 山脊 / 山谷 / 鞍部两侧的最小高差（米）
  const TOL = Math.max(2, 0.005 * relief); // 剖面「只降不升 / 只升不降」容许的反向起伏（米）
  const LAMBDA_MIN = (2 * D) / (K * cell * (K * cell)); // 曲率下限：K 格内降不到 D 米的格点直接跳过
  const world = (i, j) => [-WORLD.HALF + i * step, -WORLD.HALF + j * step];

  // 一格的剖面量：e1 = 最大负曲率方向（横剖面），e2 = 最大正曲率方向（纵剖面）
  function profile(i, j) {
    const h = at(i, j);
    const hxx = (at(i + 1, j) - 2 * h + at(i - 1, j)) / (cell * cell);
    const hyy = (at(i, j + 1) - 2 * h + at(i, j - 1)) / (cell * cell);
    const hxy = (at(i + 1, j + 1) - at(i + 1, j - 1) - at(i - 1, j + 1) + at(i - 1, j - 1)) / (4 * cell * cell);
    const disc = Math.sqrt(Math.max(0, (hxx - hyy) * (hxx - hyy) + 4 * hxy * hxy));
    const l1 = (hxx + hyy - disc) / 2;
    const l2 = (hxx + hyy + disc) / 2;
    let e1x;
    let e1y;
    if (Math.abs(hxy) > 1e-12) {
      e1x = l1 - hyy;
      e1y = hxy;
    } else if (hxx <= hyy) {
      e1x = 1;
      e1y = 0;
    } else {
      e1x = 0;
      e1y = 1;
    }
    const n = Math.hypot(e1x, e1y) || 1;
    e1x /= n;
    e1y /= n;
    const e2x = -e1y;
    const e2y = e1x;
    let dropA = 0;
    let dropB = 0;
    let riseA = 0;
    let riseB = 0;
    let riseA1 = -Infinity; // 沿 e1（谷线 / 脊线方向）两侧的最大升高：两头都升得起来的是封闭的坑
    let riseB1 = -Infinity;
    let crest = true; // 横剖面两侧都只降不升
    let trough = true; // 纵剖面两侧都只升不降
    let upA2 = true; // 沿 e2（脊线方向）这一侧不下降：山脊沿脊线至少一侧还在往上走
    let upB2 = true;
    for (let k = 1; k <= K; k++) {
      const a1 = atF(i + e1x * k, j + e1y * k);
      const b1 = atF(i - e1x * k, j - e1y * k);
      const a2 = atF(i + e2x * k, j + e2y * k);
      const b2 = atF(i - e2x * k, j - e2y * k);
      if (h - a1 < -TOL || h - b1 < -TOL) crest = false;
      if (a2 - h < -TOL || b2 - h < -TOL) trough = false;
      if (a2 - h < -TOL) upA2 = false;
      if (b2 - h < -TOL) upB2 = false;
      if (h - a1 > dropA) dropA = h - a1;
      if (h - b1 > dropB) dropB = h - b1;
      if (a2 - h > riseA) riseA = a2 - h;
      if (b2 - h > riseB) riseB = b2 - h;
      if (a1 - h > riseA1) riseA1 = a1 - h;
      if (b1 - h > riseB1) riseB1 = b1 - h;
    }
    return { h, l1, l2, crest, trough, upA2, upB2, dropA, dropB, riseA, riseB, riseA1, riseB1 };
  }

  // 3×3 局部极大 / 极小
  function extremum(i, j) {
    const h = at(i, j);
    let isMax = true;
    let isMin = true;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const v = at(i + di, j + dj);
        if (v >= h) isMax = false;
        if (v <= h) isMin = false;
      }
    }
    return { h, isMax, isMin };
  }

  // 半径 r 的圆盘内有没有更高（wantMax）/ 更低（!wantMax）的格点
  function dominant(i, j, r, h, wantMax) {
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        if (!di && !dj) continue;
        if (di * di + dj * dj > r * r) continue;
        const v = at(i + di, j + dj);
        if (wantMax ? v > h : v < h) return false;
      }
    }
    return true;
  }

  // 半径 r 的环上的平均高程（16 个方位）
  function ringMean(i, j, r) {
    let sum = 0;
    for (let a = 0; a < 16; a++) {
      const th = (a * TAU) / 16;
      sum += atF(i + r * Math.cos(th), j + r * Math.sin(th));
    }
    return sum / 16;
  }

  // 封闭性：16 个方位上、半径 r 内各自的最大升高里最小的那个。每个方位都升得起来才是封闭洼地；
  // 河谷谷底、海湾海底沿谷线方向不升高，这里量到的就是一个很小的数。
  function closedRise(i, j, r, h) {
    let min = Infinity;
    for (let a = 0; a < 16; a++) {
      const th = (a * TAU) / 16;
      const ux = Math.cos(th);
      const uy = Math.sin(th);
      let rise = -Infinity;
      for (let k = 1; k <= r; k++) {
        const v = atF(i + ux * k, j + uy * k) - h;
        if (v > rise) rise = v;
      }
      if (rise < min) min = rise;
    }
    return min;
  }

  // 陡崖的陡带是不是有限宽的一级台阶：沿原栅格的坡向，陡带上下两侧（rc 与 1.5 rc 格处）的坡度平均都不超过 CLIFF_EDGE_DEG。
  // 整面山坡都是 50–65° 的（高山峡谷的谷壁）上下两侧一样陡，不算陡崖。
  function cliffBanded(i, j) {
    const rc = Math.max(4, Math.round(CLIFF_EDGE_R / step));
    const raw = (ii, jj) => grid.data[clampI(jj) * N + clampI(ii)];
    const gx = (raw(i + 1, j) - raw(i - 1, j)) / (2 * cell);
    const gy = (raw(i, j + 1) - raw(i, j - 1)) / (2 * cell);
    const g = Math.hypot(gx, gy);
    if (!(g > 0)) return false;
    const ux = gx / g; // 梯度指向高处
    const uy = gy / g;
    const slopeAt = (d) => grid.slopeDeg(clampI(Math.round(i + ux * d)), clampI(Math.round(j + uy * d)));
    const up = (slopeAt(rc) + slopeAt(rc * 1.5)) / 2;
    const dn = (slopeAt(-rc) + slopeAt(-rc * 1.5)) / 2;
    return up <= CLIFF_EDGE_DEG && dn <= CLIFF_EDGE_DEG;
  }

  return { N, cell, step, relief, at, atF, K, R1, RP, MARGIN, P, D, TOL, LAMBDA_MIN, world, profile, extremum, dominant, ringMean, closedRise, cliffBanded };
}

// 全图扫描各类候选：{ 山顶, 盆地, 陡崖, 鞍部, 山脊, 山谷 }，每项带显著度 s（米；陡崖是 9×9 邻域里的陡格数）
function scanParts(grid) {
  const f = partField(grid);
  const { N, MARGIN, P, D, LAMBDA_MIN, at } = f;
  const peaks = [];
  const basins = [];
  const ridges = [];
  const valleys = [];
  const saddles = [];
  const cliffs = [];
  for (let j = MARGIN; j < N - MARGIN; j++) {
    for (let i = MARGIN; i < N - MARGIN; i++) {
      const ex = f.extremum(i, j);
      if (ex.isMax && f.dominant(i, j, f.R1, ex.h, true)) {
        const prom = ex.h - f.ringMean(i, j, f.RP);
        if (prom >= P) peaks.push({ i, j, h: ex.h, s: prom });
      }
      if (ex.isMin && f.dominant(i, j, f.R1, ex.h, false)) {
        const depth = f.ringMean(i, j, f.RP) - ex.h;
        // 封闭才算盆地：河谷谷底、海湾海底沿谷线方向不升高，是山谷不是盆地
        if (depth >= P && f.closedRise(i, j, f.RP, ex.h) >= D / 2) basins.push({ i, j, h: ex.h, s: depth });
      }
      // 陡崖：原栅格坡度 ≥ 60°、9×9 邻域里陡格不少于 6 个，且陡带上下两侧都明显变缓（有限宽的一级台阶）
      if (grid.slopeDeg(i, j) >= CLIFF_MIN_DEG) {
        let c = 0;
        for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) if (grid.slopeDeg(i + di, j + dj) >= CLIFF_MIN_DEG) c++;
        if (c >= CLIFF_MIN_CELLS && f.cliffBanded(i, j)) cliffs.push({ i, j, h: at(i, j), s: c });
      }
      // 山脊 / 山谷 / 鞍部：先按曲率下限筛掉平缓处，再量剖面
      const h = ex.h;
      const hxx = (at(i + 1, j) - 2 * h + at(i - 1, j)) / (f.cell * f.cell);
      const hyy = (at(i, j + 1) - 2 * h + at(i, j - 1)) / (f.cell * f.cell);
      const hxy = (at(i + 1, j + 1) - at(i + 1, j - 1) - at(i - 1, j + 1) + at(i - 1, j - 1)) / (4 * f.cell * f.cell);
      const disc = Math.sqrt(Math.max(0, (hxx - hyy) * (hxx - hyy) + 4 * hxy * hxy));
      if (Math.max(Math.abs((hxx + hyy - disc) / 2), Math.abs((hxx + hyy + disc) / 2)) < LAMBDA_MIN) continue;
      const p = f.profile(i, j);
      if (p.crest && p.trough) {
        const s = Math.min(p.dropA, p.dropB, p.riseA, p.riseB);
        if (s >= D) saddles.push({ i, j, h, s });
      }
      if (p.crest) {
        const s = Math.min(p.dropA, p.dropB);
        // 脊线方向至少一侧不下降（脊线还在延伸；四周都降的是山顶），整条脊还要比周围高出 D 米（平原上 6 m 的天然堤不算）
        if (s >= D && (p.upA2 || p.upB2) && h - f.ringMean(i, j, f.RP) >= D) ridges.push({ i, j, h, s });
      }
      if (p.trough) {
        const s = Math.min(p.riseA, p.riseB);
        // 谷线方向至少一侧升不到 D 米（两头都升得起来的是封闭的坑，归盆地）
        if (s >= D && Math.min(p.riseA1, p.riseB1) < D) valleys.push({ i, j, h, s });
      }
    }
  }
  return { f, cands: { 山顶: peaks, 盆地: basins, 陡崖: cliffs, 鞍部: saddles, 山脊: ridges, 山谷: valleys } };
}

// 每类只取一个：按显著度从高到低取该类里最典型的那个，撞上最小间距的跳过、往下找
function selectParts(f, cands, max) {
  const chosen = [];
  for (const kind of PART_KIND_ORDER) {
    if (chosen.length >= max) break;
    const list = (cands[kind] || []).slice().sort((a, b) => b.s - a.s);
    const c = list.find((q) => {
      const [x, y] = f.world(q.i, q.j);
      return !chosen.some((o) => Math.hypot(o.x - x, o.y - y) < PART_MIN_SEP);
    });
    if (!c) continue;
    const [x, y] = f.world(c.i, c.j);
    const norm = kind === '陡崖' ? Math.min(1, c.s / 40) : Math.min(1, c.s / f.relief);
    chosen.push({ x, y, kind, score: c.s, rank: 0.6 * norm + 0.4 * PART_KIND_BIAS[kind] });
  }
  return chosen;
}

// 预设锚点：解析位置只是设计值，细节噪声、平滑与侵蚀会把真正的部位挪开几格——在栅格上就近吸附到真实部位
function snapAnchors(grid, anchors) {
  const f = partField(grid);
  const RS = Math.max(3, Math.round(PART_SNAP_R / f.step));
  const out = [];
  for (const a of anchors) {
    const ci = Math.round((a.x + WORLD.HALF) / f.step);
    const cj = Math.round((a.y + WORLD.HALF) / f.step);
    // 吸附后与已定标注太近的格点直接跳过：宁可换一个稍远的真实部位，也不退回解析位置（解析位置不一定落在真实部位上）
    const clash = (i, j) => {
      const [x, y] = f.world(i, j);
      return out.some((o) => Math.hypot(o.x - x, o.y - y) < PART_SNAP_SEP);
    };
    let best = null;
    for (let dj = -RS; dj <= RS; dj++) {
      for (let di = -RS; di <= RS; di++) {
        if (di * di + dj * dj > RS * RS) continue;
        const i = ci + di;
        const j = cj + dj;
        if (i < 1 || j < 1 || i > f.N - 2 || j > f.N - 2) continue;
        if (clash(i, j)) continue;
        let s = -Infinity;
        if (a.kind === '山顶') {
          if (f.extremum(i, j).isMax) s = f.at(i, j);
        } else if (a.kind === '盆地') {
          if (f.extremum(i, j).isMin) s = -f.at(i, j);
        } else if (a.kind === '陡崖') {
          s = grid.slopeDeg(i, j);
        } else {
          const p = f.profile(i, j);
          if (a.kind === '山脊' && p.crest) s = Math.min(p.dropA, p.dropB);
          else if (a.kind === '山谷' && p.trough) s = Math.min(p.riseA, p.riseB);
          else if (a.kind === '鞍部' && p.crest && p.trough) s = Math.min(p.dropA, p.dropB, p.riseA, p.riseB);
        }
        if (s > -Infinity && (!best || s > best.s)) best = { i, j, s };
      }
    }
    const pos = best ? f.world(best.i, best.j) : [a.x, a.y];
    out.push({
      x: pos[0],
      y: pos[1],
      kind: a.kind,
      score: best ? best.s : 0,
      rank: 0.6 + 0.4 * (PART_KIND_BIAS[a.kind] || 0.5),
    });
  }
  // 每类只留一个：同类里取吸附后显著度最高的那个（山顶取最高的峰、盆地取最深的洼地）
  const bestOf = new Map();
  for (const o of out) {
    const b = bestOf.get(o.kind);
    if (!b || o.score > b.score) bestOf.set(o.kind, o);
  }
  return PART_KIND_ORDER.filter((k) => bestOf.has(k)).map((k) => bestOf.get(k));
}

export function detectParts(grid, { max = PART_MAX } = {}) {
  const { f, cands } = scanParts(grid);
  return selectParts(f, cands, max);
}

// 部位标注：预设在栅格上就近吸附到真实部位，其余地貌用栅格检测；沙丘不标。
export function partLabelsFor(id, grid, built) {
  if (!grid) return [];
  let list;
  if (built && built.anchors && built.anchors.length) list = snapAnchors(grid, built.anchors);
  else if (id === 'dune') list = [];
  else list = detectParts(grid);
  return list.map((a) => ({ x: a.x, y: a.y, kind: a.kind, rank: a.rank, text: `${a.kind} ${Math.round(grid.sample(a.x, a.y))} m` }));
}

// ---------------------------------------------------------------- 填洼 + D8 河网与河流功率
// priority-flood 填洼（Barnes et al. 2014）：从边界一圈向内按高程由低到高扩展，
// 某格的填平高程 = 从出口走到该格的所有路径上最高点的最小值。每步加一个极小增量，
// 保证填出来的平面上仍有指向出口的坡降，D8 流向不会在洼地里断掉。
// 噪声地形里到处是小坑，不填洼的话河网会碎成一段一段，主谷当不了干流。
function makeMinHeap(capacity) {
  const keys = new Float32Array(capacity);
  const idxs = new Int32Array(capacity);
  let size = 0;
  return {
    get size() {
      return size;
    },
    push(idx, key) {
      let i = size++;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (keys[p] <= key) break;
        keys[i] = keys[p];
        idxs[i] = idxs[p];
        i = p;
      }
      keys[i] = key;
      idxs[i] = idx;
    },
    pop() {
      const top = idxs[0];
      const key = keys[--size];
      const idx = idxs[size];
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= size) break;
        if (c + 1 < size && keys[c + 1] < keys[c]) c++;
        if (keys[c] >= key) break;
        keys[i] = keys[c];
        idxs[i] = idxs[c];
        i = c;
      }
      keys[i] = key;
      idxs[i] = idx;
      return top;
    },
  };
}

export function filledSurface(grid, eps = 1e-4) {
  const N = grid.N;
  const data = grid.data;
  const total = N * N;
  const filled = new Float32Array(total);
  const done = new Uint8Array(total);
  const heap = makeMinHeap(total);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      if (i !== 0 && j !== 0 && i !== N - 1 && j !== N - 1) continue;
      const idx = j * N + i;
      filled[idx] = data[idx];
      done[idx] = 1;
      heap.push(idx, data[idx]);
    }
  }
  while (heap.size > 0) {
    const idx = heap.pop();
    const level = filled[idx] + eps;
    const i = idx % N;
    const j = (idx / N) | 0;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
        const n = nj * N + ni;
        if (done[n]) continue;
        done[n] = 1;
        filled[n] = data[n] > level ? data[n] : level;
        heap.push(n, filled[n]);
      }
    }
  }
  return filled;
}

// 填洼后的 D8 流向与汇流累积：{ dir, acc, order }，语义同 core.d8Flow。
export function flowRouting(grid) {
  return d8Flow({ N: grid.N, cellM: grid.cellM, data: filledSurface(grid) });
}

// streamPower(grid, { threshold, m, n })：
//   A      每格汇水面积（m²）= 上游集水格数 × 单格面积
//   S      沟道纵比降 = 沿 D8 流向下一格的高差 / 水平距（出流口取当地坡度正切）
//   omega  河流功率指标 = A^m · S^n（只对沟道格）
//   channel 沟道掩膜（上游集水格数 ≥ threshold）
// 公式形式：河流功率下切律 E = K·A^m·S^n（Whipple & Tucker 1999, J. Geophys. Res. 104(B8)）。
export function streamPower(grid, { threshold = 80, m = 0.5, n = 1 } = {}) {
  const N = grid.N;
  const total = N * N;
  const flow = flowRouting(grid);
  const cellArea = grid.cellM * grid.cellM;
  const A = new Float32Array(total);
  const S = new Float32Array(total);
  const omega = new Float32Array(total);
  const channel = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    A[k] = flow.acc[k] * cellArea;
    const d = flow.dir[k];
    let s;
    if (d >= 0) {
      const ni = (k % N) + D8.dx[d];
      const nj = ((k / N) | 0) + D8.dy[d];
      s = (grid.data[k] - grid.data[nj * N + ni]) / (grid.cellM * D8.stepFactor[d]);
    } else {
      s = Math.tan(grid.slopeDeg(k % N, (k / N) | 0) * DEG);
    }
    S[k] = s;
    const isCh = flow.acc[k] >= threshold;
    channel[k] = isCh ? 1 : 0;
    omega[k] = isCh && s > 0 ? Math.pow(A[k], m) * Math.pow(s, n) : 0;
  }
  return { A, S, omega, channel, dir: flow.dir, acc: flow.acc };
}

// 下切一步：Δh = kStep · (A / A_REF)^m · (S / S_REF)^n，单步封顶 maxDrop 米；只作用于沟道格。
// kStep、A_REF、S_REF、maxDrop 都是演示设定。
export const EROSION_DEFAULTS = { kStep: 1.5, A_REF: 1e5, S_REF: 0.1, maxDrop: 8, m: 0.5, n: 1 };
export function erodeStep(grid, sp, opts = {}) {
  const o = { ...EROSION_DEFAULTS, ...opts };
  const total = grid.N * grid.N;
  const drop = new Float32Array(total);
  for (let k = 0; k < total; k++) {
    if (!sp.channel[k] || !(sp.S[k] > 0)) continue;
    const v = o.kStep * Math.pow(sp.A[k] / o.A_REF, o.m) * Math.pow(sp.S[k] / o.S_REF, o.n);
    drop[k] = Math.min(o.maxDrop, v);
  }
  return drop;
}

// ---------------------------------------------------------------- 侵蚀过程动画
// 「侵蚀一步」的过程动画把侵蚀层分成目标值与显示值两套：单击一步只把目标值前进一步，
// 显示值每帧向目标值逼近。逼近按时间常数 ERODE_TAU_MS 走（与帧率无关）：单步在 1 s 时走完约 98%，
// 剩余量低于本步最大下切量的 ERODE_SNAP 倍时直接对齐目标值，算作走完。
export const ERODE_TAU_MS = 250;
export const ERODE_SNAP = 0.02;

// 目标值前进一步：target += drop，单格封顶 maxM（累计下切封顶）。返回本步最大下切量（米）。
export function advanceErosion(target, drop, maxM) {
  let stepMax = 0;
  for (let k = 0; k < target.length; k++) {
    const next = Math.min(maxM, target[k] + drop[k]);
    const d = next - target[k];
    target[k] = next;
    if (d > stepMax) stepMax = d;
  }
  return stepMax;
}

// 动画的一帧：显示值 shown 向目标值 target 逼近（k = 1 − exp(−dt / ERODE_TAU_MS)），
// 并把这一帧的增量从栅格高程 data 里减掉（就地改写，栅格随后由调用方重传）。
// 返回 { remain（米，本帧之后的最大剩余量）, done }；done 为 true 时 shown 已与 target 逐格相等。
export function approachErosion(data, shown, target, k, snapM) {
  const n = shown.length;
  let remain = 0;
  for (let i = 0; i < n; i++) {
    const t = target[i];
    const s = shown[i];
    if (s === t) continue;
    const v = s + (t - s) * k;
    const r = Math.abs(t - v);
    if (r > remain) remain = r;
    data[i] -= v - s;
    shown[i] = v;
  }
  if (remain <= snapM) {
    for (let i = 0; i < n; i++) {
      const d = target[i] - shown[i];
      if (d === 0) continue;
      data[i] -= d;
      shown[i] = target[i];
    }
    return { remain: 0, done: true };
  }
  return { remain, done: false };
}

// 折线平滑（两端不动、点数不变）：每遍把中间的点换成「上一个、自身、下一个」按 0.25 / 0.5 / 0.25 的加权平均。
// D8 流向只有 8 个方向，格心连线是 45° 的锯齿；平滑后线条贴着沟道走，不再是生硬的折线。
function smoothPolyline(points, passes) {
  if (!(passes > 0) || points.length < 3) return points;
  let prev = points.map((p) => [p[0], p[1]]);
  for (let it = 0; it < passes; it++) {
    const next = prev.map((p) => [p[0], p[1]]);
    for (let i = 1; i < prev.length - 1; i++) {
      next[i][0] = 0.25 * prev[i - 1][0] + 0.5 * prev[i][0] + 0.25 * prev[i + 1][0];
      next[i][1] = 0.25 * prev[i - 1][1] + 0.5 * prev[i][1] + 0.25 * prev[i + 1][1];
    }
    prev = next;
  }
  for (let i = 0; i < points.length; i++) {
    points[i][0] = prev[i][0];
    points[i][1] = prev[i][1];
  }
  return points;
}

function polylineLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) len += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return len;
}

// 河网路径：从沟道源头沿 D8 流向追到出流口或汇入已画出的沟道。
// 返回 [{ points: [[x, y], ...], cells: [...], length }]，域坐标；length 是这条路径自己的折线长度（世界单位，
// 不含末端接上干流的那一小段）。
//   maxPaths       最多画几条（按源头汇水面积从大到小）；默认不限：沟道格全部画到，河网不会缺一段
//   minBranchCells 短于这个格数的支流不画（剪到稳定为止：剪掉一条短支后，原来的汇入点不再是汇入点，上游并成一条更长的支流）
//   smooth         折线平滑遍数（见 smoothPolyline）
// 每条路径的末端接在它汇入的那条沟道的曲线上（同一点），支流与干流之间不留缝。
export function channelPaths(grid, sp, { maxPaths = Infinity, minBranchCells = 0, smooth = 0 } = {}) {
  const N = grid.N;
  const total = N * N;
  const step = 2 / (N - 1);
  // down[k]：沟道格 k 的下游沟道格（出流口为 -1）；live[k]：这一格还在不在（剪短支时置 0）
  const down = new Int32Array(total).fill(-1);
  const live = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    if (!sp.channel[k]) continue;
    live[k] = 1;
    const d = sp.dir[k];
    if (d < 0) continue;
    const n = ((k / N) | 0) * N + (k % N) + D8.dy[d] * N + D8.dx[d];
    if (sp.channel[n]) down[k] = n;
  }
  const indeg = new Uint8Array(total);
  const countIndeg = () => {
    indeg.fill(0);
    for (let k = 0; k < total; k++) if (live[k] && down[k] >= 0 && live[down[k]]) indeg[down[k]]++;
  };
  // 剪掉过短的支流：从源头走到下一个汇入点（或出流口），格数不够的整条支流去掉；去掉后汇入点的入度变了，再数一遍，直到不再有可剪的
  if (minBranchCells > 1) {
    for (let pass = 0; pass < total; pass++) {
      countIndeg();
      let changed = false;
      for (let k = 0; k < total; k++) {
        if (!live[k] || indeg[k] !== 0) continue;
        const branch = [];
        let c = k;
        let guard = 0;
        while (c >= 0 && live[c] && guard++ <= total) {
          if (indeg[c] >= 2) break; // 汇入点属于下游那条沟道，不算进这条支流
          branch.push(c);
          c = down[c];
        }
        if (branch.length < minBranchCells) {
          for (const b of branch) live[b] = 0;
          changed = true;
        }
      }
      if (!changed) break;
    }
  } else countIndeg();
  const heads = [];
  for (let k = 0; k < total; k++) if (live[k] && indeg[k] === 0) heads.push(k);
  heads.sort((a, b) => sp.acc[b] - sp.acc[a]);
  const visited = new Uint8Array(total);
  // 每个已画格点在所属路径曲线上的位置：支流末端要接在这里，线条才连得上
  const drawnX = new Float32Array(total);
  const drawnY = new Float32Array(total);
  const out = [];
  for (const head of heads) {
    if (out.length >= maxPaths) break;
    const points = [];
    const cells = [];
    let k = head;
    let guard = 0;
    while (k >= 0 && live[k] && !visited[k] && guard++ < total) {
      const i = k % N;
      const j = (k / N) | 0;
      points.push([-WORLD.HALF + i * step, -WORLD.HALF + j * step]);
      cells.push(k);
      k = down[k];
    }
    // 太短的零碎不画；没画上的格点不算「已画」，后面汇入它的支流会把它带着一起画
    if (points.length < 3) continue;
    for (const c of cells) visited[c] = 1;
    smoothPolyline(points, smooth);
    const length = polylineLength(points);
    for (let i = 0; i < cells.length; i++) {
      drawnX[cells[i]] = points[i][0];
      drawnY[cells[i]] = points[i][1];
    }
    // 汇入已画出的沟道：末端接到那条沟道的曲线上（k 是汇入点；出流口时 k 为 -1 或不是沟道格）
    if (k >= 0 && visited[k]) points.push([drawnX[k], drawnY[k]]);
    out.push({ points, cells, length });
  }
  return out;
}

// ---------------------------------------------------------------- 地形塑造（笔刷式高程修正）
// 笔刷只改高程：在生成高程之上叠一层修正量（state.terrain.edit），修正量与栅格数据同尺寸、同增减，
// 所以栅格重建（生成高程 + 修正层）后结果一致。速率与半径范围都是演示设定。
export const SHAPE = {
  KINDS: ['raise', 'lower', 'flatten', 'trench'],
  RADIUS_MIN_M: 100,
  RADIUS_MAX_M: 800,
  RADIUS_DEFAULT_M: 300,
  STRENGTH_MIN: 0.2,
  STRENGTH_MAX: 3,
  STRENGTH_DEFAULT: 1,
  RATE_M_PER_S: 60, // 抬升 / 降低：按住 1 秒的抬降量（米）
  TRENCH_RATE_M_PER_S: 90, // 挖沟：按住 1 秒的下切量（米）
  FLATTEN_RATE_PER_S: 6, // 抹平：按住 1 秒向目标高程靠近的比例
  UNDO_MAX: 20, // 撤销栈保留的步数
};

// brushWeight：笔刷影响随距离衰减——中心 1、边缘 0，中间按 smoothstep 过渡；半径之外为 0。
export function brushWeight(dist, radius) {
  if (!(radius > 0) || !(dist < radius)) return 0;
  const k = 1 - dist / radius;
  return k * k * (3 - 2 * k);
}

// brushMean：笔刷范围内当前地表的平均高程（米）——抹平笔刷向它靠拢。
export function brushMean(grid, x, y, radiusM) {
  const N = grid.N;
  const mpu = grid.metersPerUnit || WORLD.METERS_PER_UNIT;
  const rW = radiusM / mpu;
  if (!(rW > 0)) return grid.sample(x, y);
  const step = 2 / (N - 1);
  let sum = 0;
  let n = 0;
  for (let j = 0; j < N; j++) {
    const wy = -WORLD.HALF + j * step;
    if (Math.abs(wy - y) >= rW) continue;
    for (let i = 0; i < N; i++) {
      const wx = -WORLD.HALF + i * step;
      if (Math.hypot(wx - x, wy - y) >= rW) continue;
      sum += grid.data[j * N + i];
      n++;
    }
  }
  return n ? sum / n : grid.sample(x, y);
}

// shapeAmount(kind, dtSec, strength)：按住 dtSec 秒、强度 strength 时本次落笔的量。
// 抬升 / 降低 / 挖沟是米；抹平是向目标高程靠近的比例（落在单格上再按权重夹到 0–1）。
export function shapeAmount(kind, dtSec, strength) {
  const dt = Number(dtSec) > 0 ? Number(dtSec) : 0;
  const s = Number(strength) > 0 ? Number(strength) : 0;
  if (kind === 'trench') return SHAPE.TRENCH_RATE_M_PER_S * dt * s;
  if (kind === 'flatten') return SHAPE.FLATTEN_RATE_PER_S * dt * s;
  return SHAPE.RATE_M_PER_S * dt * s;
}

// shapeStamp(grid, edit, { kind, x, y, radiusM, amount, targetM })：
// 在域坐标 (x, y) 处按笔刷落一笔。grid.data 与 edit（高程修正层）同增减——改的是修正量，栅格重建后结果一致。
// kind：raise 抬升；lower 降低；flatten 向笔刷中心平均高程 targetM 靠拢；trench 挖沟（中心深、两侧浅的 V 形槽）。
// 返回 { changed（改动格数）, maxAbs（本笔最大改动量，米） }；修正层尺寸与栅格对不上时返回 changed = 0。
export function shapeStamp(grid, edit, { kind, x, y, radiusM, amount, targetM = 0 }) {
  const N = grid.N;
  const data = grid.data;
  const mpu = grid.metersPerUnit || WORLD.METERS_PER_UNIT;
  const rW = radiusM / mpu;
  if (!(rW > 0) || !(amount > 0) || !edit || edit.length !== data.length) return { changed: 0, maxAbs: 0 };
  const step = 2 / (N - 1);
  const rc = Math.ceil(rW / step);
  const ci = Math.round((x + WORLD.HALF) / step);
  const cj = Math.round((y + WORLD.HALF) / step);
  const i0 = Math.max(0, ci - rc);
  const i1 = Math.min(N - 1, ci + rc);
  const j0 = Math.max(0, cj - rc);
  const j1 = Math.min(N - 1, cj + rc);
  let changed = 0;
  let maxAbs = 0;
  for (let j = j0; j <= j1; j++) {
    const wy = -WORLD.HALF + j * step;
    for (let i = i0; i <= i1; i++) {
      const wx = -WORLD.HALF + i * step;
      const w = brushWeight(Math.hypot(wx - x, wy - y), rW);
      if (w <= 0) continue;
      const k = j * N + i;
      let delta;
      if (kind === 'raise') delta = amount * w;
      else if (kind === 'lower') delta = -amount * w;
      else if (kind === 'trench') delta = -amount * w * w;
      else delta = (targetM - data[k]) * Math.min(1, amount * w); // flatten
      if (delta === 0) continue;
      data[k] += delta;
      edit[k] += delta;
      changed++;
      const a = Math.abs(delta);
      if (a > maxAbs) maxAbs = a;
    }
  }
  return { changed, maxAbs };
}

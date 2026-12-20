// core.js —— 共享计算内核。
// 约束：本文件不碰 DOM、不碰 three.js，必须能在 Node 里直接 import 做单元测试。
// 约定：世界域 x,y ∈ [-1,1] 对应现实 4 km × 4 km；1 个单位 = 2000 m；高度一律用米，0 m = 海平面。

// ---------------------------------------------------------------- 世界尺度
// 默认口径：1 个世界单位 = 2000 m，域 4 km × 4 km。
// 沙丘地貌按显示比例缩小每单位米数（见 modules/terrain.core.js 的 metersPerUnit）：
// 外壳每次重建栅格后用 setWorldMetersPerUnit 写入当前地貌的每单位米数，
// 视觉高度换算（高程 × VE ÷ 每单位米数）、尘埃速度、公里格网都按它取。
// 这个全局值只给视口用：地形构造器不读它，每单位米数由 buildTerrain 按本类型算出后显式传进各 makeXxx，
// 所以写入它的时机不影响地形生成，同一 seed 无论从哪种地貌切过来结果都一样。
let worldMetersPerUnit = 2000;

// setWorldMetersPerUnit(v)：写入当前地貌的每单位米数；非正数或非数字时保持原值。
export function setWorldMetersPerUnit(v) {
  const n = Number(v);
  if (Number.isFinite(n) && n > 0) worldMetersPerUnit = n;
  return worldMetersPerUnit;
}

export const WORLD = {
  HALF: 1, // 域半宽（世界单位）
  BASE_METERS_PER_UNIT: 2000, // 默认每单位米数
  get METERS_PER_UNIT() {
    return worldMetersPerUnit; // 当前地貌的每单位米数
  },
  SIZE_M: 4000, // 默认域边长（米）
  N_DEFAULT: 129, // 默认高度栅格边长
  N_DUNE: 257, // 沙丘地形栅格边长
  // 单格水平间距（米）：域宽 2 个世界单位，分成 N−1 格
  cellMeters: (N, metersPerUnit = worldMetersPerUnit) => (2 * metersPerUnit) / (N - 1),
};

// 坡度方向编码：dir 取 0..7，依次为
// 0:(+x) 1:(+x,+y) 2:(+y) 3:(-x,+y) 4:(-x) 5:(-x,-y) 6:(-y) 7:(+x,-y)；-1 表示无下游（出流口）。
// dx / dy 是 i 方向 / j 方向的格数偏移；stepFactor 是该方向一步的水平距离（以单格间距为单位）。
export const D8 = {
  dx: [1, 1, 0, -1, -1, -1, 0, 1],
  dy: [0, 1, 1, 1, 0, -1, -1, -1],
  stepFactor: [1, Math.SQRT2, 1, Math.SQRT2, 1, Math.SQRT2, 1, Math.SQRT2],
};

const DEG = 180 / Math.PI;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------------------------------------------------------------- 随机数
// mulberry32：32 位状态的小型伪随机数发生器，同一 seed 序列完全一致。
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// makeRng：带常用分布的随机数工具箱。全部由同一个 mulberry32 序列派生，固定 seed 可复现。
export function makeRng(seed) {
  const next = mulberry32(seed);
  let spare = null; // Box-Muller 缓存的第二个正态样本
  const normal = () => {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    let u = 0;
    while (u < 1e-12) u = next();
    const r = Math.sqrt(-2 * Math.log(u));
    const th = 2 * Math.PI * next();
    spare = r * Math.sin(th);
    return r * Math.cos(th);
  };
  const gamma = (k, theta) => {
    if (!(k > 0)) return 0;
    if (k < 1) return gamma(k + 1, theta) * Math.pow(next(), 1 / k);
    // Marsaglia-Tsang
    const d = k - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (;;) {
      const x = normal();
      let v = 1 + c * x;
      if (v <= 0) continue;
      v = v * v * v;
      const u = next();
      if (u < 1 - 0.0331 * x * x * x * x) return theta * d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return theta * d * v;
    }
  };
  return {
    seed,
    next, // () => [0,1)
    uniform: (a, b) => a + (b - a) * next(), // [a,b)
    int: (n) => Math.floor(next() * n), // 0..n-1
    exp: (lambda) => -Math.log(1 - next()) / lambda, // 指数分布，均值 1/lambda
    gamma, // gamma(k, theta)，均值 k*theta
    normal, // 标准正态
    pick: (arr) => arr[Math.floor(next() * arr.length)],
  };
}

// ---------------------------------------------------------------- 噪声
const GRAD_X = [1, -1, 0, 0, Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT1_2];
const GRAD_Y = [0, 0, 1, -1, Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT1_2, -Math.SQRT1_2];
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// makeNoise：二维梯度噪声 + fbm / ridged / worley。置换表由 seed 洗牌得到。
export function makeNoise(seed) {
  const rng = makeRng(seed);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = rng.int(i + 1);
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  // noise2 ∈ [-1,1]（理论上限约 ±1，实际多在 ±0.8 内）
  function noise2(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const X = xi & 255;
    const Y = yi & 255;
    const u = fade(xf);
    const v = fade(yf);
    const g00 = perm[perm[X] + Y] & 7;
    const g10 = perm[perm[X + 1] + Y] & 7;
    const g01 = perm[perm[X] + Y + 1] & 7;
    const g11 = perm[perm[X + 1] + Y + 1] & 7;
    const n00 = GRAD_X[g00] * xf + GRAD_Y[g00] * yf;
    const n10 = GRAD_X[g10] * (xf - 1) + GRAD_Y[g10] * yf;
    const n01 = GRAD_X[g01] * xf + GRAD_Y[g01] * (yf - 1);
    const n11 = GRAD_X[g11] * (xf - 1) + GRAD_Y[g11] * (yf - 1);
    const a = n00 + u * (n10 - n00);
    const b = n01 + u * (n11 - n01);
    return (a + v * (b - a)) * Math.SQRT2;
  }

  // fbm：分形布朗运动，返回值归一化到 [-1,1]
  function fbm(x, y, oct = 4, lac = 2, gain = 0.5) {
    let sum = 0;
    let amp = 1;
    let norm = 0;
    let f = 1;
    for (let o = 0; o < oct; o++) {
      sum += amp * noise2(x * f, y * f);
      norm += amp;
      amp *= gain;
      f *= lac;
    }
    return norm > 0 ? sum / norm : 0;
  }

  // ridged：脊状噪声，返回 [0,1]，脊线处接近 1
  function ridged(x, y, oct = 4) {
    let sum = 0;
    let amp = 1;
    let norm = 0;
    let f = 1;
    for (let o = 0; o < oct; o++) {
      let r = 1 - Math.abs(noise2(x * f, y * f));
      r *= r;
      sum += amp * r;
      norm += amp;
      amp *= 0.5;
      f *= 2;
    }
    return norm > 0 ? sum / norm : 0;
  }

  // worley：返回 [F1, F2]，单位是噪声格距（F1 约 0–1.4）
  function worley(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let f1 = Infinity;
    let f2 = Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const cx = xi + di;
        const cy = yi + dj;
        const h = perm[perm[cx & 255] + (cy & 255)];
        const px = cx + perm[h] / 255;
        const py = cy + perm[(h + 57) & 255] / 255;
        const d = Math.hypot(px - x, py - y);
        if (d < f1) {
          f2 = f1;
          f1 = d;
        } else if (d < f2) {
          f2 = d;
        }
      }
    }
    return [f1, f2];
  }

  return { noise2, fbm, ridged, worley };
}

// ---------------------------------------------------------------- 高度栅格
export function gridIndex(i, j, N) {
  return j * N + i;
}

// 每单位米数的取值顺序：显式参数 → heightAt 上挂的 → 当前世界尺度
function resolveMetersPerUnit(explicit, heightAt) {
  for (const v of [explicit, heightAt && heightAt.metersPerUnit]) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return WORLD.METERS_PER_UNIT;
}

// makeGrid：按 heightAt(x,y)（米）采样出 N×N 高度栅格。
// 行主序 idx = j*N + i，i 对应 x、j 对应 y；smooth 为 true 时做一次 3×3 高斯平滑。
// metersPerUnit：每单位米数。显式给定时用它；否则取 heightAt 上挂的 metersPerUnit
// （地形构建结果带的每单位米数，沙丘地貌不是 2000）；再否则取当前世界尺度。
export function makeGrid({ heightAt, N = WORLD.N_DEFAULT, smooth = false, metersPerUnit }) {
  const mpu = resolveMetersPerUnit(metersPerUnit, heightAt);
  const data = new Float32Array(N * N);
  const step = 2 / (N - 1);
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j < N; j++) {
    const y = -WORLD.HALF + j * step;
    for (let i = 0; i < N; i++) {
      const h = heightAt(-WORLD.HALF + i * step, y);
      data[j * N + i] = h;
      if (h < min) min = h;
      if (h > max) max = h;
    }
  }
  if (smooth) {
    const src = data.slice();
    for (let j = 0; j < N; j++) {
      const j0 = j > 0 ? j - 1 : 0;
      const j1 = j < N - 1 ? j + 1 : N - 1;
      for (let i = 0; i < N; i++) {
        const i0 = i > 0 ? i - 1 : 0;
        const i1 = i < N - 1 ? i + 1 : N - 1;
        const v =
          (src[j0 * N + i0] +
            2 * src[j0 * N + i] +
            src[j0 * N + i1] +
            2 * src[j * N + i0] +
            4 * src[j * N + i] +
            2 * src[j * N + i1] +
            src[j1 * N + i0] +
            2 * src[j1 * N + i] +
            src[j1 * N + i1]) /
          16;
        data[j * N + i] = v;
      }
    }
    min = Infinity;
    max = -Infinity;
    for (let k = 0; k < data.length; k++) {
      const v = data[k];
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }

  return wrapGrid({ N, mpu, data, min, max });
}

// 把一块已采样好的高程数据包装成栅格对象：makeGrid 与 touchGrid 共用这一份实现。
function wrapGrid({ N, mpu, data, min, max }) {
  const cellM = WORLD.cellMeters(N, mpu);
  const step = 2 / (N - 1);
  let slopeCache = null;

  const grid = {
    N,
    metersPerUnit: mpu, // 每单位米数（沙丘地貌不是 2000）
    cellM, // 单格水平间距（米）
    data, // Float32Array(N*N)，米
    min, // 最低高程（米）
    max, // 最高高程（米）
    // 双线性插值取高程（米）；域外坐标夹到边界
    sample(x, y) {
      let fx = (x + WORLD.HALF) * 0.5 * (N - 1);
      let fy = (y + WORLD.HALF) * 0.5 * (N - 1);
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
    },
    // 中央差分坡度（度）。边界退化为单侧差分；Δ水平取米制格距，不是归一化差。
    slopeDeg(i, j) {
      const i0 = i > 0 ? i - 1 : 0;
      const i1 = i < N - 1 ? i + 1 : N - 1;
      const j0 = j > 0 ? j - 1 : 0;
      const j1 = j < N - 1 ? j + 1 : N - 1;
      const row = j * N;
      const dzdx = (data[row + i1] - data[row + i0]) / ((i1 - i0) * cellM);
      const dzdy = (data[j1 * N + i] - data[j0 * N + i]) / ((j1 - j0) * cellM);
      return Math.atan(Math.hypot(dzdx, dzdy)) * DEG;
    },
    // 整幅坡度场（度），与 data 同布局
    slopeField() {
      if (!slopeCache) {
        slopeCache = new Float32Array(N * N);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) slopeCache[j * N + i] = grid.slopeDeg(i, j);
      }
      return slopeCache;
    },
    // 栅格节点 -> 域坐标
    toWorld(i, j) {
      return [-WORLD.HALF + i * step, -WORLD.HALF + j * step];
    },
  };
  return grid;
}

// touchGrid：栅格数据被就地改写后，返回一个共享同一块数据的新栅格对象。
// min/max 按改写后的数据重算，坡度缓存清空；对象身份变了，按对象身份缓存的模块
// （泥石流的沟道场与物源面积、叠加层的等高线附加层）随之失效，不会静默沿用旧结果。
export function touchGrid(grid) {
  const data = grid.data;
  let min = Infinity;
  let max = -Infinity;
  for (let k = 0; k < data.length; k++) {
    const v = data[k];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return wrapGrid({ N: grid.N, mpu: grid.metersPerUnit, data, min, max });
}

// ---------------------------------------------------------------- 共享状态
export const state = {
  // edit：高程修正层（地形塑造），{ version, key, N, data: Float32Array(N*N) }；没有时为 null。
  // 地形最终高程 = 生成高程 + 修正层；几何参数变化（切换地貌、随机再造、拖几何滑块）时清空。
  terrain: { type: 'alpine', seed: 11, heightScale: 1, detail: 1, ve: 1.6, wire: false, coloring: 'elevation', edit: null },
  weather: { rain: 0, t0: 20, windDirDeg: 0, windSpeed: 5 }, // rain：mm/d，0–100；windDirDeg：风吹去的方向
  cover: { forest: 0.6, grass: 0.1, built: 0.1, water: 0.05 }, // 比例 0–1
  hazard: { z: 2, soil: 'loam', slopeGain: 1, reg: 20 }, // reg：可动风化层厚度（米），垮塌动态用，独立于土层厚度 z
  debris: { dM: 0.05, C: 0.5, sourceOverride: null },
  heat: { a: 5, b: 2, c: 3 }, // 城市热岛经验式系数（℃）；T_base 取 weather.t0
  // tiles：手涂覆被瓦片（B4），{ version: 1, N, codes: Uint8Array(N*N) } 或 null（null = 完全跟随自动分类）
  tiles: null,
  lab: { source: 'A', years: 20, seed: 2024, window: 'full', alpha: 0.8, estimator: 'ols', split: 'demo' },
  ui: { view: '3d', ab: { a: [-0.6, -0.5], b: [0.6, 0.5] } },
  // 视图外观：由外壳维护，模块只读；这些键不参与栅格重建
  view: { paper: 'atlas', sheet: 'A3', lightAz: 315, lightInt: 1, autoRotate: false, bloom: false, fog: 0.3, dust: 0, xray: false, labels: true },
};

const subscribers = new Set();
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// setState：顶层键浅合并。setState({ weather: { rain: 50 } }) 只覆盖 weather.rain，其余保留。
// 顶层键的值若不是普通对象（数组、null 等）则整体替换。返回发生变化的顶层键名数组。
export function setState(patch) {
  const changed = [];
  for (const key of Object.keys(patch)) {
    const next = patch[key];
    const prev = state[key];
    if (isPlain(prev) && isPlain(next)) {
      let diff = false;
      for (const k of Object.keys(next)) {
        if (prev[k] !== next[k]) {
          prev[k] = next[k];
          diff = true;
        }
      }
      if (diff) changed.push(key);
    } else if (prev !== next) {
      state[key] = next;
      changed.push(key);
    }
  }
  if (changed.length) for (const fn of Array.from(subscribers)) fn(changed);
  return changed;
}

// subscribe：注册监听，返回取消订阅函数。fn(changedKeys: string[])
export function subscribe(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

// ---------------------------------------------------------------- 字段（栅格图层）
const fields = new Map();
let activeField = 'elevation';

const NO_COLOR = () => [128, 128, 128];

// setField：登记一个与栅格同尺寸的标量字段。
// data: Float32Array(N*N)；color: (v, t) => [r,g,b]（0–255），t = clamp((v-min)/(max-min), 0, 1)；
// legend: { title, unit, stops: [{ t, label, color }] }。min/max 省略时取 data 的极值。
export function setField(name, { data, min, max, color, legend }) {
  if (!data || typeof data.length !== 'number') throw new Error(`setField(${name})：data 必须是类型化数组`);
  let lo = min;
  let hi = max;
  if (lo == null || hi == null) {
    let a = Infinity;
    let b = -Infinity;
    for (let k = 0; k < data.length; k++) {
      const v = data[k];
      if (v < a) a = v;
      if (v > b) b = v;
    }
    if (lo == null) lo = a;
    if (hi == null) hi = b;
  }
  if (!(hi > lo)) hi = lo + 1; // 避免 t 归一化时除零
  const field = {
    name,
    data,
    min: lo,
    max: hi,
    color: color || NO_COLOR,
    legend: legend || { title: name, unit: '', stops: [] },
  };
  fields.set(name, field);
  return field;
}

export function setActiveField(name) {
  if (!fields.has(name)) return false;
  activeField = name;
  return true;
}

export function getActiveField() {
  return activeField;
}

export function getField(name) {
  return fields.get(name);
}

export function clearField(name) {
  const had = fields.delete(name);
  if (had && activeField === name) activeField = fields.has('elevation') ? 'elevation' : '';
  return had;
}

// ---------------------------------------------------------------- 等高线
let segScratch = new Float32Array(4096);
let segLen = 0;
function pushSeg(x1, y1, x2, y2) {
  if (segLen + 4 > segScratch.length) {
    const bigger = new Float32Array(segScratch.length * 2);
    bigger.set(segScratch);
    segScratch = bigger;
  }
  segScratch[segLen++] = x1;
  segScratch[segLen++] = y1;
  segScratch[segLen++] = x2;
  segScratch[segLen++] = y2;
}

// contourSegments：marching squares 提取 level（米）等高线，返回 Float32Array [x1,y1,x2,y2,...]（域坐标）。
// 每格四角编号：a=(i,j) b=(i+1,j) c=(i+1,j+1) d=(i,j+1)；边 0=a-b 1=b-c 2=d-c 3=a-d。
// 鞍点（5、10 两种）用四角均值消解：均值高于 level 判为连通，否则判为分离。
// 只依赖 grid.N 与 grid.data，因此也可以传 { N, data } 形式的伪栅格（例如 0/1 掩膜）。
export function contourSegments(grid, level) {
  const N = grid.N;
  const data = grid.data;
  const step = 2 / (N - 1);
  const half = WORLD.HALF;
  segLen = 0;
  const ex = [0, 0, 0, 0];
  const ey = [0, 0, 0, 0];
  const cell = (i, j) => {
    const r0 = j * N + i;
    const r1 = r0 + N;
    const va = data[r0];
    const vb = data[r0 + 1];
    const vc = data[r1 + 1];
    const vd = data[r1];
    const idx = (va > level ? 1 : 0) | (vb > level ? 2 : 0) | (vc > level ? 4 : 0) | (vd > level ? 8 : 0);
    if (idx === 0 || idx === 15) return;
    const x0 = -half + i * step;
    const y0 = -half + j * step;
    // 四条边上的交点：0=a-b 1=b-c 2=d-c 3=a-d
    const t0 = (level - va) / (vb - va);
    ex[0] = x0 + t0 * step;
    ey[0] = y0;
    const t1 = (level - vb) / (vc - vb);
    ex[1] = x0 + step;
    ey[1] = y0 + t1 * step;
    const t2 = (level - vd) / (vc - vd);
    ex[2] = x0 + t2 * step;
    ey[2] = y0 + step;
    const t3 = (level - va) / (vd - va);
    ex[3] = x0;
    ey[3] = y0 + t3 * step;
    const seg = (e1, e2) => pushSeg(ex[e1], ey[e1], ex[e2], ey[e2]);
    switch (idx) {
      case 1:
      case 14:
        seg(3, 0);
        break;
      case 2:
      case 13:
        seg(0, 1);
        break;
      case 3:
      case 12:
        seg(3, 1);
        break;
      case 4:
      case 11:
        seg(1, 2);
        break;
      case 6:
      case 9:
        seg(0, 2);
        break;
      case 7:
      case 8:
        seg(3, 2);
        break;
      case 5:
      case 10: {
        // 5：a、c 高于 level；10：b、d 高于 level。四角均值高于 level 时这两个角连通，
        // 于是被切掉的是另外两个角（b、d 或 a、c）。
        const center = (va + vb + vc + vd) / 4;
        const cutBD = idx === 5 ? center > level : center <= level;
        if (cutBD) {
          seg(0, 1);
          seg(2, 3);
        } else {
          seg(3, 0);
          seg(1, 2);
        }
        break;
      }
      default:
        break;
    }
  };
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) cell(i, j);
  return segScratch.slice(0, segLen);
}

// ---------------------------------------------------------------- 剖面采样
// sampleLine：沿 a→b（域坐标）采样。
// n 省略时：步长恰为一个格距 grid.cellM（米），点数 = floor(总长 / 格距) + 1，末点不超过 b；
// n 给定时：a、b 两端均匀取 n 个点，间距 = 总长 / (n - 1)。
// 返回 { n, dist: Float32Array(米), h: Float32Array(米), i: Int32Array, j: Int32Array }，i/j 为最近栅格节点。
export function sampleLine(grid, a, b, n) {
  const N = grid.N;
  const ax = a[0];
  const ay = a[1];
  const bx = b[0];
  const by = b[1];
  const total = Math.hypot(bx - ax, by - ay) * (grid.metersPerUnit || WORLD.METERS_PER_UNIT);
  let count;
  let stepM;
  if (n == null) {
    stepM = grid.cellM;
    count = Math.max(2, Math.floor(total / stepM + 1e-9) + 1);
  } else {
    count = Math.max(2, Math.floor(n));
    stepM = total / (count - 1);
  }
  const dist = new Float32Array(count);
  const h = new Float32Array(count);
  const ii = new Int32Array(count);
  const jj = new Int32Array(count);
  const half = WORLD.HALF;
  for (let k = 0; k < count; k++) {
    const s = total > 0 ? (k * stepM) / total : 0;
    const x = ax + (bx - ax) * s;
    const y = ay + (by - ay) * s;
    dist[k] = k * stepM;
    h[k] = grid.sample(x, y);
    let i = Math.round((x + half) * 0.5 * (N - 1));
    let j = Math.round((y + half) * 0.5 * (N - 1));
    if (i < 0) i = 0;
    else if (i > N - 1) i = N - 1;
    if (j < 0) j = 0;
    else if (j > N - 1) j = N - 1;
    ii[k] = i;
    jj[k] = j;
  }
  return { n: count, dist, h, i: ii, j: jj };
}

// ---------------------------------------------------------------- D8 汇流
// d8Flow：最陡坡降 D8 流向。不填洼：无更低邻格的格子 dir = -1（出流口）。
// 返回 { dir: Int8Array, acc: Float32Array(上游集水格数，含自身), order: Int32Array(按高程降序的格点下标) }。
export function d8Flow(grid) {
  const N = grid.N;
  const data = grid.data;
  const cellM = grid.cellM;
  const total = N * N;
  const dir = new Int8Array(total).fill(-1);
  const acc = new Float32Array(total).fill(1);
  const order = new Int32Array(total);
  for (let k = 0; k < total; k++) order[k] = k;
  order.sort((p, q) => data[q] - data[p] || p - q);
  const inv = [1 / cellM, 1 / (cellM * Math.SQRT2)];
  const { dx, dy } = D8;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const idx = j * N + i;
      const h = data[idx];
      let best = -1;
      let bestS = 0;
      for (let k = 0; k < 8; k++) {
        const ni = i + dx[k];
        const nj = j + dy[k];
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
        const drop = h - data[nj * N + ni];
        if (drop <= 0) continue;
        const s = drop * inv[k & 1];
        if (s > bestS) {
          bestS = s;
          best = k;
        }
      }
      dir[idx] = best;
    }
  }
  for (let k = 0; k < total; k++) {
    const idx = order[k];
    const d = dir[idx];
    if (d < 0) continue;
    const ni = (idx % N) + dx[d];
    const nj = ((idx / N) | 0) + dy[d];
    acc[nj * N + ni] += acc[idx];
  }
  return { dir, acc, order };
}

// ---------------------------------------------------------------- 配色
// 高度色标（米）：色盲友好 + 灰度亮度单调递增（蓝 → 青 → 绿 → 黄绿 → 沙 → 浅灰白），
// 不用红绿对置；黑白色觉或灰度打印时靠明度梯度也能读出高低。
const HYPSO = [
  [-300, [16, 40, 92]],
  [-80, [30, 76, 136]],
  [0, [44, 112, 160]],
  [30, [56, 140, 120]],
  [150, [104, 172, 116]],
  [350, [150, 186, 104]],
  [700, [200, 180, 120]],
  [1200, [230, 212, 200]],
  [1800, [250, 250, 250]],
];

// 坡度色标（度）：冷色缓（蓝）、暖色陡（橙红），中段用浅蓝 → 浅黄过渡，避开红绿混淆；
// 50° 以上封顶为深红。
const SLOPE_STOPS = [
  [0, [30, 90, 160]],
  [10, [70, 140, 200]],
  [20, [150, 200, 220]],
  [30, [245, 215, 120]],
  [40, [230, 130, 50]],
  [50, [150, 30, 35]],
];

// 把 [r,g,b] 写进调用方给的缓冲并返回它；没给缓冲时返回新数组。
function putColor(out, r, g, b) {
  if (!out) return [r, g, b];
  out[0] = r;
  out[1] = g;
  out[2] = b;
  return out;
}

// lerpColor：stops 为 [[t, [r,g,b]], ...]（t 升序），返回 t 处的 [r,g,b]（整数，已夹到两端）。
// out 可选：给了就把结果写进 out 并返回它，循环里复用同一个缓冲，不再逐次分配。
export function lerpColor(stops, t, out) {
  const n = stops.length;
  if (n === 0) return putColor(out, 0, 0, 0);
  if (t <= stops[0][0]) return putColor(out, stops[0][1][0], stops[0][1][1], stops[0][1][2]);
  if (t >= stops[n - 1][0]) return putColor(out, stops[n - 1][1][0], stops[n - 1][1][1], stops[n - 1][1][2]);
  let k = 1;
  while (k < n - 1 && stops[k][0] < t) k++;
  const t0 = stops[k - 1][0];
  const c0 = stops[k - 1][1];
  const t1 = stops[k][0];
  const c1 = stops[k][1];
  const f = (t - t0) / (t1 - t0);
  return putColor(
    out,
    Math.round(c0[0] + (c1[0] - c0[0]) * f),
    Math.round(c0[1] + (c1[1] - c0[1]) * f),
    Math.round(c0[2] + (c1[2] - c0[2]) * f),
  );
}

export function hypsometricColor(h, out) {
  return lerpColor(HYPSO, h, out);
}

export function slopeColor(deg, out) {
  return lerpColor(SLOPE_STOPS, deg, out);
}

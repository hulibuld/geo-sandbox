// shell/render/atmosphere.js —— 光照、雾、幅面、尘埃、降水云团、画质两档的纯计算。
// 约束：不 import three、不碰 DOM、不碰 WebGL，Node 里可直接 import 做自测。
// 尘埃的位置公式与密度公式都与着色器里的写法一一对应，Node 自测断言的就是这两条公式。
import { WORLD } from '../../core.js';

const DEG = Math.PI / 180;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------------------------------------------------------------- 光照
// 方位角按地理方位：0 = 正北，90 = 正东，顺时针。仰角固定。
export const LIGHT_ELEV_DEG = 50;
export const LIGHT_AZ_DEFAULT = 315; // 西北打光
export const LIGHT_INT_MIN = 0.2;
export const LIGHT_INT_MAX = 2;

// lightDirection：指向光源的单位向量（three 坐标：x 向东，y 向上，z = -世界 y）
export function lightDirection(azDeg, elevDeg = LIGHT_ELEV_DEG) {
  const az = azDeg * DEG;
  const el = elevDeg * DEG;
  const c = Math.cos(el);
  return [Math.sin(az) * c, Math.sin(el), -Math.cos(az) * c];
}

export function clampLightIntensity(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 1;
  return n < LIGHT_INT_MIN ? LIGHT_INT_MIN : n > LIGHT_INT_MAX ? LIGHT_INT_MAX : n;
}

// ---------------------------------------------------------------- 雾
// 浓度滑块 0–1 映射到指数平方雾的密度：1 时最远的地形边缘约六成被雾盖住
export const FOG_DENSITY_MAX = 0.22;
export function fogDensity(v) {
  return FOG_DENSITY_MAX * clamp01(Number(v) || 0);
}

// 参考距离（世界单位）：透视下相机到块体最远边缘的大致距离。
// 正交相机下片元到相机的距离几乎不随远近变化，按距离算的雾没有层次；
// 所以正交下把片元沿视图方向的深度在场景深度范围内归一化成 0–1，再乘这个参考距离，
// 近端完全清晰、远端与透视下最远边缘同一量级。
export const FOG_REF_DEPTH = 4.5;

// fogDepth(viewDepth, near, range)：算雾用的等效距离。
// range 不大于 0：透视相机，viewDepth 就是到相机的距离，原样返回；
// range 大于 0：正交相机，深度先在 [near, near + range] 内归一化成 0–1，再乘参考距离。
export function fogDepth(viewDepth, near = 0, range = 0) {
  const d = Number(viewDepth) || 0;
  if (!(range > 0)) return d > 0 ? d : 0;
  return clamp01((d - near) / range) * FOG_REF_DEPTH;
}

// fogFactor(viewDepth, density, near, range)：雾化比例 0–1，指数平方雾。
export function fogFactor(viewDepth, density, near = 0, range = 0) {
  const k = Number(density) || 0;
  if (!(k > 0)) return 0;
  const x = k * fogDepth(viewDepth, near, range);
  return 1 - Math.exp(-x * x);
}

// fogDepthRange(box, camPos, dir)：场景包围盒沿视线方向的最近深度与深度跨度。
// box 是 { minX, maxX, minY, maxY, minZ, maxZ }，camPos 是相机位置，dir 是视线方向（单位向量）。
export function fogDepthRange(box, camPos, dir) {
  let near = Infinity;
  let far = -Infinity;
  for (const x of [box.minX, box.maxX]) {
    for (const y of [box.minY, box.maxY]) {
      for (const z of [box.minZ, box.maxZ]) {
        const d = (x - camPos[0]) * dir[0] + (y - camPos[1]) * dir[1] + (z - camPos[2]) * dir[2];
        if (d < near) near = d;
        if (d > far) far = d;
      }
    }
  }
  return { near, range: far - near };
}

// ---------------------------------------------------------------- 幅面（正交投影）
// 默认口径（每单位 2000 m）下图上 1 mm 代表实地 20 m（1:20000）：1 个世界单位对应纸面 10 cm，幅面越大留白越多
export const SHEET_SCALE_DENOM = 20000;
const SHEET_MM = {
  A4: [210, 297],
  A3: [297, 420],
  A2: [420, 594],
};
export const SHEET_IDS = Object.keys(SHEET_MM);
export const SHEET_DEFAULT = 'A3';
// 纸面几何固定：1 个世界单位 = 100 mm（3D 取景框不随地貌变），比例尺分母按地貌的每单位米数换算
const SHEET_MM_PER_UNIT = (2000 * 1000) / SHEET_SCALE_DENOM;

// sheetSpec(id, metersPerUnit)：纸张短边水平放（横向）。viewW / viewH 是正交相机视锥在世界单位下的宽高。
// scaleDenom 是纸面比例尺分母：沙丘地貌每单位约 556 m 时约 1:5560，其余地貌 1:20000。
export function sheetSpec(id, metersPerUnit = WORLD.METERS_PER_UNIT) {
  const key = SHEET_MM[id] ? id : SHEET_DEFAULT;
  const [shortMm, longMm] = SHEET_MM[key];
  const mmPerUnit = SHEET_MM_PER_UNIT;
  const mpu = metersPerUnit > 0 ? metersPerUnit : WORLD.METERS_PER_UNIT;
  return {
    id: key,
    widthMm: longMm,
    heightMm: shortMm,
    aspect: longMm / shortMm,
    viewW: longMm / mmPerUnit,
    viewH: shortMm / mmPerUnit,
    scaleDenom: (mpu * 1000) / mmPerUnit,
    metersPerUnit: mpu,
  };
}

// orthoFrustum(spec, canvasAspect)：把整张纸装进画布（contain），多出来的一侧露出背景
export function orthoFrustum(spec, canvasAspect) {
  const a = canvasAspect > 0 ? canvasAspect : 1;
  let w = spec.viewW;
  let h = spec.viewH;
  if (a > spec.aspect) w = h * a;
  else h = w / a;
  return { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 };
}

// ---------------------------------------------------------------- 尘埃
export const DUST_WOBBLE = 0.02; // 横向摆动幅度（世界单位，40 m）
export const DUST_SIZE_MIN = 2; // 单粒屏幕直径下限（像素，短轴）
export const DUST_SIZE_MAX = 5; // 单粒屏幕直径上限（像素，短轴）
export const DUST_STRETCH = 3; // 粒子沿风向拉长的倍数：长轴 = 短轴 × 该倍数，画成顺风短条
export const DUST_OPACITY_MAX = 0.5; // 单粒不透明度上限
export const DUST_BAND_ALONG = 1.1; // 密度噪声在顺风方向的频率（低，带被拉长）
export const DUST_BAND_ACROSS = 3.4; // 密度噪声在横风方向的频率（高）
export const DUST_BAND_LO = 0.46; // 密度从 0 升起的位置
export const DUST_BAND_HI = 0.58; // 密度到 1 的位置
export const DUST_BAND_SHIFT = 64; // 噪声坐标整体平移，保证格点下标不为负

// wrapUnit：把任意坐标折回 [-1, 1)
export function wrapUnit(v) {
  return v - 2 * Math.floor((v + 1) / 2);
}

// dustState：给定出生点、风向、风速、时间，算粒子此刻的域坐标与寿命进度。
// dirDeg 是风吹去的方向（0 = +x，逆时针），与叠加层的风向约定一致；speed 单位米每秒。
// 位置 = 出生点 + 风向 × 风速 × 本轮已过时间，再加一个横向摆动，最后折回域内。
export function dustState({ x0, y0, dirDeg, speed, time, life, phase, seed }) {
  const th = dirDeg * DEG;
  const dx = Math.cos(th);
  const dy = Math.sin(th);
  const speedU = speed / WORLD.METERS_PER_UNIT;
  const u = time / life + phase;
  const age = u - Math.floor(u);
  const s = speedU * age * life;
  const wob = Math.sin(time * (0.7 + seed * 0.9) + seed * 40) * DUST_WOBBLE;
  const x = wrapUnit(x0 + dx * s - dy * wob);
  const y = wrapUnit(y0 + dy * s + dx * wob);
  return { x, y, age, s, wob };
}

// 尘埃的离地高度：粒子不是贴在地表那一层薄面上，而是分布在 0–120 m 的一层里。
export const DUST_LAYER_MAX_M = 120; // 离地高度上限（米）
export const DUST_LAYER_POWER = 2.4; // 高度分布的幂指数：大于 1 时贴地一侧最密，越往上越稀
export const DUST_BOB_M = 8; // 上下起伏的幅度上限（米）
export const DUST_BOB_RATE_MIN = 0.5; // 起伏角速度下限（弧度每秒）
export const DUST_BOB_RATE_MAX = 1.1; // 起伏角速度上限（弧度每秒）
export const DUST_BOB_PHASE = 31; // 起伏初相的散开系数：相邻粒子不同步
export const DUST_BOB_FLOOR = 0.3; // 贴地一侧的起伏幅度占上限的比例

// dustLiftM(seed, time)：粒子此刻离地的高度（米）。
// 基础高度按幂分布取：seed 在 0–1 均匀时，贴地一侧最密、越往上越稀；
// 再叠一个随时间缓慢起伏的小幅摆动，结果夹在 0–DUST_LAYER_MAX_M 之间。
// 着色器里是同一套写法；视觉高度 =（地表高程 + 本函数）× k，与地形用同一套垂直夸张换算。
export function dustLiftM(seed, time) {
  const s = clamp01(Number(seed) || 0);
  const t = Number(time) || 0;
  const base = DUST_LAYER_MAX_M * Math.pow(s, DUST_LAYER_POWER);
  const amp = DUST_BOB_M * (DUST_BOB_FLOOR + (1 - DUST_BOB_FLOOR) * s);
  const bob = Math.sin(t * (DUST_BOB_RATE_MIN + (DUST_BOB_RATE_MAX - DUST_BOB_RATE_MIN) * s) + s * DUST_BOB_PHASE) * amp;
  const v = base + bob;
  return v < 0 ? 0 : v > DUST_LAYER_MAX_M ? DUST_LAYER_MAX_M : v;
}

// dustBudget：浓度同时映射绘制数量、不透明度、粒径（像素）；amount = 0 时一个粒子都不画。
// 数量由画质档的上限封顶，浓度再高也只是把上限里的粒子全部画出来，不会越堆越多变成噪点。
export function dustBudget(amount, maxCount) {
  const a = clamp01(Number(amount) || 0);
  return {
    count: Math.round(maxCount * a),
    opacity: a > 0 ? Math.min(DUST_OPACITY_MAX, 0.18 + 0.46 * a) : 0,
    size: DUST_SIZE_MIN + (DUST_SIZE_MAX - DUST_SIZE_MIN) * a,
  };
}

// valueNoise：格点哈希 + 平滑插值的低频噪声，输出 [0,1)；着色器里是同一套写法
function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// dustDensity(x, y, dirDeg)：粒子所在位置的密度权重（0–1）。
// 噪声坐标按风向展开：顺风方向频率低、横风方向频率高，于是密度沿风向拉长成带、成团，
// 粒子只在带内显形，浓度高时读成一层贴地薄沙，而不是铺满整个地表的亮点。
export function dustDensity(x, y, dirDeg) {
  const th = dirDeg * DEG;
  const dx = Math.cos(th);
  const dy = Math.sin(th);
  const u = x * dx + y * dy;
  const v = -x * dy + y * dx;
  const n = valueNoise(u * DUST_BAND_ALONG + DUST_BAND_SHIFT + 11.3, v * DUST_BAND_ACROSS + DUST_BAND_SHIFT + 4.7);
  const t = clamp01((n - DUST_BAND_LO) / (DUST_BAND_HI - DUST_BAND_LO));
  return t * t * (3 - 2 * t);
}

// ---------------------------------------------------------------- 默认视角
// 透视相机默认的俯视仰角、到目标的距离与目标高度（世界单位）。
// 仰角取到默认 A3 幅面下块体完整可见、占视口高度六成到七成半：
// 2 × sin(仰角) 是块体底面的竖向跨度，仰角 65° 时它单独就占 A3 视锥高的六成以上，任何地形都不会低于下限。
export const VIEW_ELEV_DEG = 65;
export const VIEW_DIST = 3.4;
export const VIEW_TARGET_Y = 0.05;

// 默认相机是正交相机：首屏的 45° 斜上方视角由正交相机承担，透视相机保持原来的仰角不动。
export const ORTHO_ELEV_DEG = 45;
// 默认视角的视线方位角（地理方位：0 = 正北，90 = 正东，顺时针）。45° 即对着地形块的对角线看：相机在西南、看向东北。
export const VIEW_AZ_DEG = 45;
// 块体竖向跨度占视口高度的目标比例（70%–80% 取中值）：默认视角按它标定正交 zoom 与透视视距。
export const VIEW_FILL = 0.75;

// defaultViewPosition(dist, elevDeg, targetY, azDeg)：相机位置。targetY 是看向的目标高度，默认 VIEW_TARGET_Y；
// 调用方按块体的屏幕中心重标过目标高度时把新的高度传进来；azDeg 是视线方位角（0 = 正南看向正北）。
export function defaultViewPosition(dist = VIEW_DIST, elevDeg = VIEW_ELEV_DEG, targetY = VIEW_TARGET_Y, azDeg = 0) {
  const el = elevDeg * DEG;
  const az = azDeg * DEG;
  const c = dist * Math.cos(el);
  // 视线朝 azDeg，相机落在目标的反方向：x = -sin(az)·c，three.z = cos(az)·c（three.z = -世界 y）
  return [-Math.sin(az) * c, targetY + dist * Math.sin(el), Math.cos(az) * c];
}

// defaultOrthoViewPosition(dist, targetY, azDeg)：默认正交相机的位置，45° 斜上方、对着地形块的对角线看向目标点。
export function defaultOrthoViewPosition(dist = VIEW_DIST, targetY = VIEW_TARGET_Y, azDeg = VIEW_AZ_DEG) {
  return defaultViewPosition(dist, ORTHO_ELEV_DEG, targetY, azDeg);
}

// blockHalfWidth(azDeg)：方形块体转过 azDeg 后在屏幕上的横向半跨度（世界单位）。
export function blockHalfWidth(azDeg = 0) {
  const az = azDeg * DEG;
  return WORLD.HALF * (Math.abs(Math.cos(az)) + Math.abs(Math.sin(az)));
}

// orthoZoomForSpan(span, halfW, halfH, fill, azDeg)：让块体竖向跨度占视口高度 fill 的正交 zoom。
// span 是 blockScreenSpan 的返回值，halfW / halfH 是正交视锥的半宽与半高（世界单位）。
// 视锥高 2×halfH 在 zoom 下相当于视口高度，所以 zoom = fill × 2×halfH / span；
// 块体上下沿与左右沿都必须完整落在视区内（横向半跨度随方位角变），再用可见性上限收一道。
export function orthoZoomForSpan(span, halfW, halfH, fill = VIEW_FILL, azDeg = 0) {
  const w = Number(halfW);
  const h = Number(halfH);
  if (!span || !(w > 0) || !(h > 0) || !(span.span > 0)) return 1;
  const fitV = h / Math.max(span.above, span.below, 1e-6);
  const fitH = w / (blockHalfWidth(azDeg) * 1.04);
  const want = (fill * 2 * h) / span.span;
  return Math.max(0, Math.min(want, fitV, fitH));
}

// viewDistanceForSpan(span, fovDeg, fill)：透视相机下让块体竖向跨度占视口高度 fill 的视距。
export function viewDistanceForSpan(span, fovDeg = 42, fill = VIEW_FILL) {
  const half = Math.tan((Number(fovDeg) * DEG) / 2);
  if (!(half > 0) || !(span > 0)) return VIEW_DIST;
  return span / (2 * half * fill);
}

// blockScreenSpan(heightsM, N, baseM, k, elevDeg, targetY, azDeg)：块体在正交俯视下的屏幕竖向跨度（世界单位）。
// 屏幕竖向坐标 = 高度 × cos(仰角) + 沿视线方向的水平距离 × sin(仰角)，与正交相机的竖直轴一致；
// 水平距离 = x × sin(方位) + y × cos(方位)（x 向东、y 向北），方位 0 时就是世界 y。
// above / below 是块体上下沿相对目标点（视锥中心）的距离，用来判断是否完整可见。
// targetY 省略时按 VIEW_TARGET_Y；调用方把目标点重标到块体屏幕中心时传新的目标高度。
export function blockScreenSpan(heightsM, N, baseM, k, elevDeg = VIEW_ELEV_DEG, targetY = VIEW_TARGET_Y, azDeg = 0) {
  const el = elevDeg * DEG;
  const cy = Math.cos(el);
  const sz = Math.sin(el);
  const sa = Math.sin(azDeg * DEG);
  const ca = Math.cos(azDeg * DEG);
  const step = 2 / (N - 1);
  const baseS = baseM * k * cy;
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j < N; j++) {
    const y = -WORLD.HALF + j * step;
    for (let i = 0; i < N; i++) {
      const zs = (-WORLD.HALF + i * step) * sa * sz + y * ca * sz;
      const b = baseS + zs;
      if (b < lo) lo = b;
      if (b > hi) hi = b;
      const s = heightsM[j * N + i] * k * cy + zs;
      if (s < lo) lo = s;
      if (s > hi) hi = s;
    }
  }
  const target = targetY * cy;
  return { lo, hi, span: hi - lo, above: hi - target, below: target - lo };
}

// defaultViewUp(azDeg, elevDeg)：默认视角下屏幕竖直向上的方向（世界坐标的单位向量）。
// 视线方向 f = (sin方位·cos俯角, −sin俯角, −cos方位·cos俯角)，右方向 r = (−f.z, 0, f.x) 归一化，上方向 = r × f。
export function defaultViewUp(azDeg = VIEW_AZ_DEG, elevDeg = ORTHO_ELEV_DEG) {
  const az = azDeg * DEG;
  const el = elevDeg * DEG;
  const fx = Math.sin(az) * Math.cos(el);
  const fy = -Math.sin(el);
  const fz = -Math.cos(az) * Math.cos(el);
  let rx = -fz;
  let rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl;
  rz /= rl;
  return [0 * fz - rz * fy, rz * fx - rx * fz, rx * fy - 0 * fx];
}

// ---------------------------------------------------------------- 天空：日月东升西落
// 太阳与月亮沿同一条倾斜的大圆运行：太阳 6 时升起、正午到最高、18 时落下；月亮与太阳相对，18 时升起、6 时落下。
// 升落方位按默认视角（正交 45° 俯角、对角线方位）定：正东升正西落的轨迹在这个视角里会从块体背后穿过，
// 一整天看不到几眼，所以把升落方位转到屏幕的左右两侧（升 135°、落 315°），最高点在 45° 方位、仰角 66°。
// 日月按「无穷远的天体」画：屏幕上的位置只由相机朝向决定（轨迹的半径与中心按默认视角标定，见 skyScreenDome），
// 相机平移、缩放都不动它；视直径按角度给定（见 skyBodyRadius），所以看起来很远。
export const SKY = {
  HOURS: 24, // 一昼夜的时长（小时）
  RISE_AZ_DEG: 135, // 日出方位：东南方
  APEX_AZ_DEG: 45, // 正午方位：东北方
  APEX_ELEV_DEG: 66, // 正午仰角
  DOME_R: 2.0, // 默认视角标定时轨迹的半径（世界单位）
  GAP_FRAC: 0.5, // 轨迹最高点落在「块体上沿到屏幕上沿」之间的位置（0 = 贴着块体，1 = 贴着屏幕上沿）
  SUN_ANG_DEG: 0.62, // 日轮视直径（度）：太阳在很远的地方，画面上只是一个小亮盘，眩光与散射比日轮本身大得多
  MOON_ANG_DEG: 0.52, // 月轮视直径（度）
  VIEW_FOV_DEG: 42, // 把视直径换算成屏幕半径时用的参考视场角（与透视相机的视场角一致）
  LIGHT_MIN_ELEV_DEG: 14, // 光照方向仰角下限：天体贴近地平线时不让阴影无限拉长
  MOON_LIGHT: 0.45, // 月光相对日光的强度
  HOURS_PER_SEC: 0.2, // 自动流转的速度：120 秒一昼夜
  START_HOUR: 10, // 首屏时刻：上午 10 时，太阳在画面右上
  // ---- 光照强度随时刻联动：地表光照、太阳 / 月亮平行光、太阳周围的散射共用同一条「天体仰角 → 强度」曲线
  FADE_ELEV_DEG: -4, // 天体落到这个仰角以下，强度归零
  FULL_ELEV_DEG: 12, // 天体升到这个仰角以上，强度到白天平台
  NOON_GAIN: 0.18, // 从白天平台再往最高点涨的幅度：越接近正午越亮，到最高点正好是满强度
  HEMI_NIGHT: 0.6, // 夜里环境光（地表光照）保留的系数
  SCATTER_MAX: 0.8, // 太阳周围散射的强度上限（正午）
  SCATTER_FLOOR: 0.25, // 太阳贴近地平线时散射强度仍保留的底数：晨昏的余晖不消失
};

const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// wrapHour(h)：把任意时刻折回 [0, 24)
export function wrapHour(h) {
  const n = Number(h);
  if (!Number.isFinite(n)) return 0;
  return ((n % SKY.HOURS) + SKY.HOURS) % SKY.HOURS;
}

// clockText(hour)：时刻的「时:分」写法（8.25 → 08:15，24 → 00:00）。
// 按分钟向下取整，分数不会进到 60（23.999 时是 23:59，不是 23:60）。
export function clockText(hour) {
  const total = Math.floor(wrapHour(hour) * 60 + 1e-6);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// skyBodyDir(hour, phase)：指向天体的单位向量（three 坐标：x 向东，y 向上，z = -世界 y）。
// phase = 0 是太阳，0.5 是月亮（与太阳相对）。时角 H = (时刻 − 12) / 24 圈：H = −90° 在升起点，0 在最高点，+90° 在落点。
export function skyBodyDir(hour, phase = 0) {
  const H = ((wrapHour(hour) - 12) / SKY.HOURS + phase) * 2 * Math.PI;
  const a = SKY.RISE_AZ_DEG * DEG;
  const b = SKY.APEX_AZ_DEG * DEG;
  const e = SKY.APEX_ELEV_DEG * DEG;
  const rx = Math.sin(a); // 升起点方向（水平）
  const rz = -Math.cos(a);
  const ax = Math.cos(e) * Math.sin(b); // 最高点方向
  const ay = Math.sin(e);
  const az = -Math.cos(e) * Math.cos(b);
  const c = Math.cos(H);
  const s = Math.sin(H);
  return [c * ax - s * rx, c * ay, c * az - s * rz];
}

// skyBodyAngles(dir)：方向向量的地理方位角（0 = 正北，顺时针）与仰角（度）
export function skyBodyAngles(dir) {
  const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const elev = Math.asin(Math.max(-1, Math.min(1, dir[1] / len))) / DEG;
  let az = Math.atan2(dir[0], -dir[2]) / DEG;
  if (az < 0) az += 360;
  return { azDeg: az, elevDeg: elev };
}

// skyDomeCenterY({ top, visH, targetY })：星空所在天球的球心高度（世界单位）。
// top 是块体上沿相对视角目标点的屏幕距离，visH 是默认视角下视口的半高（都是世界单位）。
// 星空画在以它为球心的天球上（半径由绘制层给定），相机转动时星空跟着世界走。
export function skyDomeCenterY({ top, visH, targetY = 0 }) {
  const up = defaultViewUp();
  const apex = skyBodyDir(12, 0);
  const sy = apex[0] * up[0] + apex[1] * up[1] + apex[2] * up[2];
  const yTop = top + (visH - top) * SKY.GAP_FRAC;
  return targetY + (yTop - SKY.DOME_R * sy) / up[1];
}

// skyScreenDome({ top, visH })：日月轨迹在屏幕上的标定——轨迹半径 k 与轨迹中心的竖向位置 oy，都以视口半高为 1。
// top 是块体上沿相对视角目标点的屏幕距离，visH 是默认视角下视口的半高（都是世界单位）。
// 轨迹最高点落在块体上沿与屏幕上沿的正中：块体占视口高度七成半，上下各留一成二五，日月正好从留白里过。
// 标定只跟默认视角的取景有关；结果定下之后，相机平移、缩放都不再改它。
export function skyScreenDome({ top, visH }) {
  const up = defaultViewUp();
  const apex = skyBodyDir(12, 0);
  const sy = apex[0] * up[0] + apex[1] * up[1] + apex[2] * up[2];
  const k = SKY.DOME_R / visH;
  const yTop = top + (visH - top) * SKY.GAP_FRAC;
  return { k, oy: yTop / visH - k * sy };
}

// skyBodyNdc(dir, basis, dome, aspect, tanX, tanY)：天体方向在屏幕上的位置（NDC：x / y ∈ [-1, 1]，y 向上）。
// basis = { right, up, fwd } 是相机的右、上、前三个单位向量（three 坐标）；dome 是 skyScreenDome 的标定结果。
// 正交（tanX、tanY 为 0）：位置只由相机朝向决定，按标定好的 k / oy 摆放，相机平移、缩放都不动它。
// 透视：按方向做透视投影；天体在相机背后时返回 null。
export function skyBodyNdc(dir, basis, dome, aspect, tanX = 0, tanY = 0) {
  const vx = dir[0] * basis.right[0] + dir[1] * basis.right[1] + dir[2] * basis.right[2];
  const vy = dir[0] * basis.up[0] + dir[1] * basis.up[1] + dir[2] * basis.up[2];
  if (tanX > 0 && tanY > 0) {
    const vz = dir[0] * basis.fwd[0] + dir[1] * basis.fwd[1] + dir[2] * basis.fwd[2];
    if (vz <= 1e-6) return null;
    return [vx / tanX, vy / tanY];
  }
  return [(dome.k * vx) / aspect, dome.k * vy + dome.oy];
}

// skyBodyRadius(angDeg, tanY)：天体在屏幕上的半径（以视口半高为 1）。
// 视直径 angDeg 按视场角换算；正交相机没有视场角（tanY 为 0），用参考视场角，于是屏幕上的大小不随缩放变。
export function skyBodyRadius(angDeg, tanY = 0) {
  const half = tanY > 0 ? tanY : Math.tan((SKY.VIEW_FOV_DEG * DEG) / 2);
  return Math.tan((angDeg * DEG) / 2) / half;
}

// ---------------------------------------------------------------- 方位指向
// groundDir(azDeg)：地面上的方位方向（three 坐标的单位向量；0 = 正北，90 = 正东，顺时针）
export function groundDir(azDeg) {
  const a = azDeg * DEG;
  return [Math.sin(a), 0, -Math.cos(a)];
}

// compassPoint(azDeg, right, up)：平面指北针上方位 azDeg 的指向（方位圈半径为 1，x 向右、y 向上）。
// 只看水平方向：把相机的右向量压到水平面上并归一化，得到屏幕上的「向右」；再把它绕竖轴转 90° 得到「向上」
// （相机朝北看时右是东、上是北）。两个方向都只由相机的水平朝向决定：相机绕竖轴转它跟着转，俯仰变化时指针不动。
export function compassPoint(azDeg, right, up) {
  const g = groundDir(azDeg);
  let rx = right[0];
  let rz = right[2];
  let n = Math.hypot(rx, rz);
  if (!(n > 1e-9)) {
    // 右向量竖直（相机滚转 90°）时改用上向量的水平分量
    rx = up[0];
    rz = up[2];
    n = Math.hypot(rx, rz);
  }
  if (!(n > 1e-9)) return [0, 0];
  rx /= n;
  rz /= n;
  // 竖轴 × 右 = 水平面上的前向（屏幕向上）
  return [g[0] * rx + g[2] * rz, g[0] * rz - g[2] * rx];
}

// 天空渐变的天顶色与地平线色（sRGB 0–255），按太阳仰角插值：夜 → 晨昏 → 白天
const SKY_TOP = [
  [-12, [9, 16, 34]],
  [-4, [26, 38, 70]],
  [0, [50, 72, 118]],
  [8, [96, 140, 196]],
  [25, [124, 176, 226]],
  [45, [134, 186, 232]],
];
const SKY_BOTTOM = [
  [-12, [22, 32, 56]],
  [-4, [112, 80, 84]],
  [0, [238, 148, 96]],
  [8, [248, 206, 150]],
  [25, [214, 232, 244]],
  [45, [226, 240, 249]],
];
const SUN_LOW = [255, 176, 110]; // 贴近地平线的日光
const SUN_HIGH = [255, 246, 232]; // 高处的日光
const MOON_COLOR = [168, 196, 255]; // 月光
const SCATTER_LOW = [255, 146, 80]; // 贴近地平线时太阳周围的散射色
const SCATTER_HIGH = [255, 248, 236]; // 高处太阳周围的散射色
const HEMI_SKY_DAY = [255, 255, 255];
const HEMI_SKY_NIGHT = [150, 172, 222];
const HEMI_GROUND_DAY = [138, 148, 166];
const HEMI_GROUND_NIGHT = [58, 70, 98];

function mixStops(stops, v) {
  const n = stops.length;
  if (v <= stops[0][0]) return stops[0][1].slice();
  if (v >= stops[n - 1][0]) return stops[n - 1][1].slice();
  let k = 1;
  while (k < n - 1 && stops[k][0] < v) k++;
  const t = (v - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]);
  const a = stops[k - 1][1];
  const b = stops[k][1];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// clampLightElev(dir, minElevDeg)：方位不变，把仰角抬到下限以上（已经是单位向量）
function clampLightElev(dir, minElevDeg) {
  const el = Math.asin(Math.max(-1, Math.min(1, dir[1])));
  const min = minElevDeg * DEG;
  if (el >= min) return dir.slice();
  const hl = Math.hypot(dir[0], dir[2]);
  const k = hl > 1e-9 ? Math.cos(min) / hl : 0;
  return [dir[0] * k, Math.sin(min), dir[2] * k];
}

// skyStrength(elevDeg)：天体仰角 → 光照强度系数（0–1）。
// 地平线以下为 0；升到 FULL_ELEV_DEG 以上到白天平台；再往上随仰角继续涨，到最高点（正午 / 午夜）正好 1。
// 地表光照（环境光）、太阳 / 月亮平行光与太阳周围的散射共用这一条曲线，所以三者一起随时刻变化：正午最强、夜晚最弱。
export function skyStrength(elevDeg) {
  const e = Number(elevDeg);
  if (!Number.isFinite(e)) return 0;
  const fade = smooth(SKY.FADE_ELEV_DEG, SKY.FULL_ELEV_DEG, e);
  const rise = 1 - SKY.NOON_GAIN * (1 - smooth(0, SKY.APEX_ELEV_DEG, e));
  return fade * rise;
}

// skyState(hour)：某一时刻的完整天空状态——日月方向、光照、天光与天空颜色。
// 光照方向跟着日月走：太阳在地平线以上时用日光，否则用月光；两者交替时强度都接近 0，阴影先淡出再从另一侧出现。
// 光照强度、地表光照与太阳周围的散射都按 skyStrength 随时刻走：正午最强，夜晚最弱。
export function skyState(hour) {
  const h = wrapHour(hour);
  const sunDir = skyBodyDir(h, 0);
  const moonDir = skyBodyDir(h, 0.5);
  const sun = { dir: sunDir, ...skyBodyAngles(sunDir) };
  const moon = { dir: moonDir, ...skyBodyAngles(moonDir) };
  // 日月贴着地平线时渐显渐隐：仰角 −2° 以下不可见，4° 以上完全可见
  sun.vis = smooth(-2, 4, sun.elevDeg);
  moon.vis = smooth(-2, 4, moon.elevDeg);
  const sunW = smooth(SKY.FADE_ELEV_DEG, SKY.FULL_ELEV_DEG, sun.elevDeg);
  const moonW = smooth(SKY.FADE_ELEV_DEG, SKY.FULL_ELEV_DEG, moon.elevDeg);
  const day = smooth(-8, 14, sun.elevDeg);
  const useSun = sunW >= moonW;
  const body = useSun ? sun : moon;
  // 平行光强度：日月交接时两边都贴着地平线、系数都接近 0，阴影先淡出再从另一侧出现
  const level = (useSun ? 1 : SKY.MOON_LIGHT) * skyStrength(body.elevDeg);
  const sunStrength = skyStrength(sun.elevDeg);
  const lightDir = clampLightElev(body.dir, SKY.LIGHT_MIN_ELEV_DEG);
  const lightAngles = skyBodyAngles(lightDir);
  const low = smooth(30, 0, sun.elevDeg); // 太阳贴近地平线的程度：1 = 贴着地平线，0 = 仰角 30° 以上
  return {
    hour: h,
    sun,
    moon,
    day,
    night: 1 - day,
    useSun,
    light: { dir: lightDir, azDeg: lightAngles.azDeg, elevDeg: lightAngles.elevDeg, level },
    lightColor: useSun ? mixRgb(SUN_LOW, SUN_HIGH, smooth(2, 32, sun.elevDeg)) : MOON_COLOR.slice(),
    hemi: {
      k: SKY.HEMI_NIGHT + (1 - SKY.HEMI_NIGHT) * sunStrength,
      sky: mixRgb(HEMI_SKY_NIGHT, HEMI_SKY_DAY, day),
      ground: mixRgb(HEMI_GROUND_NIGHT, HEMI_GROUND_DAY, day),
    },
    sky: { top: mixStops(SKY_TOP, sun.elevDeg), bottom: mixStops(SKY_BOTTOM, sun.elevDeg) },
    // 太阳周围的大气散射：强度跟着太阳高度走（正午最强、落到地平线以下后熄灭），
    // 太阳越低，散射圈越大、越暖
    scatter: {
      radius: 0.2 + 0.4 * low,
      strength: SKY.SCATTER_MAX * (SKY.SCATTER_FLOOR + (1 - SKY.SCATTER_FLOOR) * sunStrength) * smooth(-9, -1, sun.elevDeg),
      color: mixRgb(SCATTER_HIGH, SCATTER_LOW, low),
    },
  };
}

// ---------------------------------------------------------------- 降水云团
export const CLOUD_MIN = 0.05; // 降水强度低于这个值的区块不画云
export const CLOUD_LIFT_M = 240; // 云底离地高度（米）
export const CLOUD_OVERLAP = 1.25; // 云片半边长 = 区块边长 × 该系数，相邻云片略有重叠

export function cloudBlockSize(N) {
  return Math.max(2, Math.round(N / 24));
}

// 整数哈希，输出 [0,1)
export function hash2(a, b) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// buildCloudQuads(field, N, heightsM)：把降水强度场按区块聚合成水平云片。
// 每个区块取块内最大降水强度；低于 CLOUD_MIN 的区块不产生云片。
// 返回 { count, size, centers, corners, info, indices }，每个云片 4 个顶点。
export function buildCloudQuads(field, N, heightsM) {
  const B = cloudBlockSize(N);
  const blocks = Math.ceil(N / B);
  const step = 2 / (N - 1);
  const size = B * step * CLOUD_OVERLAP;
  const centers = [];
  const corners = [];
  const info = [];
  const indices = [];
  const CORNER = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  let count = 0;
  for (let bj = 0; bj < blocks; bj++) {
    const j0 = bj * B;
    const j1 = Math.min(N, j0 + B);
    for (let bi = 0; bi < blocks; bi++) {
      const i0 = bi * B;
      const i1 = Math.min(N, i0 + B);
      let peak = 0;
      let top = -Infinity;
      for (let j = j0; j < j1; j++) {
        for (let i = i0; i < i1; i++) {
          const idx = j * N + i;
          const v = field[idx];
          if (v > peak) peak = v;
          if (heightsM[idx] > top) top = heightsM[idx];
        }
      }
      if (!(peak >= CLOUD_MIN)) continue;
      const ic = Math.min(N - 1, (i0 + i1 - 1) / 2);
      const jc = Math.min(N - 1, (j0 + j1 - 1) / 2);
      const cx = -WORLD.HALF + ic * step;
      const cz = WORLD.HALF - jc * step;
      const seed = hash2(bi, bj);
      const base = count * 4;
      for (let c = 0; c < 4; c++) {
        centers.push(cx, top, cz);
        corners.push(CORNER[c][0], CORNER[c][1]);
        info.push(peak > 1 ? 1 : peak, seed);
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      count++;
    }
  }
  return {
    count,
    size,
    centers: new Float32Array(centers),
    corners: new Float32Array(corners),
    info: new Float32Array(info),
    indices: new Uint32Array(indices),
  };
}

// ---------------------------------------------------------------- 画质两档
export const QUALITY = {
  // 两档的像素比上限都是 2：2 倍屏按原生分辨率渲染，不再按 1.5 倍渲染后被浏览器拉伸
  default: { id: 'default', pixelRatioMax: 2, dustCount: 1200, clouds: false, bloom: false, samples: 2, shadow: 1024 },
  // 精致档请求 8 倍多重采样；设备支持的上限更低时由渲染目标按 MAX_SAMPLES 钳住
  fine: { id: 'fine', pixelRatioMax: 2, dustCount: 4000, clouds: true, bloom: true, samples: 8, shadow: 2048 },
};
export const QUALITY_DEFAULT = 'default';

export function qualityPreset(id) {
  return QUALITY[id] || QUALITY[QUALITY_DEFAULT];
}

// ---------------------------------------------------------------- 软件渲染识别与自动降档
// 没有 GPU 加速时渲染器名（WEBGL_debug_renderer_info 的 UNMASKED_RENDERER_WEBGL）里常见的字样
export const SOFTWARE_RENDERER_RE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

// isSoftwareRenderer(name)：渲染器名是否属于软件渲染；读不到名字（空串）时按「不是软件渲染」处理
export function isSoftwareRenderer(name) {
  return SOFTWARE_RENDERER_RE.test(String(name || ''));
}

// 自动降档的帧率阈值（fps）与连续窗口数：每个统计窗口 0.5 秒
export const LOW_FPS = 24;
export const LOW_FPS_WINDOWS = 4;

// autoDowngradeStep({ is2D, quality, fps, streak })：一个 0.5 秒统计窗口结束后返回 { streak, downgrade }。
// 只有 3D 视图、画质停在精致档、帧率低于阈值时才累计；其余情况计数清零；连续 LOW_FPS_WINDOWS 个窗口才降档。
export function autoDowngradeStep({ is2D, quality, fps, streak }) {
  const low = !is2D && quality === 'fine' && Number(fps) < LOW_FPS;
  const next = low ? Math.max(0, Number(streak) || 0) + 1 : 0;
  return { streak: next, downgrade: next >= LOW_FPS_WINDOWS };
}

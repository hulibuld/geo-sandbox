// fos.core.js —— 04-A 边坡稳定的纯计算部分（不 import 外壳、不碰 DOM、不碰 three）。
// 接口已定死，04-C 泥石流模块会 import 这里导出的 computeFoS 与 soilPhiDeg，不要改名。

const DEG = Math.PI / 180;

// 土质三档的有效内摩擦角（度）：砂土 28 / 壤土 32 / 黏土 20
export const SOIL_PHI = { sand: 28, loam: 32, clay: 20 };

export function soilPhiDeg(soil) {
  return SOIL_PHI[soil] ?? 32;
}

// 参数默认值（全部是演示设定，不是实测值）：
//   c′ 有效黏聚力 5 kPa；γ 天然容重 19 kN/m³；γw 水容重 9.8 kN/m³；
//   根系黏聚力随植被覆盖线性取 0–15 kPa；降雨强度 100 mm/d 对应孔隙水压比 m = 1。
export const FOS_DEFAULTS = {
  cPrime: 5,
  gamma: 19,
  gammaW: 9.8,
  crMax: 15,
  rainMax: 100,
};

// β 小于这个角度按平地处理，直接记 FoS = 99（分母 γ·z·sinβ·cosβ 趋近 0，会出 Infinity / NaN）。
export const FLAT_DEG = 2;

// 稳定分级：FoS ≥ 1.3 稳定；1 ≤ FoS < 1.3 临界；FoS < 1 滑动。
export const FOS_STABLE = 1.3;

// 陡崖垮塌阈值：坡度 ≥ 60° 的格子记为垮塌区（演示设定）。垮塌与滑坡是两种失稳方式：
// 滑坡沿滑动面整体下滑（用 FoS 判），垮塌是陡崖上岩土体倾倒崩落（坡度过陡即失稳）。
export const COLLAPSE_DEG = 60;

// 植被覆盖（0–1）→ 根系黏聚力 c_r（kPa）：裸地 0 → 林地 15 kPa，线性。
export function rootCohesion(forest) {
  const f = Number(forest);
  if (!Number.isFinite(f)) return 0;
  return FOS_DEFAULTS.crMax * Math.min(1, Math.max(0, f));
}

// 降雨强度（mm/d）→ 孔隙水压比 m = min(1, 雨强 / 100)。
export function poreRatio(rain) {
  const r = Number(rain);
  if (!Number.isFinite(r) || r <= 0) return 0;
  return Math.min(1, r / FOS_DEFAULTS.rainMax);
}

// computeFoS(grid, params) -> {
//   fos: Float32Array(N*N)   稳定系数，β<2° 的平地记 99
//   beta: Float32Array(N*N)  计算用坡度（度），已乘 slopeGain
//   slide: Uint8Array(N*N)   FoS<1 记 1，否则 0
//   slideCount: number       滑区格数
//   slideAreaM2: number      滑区面积（m²）= slideCount × 单格面积
//   collapse: Uint8Array(N*N)  β≥60° 记 1（陡崖垮塌区）
//   collapseCount, collapseAreaM2
//   minFoS: number, meanFoS: number   （只统计非平地的格子）
//   m, u, cr, phiDeg, tanPhi: number   本次使用的参数
// }
// params: { rain (mm/d, 0–100), z (m), phiDeg, cPrime = 5 (kPa), gamma = 19 (kN/m³), gammaW = 9.8,
//           cr (kPa, 0–15), slopeGain = 1 }
// 公式：FoS = [ c′ + c_r + (γ·z·cos²β − u)·tanφ′ ] / ( γ·z·sinβ·cosβ )，u = m·γw·z，m = min(1, rain/100)
// 公式形式是无限边坡法（教学简化）；系数取值见 FOS_DEFAULTS（演示设定）。
// slopeGain 作用在坡度正切上：β′ = atan(tanβ × slopeGain)，相当于整体放大或缩小地形起伏。
export function computeFoS(grid, params = {}) {
  const p = { rain: 0, z: 2, phiDeg: 32, slopeGain: 1, ...params };
  const cPrime = p.cPrime == null ? FOS_DEFAULTS.cPrime : Number(p.cPrime);
  const gamma = p.gamma == null ? FOS_DEFAULTS.gamma : Number(p.gamma);
  const gammaW = p.gammaW == null ? FOS_DEFAULTS.gammaW : Number(p.gammaW);
  const cr = p.cr == null ? 0 : Number(p.cr);
  const z = Math.max(0.01, Number(p.z) || 2);
  const gain = Math.max(0, Number(p.slopeGain) || 1);
  const m = poreRatio(p.rain);
  const u = m * gammaW * z;
  const tanPhi = Math.tan((Number(p.phiDeg) || 0) * DEG);

  const N = grid.N;
  const total = N * N;
  const cellArea = grid.cellM * grid.cellM;
  const fos = new Float32Array(total);
  const beta = new Float32Array(total);
  const slide = new Uint8Array(total);
  const collapse = new Uint8Array(total);
  let slideCount = 0;
  let collapseCount = 0;
  let minFoS = Infinity;
  let sum = 0;
  let counted = 0;

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      const slopeDeg = grid.slopeDeg(i, j);
      const b = Math.atan(Math.tan(slopeDeg * DEG) * gain);
      const deg = b / DEG;
      beta[k] = deg;
      if (deg >= COLLAPSE_DEG) {
        collapse[k] = 1;
        collapseCount++;
      }
      if (deg < FLAT_DEG) {
        fos[k] = 99; // 平地
        continue;
      }
      const cb = Math.cos(b);
      const sb = Math.sin(b);
      const num = cPrime + cr + (gamma * z * cb * cb - u) * tanPhi;
      const den = gamma * z * sb * cb;
      const f = num / den;
      fos[k] = f;
      if (f < 1) {
        slide[k] = 1;
        slideCount++;
      }
      if (f < minFoS) minFoS = f;
      sum += f;
      counted++;
    }
  }

  return {
    fos,
    beta,
    slide,
    slideCount,
    slideAreaM2: slideCount * cellArea,
    collapse,
    collapseCount,
    collapseAreaM2: collapseCount * cellArea,
    minFoS: counted ? minFoS : 99,
    meanFoS: counted ? sum / counted : 99,
    m,
    u,
    cr,
    phiDeg: Number(p.phiDeg) || 0,
    tanPhi,
  };
}

// 滑区里的主导因素 → 预写的固定文案 key（纯前端静态文案，不调用任何大模型）。
// 判据用滑区的平均坡度、平均孔隙水压比、根系黏聚力与土厚；并列时按下面的顺序取第一条。
export function dominantCauseKey(result, { z = 2 } = {}) {
  if (!result || result.slideCount === 0) return 'none';
  const N = result.beta.length;
  let sumBeta = 0;
  for (let k = 0; k < N; k++) if (result.slide[k]) sumBeta += result.beta[k];
  const meanBeta = sumBeta / result.slideCount;
  const m = result.m;
  const cr = result.cr;
  if (m >= 0.5 && meanBeta >= 30) return 'steep-wet';
  if (m >= 0.5) return 'wet';
  if (meanBeta >= 35) return 'steep';
  if (cr < 5) return 'bare';
  if (z >= 2.5) return 'thick';
  return 'general';
}

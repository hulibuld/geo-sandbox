// smoke-landforms.mjs —— 地形模块纯计算部分（terrain.core.js）的 Node 自测。
// 运行：node scripts/smoke-landforms.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { WORLD, makeGrid, contourSegments, setWorldMetersPerUnit } from '../src/core.js';
import {
  LANDFORMS,
  PART_PRESETS,
  DUNE,
  DUNE_KINDS,
  duneScale,
  duneMetersPerUnit,
  duneSpacingM,
  leeSpan,
  windSpan,
  buildTerrain,
  waterMaskBelow,
  detectParts,
  partLabelsFor,
  PART_MAX,
  streamPower,
  erodeStep,
  advanceErosion,
  approachErosion,
  ERODE_TAU_MS,
  ERODE_SNAP,
  channelPaths,
  ALPINE_WATER_M,
  PLAIN_WATER_M,
  plainLayout,
  TERRACE,
  TERRACE_STEP_M,
  TERRACE_ARC_M,
  TERRACE_ZONE,
  volcanoCenter,
  volcanoLayout,
  VOLCANO_CRATER_R,
  VOLCANO_R,
  VOLCANO_H_M,
  VOLCANO_SIDE_P,
  VOLCANO_SIDE_DIST,
  SHAPE,
  brushWeight,
  brushMean,
  shapeAmount,
  shapeStamp,
} from '../src/modules/terrain.core.js';
import { water, initWater, fillTo, waterStats } from '../src/water.js';

let failed = 0;
let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}`);
    console.log(`     ${err && err.message ? err.message : err}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function near(a, b, tol, msg) {
  if (!(Math.abs(a - b) <= tol)) throw new Error(`${msg}：期望 ${b} ± ${tol}，实际 ${a}`);
}

const ALL = [...LANDFORMS, ...PART_PRESETS];
const defaults = (t) => ({ seed: t.seed, heightScale: 1, detail: 1, duneKind: 'barchan', windDeg: 0, duneA: DUNE.A_DEFAULT });
const gridOf = (t, extra = {}) => {
  const spec = buildTerrain(t.id, { ...defaults(t), ...extra });
  return { spec, grid: makeGrid({ heightAt: spec.heightAt, N: spec.N, smooth: spec.smooth }) };
};
function stats(grid) {
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (let k = 0; k < grid.data.length; k++) {
    const v = grid.data[k];
    if (v < min) min = v;
    if (v > max) max = v;
    sum += v;
  }
  const slope = grid.slopeField();
  let smax = 0;
  let ssum = 0;
  for (let k = 0; k < slope.length; k++) {
    if (slope[k] > smax) smax = slope[k];
    ssum += slope[k];
  }
  return { min, max, mean: sum / grid.data.length, slopeMax: smax, slopeMean: ssum / slope.length };
}

// ---------------------------------------------------------------- 段 B 拟真度测量
const DEG = Math.PI / 180;
const median = (arr) => {
  const s = arr.slice().sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : NaN;
};
const wrapPi = (a) => {
  a = (a + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
};

// 峰体：严格的 8 邻域局部极大，半径 8 格内没有更高的格点，且比半径 8 格处 8 个邻点的最低值高 40 m 以上
function karstPeaks(grid) {
  const N = grid.N;
  const R = 8;
  const out = [];
  for (let j = R; j < N - R; j++) {
    for (let i = R; i < N - R; i++) {
      const h = grid.data[j * N + i];
      let isMax = true;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if ((di || dj) && grid.data[(j + dj) * N + i + di] >= h) isMax = false;
        }
      }
      if (!isMax) continue;
      let regional = true;
      let lo = Infinity;
      for (let dj = -R; dj <= R && regional; dj++) {
        for (let di = -R; di <= R; di++) {
          if (grid.data[(j + dj) * N + i + di] > h) {
            regional = false;
            break;
          }
        }
      }
      if (!regional) continue;
      for (let a = 0; a < 8; a++) {
        lo = Math.min(lo, grid.data[(j + Math.round(R * Math.sin((a * Math.PI) / 4))) * N + i + Math.round(R * Math.cos((a * Math.PI) / 4))]);
      }
      if (h - lo >= 40) out.push({ i, j, h });
    }
  }
  return out;
}

// 喀斯特峰体形状（B1 验收用）：
//   summitMax     峰顶 3×3 邻域的最大坡度（度），逐峰取最大
//   halfMedian    半高处坡度的中位数；footMedian 峰脚处（落差剩 10%）坡度的中位数
//   ratioOver12   长短轴比 > 1.2 的峰体占比（轴比取 60% 落差处轮廓多边形的面积矩）
function karstShape(grid, LEVEL_FRAC = 0.6) {
  const N = grid.N;
  const stepM = grid.cellM / 2; // 射线步长：半个格距
  const RAYS = 24;
  const maxR = 0.55; // 射线最长 1.1 km
  const peaks = karstPeaks(grid);
  const summit = [];
  const half = [];
  const foot = [];
  const ratios = [];
  for (const pk of peaks) {
    let sMax = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) sMax = Math.max(sMax, grid.slopeDeg(pk.i + di, pk.j + dj));
    summit.push(sMax);
    const [x0, y0] = grid.toWorld(pk.i, pk.j);
    let footMin = Infinity;
    const rays = [];
    for (let a = 0; a < RAYS; a++) {
      const th = (a / RAYS) * Math.PI * 2;
      const cx = Math.cos(th);
      const cy = Math.sin(th);
      const prof = [];
      for (let s = 0; s <= maxR; s += stepM / WORLD.METERS_PER_UNIT) {
        const x = x0 + cx * s;
        const y = y0 + cy * s;
        if (Math.abs(x) > 1 || Math.abs(y) > 1) break;
        prof.push(grid.sample(x, y));
      }
      if (prof.length < 12) continue;
      let k = 1;
      while (k < prof.length - 1 && prof[k + 1] < prof[k]) k++; // 峰脚：剖面第一次不再下降处
      const footH = prof[k];
      const A = pk.h - footH;
      if (A < 40) continue;
      footMin = Math.min(footMin, footH);
      rays.push({ cx, cy, prof, k, footH, A });
    }
    if (!rays.length) continue;
    const level = footMin + LEVEL_FRAC * (pk.h - footMin);
    const poly = [];
    for (const { cx, cy, prof, k, footH, A } of rays) {
      const at = (frac) => {
        let m = 0;
        while (m < k && prof[m] > footH + frac * A) m++;
        return m;
      };
      const slopeAt = (m) => {
        const m0 = Math.max(0, m - 2);
        const m1 = Math.min(prof.length - 1, m + 2);
        return (Math.atan(Math.abs(prof[m1] - prof[m0]) / ((m1 - m0) * stepM)) * 180) / Math.PI;
      };
      half.push(slopeAt(at(0.5)));
      foot.push(slopeAt(at(0.1)));
      let m = 0;
      while (m < k && prof[m] > level) m++;
      let t = m;
      if (m > 0 && m < k) t = m - 1 + (prof[m - 1] - level) / (prof[m - 1] - prof[m]);
      poly.push([cx * t * stepM, cy * t * stepM]);
    }
    if (poly.length < 16) continue;
    let area = 0;
    let sx = 0;
    let sy = 0;
    let ixx = 0;
    let iyy = 0;
    let ixy = 0;
    for (let q = 0; q < poly.length; q++) {
      const [x1, y1] = poly[q];
      const [x2, y2] = poly[(q + 1) % poly.length];
      const cr = x1 * y2 - x2 * y1;
      area += cr;
      sx += (x1 + x2) * cr;
      sy += (y1 + y2) * cr;
      ixx += (x1 * x1 + x1 * x2 + x2 * x2) * cr;
      iyy += (y1 * y1 + y1 * y2 + y2 * y2) * cr;
      ixy += (x1 * y2 + 2 * x1 * y1 + 2 * x2 * y2 + x2 * y1) * cr;
    }
    area /= 2;
    if (Math.abs(area) < 1e-6) continue;
    const mx = sx / (6 * area);
    const my = sy / (6 * area);
    const cxx = ixx / (12 * area) - mx * mx;
    const cyy = iyy / (12 * area) - my * my;
    const cxy = ixy / (24 * area) - mx * my;
    const tr = cxx + cyy;
    const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - (cxx * cyy - cxy * cxy)));
    const l1 = tr / 2 + disc;
    const l2 = tr / 2 - disc;
    if (l2 > 0) ratios.push(Math.sqrt(l1 / l2));
  }
  return {
    peaks: peaks.length,
    measured: ratios.length,
    summitMax: summit.length ? Math.max(...summit) : NaN,
    summitOver35: summit.filter((v) => v >= 35).length,
    halfMedian: median(half),
    footMedian: median(foot),
    ratioMedian: median(ratios),
    ratioOver12: ratios.filter((r) => r > 1.2).length / Math.max(1, ratios.length),
  };
}

// 地形显著度：从 (i,j) 出发只走高程 ≥ L 的格子还能到达更高的点时，L 算连通；
// 最大的这种 L 就是它与更高峰之间的鞍部高程，显著度 = 峰高 − 鞍部高程。
function prominence(grid, i, j) {
  const N = grid.N;
  const total = N * N;
  const start = j * N + i;
  const h0 = grid.data[start];
  const seen = new Uint8Array(total);
  const reach = (L) => {
    seen.fill(0);
    const q = new Int32Array(total);
    let head = 0;
    let tail = 0;
    q[tail++] = start;
    seen[start] = 1;
    while (head < tail) {
      const k = q[head++];
      if (grid.data[k] > h0) return true;
      const ci = k % N;
      const cj = (k / N) | 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ii = ci + di;
          const jj = cj + dj;
          if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
          const n = jj * N + ii;
          if (seen[n] || grid.data[n] < L) continue;
          seen[n] = 1;
          q[tail++] = n;
        }
      }
    }
    return false;
  };
  let lo = grid.min;
  let hi = h0;
  if (!reach(lo)) return 0;
  for (let it = 0; it < 22; it++) {
    const mid = (lo + hi) / 2;
    if (reach(mid)) lo = mid;
    else hi = mid;
  }
  return h0 - lo;
}

// 最小二乘拟合 a0 + Σ (ak·cos kθ + bk·sin kθ)，只用 mask 为真的方位
function fitHarmonics(values, mask, K) {
  const n = 1 + 2 * K;
  const A = Array.from({ length: n }, () => new Float64Array(n + 1));
  const basis = (th) => {
    const b = [1];
    for (let k = 1; k <= K; k++) {
      b.push(Math.cos(k * th));
      b.push(Math.sin(k * th));
    }
    return b;
  };
  for (let a = 0; a < values.length; a++) {
    if (!mask[a]) continue;
    const b = basis(a * DEG);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += b[i] * b[j];
      A[i][n] += b[i] * values[a];
    }
  }
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c];
    }
  }
  const coef = A.map((row, i) => row[n] / row[i]);
  return (th) => {
    const b = basis(th);
    let s = 0;
    for (let i = 0; i < n; i++) s += coef[i] * b[i];
    return s;
  };
}

// 火山锥形状（B2 验收用）：
//   rimRange      360 个方位上火口缘（0.6–1.5 倍火口半径内的最高点）高程的极差
//   breachDepth   缺口深度：缺口方位两侧 60° 以外拟合出的缘高基线 − 缺口处的缘高；breachWidth 半深处的方位宽度
//   gullies       r = 0.4 圆上（侧锥范围之外）去掉 0–3 次谐波后，低于「沟底 + 沟深一半」的连续弧段条数
//   secondary     离中心 0.35–0.95 的局部极大里显著度最大的一个（侧锥）
//   halfUpper / halfLower  方位平均剖面在 r = 0.1–0.52 与 0.52–0.92 两段的坡度
function volcanoShape(grid, seed) {
  const L = volcanoLayout(seed);
  const [cx, cy] = L.center;
  const Rc = VOLCANO_CRATER_R;
  const rim = [];
  for (let a = 0; a < 360; a++) {
    const th = a * DEG;
    let best = -Infinity;
    for (let r = 0.6 * Rc; r <= 1.5 * Rc; r += 0.004) best = Math.max(best, grid.sample(cx + r * Math.cos(th), cy + r * Math.sin(th)));
    rim.push(best);
  }
  const rimMax = Math.max(...rim);
  const rimMin = Math.min(...rim);
  const aMin = rim.indexOf(rimMin);
  const base = fitHarmonics(rim, rim.map((_, a) => Math.abs(wrapPi((a - aMin) * DEG)) > 60 * DEG), 3);
  const notch = rim.map((v, a) => base(a * DEG) - v);
  const breachDepth = notch[aMin];
  let breachWidth = 0;
  for (let d = -90; d <= 90; d++) if (notch[(aMin + d + 360) % 360] > 0.5 * breachDepth) breachWidth++;
  // 冲沟条数
  const R = 0.4;
  const M = 1440;
  const raw = [];
  for (let k = 0; k < M; k++) {
    const th = (k / M) * Math.PI * 2;
    raw.push(grid.sample(cx + R * Math.cos(th), cy + R * Math.sin(th)));
  }
  const ring = raw.slice();
  for (let hk = 0; hk <= 3; hk++) {
    let ac = 0;
    let bs = 0;
    for (let k = 0; k < M; k++) {
      const ang = (hk * 2 * Math.PI * k) / M;
      ac += raw[k] * Math.cos(ang);
      bs += raw[k] * Math.sin(ang);
    }
    ac *= hk === 0 ? 1 / M : 2 / M;
    bs *= hk === 0 ? 0 : 2 / M;
    for (let k = 0; k < M; k++) {
      const ang = (hk * 2 * Math.PI * k) / M;
      ring[k] -= ac * Math.cos(ang) + bs * Math.sin(ang);
    }
  }
  const sorted = ring.slice().sort((a, b) => a - b);
  const floor = sorted[Math.floor(M * 0.1)];
  const crest = sorted[Math.floor(M * 0.9)];
  const thr = floor + 0.5 * (crest - floor);
  const below = ring.map((v) => v < thr);
  const valleys = [];
  if (crest - floor >= 6) {
    let start = 0;
    while (start < M && below[start]) start++;
    let run = 0;
    for (let n = 0; n < M; n++) {
      const idx = (start + n) % M;
      if (below[idx]) run++;
      else {
        if (run) valleys.push((((start + n - run / 2) % M) / M) * 360);
        run = 0;
      }
    }
    if (run) valleys.push((((start + M - run / 2) % M) / M) * 360);
    valleys.sort((a, b) => a - b);
  }
  const gaps = valleys.map((a, k) => (k + 1 < valleys.length ? valleys[k + 1] : valleys[0] + 360) - a);
  // 方位平均剖面
  const prof = [];
  for (let r = 0.1; r <= 0.94; r += 0.02) {
    let sum = 0;
    const cnt = 180;
    for (let a = 0; a < cnt; a++) {
      const th = (a / cnt) * Math.PI * 2;
      sum += grid.sample(cx + r * Math.cos(th), cy + r * Math.sin(th));
    }
    prof.push([r, sum / cnt]);
  }
  const slopeBetween = (r0, r1) => {
    const p0 = prof.find((p) => p[0] >= r0);
    const p1 = prof.find((p) => p[0] >= r1);
    return (Math.atan(Math.abs(p1[1] - p0[1]) / ((p1[0] - p0[0]) * WORLD.METERS_PER_UNIT)) * 180) / Math.PI;
  };
  // 次峰
  const N = grid.N;
  let secondary = null;
  for (let j = 2; j < N - 2; j++) {
    for (let i = 2; i < N - 2; i++) {
      const h = grid.data[j * N + i];
      let isMax = true;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && grid.data[(j + dj) * N + i + di] >= h) isMax = false;
      if (!isMax) continue;
      const [x, y] = grid.toWorld(i, j);
      const d = Math.hypot(x - cx, y - cy);
      if (d < 0.35 || d > 0.95) continue;
      const prom = prominence(grid, i, j);
      if (!secondary || prom > secondary.prom) secondary = { x, y, h, d, prom };
    }
  }
  // 侧锥口缘最高点高出主锥同半径坡面（中位数）多少米；熔岩流舌中线高出同半径地面（中位数）多少米
  let sideRise = NaN;
  let azA = L.breach.az + Math.PI;
  if (L.side) {
    const rs = Math.hypot(L.side.x - cx, L.side.y - cy);
    const ringS = [];
    for (let a = 0; a < 360; a++) ringS.push(grid.sample(cx + rs * Math.cos(a * DEG), cy + rs * Math.sin(a * DEG)));
    let sideTop = -Infinity;
    for (let a = 0; a < 180; a++) {
      const th = a * 2 * DEG;
      sideTop = Math.max(sideTop, grid.sample(L.side.x + 1.3 * L.side.craterR * Math.cos(th), L.side.y + 1.3 * L.side.craterR * Math.sin(th)));
    }
    sideRise = sideTop - median(ringS);
    azA = Math.atan2(L.side.y - cy, L.side.x - cx) + Math.PI;
  }
  const g0 = L.gullies[0];
  const rT = L.tongue.r0 + 0.6 * L.tongue.length;
  const azAt = (g) => g.az + g.wob * Math.sin(rT * g.freq + g.ph);
  const azT = azAt(g0);
  const ringT = [];
  for (let a = 0; a < 360; a++) ringT.push(grid.sample(cx + rT * Math.cos(a * DEG), cy + rT * Math.sin(a * DEG)));
  // 熔岩流舌高出两侧沟间脊顶连线多少米：脊顶取 0 号冲沟与左右相邻冲沟的中点方位
  const gs = L.gullies.map(azAt).sort((a, b) => a - b);
  const azR = gs.find((a) => a > azT);
  const azL = gs.filter((a) => a < azT).pop();
  const midL = azL == null ? azT - 0.3 : (azL + azT) / 2;
  const midR = azR == null ? azT + 0.3 : (azR + azT) / 2;
  const hL = grid.sample(cx + rT * Math.cos(midL), cy + rT * Math.sin(midL));
  const hR = grid.sample(cx + rT * Math.cos(midR), cy + rT * Math.sin(midR));
  const flankT = hL + ((hR - hL) * (azT - midL)) / (midR - midL);
  // 缓坡裙：侧锥对面的方位上（没有侧锥时取缺口对面），锥脚外 0.97–1.0 的坡度
  const apron = (Math.atan(Math.abs(grid.sample(cx + Math.cos(azA), cy + Math.sin(azA)) - grid.sample(cx + 0.97 * Math.cos(azA), cy + 0.97 * Math.sin(azA))) / (0.03 * WORLD.METERS_PER_UNIT)) * 180) / Math.PI;
  return {
    rimRange: rimMax - rimMin,
    breachDepth,
    breachWidth,
    gullies: valleys.length,
    gapMin: gaps.length ? Math.min(...gaps) : NaN,
    gapMax: gaps.length ? Math.max(...gaps) : NaN,
    ringRange: Math.max(...raw) - Math.min(...raw),
    upper: slopeBetween(0.1, 0.3),
    lower: slopeBetween(0.7, 0.92),
    halfUpper: slopeBetween(0.1, 0.52),
    halfLower: slopeBetween(0.52, 0.92),
    apron,
    secondary,
    sideRise,
    tongueThick: grid.sample(cx + rT * Math.cos(azT), cy + rT * Math.sin(azT)) - median(ringT),
    tongueAboveCrest: grid.sample(cx + rT * Math.cos(azT), cy + rT * Math.sin(azT)) - flankT,
  };
}

// 侧锥与主锥之间的鞍部：沿两锥心连线，从侧锥口缘往主锥方向找剖面的最低点。
// 返回 { rho（鞍部离主锥中心占底半径的比例）, h（鞍部高程） }；没有侧锥时返回 null。
function sideSaddle(grid, L) {
  if (!L.side) return null;
  const [cx, cy] = L.center;
  const D = Math.hypot(L.side.x - cx, L.side.y - cy);
  const ux = (L.side.x - cx) / D;
  const uy = (L.side.y - cy) / D;
  let best = Infinity;
  let at = D;
  for (let d = L.side.craterR; d <= L.side.r + 0.08; d += 0.002) {
    const rho = D - d;
    const v = grid.sample(cx + ux * rho, cy + uy * rho);
    if (v < best) {
      best = v;
      at = rho;
    }
  }
  return { rho: at / VOLCANO_R, h: best };
}

// ---------------------------------------------------------------- 登记项
check('7 种地貌 + 7 个部位预设 + 沙丘 3 子型登记齐全', () => {
  assert(LANDFORMS.length === 7, `地貌数 ${LANDFORMS.length}`);
  assert(PART_PRESETS.length === 7, `预设数 ${PART_PRESETS.length}`);
  assert(DUNE_KINDS.length === 3, `沙丘子型数 ${DUNE_KINDS.length}`);
  const ids = new Set(ALL.map((t) => t.id));
  assert(ids.size === 14, '地形类型 id 应互不相同');
  assert(LANDFORMS.every((t) => t.order < 100) && PART_PRESETS.every((t) => t.order >= 100), '预设的 order 应排在 7 种地貌之后');
});

// ---------------------------------------------------------------- 栅格规格
check('栅格规格：沙丘、海岸、平原、梯田 257×257 且不平滑，其余 129×129 且平滑', () => {
  for (const t of ALL) {
    const { spec, grid } = gridOf(t);
    if (t.id === 'dune' || t.id === 'coast' || t.id === 'plain' || t.id === 'terrace') {
      assert(spec.N === 257 && grid.N === 257, `${t.id} 应为 257 栅格`);
      assert(spec.smooth === false, `${t.id} 不应做 3×3 平滑`);
      // 沙丘地貌的每单位米数是 2000 ÷ 显示比例（默认 90 ÷ 25 = 3.6），单格间距随之变小
      const want = t.id === 'dune' ? WORLD.cellMeters(257, spec.metersPerUnit) : 15.625;
      near(grid.cellM, want, 1e-6, `${t.id} 单格间距`);
      if (t.id === 'dune') {
        near(spec.metersPerUnit, 2000 / 3.6, 1e-9, '沙丘每单位米数 = 2000 ÷ 3.6');
        near(spec.datumM, DUNE.BED_M, 1e-9, '沙丘高程标注基准 = 沙床基准');
        assert(spec.kmStepM === DUNE.KM_STEP_M, `沙丘公里格网间距 ${spec.kmStepM}`);
      }
    } else {
      assert(spec.N === 129 && grid.N === 129, `${t.id} 应为 129 栅格`);
      assert(spec.smooth === true, `${t.id} 应做 3×3 平滑`);
      near(grid.cellM, 31.25, 1e-6, '单格间距');
    }
  }
});

check('所有地形高度有限、起伏在合理范围', () => {
  for (const t of ALL) {
    const { grid } = gridOf(t);
    for (let k = 0; k < grid.data.length; k++) if (!Number.isFinite(grid.data[k])) throw new Error(`${t.id} 出现非有限高程`);
    const s = stats(grid);
    const reliefMin = t.id === 'plain' ? 5 : t.id === 'dune' ? 15 : 30; // 平原近水平；沙丘丘高只有 20–30 m
    assert(s.max - s.min > reliefMin, `${t.id} 起伏过小：${(s.max - s.min).toFixed(1)} m`);
    assert(s.max < 1500 && s.min > -200, `${t.id} 高程越界：${s.min.toFixed(0)}–${s.max.toFixed(0)} m`);
  }
});

check('同一种子完全可复现，换种子形状不同', () => {
  const a = gridOf(LANDFORMS[0]).grid;
  const b = gridOf(LANDFORMS[0]).grid;
  for (let k = 0; k < a.data.length; k += 37) assert(a.data[k] === b.data[k], '同种子两次结果不一致');
  const c = gridOf(LANDFORMS[0], { seed: 999 }).grid;
  let diff = 0;
  for (let k = 0; k < a.data.length; k++) diff += Math.abs(a.data[k] - c.data[k]);
  assert(diff / a.data.length > 5, '换种子后平均高差过小');
});

check('7 种地貌两两形状明显不同', () => {
  const grids = LANDFORMS.map((t) => gridOf(t).grid);
  const corr = (a, b) => {
    // 栅格边长不同的地形（257 与 129）统一在 65×65 的域坐标格点上取样再算相关系数
    const P = 65;
    const va = [];
    const vb = [];
    for (let j = 0; j < P; j++) {
      for (let i = 0; i < P; i++) {
        const x = -1 + (2 * i) / (P - 1);
        const y = -1 + (2 * j) / (P - 1);
        va.push(a.sample(x, y));
        vb.push(b.sample(x, y));
      }
    }
    const ma = va.reduce((s, v) => s + v, 0) / va.length;
    const mb = vb.reduce((s, v) => s + v, 0) / vb.length;
    let sab = 0;
    let saa = 0;
    let sbb = 0;
    for (let k = 0; k < va.length; k++) {
      const x = va[k] - ma;
      const y = vb[k] - mb;
      sab += x * y;
      saa += x * x;
      sbb += y * y;
    }
    return sab / Math.sqrt(saa * sbb);
  };
  for (let i = 0; i < grids.length; i++) {
    for (let j = i + 1; j < grids.length; j++) {
      const c = corr(grids[i], grids[j]);
      assert(c < 0.9, `${LANDFORMS[i].id} 与 ${LANDFORMS[j].id} 相关系数 ${c.toFixed(2)} 过高`);
    }
  }
});

// ---------------------------------------------------------------- 各地貌特征
check('高山峡谷：坡度 30° 以上常见，存在 V 形谷底与初始水域', () => {
  const { grid } = gridOf(LANDFORMS[0]);
  const s = stats(grid);
  const slope = grid.slopeField();
  let steep = 0;
  for (let k = 0; k < slope.length; k++) if (slope[k] >= 30) steep++;
  assert(steep / slope.length > 0.08, `30° 以上坡面占比 ${(steep / slope.length).toFixed(3)} 过低`);
  assert(s.slopeMax > 40, `最大坡度 ${s.slopeMax.toFixed(1)}°`);
  const mask = waterMaskBelow(grid, ALPINE_WATER_M);
  const wet = mask.reduce((a, b) => a + b, 0);
  assert(wet > 60 && wet < grid.data.length * 0.06, `谷底水域格数 ${wet} 不合理`);
  for (let k = 0; k < mask.length; k++) if (mask[k] && !(grid.data[k] < ALPINE_WATER_M)) throw new Error('水域掩膜与水位不一致');
  // 谷底以外不应低于水位
  let outside = 0;
  for (let k = 0; k < grid.data.length; k++) if (!mask[k] && grid.data[k] < ALPINE_WATER_M) outside++;
  assert(outside === 0, `水域外有 ${outside} 格低于水位`);
});

check('喀斯特峰林：峰陡洼平，存在封闭洼地', () => {
  const { grid } = gridOf(LANDFORMS[1]);
  const N = grid.N;
  let minima = 0;
  let peaks = 0;
  for (let j = 1; j < N - 1; j++) {
    for (let i = 1; i < N - 1; i++) {
      const h = grid.data[j * N + i];
      let isMin = true;
      let isMax = true;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const v = grid.data[(j + dj) * N + i + di];
          if (v <= h) isMin = false;
          if (v >= h) isMax = false;
        }
      }
      if (isMin) minima++;
      if (isMax) peaks++;
    }
  }
  assert(peaks >= 8, `局部极大 ${peaks} 个，峰林不明显`);
  assert(minima >= 8, `局部极小 ${minima} 个，洼地不明显`);
  const s = stats(grid);
  assert(s.slopeMax > 45, `峰体最大坡度 ${s.slopeMax.toFixed(1)}°`);
});

check('喀斯特峰林（B1）：峰顶圆缓、峰坡上陡下缓、平面轮廓不是正圆', () => {
  const { grid } = gridOf(LANDFORMS[1]);
  const m = karstShape(grid);
  assert(m.measured >= 8, `可测峰体 ${m.measured} 个，过少`);
  assert(m.summitMax < 35, `峰顶 3×3 邻域最大坡度 ${m.summitMax.toFixed(2)}°，应 < 35°（≥35° 的峰体 ${m.summitOver35} 个）`);
  assert(m.halfMedian > m.footMedian, `半高处坡度中位数 ${m.halfMedian.toFixed(2)}° 应大于峰脚 ${m.footMedian.toFixed(2)}°`);
  assert(m.ratioOver12 > 0.5, `长短轴比 > 1.2 的峰体占比 ${(m.ratioOver12 * 100).toFixed(1)}%，应 > 50%`);
});

check('火山锥：中心是火口（低于口沿），锥体不对称', () => {
  const t = LANDFORMS[2];
  const { grid } = gridOf(t);
  const [cx, cy] = volcanoCenter(t.seed);
  const N = grid.N;
  let top = -Infinity;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (grid.data[j * N + i] > top) top = grid.data[j * N + i];
  const floor = grid.sample(cx, cy);
  const rim = Math.max(grid.sample(cx + VOLCANO_CRATER_R + 0.02, cy), grid.sample(cx - VOLCANO_CRATER_R - 0.02, cy));
  assert(floor < rim - 30, `火口底 ${floor.toFixed(0)} m 应低于口沿 ${rim.toFixed(0)} m`);
  const s = stats(grid);
  assert(s.slopeMax > 25 && s.slopeMax < 60, `锥体最大坡度 ${s.slopeMax.toFixed(1)}°`);
  assert(top > 700, `锥顶 ${top.toFixed(0)} m`);
  // 不对称：离中心 0.4（800 m）的一圈上，各方位的高差超过 30 m
  const m = volcanoShape(grid, t.seed);
  assert(m.ringRange > 30, `r = 0.4 一圈的高差只有 ${m.ringRange.toFixed(0)} m`);
});

check('火山锥（B2）：凹形剖面、火口缘不齐带缺口、冲沟不等距、熔岩流舌', () => {
  const t = LANDFORMS[2];
  const { grid } = gridOf(t);
  const m = volcanoShape(grid, t.seed);
  assert(m.rimRange > 50, `火口缘高程极差 ${m.rimRange.toFixed(1)} m，应 > 50 m`);
  assert(m.breachDepth >= 60 && m.breachDepth <= 100, `缺口深度 ${m.breachDepth.toFixed(1)} m，应在 60–100 m`);
  assert(m.breachWidth >= 30 && m.breachWidth <= 40, `缺口半深宽 ${m.breachWidth}°，应在 30–40°`);
  assert(m.gullies >= 14 && m.gullies <= 22, `冲沟 ${m.gullies} 条，应在 14–22 条`);
  assert(m.gapMax / m.gapMin > 1.3, `冲沟间隔 ${m.gapMin.toFixed(1)}°–${m.gapMax.toFixed(1)}°，应明显不等距`);
  assert(m.halfUpper > m.halfLower, `上半部坡度 ${m.halfUpper.toFixed(2)}° 应大于下半部 ${m.halfLower.toFixed(2)}°`);
  assert(m.upper >= 30 && m.upper <= 35, `上段坡度 ${m.upper.toFixed(2)}°，应在 30–35°`);
  assert(m.lower >= 5 && m.lower <= 10, `下段坡度 ${m.lower.toFixed(2)}°，应在 5–10°`);
  assert(m.apron >= 3 && m.apron <= 6, `锥脚外缓坡裙 ${m.apron.toFixed(2)}°，应在 3–6°`);
  assert(m.tongueAboveCrest >= 5 && m.tongueAboveCrest <= 15, `熔岩流舌高出沟间脊顶 ${m.tongueAboveCrest.toFixed(1)} m，应在 5–15 m`);
});

check('火山锥侧锥：按种子概率出现（同一批种子里有的有、有的没有），出现时鞍部位置随种子变化', () => {
  const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
  const withSide = seeds.filter((s) => volcanoLayout(s).side);
  const without = seeds.filter((s) => !volcanoLayout(s).side);
  const frac = withSide.length / seeds.length;
  assert(withSide.length > 0 && without.length > 0, `200 个种子里有侧锥 ${withSide.length} 个、没有 ${without.length} 个，应两种都有`);
  near(frac, VOLCANO_SIDE_P, 0.12, '侧锥出现比例');
  // 有侧锥的种子：量得到显著度 ≥ 60 m 的次峰，侧锥高出主锥坡面 0.25–0.35 倍主锥高度；鞍部位置记下来
  const saddles = [];
  const proms = [];
  for (const seed of withSide.slice(0, 6)) {
    const L = volcanoLayout(seed);
    const { grid } = gridOf(LANDFORMS[2], { seed });
    const m = volcanoShape(grid, seed);
    assert(m.secondary && m.secondary.prom >= 60, `种子 ${seed} 有侧锥，次峰显著度 ${m.secondary ? m.secondary.prom.toFixed(1) : 0} m，应 ≥ 60 m`);
    const sideK = m.sideRise / VOLCANO_H_M;
    assert(sideK >= 0.25 && sideK <= 0.35, `种子 ${seed} 侧锥高出主锥坡面 ${m.sideRise.toFixed(1)} m，是主锥高度的 ${sideK.toFixed(3)} 倍，应在 0.25–0.35`);
    assert(L.side.dist >= VOLCANO_SIDE_DIST[0] && L.side.dist <= VOLCANO_SIDE_DIST[1], `种子 ${seed} 侧锥离中心 ${L.side.dist.toFixed(3)} 倍底半径`);
    saddles.push(sideSaddle(grid, L).rho);
    proms.push(m.secondary.prom);
  }
  // 没有侧锥的种子：量不出显著度 ≥ 60 m 的次峰
  const quiet = [];
  for (const seed of without.slice(0, 6)) {
    const { grid } = gridOf(LANDFORMS[2], { seed });
    const m = volcanoShape(grid, seed);
    assert(!m.secondary || m.secondary.prom < 60, `种子 ${seed} 没有侧锥，却量到显著度 ${m.secondary ? m.secondary.prom.toFixed(1) : 0} m 的次峰`);
    quiet.push(m.secondary ? m.secondary.prom : 0);
  }
  // 鞍部离主锥中心的距离（占底半径）应随种子变化，不总是落在同一个位置
  const span = Math.max(...saddles) - Math.min(...saddles);
  assert(span >= 0.08, `鞍部离主锥中心的距离只在 ${Math.min(...saddles).toFixed(3)}–${Math.max(...saddles).toFixed(3)} 倍底半径之间变化，应明显拉开`);
  console.log(`     200 个种子：有侧锥 ${withSide.length} 个（${(frac * 100).toFixed(1)}%）、没有 ${without.length} 个；默认种子 ${LANDFORMS[2].seed} ${volcanoLayout(LANDFORMS[2].seed).side ? '有' : '没有'}侧锥`);
  console.log(`     有侧锥的种子 ${withSide.slice(0, 6).join('/')}：次峰显著度 ${proms.map((v) => v.toFixed(0)).join('/')} m，鞍部离主锥中心 ${saddles.map((v) => v.toFixed(3)).join('/')} 倍底半径`);
  console.log(`     没有侧锥的种子 ${without.slice(0, 6).join('/')}：量到的最大次峰显著度 ${quiet.map((v) => v.toFixed(0)).join('/')} m`);
});

check('海岸岬湾：溺谷岸线曲折（岸线长/凸包周长 > 2.2），岬角海崖陡、湾内沙滩缓，有岛屿', () => {
  const { grid } = gridOf(LANDFORMS[3]);
  const N = grid.N;
  let below = 0;
  for (let k = 0; k < grid.data.length; k++) if (grid.data[k] < 0) below++;
  const frac = below / grid.data.length;
  assert(frac > 0.3 && frac < 0.7, `海面以下占比 ${frac.toFixed(2)}`);
  const s = stats(grid);
  assert(s.slopeMax >= 45, `海崖最大坡度 ${s.slopeMax.toFixed(1)}°`);
  assert(s.min < -40, `最深 ${s.min.toFixed(0)} m`);
  // 岸线长度与凸包周长之比
  const seg = contourSegments(grid, 0);
  let len = 0;
  const pts = [];
  for (let k = 0; k < seg.length; k += 4) {
    len += Math.hypot(seg[k] - seg[k + 2], seg[k + 1] - seg[k + 3]);
    pts.push([seg[k], seg[k + 1]], [seg[k + 2], seg[k + 3]]);
  }
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const v of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], v) <= 0) lower.pop();
    lower.push(v);
  }
  const upper = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const v = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], v) <= 0) upper.pop();
    upper.push(v);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  let hullLen = 0;
  for (let i = 0; i < hull.length; i++) hullLen += Math.hypot(hull[i][0] - hull[(i + 1) % hull.length][0], hull[i][1] - hull[(i + 1) % hull.length][1]);
  const ratio = len / hullLen;
  assert(ratio > 2.2, `岸线/凸包周长 ${ratio.toFixed(3)} 应 > 2.2`);
  // 岛屿：不接图幅边界的陆地连通块
  const seen = new Uint8Array(N * N);
  let islands = 0;
  for (let k = 0; k < N * N; k++) {
    if (seen[k] || !(grid.data[k] >= 0)) continue;
    const st = [k];
    seen[k] = 1;
    let cells = 0;
    let edge = false;
    while (st.length) {
      const c = st.pop();
      cells++;
      const ci = c % N;
      const cj = (c / N) | 0;
      if (ci === 0 || cj === 0 || ci === N - 1 || cj === N - 1) edge = true;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const ni = ci + di;
          const nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
          const n = nj * N + ni;
          if (seen[n] || !(grid.data[n] >= 0)) continue;
          seen[n] = 1;
          st.push(n);
        }
      }
    }
    if (!edge && cells >= 40) islands++;
  }
  assert(islands >= 2, `岛屿数 ${islands} 应 ≥ 2`);
  // 岸线格（陆侧一格、8 邻域内有水）的坡度：外海一侧是海崖，湾内是沙滩
  const slope = grid.slopeField();
  const cliff = [];
  const beach = [];
  for (let j = 1; j < N - 1; j++) {
    for (let i = 1; i < N - 1; i++) {
      const k = j * N + i;
      if (!(grid.data[k] > 0.2)) continue;
      let shore = false;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (grid.data[k + dj * N + di] < 0) shore = true;
      if (!shore) continue;
      const [, y] = grid.toWorld(i, j);
      if (y < -0.52) cliff.push(slope[k]);
      else if (y > -0.25) beach.push(slope[k]);
    }
  }
  const pct = (arr, f) => arr.slice().sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(arr.length * f))];
  assert(cliff.length > 200 && pct(cliff, 0.5) >= 28 && pct(cliff, 0.9) >= 45, `外海一侧岸线格 ${cliff.length} 个，坡度中位 ${pct(cliff, 0.5).toFixed(1)}°、p90 ${pct(cliff, 0.9).toFixed(1)}°，应中位 ≥ 28°、p90 ≥ 45°`);
  assert(beach.length > 200 && pct(beach, 0.5) <= 6, `湾内岸线格 ${beach.length} 个，坡度中位 ${pct(beach, 0.5).toFixed(1)}°，应 ≤ 6°`);
  console.log(`  海岸实测：岸线 ${((len * WORLD.METERS_PER_UNIT) / 1000).toFixed(2)} km，凸包周长 ${((hullLen * WORLD.METERS_PER_UNIT) / 1000).toFixed(2)} km，比值 ${ratio.toFixed(3)}；岛屿 ${islands} 座；外海岸线格坡度中位 ${pct(cliff, 0.5).toFixed(1)}°/p90 ${pct(cliff, 0.9).toFixed(1)}°，湾内岸线格坡度中位 ${pct(beach, 0.5).toFixed(1)}°`);
});

check('平原河网：主河道蜿蜒 1.8–2.4、支流 2–3 条，水域占比 4%–12%，水道线密度 ≥ 1.2 km/km²，牛轭湖 2–3 个', () => {
  const { grid } = gridOf(LANDFORMS[4]);
  const N = grid.N;
  const s = stats(grid);
  assert(s.slopeMean < 4, `平均坡度 ${s.slopeMean.toFixed(2)}° 过大`);
  const mask = waterMaskBelow(grid, PLAIN_WATER_M);
  const wet = mask.reduce((a, b) => a + b, 0);
  const frac = wet / grid.data.length;
  assert(frac >= 0.04 && frac <= 0.12, `水域面积占比 ${(frac * 100).toFixed(2)}% 应在 4%–12%`);
  for (let k = 0; k < mask.length; k++) if (mask[k] && !(grid.data[k] < PLAIN_WATER_M)) throw new Error('水域掩膜与水位不一致');
  let dry = 0;
  for (let k = 0; k < grid.data.length; k++) if (!mask[k] && grid.data[k] < PLAIN_WATER_M) dry++;
  assert(dry === 0, `水域外有 ${dry} 格低于水位`);
  // 水域连通块：河网连成 1 块，牛轭湖各自成块
  const seen = new Uint8Array(N * N);
  const comps = [];
  for (let k = 0; k < N * N; k++) {
    if (seen[k] || !mask[k]) continue;
    const st = [k];
    seen[k] = 1;
    let cells = 0;
    while (st.length) {
      const c = st.pop();
      cells++;
      const ci = c % N;
      const cj = (c / N) | 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const ni = ci + di;
          const nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
          const n = nj * N + ni;
          if (seen[n] || !mask[n]) continue;
          seen[n] = 1;
          st.push(n);
        }
      }
    }
    comps.push(cells);
  }
  comps.sort((a, b) => b - a);
  const oxbows = comps.length - 1;
  assert(oxbows >= 2 && oxbows <= 3, `牛轭湖 ${oxbows} 个（独立水域连通块 ${comps.join('/')}），应为 2–3 个`);
  const L = plainLayout(LANDFORMS[4].seed);
  const km = (v) => (v * WORLD.METERS_PER_UNIT) / 1000;
  assert(L.tribs.length >= 2 && L.tribs.length <= 3, `支流 ${L.tribs.length} 条，应为 2–3 条`);
  const sin = L.stats.main.sin;
  assert(sin >= 1.8 && sin <= 2.4, `主河道蜿蜒系数 ${sin.toFixed(3)} 应在 1.8–2.4`);
  const chanKm = km(L.stats.main.len + L.stats.tribs.reduce((a, b) => a + b.len, 0) + L.stats.chute.len);
  const density = chanKm / 16;
  assert(density >= 1.2, `水道线密度 ${density.toFixed(3)} km/km² 应 ≥ 1.2`);
  console.log(`  平原实测：水域占比 ${(frac * 100).toFixed(2)}%；主河道 ${km(L.stats.main.len).toFixed(2)} km、蜿蜒 ${sin.toFixed(3)}；支流 ${L.stats.tribs.map((t) => km(t.len).toFixed(2)).join('/')} km；汊道 ${km(L.stats.chute.len).toFixed(2)} km；水道线密度 ${density.toFixed(3)} km/km²；牛轭湖 ${oxbows} 个（${comps.slice(1).join('/')} 格）`);
});

// ---------------------------------------------------------------- 丘陵梯田（B5）
// 分区取自地形规格的 classify（与 heightAt 同一个采样器）：田面 / 埂顶 / 下凹弧线 / 田坎坡脚。
function terraceCells(spec, grid) {
  const N = grid.N;
  const zone = new Uint8Array(N * N);
  const level = new Int16Array(N * N);
  const t = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const [x, y] = grid.toWorld(i, j);
      const c = spec.classify(x, y);
      zone[j * N + i] = c.zone;
      level[j * N + i] = c.level;
      t[j * N + i] = c.t;
    }
  }
  return { N, zone, level, t };
}

check('丘陵梯田（B5）：257 栅格不平滑，台阶 ≥ 8 级、每级 15–25 m（高差放大到一眼可辨）', () => {
  const { spec, grid } = gridOf(LANDFORMS[5]);
  assert(spec.N === 257 && spec.smooth === false, `梯田应为 257 栅格且不平滑，实际 ${spec.N} / ${spec.smooth}`);
  assert(TERRACE_STEP_M >= 15 && TERRACE_STEP_M <= 25, `台阶高 ${TERRACE_STEP_M} m 不在 15–25 m`);
  const { zone, level } = terraceCells(spec, grid);
  const count = new Map();
  for (let k = 0; k < zone.length; k++) if (zone[k] === TERRACE_ZONE.FIELD) count.set(level[k], (count.get(level[k]) || 0) + 1);
  // 只数有足够田面的级（格数 ≥ 全图 0.5%），排除极值处只剩几格的半级
  const major = [...count.entries()].filter(([, n]) => n >= zone.length * 0.005).map(([L]) => L).sort((a, b) => a - b);
  assert(major.length >= 8, `台阶级数 ${major.length} 少于 8`);
  assert(major.length <= 12, `台阶级数 ${major.length} 多于 12`);
  // 相邻两级的埂顶高差 = 台阶高
  const crest = (L) => {
    const v = [];
    for (let k = 0; k < zone.length; k++) if (zone[k] === TERRACE_ZONE.BUND && level[k] === L) v.push(grid.data[k]);
    v.sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  for (let n = 1; n < major.length; n++) {
    const d = crest(major[n]) - crest(major[n - 1]);
    near(d, TERRACE_STEP_M, 0.01, `第 ${major[n]} 级与第 ${major[n - 1]} 级的台阶高`);
  }
  console.log(`     级数 ${major.length}，台阶高 ${TERRACE_STEP_M} m，起伏 ${(grid.max - grid.min).toFixed(1)} m`);
  // 换种子（随机再造）后级数不漂移：缓丘按域内极值归一化，起伏固定
  const seeds = [1, 11, 23, 999, 245095];
  const counts = [];
  for (const seed of seeds) {
    const s = buildTerrain('terrace', { ...defaults(LANDFORMS[5]), seed });
    const g = makeGrid({ heightAt: s.heightAt, N: s.N, smooth: s.smooth });
    const c = terraceCells(s, g);
    const m = new Map();
    for (let k = 0; k < c.zone.length; k++) if (c.zone[k] === TERRACE_ZONE.FIELD) m.set(c.level[k], (m.get(c.level[k]) || 0) + 1);
    const n = [...m.values()].filter((v) => v >= c.zone.length * 0.005).length;
    assert(n >= 8 && n <= 12, `种子 ${seed} 的台阶级数 ${n} 不在 8–12`);
    counts.push(n);
  }
  console.log(`     换种子后的级数：${seeds.map((s, i) => `${s}→${counts[i]}`).join('，')}`);
});

check('丘陵梯田（B5）：田面坡度 < 2°，田坎坡度 > 25°', () => {
  const { spec, grid } = gridOf(LANDFORMS[5]);
  const { N, zone } = terraceCells(spec, grid);
  const slope = grid.slopeField();
  const fieldSlope = [];
  for (let k = 0; k < zone.length; k++) if (zone[k] === TERRACE_ZONE.FIELD) fieldSlope.push(slope[k]);
  fieldSlope.sort((a, b) => a - b);
  const med = fieldSlope[Math.floor(fieldSlope.length / 2)];
  assert(med < 2, `田面坡度中位数 ${med.toFixed(2)}° 不小于 2°`);
  // 田坎面：埂顶格到它的 8 邻域里低一级坡脚格之间的高差 ÷ 水平距离（斜向邻格距离乘 √2）。
  // 这是一格宽的坎面的真实坡度；坡度场用中央差分，跨 2 格，会把 1 格的坎摊平一半，所以单独报。
  // 图幅四角上埂带自己相邻两格（不同级）之间也有 10 m 落差，那不是田坎面，单独统计。
  const face = [];
  const faceField = [];
  const rimStep = [];
  for (let j = 1; j < N - 1; j++) {
    for (let i = 1; i < N - 1; i++) {
      const k = j * N + i;
      if (zone[k] !== TERRACE_ZONE.BUND) continue;
      let best = 0;
      let bestAny = 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const n = (j + dj) * N + i + di;
          const d = (grid.data[k] - grid.data[n]) / (grid.cellM * (di && dj ? Math.SQRT2 : 1));
          if (d > bestAny) bestAny = d;
          if (zone[n] === TERRACE_ZONE.FOOT && d > best) best = d;
        }
      }
      if (best > 0.2) {
        face.push(Math.atan(best) * 180 / Math.PI);
        faceField.push(slope[k]);
      } else if (bestAny > 0.2) rimStep.push(Math.atan(bestAny) * 180 / Math.PI);
    }
  }
  face.sort((a, b) => a - b);
  faceField.sort((a, b) => a - b);
  rimStep.sort((a, b) => a - b);
  const fmed = face[Math.floor(face.length / 2)];
  const fmin = face[0];
  assert(fmed > 25, `田坎坡度中位数 ${fmed.toFixed(1)}° 不大于 25°`);
  assert(fmin > 25, `田坎坡度最小值 ${fmin.toFixed(1)}° 不大于 25°`);
  console.log(`     田面坡度中位 ${med.toFixed(2)}°（${fieldSlope.length} 格）；田坎面坡度 最小 ${fmin.toFixed(1)}° / 中位 ${fmed.toFixed(1)}°（${face.length} 格），坡度场（中央差分）读数中位 ${faceField[Math.floor(faceField.length / 2)].toFixed(1)}°；图幅边缘埂带自身的台阶 ${rimStep.length} 格，最小 ${rimStep.length ? rimStep[0].toFixed(1) : '—'}°`);
});

check('丘陵梯田（B5）：埂顶是每圈最高点，埂顶到田面是下凹弧线，田面中心再低 0.1–0.2 m', () => {
  const { spec, grid } = gridOf(LANDFORMS[5]);
  const { zone, level, t } = terraceCells(spec, grid);
  assert(TERRACE_ARC_M >= 0.2 && TERRACE_ARC_M <= 0.3, `弧深 ${TERRACE_ARC_M.toFixed(3)} m 不在 0.2–0.3 m`);
  assert(TERRACE.BUND_M >= 0.4 && TERRACE.BUND_M <= 0.6, `埂顶高出田面 ${TERRACE.BUND_M} m 不在 0.4–0.6 m`);
  const levels = [...new Set(level)].sort((a, b) => a - b);
  const med = (v) => {
    v.sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const diffs = [];
  for (const L of levels) {
    const bund = [];
    const center = [];
    const field = [];
    let top = -Infinity;
    for (let k = 0; k < zone.length; k++) {
      if (level[k] !== L) continue;
      const h = grid.data[k];
      if (h > top) top = h;
      if (zone[k] === TERRACE_ZONE.BUND) bund.push(h);
      else if (zone[k] === TERRACE_ZONE.FIELD) {
        field.push(h);
        if (Math.abs(t[k] - 0.5) < 0.12) center.push(h);
      }
    }
    if (!bund.length || !center.length) continue;
    assert(Math.abs(top - med(bund)) < 1e-3, `第 ${L} 级最高点不在埂顶`);
    const d = med(bund) - med(center);
    assert(d >= 0.4 && d <= 0.8, `第 ${L} 级埂顶与田面中心高差 ${d.toFixed(3)} m 不在 0.4–0.8 m`);
    near(med(bund) - Math.max(...field), TERRACE.BUND_M, 0.02, `第 ${L} 级埂顶高出田面边缘`);
    near(med(bund) - med(center), TERRACE.BUND_M + TERRACE.DISH_M, 0.02, `第 ${L} 级埂顶高出田面中心`);
    diffs.push(d);
  }
  assert(diffs.length >= 8, `只量到 ${diffs.length} 级`);
  // 弧线单调下降且低于弦（凹）：取弧线格点的 (进度, 相对埂顶的高差)，在进度 0.5 处低于弦
  const arcH = [];
  for (let k = 0; k < zone.length; k++) {
    if (zone[k] !== TERRACE_ZONE.ARC) continue;
    const chord = TERRACE.BUND_M * (1 - t[k]);
    arcH.push(chord - (grid.data[k] - (TERRACE.BASE_M + level[k] * TERRACE.STEP_M)));
  }
  arcH.sort((a, b) => a - b);
  const sag = arcH[Math.floor(arcH.length / 2)];
  assert(sag > 0.02, `弧线没有低于弦（中位下垂 ${sag.toFixed(3)} m）`);
  console.log(`     埂顶高出田面边缘 ${TERRACE.BUND_M} m，弧深 ${TERRACE_ARC_M.toFixed(3)} m，田面中心再低 ${TERRACE.DISH_M} m；埂顶−田面中心 ${diffs.map((d) => d.toFixed(2)).join(' / ')} m`);
});

check('丘陵梯田（B5）：水域内核里 cap > 0 的格点占比 > 60%（全图与每级田面），注 0.15 m 泡田水后田面水深 0.1–0.2 m', () => {
  const { spec, grid } = gridOf(LANDFORMS[5]);
  const { zone, level } = terraceCells(spec, grid);
  const total = zone.length;
  initWater(grid, { mask: null, level: 0 });
  const cap = water.cap;
  let capPos = 0;
  for (let k = 0; k < total; k++) if (cap[k] > 0) capPos++;
  const frac = capPos / total;
  assert(frac > 0.6, `cap > 0 的格点占比 ${(frac * 100).toFixed(1)}% 不大于 60%`);
  // 每级田面里 cap > 0 的占比
  const lv = new Map();
  for (let k = 0; k < total; k++) {
    if (zone[k] !== TERRACE_ZONE.FIELD) continue;
    const e = lv.get(level[k]) || { field: 0, wet: 0 };
    e.field++;
    if (cap[k] > 0) e.wet++;
    lv.set(level[k], e);
  }
  const major = [...lv.entries()].filter(([, e]) => e.field >= total * 0.005);
  assert(major.length >= 8, `有田面的级数 ${major.length} 少于 8`);
  let worst = 1;
  for (const [, e] of major) worst = Math.min(worst, e.wet / e.field);
  assert(worst > 0.6, `有田面的级里 cap > 0 占比最低 ${(worst * 100).toFixed(1)}% 不大于 60%`);
  // 田埂与田坎面不蓄水：埂顶格 cap = 0
  for (let k = 0; k < total; k++) if (zone[k] === TERRACE_ZONE.BUND) assert(!(cap[k] > 0), '埂顶不应蓄水');
  // 泡田水：注 0.15 m 后田面水深应在 0.1–0.2 m
  fillTo(grid, 0.15);
  const st = waterStats(grid);
  let sum = 0;
  let n = 0;
  let dmin = Infinity;
  let dmax = 0;
  for (let k = 0; k < total; k++) {
    if (zone[k] !== TERRACE_ZONE.FIELD) continue;
    const d = water.surface[k] - grid.data[k];
    sum += d;
    n++;
    if (d < dmin) dmin = d;
    if (d > dmax) dmax = d;
  }
  const mean = sum / n;
  assert(mean >= 0.1 && mean <= 0.2, `田面平均水深 ${mean.toFixed(3)} m 不在 0.1–0.2 m`);
  assert(dmin >= 0.1 - 1e-6 && dmax <= 0.2 + 1e-6, `田面水深范围 ${dmin.toFixed(3)}–${dmax.toFixed(3)} m 不在 0.1–0.2 m`);
  // 再注一次不叠加
  const before = st.volume;
  const added = fillTo(grid, 0.15);
  assert(added === 0, `重复注泡田水不应叠加（新增 ${added} m³）`);
  near(waterStats(grid).volume, before, 1e-3, '重复注水后蓄水量');
  console.log(`     cap > 0 占比 ${(frac * 100).toFixed(1)}%（全图），每级田面最低 ${(worst * 100).toFixed(1)}%；注 0.15 m 后有水 ${st.wetCells} 格，田面水深 ${dmin.toFixed(3)}–${dmax.toFixed(3)} m（平均 ${mean.toFixed(3)}），蓄水量 ${st.volume.toFixed(0)} m³`);
});

check('其余地貌初始无水', () => {
  for (const id of ['karst', 'volcano', 'coast', 'terrace', 'dune']) {
    const spec = buildTerrain(id, { seed: 1, heightScale: 1, detail: 1 });
    assert(spec.waterLevel === null, `${id} 不应有初始水域`);
    assert(waterMaskBelow(null, spec.waterLevel) === null, '无水时应返回空掩膜');
  }
});

// ---------------------------------------------------------------- 沙丘
check('沙丘：背风坡水平跨度 Ll = A/tan32° ≥ 2 个栅格', () => {
  const { spec, grid } = gridOf(LANDFORMS[6]);
  const cell = grid.cellM; // 沙丘地貌的单格间距按每单位米数算
  assert(cell < 5, `沙丘单格间距 ${cell.toFixed(2)} m 应小于 5 m`);
  for (const A of [DUNE.A_MIN, DUNE.A_DEFAULT, DUNE.A_MAX]) {
    const ll = leeSpan(A);
    assert(ll / cell >= 2, `A=${A} m 时 Ll=${ll.toFixed(1)} m = ${(ll / cell).toFixed(2)} 格`);
    near(ll, A / Math.tan((32 * Math.PI) / 180), 1e-9, 'Ll 公式');
    near(windSpan(A), A / Math.tan((12 * Math.PI) / 180), 1e-9, 'Lw 公式');
  }
  // 丘心间距 = 1000 ÷ k（默认 278 m），域宽 4000 ÷ k，恒为 4×4 = 16 个丘心
  near(duneSpacingM(DUNE.SHOW_DEFAULT, DUNE.A_DEFAULT), 277.78, 0.01, '丘心间距');
  near((2 * spec.metersPerUnit) / duneSpacingM(DUNE.SHOW_DEFAULT, DUNE.A_DEFAULT), 4, 1e-9, '每边丘心数');
  // 显示高度上限 150 m、实际丘高默认 25 m 时显示比例上限为 6
  near(duneScale(DUNE.SHOW_MAX, DUNE.A_DEFAULT), 6, 1e-9, '显示比例上限');
  near(duneMetersPerUnit(DUNE.SHOW_DEFAULT, DUNE.A_DEFAULT), 2000 / 3.6, 1e-9, '每单位米数');
});

check('沙丘：丘高 20–30 m，沙床起伏 ≤ ±2 m，细节噪声 ≤ 0.15A', () => {
  const A = DUNE.A_DEFAULT;
  for (const kind of DUNE_KINDS) {
    const { grid } = gridOf(LANDFORMS[6], { duneKind: kind.id });
    const s = stats(grid);
    assert(s.max - DUNE.BED_M <= DUNE.A_MAX + 2 + 0.15 * A + 0.5, `${kind.id} 最高超出丘高上限：${(s.max - DUNE.BED_M).toFixed(1)} m`);
    assert(s.min >= DUNE.BED_M - 2 - 0.06 * A - 0.2, `${kind.id} 沙床低于基准 ${(DUNE.BED_M - s.min).toFixed(1)} m`);
    assert(s.max - DUNE.BED_M >= 15, `${kind.id} 丘高 ${(s.max - DUNE.BED_M).toFixed(1)} m 过低`);
  }
});

// 沿风向穿过沙脊顶的剖面：在垂直风向 ±20 m 的带内取平均压掉细节噪声，
// 再分别对迎风段 [−0.9Lw, −0.1Lw] 与背风段 [0.15Ll, 0.85Ll] 做线性回归求坡度。
function crestSlopes(grid, windDeg, A, bandM = 20) {
  const th = (windDeg * Math.PI) / 180;
  const wx = Math.cos(th);
  const wy = Math.sin(th);
  const nx = -wy;
  const ny = wx;
  const N = grid.N;
  let best = -Infinity;
  let bx = 0;
  let by = 0;
  for (let j = 2; j < N - 2; j++) {
    for (let i = 2; i < N - 2; i++) {
      const h = grid.data[j * N + i];
      if (h > best) {
        best = h;
        [bx, by] = grid.toWorld(i, j);
      }
    }
  }
  const band = (s, t) => {
    let sum = 0;
    let n = 0;
    const stepM = bandM / 4;
    const mpu = grid.metersPerUnit;
    for (let k = -4; k <= 4; k++) {
      const d = (k * stepM) / mpu;
      sum += grid.sample(bx + wx * (s / mpu) + nx * d, by + wy * (s / mpu) + ny * d);
      n++;
    }
    return sum / n;
  };
  // 沙脊顶位置：以 1 m 步长找带内平均最高的点
  let crest = 0;
  let crestH = -Infinity;
  for (let s = -60; s <= 60; s += 1) {
    const v = band(s, 0);
    if (v > crestH) {
      crestH = v;
      crest = s;
    }
  }
  const Lw = windSpan(A);
  const Ll = leeSpan(A);
  const fit = (s0, s1) => {
    let n = 0;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let sxy = 0;
    for (let s = s0; s <= s1; s += 2) {
      const v = band(crest + s, 0);
      n++;
      sx += s;
      sy += v;
      sxx += s * s;
      sxy += s * v;
    }
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return (Math.atan(Math.abs(slope)) * 180) / Math.PI;
  };
  return { crest: crestH, windwardDeg: fit(-0.9 * Lw, -0.1 * Lw), leeDeg: fit(0.15 * Ll, 0.85 * Ll) };
}

check('沙丘：背风坡明显陡于迎风坡（≈32° 滑落面没被抹平）', () => {
  for (const kind of ['barchan', 'transverse']) {
    const { grid } = gridOf(LANDFORMS[6], { duneKind: kind });
    const p = crestSlopes(grid, 0, DUNE.A_DEFAULT);
    assert(p.leeDeg > 24, `${kind} 背风坡 ${p.leeDeg.toFixed(1)}° 不够陡`);
    assert(p.windwardDeg < 16, `${kind} 迎风坡 ${p.windwardDeg.toFixed(1)}° 不够缓`);
    assert(p.leeDeg > p.windwardDeg * 1.8, `${kind} 背风/迎风坡度比 ${(p.leeDeg / p.windwardDeg).toFixed(2)}`);
  }
  // 新月形：背风坡应接近 32°，迎风坡在 10–15° 量级（单丘的翼部会拉低带内平均，带宽取 ±8 m）
  const b = crestSlopes(gridOf(LANDFORMS[6], { duneKind: 'barchan' }).grid, 0, DUNE.A_DEFAULT, 8);
  assert(b.leeDeg > 27 && b.leeDeg < 36, `新月形背风坡 ${b.leeDeg.toFixed(1)}°`);
});

// 新月形沙丘的连通块（高出沙床 4 m，8 邻域）：每个块给格数、质心（米）与脊顶净高（米）。
function duneComponents(grid) {
  const N = grid.N;
  const seen = new Uint8Array(N * N);
  const out = [];
  for (let k = 0; k < N * N; k++) {
    if (seen[k] || grid.data[k] - DUNE.BED_M < 4) continue;
    const stack = [k];
    seen[k] = 1;
    let cells = 0;
    let sx = 0;
    let sy = 0;
    let top = 0;
    while (stack.length) {
      const c = stack.pop();
      const ci = c % N;
      const cj = (c / N) | 0;
      const h = grid.data[c] - DUNE.BED_M;
      cells++;
      sx += ci;
      sy += cj;
      if (h > top) top = h;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const ni = ci + di;
          const nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
          const n = nj * N + ni;
          if (seen[n] || grid.data[n] - DUNE.BED_M < 4) continue;
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    out.push({ cells, x: (sx / cells) * grid.cellM, y: (sy / cells) * grid.cellM, top });
  }
  return out;
}

check('沙丘：3 子型形态可分（横向脊垂直风向、纵向垄平行风向、新月形离散）', () => {
  const g = (kind, windDeg = 0) => gridOf(LANDFORMS[6], { duneKind: kind, windDeg }).grid;
  // 走向：逐个沙丘体（高出沙床 4 m、不少于 20 格的连通块）在风向坐标系里的主轴角，按格数加权平均。
  // 0° = 平行风向，±90° = 垂直风向；主轴是无向量，按 2θ 取平均。
  const axisDeg = (grid, windDeg) => {
    const th = (windDeg * Math.PI) / 180;
    const wx = Math.cos(th);
    const wy = Math.sin(th);
    const N = grid.N;
    const seen = new Uint8Array(N * N);
    let c = 0;
    let s = 0;
    let w = 0;
    for (let k = 0; k < N * N; k++) {
      if (seen[k] || grid.data[k] - DUNE.BED_M < 4) continue;
      const stack = [k];
      seen[k] = 1;
      const pts = [];
      while (stack.length) {
        const cell = stack.pop();
        const ci = cell % N;
        const cj = (cell / N) | 0;
        const [x, y] = grid.toWorld(ci, cj);
        const X = x * grid.metersPerUnit;
        const Y = y * grid.metersPerUnit;
        pts.push([X * wx + Y * wy, -X * wy + Y * wx]);
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const ni = ci + di;
            const nj = cj + dj;
            if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
            const n = nj * N + ni;
            if (seen[n] || grid.data[n] - DUNE.BED_M < 4) continue;
            seen[n] = 1;
            stack.push(n);
          }
        }
      }
      if (pts.length < 20) continue;
      let ms = 0;
      let mu = 0;
      for (const [a, b] of pts) {
        ms += a;
        mu += b;
      }
      ms /= pts.length;
      mu /= pts.length;
      let ss = 0;
      let su = 0;
      let uu = 0;
      for (const [a, b] of pts) {
        ss += (a - ms) * (a - ms);
        su += (a - ms) * (b - mu);
        uu += (b - mu) * (b - mu);
      }
      const ang = 0.5 * Math.atan2(2 * su, ss - uu);
      c += pts.length * Math.cos(2 * ang);
      s += pts.length * Math.sin(2 * ang);
      w += pts.length;
    }
    return ((0.5 * Math.atan2(s, c)) * 180) / Math.PI;
  };
  // 横向沙丘链：沙丘体的主轴垂直风向
  const trA = axisDeg(g('transverse'), 0);
  assert(Math.abs(trA) > 70, `横向沙丘链的主轴应垂直风向（±90°），实测 ${trA.toFixed(1)}°`);
  // 纵向沙垄：主轴平行风向
  const loA = axisDeg(g('longitudinal'), 0);
  assert(Math.abs(loA) < 25, `纵向沙垄的主轴应平行风向（0°），实测 ${loA.toFixed(1)}°`);
  // 新月形：离散单丘 → 沙丘占地很小、彼此分开；数一数有多少个独立的沙丘
  const ba = g('barchan');
  const comps = duneComponents(ba);
  const dunes = comps.length;
  const duneCells = comps.reduce((a, c) => a + c.cells, 0);
  assert(dunes <= 16, `新月形沙丘 ${dunes} 个，超过 16 个`);
  assert(dunes >= DUNE.MIN_COUNT - 1, `新月形沙丘只有 ${dunes} 个，丘心应有 ${DUNE.MIN_COUNT}–${DUNE.MAX_COUNT} 个`);
  assert(duneCells / (ba.N * ba.N) < 0.15, `新月形沙丘占地 ${((duneCells / (ba.N * ba.N)) * 100).toFixed(1)}% 过大，应是丘间留平地的离散单丘`);
  console.log(`     新月形沙丘 ${dunes} 个，占地 ${((duneCells / (ba.N * ba.N)) * 100).toFixed(1)}%；横向沙丘链主轴 ${trA.toFixed(1)}°、纵向沙垄主轴 ${loA.toFixed(1)}°（相对风向）`);
  // 改风向 90°：横向沙丘链的走向跟着转（相对风向仍是垂直；换算到图上是从沿 y 转到沿 x）
  const tr90 = axisDeg(g('transverse', 90), 90);
  assert(Math.abs(tr90) > 70, `风向转 90° 后横向沙丘链的主轴仍应垂直风向，实测 ${tr90.toFixed(1)}°`);
  const lo90 = axisDeg(g('longitudinal', 90), 90);
  assert(Math.abs(lo90) < 25, `风向转 90° 后纵向沙垄的主轴仍应平行风向，实测 ${lo90.toFixed(1)}°`);
});

check('沙丘：新月形丘心按种子取舍（6–11 个，不超过 16），位置打散、尺寸有变化，不排成整齐的阵列', () => {
  const seeds = [LANDFORMS[6].seed, 1, 7, 11, 23, 42, 99, 123, 200, 314];
  const counts = [];
  const offsets = [];
  const sizeSpread = [];
  const occupied = [];
  const P = duneSpacingM(DUNE.SHOW_DEFAULT, DUNE.A_DEFAULT);
  for (const seed of seeds) {
    const { grid } = gridOf(LANDFORMS[6], { seed });
    const comps = duneComponents(grid);
    assert(comps.length <= 16, `种子 ${seed} 沙丘 ${comps.length} 个，超过 16 个`);
    assert(comps.length >= DUNE.MIN_COUNT - 1, `种子 ${seed} 沙丘只有 ${comps.length} 个`);
    counts.push(comps.length);
    // 占用的格点：丘心落在 4×4 格点的哪一格（整齐的阵列 16 格全满）
    const cells = new Set(comps.map((c) => `${Math.floor(c.x / P)},${Math.floor(c.y / P)}`));
    occupied.push(cells.size);
    // 丘心离所在格点中心的距离（占格距的比例）：整齐的阵列里丘心就在格点中心，偏差接近 0
    const off = comps.map((c) => Math.hypot(c.x / P - Math.floor(c.x / P) - 0.5, c.y / P - Math.floor(c.y / P) - 0.5));
    offsets.push(off.reduce((a, b) => a + b, 0) / off.length);
    // 脊顶净高：单丘尺寸有变化
    const tops = comps.map((c) => c.top);
    sizeSpread.push((Math.max(...tops) - Math.min(...tops)) / Math.max(...tops));
  }
  assert(Math.max(...counts) - Math.min(...counts) >= 2, `各籽的沙丘个数 ${counts.join('/')} 应随种子变化`);
  assert(Math.max(...occupied) <= DUNE.MAX_COUNT + 1, `占用的格点数 ${occupied.join('/')}：满 16 格就是整齐的阵列，应留出空格点`);
  assert(Math.min(...offsets) > 0.08, `丘心离格点中心的平均距离 ${offsets.map((v) => v.toFixed(3)).join('/')} 倍格距过小，位置没有抖动`);
  assert(Math.min(...sizeSpread) > 0.05, `脊顶净高的相对极差 ${sizeSpread.map((v) => v.toFixed(2)).join('/')} 过小，尺寸没有变化`);
  console.log(`     种子 ${seeds.join('/')}：沙丘 ${counts.join('/')} 个，占用格点 ${occupied.join('/')} 个；丘心离格点中心 ${offsets.map((v) => v.toFixed(3)).join('/')} 倍格距；脊顶净高相对极差 ${sizeSpread.map((v) => v.toFixed(2)).join('/')}`);
});

// 占地判据（原「覆盖率」一项）：原先用「占地不超过 25%」，阈值贴着实测值——固定 10 个种子里纵向沙垄最高 22.1%，
// 150 个种子扫一遍最高 24.2%；模块侧把段数上限放到 16 并全取时，10 个种子里最高 31.9% / 37.7%，这条断言直接翻，
// 而这些情形里沙丘仍然是一段段分开的、丘间留有平地。
// 现在按文案里那条口径本身来判（不再整幅铺满、段与段之间留出平坦的丘间地）：
//   总占地 ≤ 40%、单个沙丘体占地 ≤ 15%（整幅铺满的旧写法实测 45.5–64.9%，全图连成一片）。
//   实测余量：现值 22.1% / 4.5%（10 个种子），24.2% / 7.7%（150 个种子），段数上限放到 16 并全取时 37.7% / 5.2%。
const DUNE_AREA_MAX_PCT = 40;
const DUNE_SINGLE_MAX_PCT = 15;
check('沙丘：横向沙丘链与纵向沙垄的段数不超过 16；不整幅铺满（总占地 ≤ 40%、单段占地 ≤ 15%，10 个种子）', () => {
  const seeds = [LANDFORMS[6].seed, 1, 7, 11, 23, 42, 99, 123, 200, 314];
  for (const kind of ['transverse', 'longitudinal']) {
    const counts = [];
    const areas = [];
    const singles = [];
    for (const seed of seeds) {
      const { grid } = gridOf(LANDFORMS[6], { duneKind: kind, seed });
      const comps = duneComponents(grid);
      const cells = comps.reduce((a, c) => a + c.cells, 0);
      const total = grid.N * grid.N;
      counts.push(comps.length);
      areas.push((cells / total) * 100);
      singles.push((Math.max(...comps.map((c) => c.cells)) / total) * 100);
      assert(comps.length <= 16, `${kind} 种子 ${seed} 有 ${comps.length} 段，超过 16`);
      assert(comps.length >= DUNE.CHAIN_MIN_COUNT - 1, `${kind} 种子 ${seed} 只有 ${comps.length} 段，应有 ${DUNE.CHAIN_MIN_COUNT}–${DUNE.CHAIN_MAX_COUNT} 段`);
      assert(comps.every((c) => c.top <= DUNE.A_DEFAULT + 2 + 0.15 * DUNE.A_DEFAULT + 0.5), `${kind} 种子 ${seed} 有段高超过丘高上限`);
    }
    assert(Math.max(...areas) <= DUNE_AREA_MAX_PCT, `${kind} 占地 ${areas.map((v) => v.toFixed(1)).join('/')}% 超过 ${DUNE_AREA_MAX_PCT}%，等于整幅铺满`);
    assert(Math.max(...singles) <= DUNE_SINGLE_MAX_PCT, `${kind} 单段占地 ${singles.map((v) => v.toFixed(1)).join('/')}% 超过 ${DUNE_SINGLE_MAX_PCT}%，段与段之间没有丘间地`);
    console.log(
      `     ${kind === 'transverse' ? '横向沙丘链' : '纵向沙垄'} 种子 ${seeds.join('/')}：段数 ${counts.join('/')}，占地 ${areas.map((v) => v.toFixed(1)).join('/')}%，单段最大 ${singles.map((v) => v.toFixed(1)).join('/')}%`,
    );
  }
  // 风向滑块改变走向：转 90° 后段数与占地仍在同一范围内
  for (const kind of ['transverse', 'longitudinal']) {
    const { grid } = gridOf(LANDFORMS[6], { duneKind: kind, windDeg: 90 });
    const comps = duneComponents(grid);
    const total = grid.N * grid.N;
    const area = (comps.reduce((a, c) => a + c.cells, 0) / total) * 100;
    const single = (Math.max(...comps.map((c) => c.cells)) / total) * 100;
    assert(comps.length <= 16 && comps.length >= DUNE.CHAIN_MIN_COUNT - 1, `${kind} 风向 90° 时 ${comps.length} 段`);
    assert(area <= DUNE_AREA_MAX_PCT, `${kind} 风向 90° 时占地 ${area.toFixed(1)}% 超过 ${DUNE_AREA_MAX_PCT}%`);
    assert(single <= DUNE_SINGLE_MAX_PCT, `${kind} 风向 90° 时单段占地 ${single.toFixed(1)}% 超过 ${DUNE_SINGLE_MAX_PCT}%`);
  }
});

// ---------------------------------------------------------------- 部位预设与标注
check('部位预设：鞍部低于两峰、陡崖有 60° 以上坡面、盆地中心低于四周', () => {
  const sad = gridOf(PART_PRESETS[4]).grid;
  const p1 = sad.sample(-0.42, 0);
  const p2 = sad.sample(0.42, 0);
  const mid = sad.sample(0, 0);
  assert(mid < p1 - 80 && mid < p2 - 80, `鞍部 ${mid.toFixed(0)} m 应明显低于两峰 ${p1.toFixed(0)} / ${p2.toFixed(0)} m`);
  const cliff = gridOf(PART_PRESETS[5]).grid;
  const s = stats(cliff);
  assert(s.slopeMax >= 60, `陡崖最大坡度 ${s.slopeMax.toFixed(1)}°`);
  const basin = gridOf(PART_PRESETS[6]).grid;
  const c = basin.sample(0, 0);
  const rim = basin.sample(0.9, 0);
  assert(c < rim - 150, `盆地中心 ${c.toFixed(0)} m 应低于边缘 ${rim.toFixed(0)} m`);
});

check('部位标注：预设按锚点出 6 类标签，其余地貌按栅格检测；每类最多 1 个', () => {
  for (const t of PART_PRESETS) {
    const { spec, grid } = gridOf(t);
    const labels = partLabelsFor(t.id, grid, spec);
    assert(labels.length >= 1, `${t.id} 没有标注`);
    for (const l of labels) {
      assert(l.text.startsWith(l.kind) && / m$/.test(l.text), `标注文字格式 ${l.text}`);
      assert(Math.abs(l.x) <= 1 && Math.abs(l.y) <= 1, '标注出域');
    }
  }
  const mixed = gridOf(PART_PRESETS[0]);
  const kinds = new Set(partLabelsFor('part-mixed', mixed.grid, mixed.spec).map((l) => l.kind));
  for (const k of ['山顶', '山脊', '山谷', '鞍部', '陡崖', '盆地']) assert(kinds.has(k), `复合地形缺 ${k} 标注`);
  const alp = gridOf(LANDFORMS[0]);
  const found = detectParts(alp.grid);
  const k2 = new Set(found.map((l) => l.kind));
  assert(k2.has('山顶') && k2.has('山谷'), `高山峡谷检测到 ${[...k2].join('、')}`);
  const dune = gridOf(LANDFORMS[6]);
  assert(partLabelsFor('dune', dune.grid, dune.spec).length === 0, '沙丘不标部位');
  // 每类最多 1 个：预设（按锚点）与栅格检测两条路都要成立
  for (const t of ALL) {
    const { spec, grid } = gridOf(t);
    const count = {};
    for (const l of partLabelsFor(t.id, grid, spec)) count[l.kind] = (count[l.kind] || 0) + 1;
    for (const [kind, n] of Object.entries(count)) assert(n <= 1, `${t.name} 的「${kind}」标了 ${n} 个，应最多 1 个`);
  }
});

// ---------------------------------------------------------------- 部位标注逐个核对
// 独立于检测代码的测量：在两遍 3×3 高斯平滑后的高程上按 0.5° 一步扫 720 个方位，
// 量每个方位在 200 m / 600 m / 900 m 内的最大升高与最大下降，再按种类判标注位置与地形特征是否一致：
//   山顶 = 200 m 内四周都不升高，且比 440 m 环上的平均高出 ≥ P；
//   盆地 = 900 m 内各方位都升高 ≥ D/2 − TOL，且比 900 m 环上的平均低 ≥ P；
//   山谷 = 有一对方位两侧都升高 ≥ D，且最平的方向 200 m 内升高 < D（不封闭）；
//   山脊 = 有一对方位两侧都下降 ≥ D，脊线方向至少一侧不下降（不是山顶），且比 440 m 环上的平均高出 ≥ D；
//   鞍部 = 脊线方向两侧 600 m 内都升高 ≥ D，垂直方向两侧 200 m 内都下降 ≥ TOL；
//   陡崖 = 原栅格坡度 ≥ 60°，沿坡向上下各约 190 m 与 280 m 处的坡度平均都 ≤ 45°。
// P = max(30, 0.12 × 起伏)，D = max(15, 0.05 × 起伏)，TOL = max(2, 0.005 × 起伏)。设 PART_TABLE=1 时打印逐个标注的核对表。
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

const PART_FINE = 720;
function partMeasure(grid, lab, sm) {
  const N = grid.N;
  const step = 2 / (N - 1);
  const H = (x, y) => {
    let fx = (x + 1) * 0.5 * (N - 1);
    let fy = (y + 1) * 0.5 * (N - 1);
    fx = Math.min(N - 1, Math.max(0, fx));
    fy = Math.min(N - 1, Math.max(0, fy));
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
  const h = H(lab.x, lab.y);
  const relief = Math.max(1, grid.max - grid.min);
  const kNear = Math.round(0.1 / step);
  const kMid = Math.round(0.3 / step);
  const kFar = Math.round(0.45 / step);
  const riseNear = new Float64Array(PART_FINE);
  const dropNear = new Float64Array(PART_FINE);
  const riseMid = new Float64Array(PART_FINE);
  const riseFar = new Float64Array(PART_FINE);
  for (let a = 0; a < PART_FINE; a++) {
    const th = (a / PART_FINE) * Math.PI * 2;
    const ux = Math.cos(th);
    const uy = Math.sin(th);
    let rn = -Infinity;
    let dn = -Infinity;
    let rm = -Infinity;
    let rf = -Infinity;
    for (let k = 1; k <= kFar; k++) {
      const d = k * step;
      const v = H(lab.x + ux * d, lab.y + uy * d) - h;
      if (k <= kNear) {
        if (v > rn) rn = v;
        if (-v > dn) dn = -v;
      }
      if (k <= kMid && v > rm) rm = v;
      if (v > rf) rf = v;
    }
    riseNear[a] = rn;
    dropNear[a] = dn;
    riseMid[a] = rm;
    riseFar[a] = rf;
  }
  const half = PART_FINE / 2;
  const q = PART_FINE / 4;
  let acrossRise = -Infinity;
  let acrossDrop = -Infinity;
  let acrossMid = -Infinity;
  let aiRise = 0;
  let aiDrop = 0;
  let aiMid = 0;
  for (let a = 0; a < half; a++) {
    const r = Math.min(riseNear[a], riseNear[a + half]);
    if (r > acrossRise) {
      acrossRise = r;
      aiRise = a;
    }
    const d = Math.min(dropNear[a], dropNear[a + half]);
    if (d > acrossDrop) {
      acrossDrop = d;
      aiDrop = a;
    }
    const m = Math.min(riseMid[a], riseMid[a + half]);
    if (m > acrossMid) {
      acrossMid = m;
      aiMid = a;
    }
  }
  const ringAt = (r) => {
    let s = 0;
    for (let a = 0; a < 16; a++) s += H(lab.x + r * Math.cos((a * Math.PI) / 8), lab.y + r * Math.sin((a * Math.PI) / 8));
    return s / 16;
  };
  const clampI = (v) => Math.min(N - 1, Math.max(0, v));
  const i = clampI(Math.round((lab.x + 1) / step));
  const j = clampI(Math.round((lab.y + 1) / step));
  const raw = (ii, jj) => grid.data[clampI(jj) * N + clampI(ii)];
  const gx = (raw(i + 1, j) - raw(i - 1, j)) / (2 * grid.cellM);
  const gy = (raw(i, j + 1) - raw(i, j - 1)) / (2 * grid.cellM);
  const g = Math.hypot(gx, gy) || 1;
  const sl = (d) => grid.slopeDeg(clampI(Math.round(i + (gx / g) * d)), clampI(Math.round(j + (gy / g) * d)));
  const rc = Math.max(4, Math.round(0.09 / step));
  return {
    relief,
    acrossRise,
    openNear: Math.min(...riseNear),
    acrossDrop,
    crestDropMin: Math.min(dropNear[(aiDrop + q) % PART_FINE], dropNear[(aiDrop + 3 * q) % PART_FINE]),
    acrossMid,
    saddleCrossDrop: Math.min(dropNear[(aiMid + q) % PART_FINE], dropNear[(aiMid + 3 * q) % PART_FINE]),
    summitLike: Math.max(...riseNear),
    closedFar: Math.min(...riseFar),
    prom: h - ringAt(0.22),
    prom900: h - ringAt(0.45),
    slope: grid.slopeDeg(i, j),
    up: (sl(rc) + sl(rc * 1.5)) / 2,
    dn: (sl(-rc) + sl(-rc * 1.5)) / 2,
    axisRiseMin: Math.min(riseNear[(aiRise + q) % PART_FINE], riseNear[(aiRise + 3 * q) % PART_FINE]),
  };
}

function partJudge(m) {
  const relief = m.relief;
  const P = Math.max(30, 0.12 * relief);
  const D = Math.max(15, 0.05 * relief);
  const TOL = Math.max(2, 0.005 * relief);
  switch (m.kind) {
    case '山顶':
      return { ok: m.summitLike <= TOL && m.prom >= P, why: `四周 200 m 内最大升高 ${m.summitLike.toFixed(0)}（≤ ${TOL.toFixed(0)}），高出 440 m 环平均 ${m.prom.toFixed(0)}（≥ ${P.toFixed(0)}）` };
    case '盆地':
      return { ok: m.closedFar >= D / 2 - TOL && -m.prom900 >= P, why: `各方位 900 m 内最小升高 ${m.closedFar.toFixed(0)}（≥ ${(D / 2 - TOL).toFixed(0)}），低于 900 m 环平均 ${(-m.prom900).toFixed(0)}（≥ ${P.toFixed(0)}）` };
    case '山谷':
      return { ok: m.acrossRise >= D && m.openNear < D, why: `两侧升高 ${m.acrossRise.toFixed(0)}（≥ ${D.toFixed(0)}），最平方向 200 m 内升高 ${m.openNear.toFixed(0)}（< ${D.toFixed(0)}）` };
    case '山脊':
      return {
        ok: m.acrossDrop >= D && m.crestDropMin <= 2 * TOL && m.prom >= D,
        why: `两侧下降 ${m.acrossDrop.toFixed(0)}（≥ ${D.toFixed(0)}），脊线方向最小下降 ${m.crestDropMin.toFixed(0)}（≤ ${(2 * TOL).toFixed(0)}），高出 440 m 环平均 ${m.prom.toFixed(0)}（≥ ${D.toFixed(0)}）`,
      };
    case '鞍部':
      return { ok: m.acrossMid >= D && m.saddleCrossDrop >= TOL, why: `脊线方向两侧 600 m 内升高 ${m.acrossMid.toFixed(0)}（≥ ${D.toFixed(0)}），垂直方向两侧下降 ${m.saddleCrossDrop.toFixed(0)}（≥ ${TOL.toFixed(0)}）` };
    case '陡崖':
      return { ok: m.slope >= 60 && m.up <= 45 && m.dn <= 45, why: `坡度 ${m.slope.toFixed(0)}°（≥ 60°），陡带上方 ${m.up.toFixed(0)}°、下方 ${m.dn.toFixed(0)}°（≤ 45°）` };
    default:
      return { ok: false, why: '未知种类' };
  }
}

check('部位标注：逐个核对位置与地形特征一致；每幅图不超过 6 个（每类 1 个）、任意两个相距 ≥ 400 m', () => {
  const table = process.env.PART_TABLE === '1';
  let total = 0;
  let bad = 0;
  const lines = [];
  for (const t of ALL) {
    const { spec, grid } = gridOf(t);
    const labels = partLabelsFor(t.id, grid, spec);
    assert(labels.length <= PART_MAX, `${t.id} 标了 ${labels.length} 个，超过 ${PART_MAX}`);
    for (let a = 0; a < labels.length; a++) {
      for (let b = a + 1; b < labels.length; b++) {
        const d = Math.hypot(labels[a].x - labels[b].x, labels[a].y - labels[b].y);
        assert(d >= 0.2 - 1e-9, `${t.id} 的 ${labels[a].text} 与 ${labels[b].text} 相距只有 ${(d * 2000).toFixed(0)} m`);
      }
    }
    const sm = smoothField(grid.data, grid.N, 2);
    let badHere = 0;
    for (const l of labels) {
      const v = partJudge({ ...partMeasure(grid, l, sm), kind: l.kind });
      total++;
      if (!v.ok) bad++;
      if (!v.ok) badHere++;
      if (table || !v.ok) lines.push(`     ${v.ok ? '一致' : '不一致'} ${t.name} ${l.text} (${l.x.toFixed(2)}, ${l.y.toFixed(2)})：${v.why}`);
    }
    lines.push(`     ${t.name}：${labels.length} 个标注，不一致 ${badHere} 个`);
  }
  if (table) for (const s of lines) console.log(s);
  else console.log(`     ${ALL.length} 种地形共 ${total} 个标注，不一致 ${bad} 个；逐个核对表用 PART_TABLE=1 打印`);
  assert(bad === 0, `有 ${bad} 个标注与地形特征不一致，见上面的「不一致」行`);
});

// ---------------------------------------------------------------- 河网与河流功率
function tiltedGrid() {
  // 向东倾斜的平面，中间一条浅沟
  const N = 65;
  const step = 2 / (N - 1);
  const heightAt = (x, y) => {
    const base = 300 - 150 * (x + 1);
    const ditch = 12 * Math.exp(-((y / 0.08) ** 2));
    return base - ditch * (x > -0.9 ? 1 : 0);
  };
  return makeGrid({ heightAt, N });
}

check('D8 河网：汇水面积沿沟道向下游增大，路径追到出流口', () => {
  const grid = tiltedGrid();
  const sp = streamPower(grid, { threshold: 12 });
  const N = grid.N;
  let maxAcc = 0;
  for (let k = 0; k < sp.acc.length; k++) if (sp.acc[k] > maxAcc) maxAcc = sp.acc[k];
  assert(maxAcc >= 30, `最大集水格数 ${maxAcc}`);
  const paths = channelPaths(grid, sp, { maxPaths: 20 });
  assert(paths.length >= 1, '没有沟道路径');
  for (const p of paths) {
    assert(p.points.length >= 3, '路径过短');
    const [x0, y0] = p.points[0];
    const [x1, y1] = p.points[p.points.length - 1];
    assert(x1 >= x0 - 0.05, '路径应顺坡向下游（+x）');
    const first = sp.A[p.cells[0]];
    const last = sp.A[p.cells[p.cells.length - 1]];
    assert(last >= first, `汇水面积应向下游增大：${first.toFixed(0)} → ${last.toFixed(0)}`);
  }
  // 沟道格全部满足阈值
  for (let k = 0; k < sp.channel.length; k++) {
    if (sp.channel[k]) assert(sp.acc[k] >= 12, '沟道格未达阈值');
    else assert(sp.acc[k] < 12, '非沟道格超过阈值');
  }
  assert(N === 65, '测试栅格');
});

check('河流功率下切：只作用于沟道格，单步封顶，汇水越大下切越深', () => {
  const grid = tiltedGrid();
  const sp = streamPower(grid, { threshold: 12 });
  const drop = erodeStep(grid, sp);
  let maxDrop = 0;
  for (let k = 0; k < drop.length; k++) {
    if (!sp.channel[k]) assert(drop[k] === 0, '非沟道格不应下切');
    if (drop[k] > maxDrop) maxDrop = drop[k];
  }
  assert(maxDrop > 0 && maxDrop <= 8 + 1e-9, `单步最大下切 ${maxDrop.toFixed(2)} m`);
  // 沟道里汇水面积最大的格子下切不小于汇水面积小的格子
  let big = -1;
  let small = -1;
  for (let k = 0; k < drop.length; k++) {
    if (!sp.channel[k]) continue;
    if (big < 0 || sp.A[k] > sp.A[big]) big = k;
    if (small < 0 || sp.A[k] < sp.A[small]) small = k;
  }
  assert(drop[big] >= drop[small], '大汇水面积处下切应更深');
  // omega = A^m · S^n
  near(sp.omega[big], Math.pow(sp.A[big], 0.5) * Math.pow(sp.S[big], 1), 1e-3 * sp.omega[big] + 1e-6, '河流功率指标');
});

check('侵蚀场叠加：下切后的高度 = 基础高度 − 累计下切', () => {
  const t = LANDFORMS[0];
  // 两边都不做 3×3 平滑，才能逐格核对
  const specA = buildTerrain(t.id, defaults(t));
  const base = makeGrid({ heightAt: specA.heightAt, N: specA.N, smooth: false });
  const sp = streamPower(base, { threshold: 60 });
  const drop = erodeStep(base, sp);
  const erosion = { N: base.N, data: drop };
  const spec2 = buildTerrain(t.id, defaults(t), erosion);
  const after = makeGrid({ heightAt: spec2.heightAt, N: spec2.N, smooth: false });
  let lowered = 0;
  for (let k = 0; k < base.data.length; k++) {
    near(after.data[k], base.data[k] - drop[k], 0.02, `格点 ${k} 的下切量`);
    if (drop[k] > 0.5) lowered++;
  }
  assert(lowered > 20, `下切格数 ${lowered}`);
});

// ---------------------------------------------------------------- 侵蚀过程动画
check('侵蚀过程动画：目标值前进一步（单格封顶）与显示值逼近', () => {
  const target = new Float32Array([0, 0, 0, 0]);
  const drop = new Float32Array([2, 8, 1, 0]);
  assert(advanceErosion(target, drop, 500) === 8, '本步最大下切量');
  near(target[0], 2, 1e-6, '格 0 的目标值');
  near(target[1], 8, 1e-6, '格 1 的目标值');
  near(target[3], 0, 1e-6, '格 3 没有下切');
  // 累计封顶：再加两步，格 1 停在封顶值上
  advanceErosion(target, drop, 20);
  advanceErosion(target, drop, 20);
  near(target[1], 20, 1e-6, '格 1 累计封顶');
  near(target[0], 6, 1e-6, '格 0 累计三步');
});

check('侵蚀过程动画：单步约 1 s 走完、画面连续不跳变、栅格 = 基准 − 显示值', () => {
  const n = 64;
  const base = new Float32Array(n);
  const data = new Float32Array(n);
  for (let k = 0; k < n; k++) base[k] = 1000 + k;
  data.set(base);
  const target = new Float32Array(n);
  const shown = new Float32Array(n);
  const drop = new Float32Array(n);
  for (let k = 0; k < n; k++) drop[k] = (k % 8) * 1.0; // 最大一步 7 m
  const stepMax = advanceErosion(target, drop, 500);
  const snap = Math.max(1e-3, ERODE_SNAP * stepMax);
  const dt = 1000 / 60;
  const k = 1 - Math.exp(-dt / ERODE_TAU_MS);
  let frames = 0;
  let maxJump = 0;
  let res = { remain: 0, done: false };
  while (!res.done && frames < 600) {
    const before = Float32Array.from(shown);
    res = approachErosion(data, shown, target, k, snap);
    for (let i = 0; i < n; i++) {
      const jump = Math.abs(shown[i] - before[i]);
      if (jump > maxJump) maxJump = jump;
    }
    frames++;
  }
  assert(res.done, '动画应在有限帧内走完');
  const seconds = (frames * dt) / 1000;
  assert(seconds >= 0.8 && seconds <= 1.25, `单步走完用时 ${seconds.toFixed(2)} s，应在 1 s 左右`);
  assert(maxJump < 0.6, `单帧最大逼近量 ${maxJump.toFixed(3)} m，不应跳变`);
  for (let i = 0; i < n; i++) {
    near(shown[i], target[i], 1e-6, `格 ${i} 显示值对齐目标值`);
    near(data[i], base[i] - target[i], 1e-3, `格 ${i} 栅格高程 = 基准 − 目标值`);
  }
  // 走完之后再逼近一帧：什么都不动
  const again = approachErosion(data, shown, target, k, snap);
  assert(again.done && again.remain === 0, '走完后再逼近应保持不变');
});

// ---------------------------------------------------------------- 地形塑造（笔刷式高程修正）
check('地形塑造：笔刷半径 100–800 m、四种笔刷、撤销 20 步', () => {
  assert(SHAPE.RADIUS_MIN_M === 100 && SHAPE.RADIUS_MAX_M === 800, '笔刷半径范围应为 100–800 m');
  assert(SHAPE.RADIUS_DEFAULT_M >= SHAPE.RADIUS_MIN_M && SHAPE.RADIUS_DEFAULT_M <= SHAPE.RADIUS_MAX_M, '默认半径应在范围内');
  assert(SHAPE.UNDO_MAX === 20, '撤销栈应保留 20 步');
  for (const k of ['raise', 'lower', 'flatten', 'trench']) assert(SHAPE.KINDS.includes(k), `应含笔刷 ${k}`);
  assert(SHAPE.KINDS.length === 4, '共四种笔刷');
});

check('地形塑造：笔刷影响随距离衰减（中心 1、边缘 0、半径之外不生效）', () => {
  near(brushWeight(0, 1), 1, 1e-9, '中心权重');
  near(brushWeight(1, 1), 0, 1e-9, '边缘权重');
  assert(brushWeight(1.2, 1) === 0, '半径之外应为 0');
  assert(brushWeight(0.5, 0) === 0, '半径为 0 时不生效');
  let prev = 1;
  for (let d = 0.02; d <= 1; d += 0.02) {
    const w = brushWeight(d, 1);
    assert(w <= prev + 1e-12, `权重应随距离单调递减（d=${d.toFixed(2)}）`);
    prev = w;
  }
});

check('地形塑造：落笔量随按住时间与强度线性变化', () => {
  near(shapeAmount('raise', 1, 1), SHAPE.RATE_M_PER_S, 1e-9, '抬升 1 秒 1 倍强度');
  near(shapeAmount('lower', 0.5, 2), SHAPE.RATE_M_PER_S, 1e-9, '降低 0.5 秒 2 倍强度');
  near(shapeAmount('trench', 1, 1), SHAPE.TRENCH_RATE_M_PER_S, 1e-9, '挖沟 1 秒 1 倍强度');
  near(shapeAmount('flatten', 0.1, 1), SHAPE.FLATTEN_RATE_PER_S * 0.1, 1e-9, '抹平 0.1 秒 1 倍强度');
  assert(shapeAmount('raise', 0, 1) === 0 && shapeAmount('raise', 1, 0) === 0, '时间为 0 或强度为 0 时不落笔');
  assert(shapeAmount('raise', -1, 1) === 0, '负时间按 0 处理');
});

check('地形塑造：抬升 / 降低按权重改高程，栅格与修正层同增减', () => {
  const N = 65;
  const c = 32 * N + 32; // 域中心格点
  const g = makeGrid({ heightAt: () => 0, N });
  const edit = new Float32Array(N * N);
  const up = shapeStamp(g, edit, { kind: 'raise', x: 0, y: 0, radiusM: 800, amount: 10 });
  assert(up.changed > 100, `抬升应改动一批格子，实际 ${up.changed}`);
  near(up.maxAbs, 10, 1e-6, '本笔最大改动量');
  near(g.data[c], 10, 1e-4, '中心抬升到 10 m');
  near(edit[c], g.data[c], 1e-4, '修正层与栅格同增减');
  for (let k = 0; k < g.data.length; k++) {
    assert(g.data[k] >= -1e-6, '抬升后不应有格子变低');
    assert(Math.abs(edit[k] - g.data[k]) < 1e-4, `格 ${k} 修正层应等于栅格改动量`);
  }
  // 半径之外不动
  const far = shapeStamp(g, edit, { kind: 'raise', x: -0.9, y: -0.9, radiusM: 100, amount: 10 });
  near(g.data[0], 0, 1e-6, '远处角落不应被半径 100 m 的笔刷改到');
  assert(far.changed > 0 && far.maxAbs < 10, '远处落笔应只影响笔刷范围内');
  // 降低
  const g2 = makeGrid({ heightAt: () => 50, N });
  const edit2 = new Float32Array(N * N);
  shapeStamp(g2, edit2, { kind: 'lower', x: 0, y: 0, radiusM: 300, amount: 20 });
  near(g2.data[c], 30, 1e-3, '中心降低 20 m');
  for (let k = 0; k < g2.data.length; k++) assert(g2.data[k] <= 50 + 1e-6, '降低后不应有格子变高');
});

check('地形塑造：抹平向笔刷中心平均高程靠拢；挖沟是中心深、两侧浅的槽', () => {
  const N = 65;
  const c = 32 * N + 32;
  // 斜坡：x 方向 -100…100 m
  const ramp = makeGrid({ heightAt: (x) => 100 * x, N });
  near(brushMean(ramp, 0, 0, 800), 0, 1e-3, '对称斜坡上笔刷中心平均高程为 0');
  const before = ramp.data.slice();
  const targetM = brushMean(ramp, 0, 0, 800);
  const edit = new Float32Array(N * N);
  const res = shapeStamp(ramp, edit, { kind: 'flatten', x: 0, y: 0, radiusM: 800, amount: 1, targetM });
  assert(res.changed > 100, `抹平应改动一批格子，实际 ${res.changed}`);
  let moved = 0;
  for (let k = 0; k < ramp.data.length; k++) {
    assert(Math.abs(ramp.data[k] - targetM) <= Math.abs(before[k] - targetM) + 1e-4, `格 ${k} 应向目标高程靠近`);
    if (Math.abs(ramp.data[k] - before[k]) > 1e-3) moved++;
  }
  assert(moved > 100, `应有一批格子真的移动了，实际 ${moved}`);
  // 平地：抹平什么都不动
  const flat = makeGrid({ heightAt: () => 42, N });
  near(brushMean(flat, 0.3, -0.2, 300), 42, 1e-6, '平地上笔刷中心平均高程');
  const noop = shapeStamp(flat, new Float32Array(N * N), { kind: 'flatten', x: 0, y: 0, radiusM: 300, amount: 1, targetM: 42 });
  assert(noop.changed === 0, '平地上抹平不应改动任何格子');

  // 挖沟：同样的落笔量，中心下切与降低相同，两侧更浅（V 形槽）
  const a = makeGrid({ heightAt: () => 100, N });
  const b = makeGrid({ heightAt: () => 100, N });
  shapeStamp(a, new Float32Array(N * N), { kind: 'lower', x: 0, y: 0, radiusM: 800, amount: 30 });
  shapeStamp(b, new Float32Array(N * N), { kind: 'trench', x: 0, y: 0, radiusM: 800, amount: 30 });
  near(a.data[c], 70, 1e-3, '降低：中心下切 30 m');
  near(b.data[c], 70, 1e-3, '挖沟：中心下切 30 m');
  const side = 32 * N + 32 + 6; // 距中心 6 格，约半个半径
  const dropLower = 100 - a.data[side];
  const dropTrench = 100 - b.data[side];
  assert(dropTrench < dropLower - 1e-3, `挖沟两侧应更浅：挖沟 ${dropTrench.toFixed(2)} m，降低 ${dropLower.toFixed(2)} m`);
  let volLower = 0;
  let volTrench = 0;
  for (let k = 0; k < a.data.length; k++) {
    volLower += 100 - a.data[k];
    volTrench += 100 - b.data[k];
  }
  assert(volTrench < volLower, '同样落笔量下挖沟的断面更窄（总下切量更小）');
});

check('地形塑造：修正层尺寸与栅格对不上时不落笔；半径与落笔量为 0 时不落笔', () => {
  const N = 65;
  const g = makeGrid({ heightAt: () => 10, N });
  const small = new Float32Array(4);
  assert(shapeStamp(g, small, { kind: 'raise', x: 0, y: 0, radiusM: 800, amount: 10 }).changed === 0, '尺寸不符不应改动');
  assert(shapeStamp(g, null, { kind: 'raise', x: 0, y: 0, radiusM: 800, amount: 10 }).changed === 0, '没有修正层不应改动');
  assert(shapeStamp(g, new Float32Array(N * N), { kind: 'raise', x: 0, y: 0, radiusM: 0, amount: 10 }).changed === 0, '半径为 0 不应改动');
  assert(shapeStamp(g, new Float32Array(N * N), { kind: 'raise', x: 0, y: 0, radiusM: 800, amount: 0 }).changed === 0, '落笔量为 0 不应改动');
  for (let k = 0; k < g.data.length; k++) near(g.data[k], 10, 1e-6, '栅格保持原样');
});

// ---------------------------------------------------------------- 批判第二轮第 1 条：每单位米数必须是构造器的显式入参
// 外壳的切换路径是「先 terrain.rebuild()（构造器在这里读每单位米数），再 setWorldMetersPerUnit(grid.metersPerUnit)」。
// 每单位米数是全局可变值时，从沙丘切到其它地貌的首帧地形按沙丘的每单位米数生成。
// 这里按同一条路径复现：先建沙丘并把全局值写成沙丘的每单位米数，再建目标地貌，
// 结果必须与冷启动（全局值仍是默认 2000）直接进该地貌逐格一致。
check('切换路径不改变地形：从沙丘切到喀斯特 / 火山 / 海岸 / 平原 / 梯田，与冷启动逐格一致', () => {
  const build = (id) => {
    const t = ALL.find((d) => d.id === id);
    const spec = buildTerrain(id, defaults(t));
    return { spec, grid: makeGrid({ heightAt: spec.heightAt, N: spec.N, smooth: spec.smooth }) };
  };
  const sameAsCold = (id, stale) => {
    setWorldMetersPerUnit(WORLD.BASE_METERS_PER_UNIT); // 冷启动：全局值是默认 2000
    const cold = build(id);
    setWorldMetersPerUnit(stale); // 外壳重建完上一地貌后写下的全局值
    const warm = build(id);
    assert(warm.grid.N === cold.grid.N, `${id}：栅格边长不同（${cold.grid.N} / ${warm.grid.N}）`);
    assert(warm.spec.metersPerUnit === cold.spec.metersPerUnit, `${id}：构建结果的每单位米数不同`);
    assert(warm.grid.metersPerUnit === cold.grid.metersPerUnit, `${id}：栅格的每单位米数不同`);
    assert(warm.grid.cellM === cold.grid.cellM, `${id}：单格间距不同`);
    let diff = 0;
    let at = -1;
    for (let k = 0; k < cold.grid.data.length; k++) {
      if (cold.grid.data[k] !== warm.grid.data[k]) {
        diff++;
        if (at < 0) at = k;
      }
    }
    assert(
      diff === 0,
      `${id}：全局每单位米数 = ${stale} 时有 ${diff} 格与冷启动不同（首格 ${at}：冷启动 ${cold.grid.data[at]}，切换路径 ${warm.grid.data[at]}）`,
    );
    if (cold.spec.classify) {
      const N = cold.grid.N;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const [x, y] = cold.grid.toWorld(i, j);
          const a = cold.spec.classify(x, y);
          const b = warm.spec.classify(x, y);
          assert(a.level === b.level && a.zone === b.zone && a.t === b.t, `${id}：分区判读在格点 ${i},${j} 处不同`);
        }
      }
    }
  };
  setWorldMetersPerUnit(WORLD.BASE_METERS_PER_UNIT);
  const duneMpu = build('dune').grid.metersPerUnit; // 沙丘地貌的每单位米数（默认 2000 ÷ 3.6）
  assert(duneMpu < 1000, `沙丘每单位米数应小于 1000，实际 ${duneMpu}`);
  for (const id of ['karst', 'volcano', 'coast', 'plain', 'terrace']) {
    sameAsCold(id, duneMpu); // 从沙丘切过去
    sameAsCold(id, 500); // 任意过期值
  }
  setWorldMetersPerUnit(WORLD.BASE_METERS_PER_UNIT); // 复位，不影响后面的检查
});

check('海岸构造器不写死每单位米数：coastLayout 与 makeCoast 的源码里没有 2000 字面量', () => {
  const src = readFileSync(new URL('../src/modules/terrain.core.js', import.meta.url), 'utf8');
  const from = src.indexOf('export function coastLayout');
  const to = src.indexOf('// ---------------------------------------------------------------- 5 平原河网');
  assert(from > 0, '源码里找不到 coastLayout');
  assert(to > from, '源码里找不到海岸段落的结束标记');
  const hits = src.slice(from, to).match(/\b2000\b/g) || [];
  assert(hits.length === 0, `海岸构造器里还有 ${hits.length} 处写死的 2000`);
});

check('地形构造器不读全局可变的每单位米数：喀斯特 / 火山 / 海岸 / 平原 / 梯田的源码里没有 WORLD.METERS_PER_UNIT', () => {
  const src = readFileSync(new URL('../src/modules/terrain.core.js', import.meta.url), 'utf8');
  const from = src.indexOf('function makeKarstCell');
  const to = src.indexOf('// ---------------------------------------------------------------- 7 风沙·沙丘');
  assert(from > 0, '源码里找不到 makeKarstCell');
  assert(to > from, '源码里找不到梯田段落的结束标记');
  const hits = src.slice(from, to).match(/WORLD\.METERS_PER_UNIT/g) || [];
  assert(hits.length === 0, `构造器里还有 ${hits.length} 处读全局可变的每单位米数`);
});

// ---------------------------------------------------------------- 汇总
console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

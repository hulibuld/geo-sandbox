// debris.core.js —— 04-C 泥石流起动的纯计算部分（不 import 外壳、不碰 DOM、不碰 three，Node 里可直接 import 自测）。
// 判据系数里标了出处的取自已发表文献（见 CRITERIA 注释与界面「公式与出处」）；其余是演示设定，集中在 DEMO 与 FLOW，界面逐条标注。
import { D8, d8Flow } from '../core.js';
import { filledSurface } from './terrain.core.js';
import { computeFoS } from './fos.core.js';

const DEG = Math.PI / 180;
const SEC_PER_DAY = 86400;
// mm/d → m/s：1 mm = 1e-3 m
const MM_PER_DAY_TO_M_PER_S = 1 / (1000 * SEC_PER_DAY);

// ---------------------------------------------------------------- 判据系数（标了出处的取自已发表文献）
export const CRITERIA = {
  // (a) 沟床坡度阈值：最小阈值约 17°（实验值 17° 与 18°），文献区间 14.5°–25.2°；14.5° 以下只能走河流输运模式。
  //     出处：Yu Bin, Peng Qiujian, Chen Long, Yang Zhiyi（2025）地球科学，底床失稳形成泥石流的起动临界条件实验。
  slopeMinDeg: 17,
  slopeRangeDeg: [14.5, 25.2],
  // (b) 面积—坡度临界线：A_cr = aCrCoef · tanθ^(−aCrExp)，即 log A = log aCrCoef − aCrExp · log(tanθ)。
  //     出处：Montgomery & Foufoula-Georgiou（1993）Water Resources Research。
  //     这是沟头临界面积—坡度关系，不是泥石流专用；A 的单位原文未核，实现按 m² 试算。
  aCrCoef: 1790,
  aCrExp: 1.84,
  // (c) 水力判据：q_min = qCoef · d_M^qDmExp / tanθ^qTanExp（d_M 为堆积物平均粒径，q 为最小单宽表面流量）。
  //     实验室经验式；系数 0.78 / 1.5 / 1.27 原文未核，演示设定，不给出处。
  qCoef: 0.78,
  qDmExp: 1.5,
  qTanExp: 1.27,
  // (d) 供源能力参考：25°–45° 坡度面积比。出处：余斌等（2016）水科学进展。
  supplyLoDeg: 25,
  supplyHiDeg: 45,
};

// ---------------------------------------------------------------- 演示设定（界面逐条标「演示设定」，不给它们编出处）
export const DEMO = {
  minCells: 30, // 候选沟道筛选：上游集水格数低于这个值的格子不算沟道
  wCells: 1, // 沟宽 W = wCells × 单格宽（单格宽的整数倍）
  sourceThreshold: 0.1, // 物源阈值：物源量（滑区面积 / 25°–45° 坡度面积）达到它才算物源充足
  depositEqM: 10, // 垮塌堆积方量折成等效面积的厚度（米）：堆积增量 = 堆积区面积 + 堆积方量 ÷ 这个厚度
  rainMax: 100, // 共用降雨滑块量程（mm/d）
  maxPaths: 40, // 下泄动画最多画多少条路径（按汇水面积从大到小取）
};

// 沟道状态配色（数据色，不随主题变）：满足要素个数 0–4，0 灰、4 红。
// 色盲友好：灰 → 浅蓝灰 → 浅黄 → 橙 → 红，避开红绿对置；图例与地表同时叠加纹理区分各档。
export const STATUS_COLORS = [
  [104, 110, 118],
  [150, 170, 190],
  [210, 205, 140],
  [230, 150, 60],
  [196, 36, 44],
];

export function statusColor(k) {
  const n = STATUS_COLORS.length;
  const i = Math.max(0, Math.min(n - 1, Math.round(Number(k) || 0)));
  return STATUS_COLORS[i];
}

// ---------------------------------------------------------------- 公式
// 临界汇水面积 A_cr = 1790 · tanθ^(−1.84)（m²，按 m² 试算，单位需核）
export function criticalArea(tanTheta) {
  return tanTheta > 0 ? CRITERIA.aCrCoef * Math.pow(tanTheta, -CRITERIA.aCrExp) : Infinity;
}

// 最小单宽表面流量 q_min = 0.78 · d_M^1.5 / tanθ^1.27（m²/s，d_M 以 m 计）
export function qMin(dM, tanTheta) {
  if (!(tanTheta > 0) || !(dM > 0)) return Infinity;
  return (CRITERIA.qCoef * Math.pow(dM, CRITERIA.qDmExp)) / Math.pow(tanTheta, CRITERIA.qTanExp);
}

// 单宽表面流量 q = C · i · A / W（m²/s）：i 为雨强（mm/d）换算成 m/s，A 为汇水面积（m²），W 为沟宽（m）
export function unitDischarge(rainMmPerDay, A, W, C) {
  if (!(A > 0) || !(W > 0) || !(C > 0)) return 0;
  return (C * rainMmPerDay * MM_PER_DAY_TO_M_PER_S * A) / W;
}

// 由 (c) 反解起动所需雨强 i_min = q_min · W / (C · A)，换算回 mm/d
export function rainForDischarge(q, A, W, C) {
  if (!(A > 0) || !(W > 0) || !(C > 0) || !Number.isFinite(q)) return Infinity;
  return q * W / (C * A) / MM_PER_DAY_TO_M_PER_S;
}

// ---------------------------------------------------------------- 沟道场
// channelFields(grid, { minCells })：逐格算汇水面积与沟道纵比降。
//   next    下游格下标（Int32Array，-1 = 出流口）
//   A       汇水面积（m²）= 上游集水格数 × 单格面积
//   S       沟道纵比降 = Δh / Δ水平，Δ水平取该 D8 步的水平距离（正向单格宽、斜向单格宽 × √2）
//   channel 候选沟道掩膜（上游集水格数 ≥ minCells）
// D8 流向与汇流累积在填洼面上算（core.d8Flow + terrain.core.filledSurface），噪声地形里的小坑不会把河网截断。
// 沟道纵比降用原始高程沿 D8 流向取高差；该格处在洼地里（高差 ≤ 0）时改用填洼面的高差，保证比降非负。
export function channelFields(grid, { minCells = DEMO.minCells } = {}) {
  const N = grid.N;
  const total = N * N;
  const filled = filledSurface(grid);
  const flow = d8Flow({ N, cellM: grid.cellM, data: filled });
  const cellArea = grid.cellM * grid.cellM;
  const next = new Int32Array(total).fill(-1);
  const A = new Float32Array(total);
  const S = new Float32Array(total);
  const channel = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    A[k] = flow.acc[k] * cellArea;
    const d = flow.dir[k];
    let s = 0;
    if (d >= 0) {
      const i = k % N;
      const j = (k / N) | 0;
      const n = (j + D8.dy[d]) * N + i + D8.dx[d];
      next[k] = n;
      const dist = grid.cellM * D8.stepFactor[d];
      const drop = grid.data[k] - grid.data[n];
      s = drop > 0 ? drop / dist : (filled[k] - filled[n]) / dist;
    }
    S[k] = s;
    channel[k] = flow.acc[k] >= minCells ? 1 : 0;
  }
  return { N, next, acc: flow.acc, dir: flow.dir, A, S, channel, cellArea, minCells };
}

// ---------------------------------------------------------------- 物源
// 供源面积：坡度落在 25°–45° 的格子面积之和（m²）
export function supplyArea(grid) {
  const N = grid.N;
  let cells = 0;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const deg = grid.slopeDeg(i, j);
      if (deg >= CRITERIA.supplyLoDeg && deg <= CRITERIA.supplyHiDeg) cells++;
    }
  }
  return cells * grid.cellM * grid.cellM;
}

// 物源量 = (FoS < 1 的滑区面积 + 垮塌堆积增量) / 供源面积，封顶 1（供源面积为 0 时记 0）
// deposit（可选）：{ areaM2, volumeM3, cells }，边坡稳定的垮塌动态留下的堆积区面积与方量。
// 垮塌把滑区冲小后物源量不能跟着降：搬走的物质堆在坡脚，堆积区与方量同样算物源。
export function sourceAmount(grid, fosParams, supplyM2, deposit = null) {
  if (!(supplyM2 > 0)) return 0;
  const res = computeFoS(grid, fosParams);
  return Math.min(1, (res.slideAreaM2 + depositIncrement(deposit)) / supplyM2);
}

// 垮塌堆积增量（m²）：堆积区面积 + 堆积方量 ÷ DEMO.depositEqM（演示设定的等效厚度）。
// 两者都来自边坡稳定模块写进共享状态的 state.hazard.deposit；没有垮塌过时增量为 0。
export function depositIncrement(deposit) {
  if (!deposit) return 0;
  const area = Number(deposit.areaM2);
  const volume = Number(deposit.volumeM3);
  const a = Number.isFinite(area) && area > 0 ? area : 0;
  const v = Number.isFinite(volume) && volume > 0 ? volume : 0;
  return a + v / DEMO.depositEqM;
}

// 物源达到阈值所需的最小雨强（mm/d）：在 0–rainMax 上二分。0 mm/d 就达标返回 0；量程内达不到返回 Infinity。
// deposit（可选）：垮塌堆积增量，与 sourceAmount 同口径。
export function rainForSource(grid, fosParams, threshold, supplyM2, rainMax = DEMO.rainMax, deposit = null) {
  if (sourceAmount(grid, { ...fosParams, rain: 0 }, supplyM2, deposit) >= threshold) return 0;
  if (sourceAmount(grid, { ...fosParams, rain: rainMax }, supplyM2, deposit) < threshold) return Infinity;
  let lo = 0;
  let hi = rainMax;
  for (let it = 0; it < 24; it++) {
    const mid = (lo + hi) / 2;
    if (sourceAmount(grid, { ...fosParams, rain: mid }, supplyM2, deposit) >= threshold) hi = mid;
    else lo = mid;
  }
  return hi;
}

// ---------------------------------------------------------------- 起动判定
// evaluate(fields, params)：四要素同时成立才判起动。
// params: { rain (mm/d), dM (m), C, W (m), sourceOK (物源是否充足), sourceRain (物源达标所需雨强 mm/d) }
// 返回：
//   k        Uint8Array  候选沟道每格满足的要素个数（0–4）；候选沟道以外记 0
//   start    Uint8Array  起动掩膜（k = 4）
//   slopeOK / areaOK / hydroOK  Uint8Array  前三个要素逐格是否满足
//   iMin     Float32Array  每格由 (c) 反解的起动所需雨强（mm/d）
//   counts   { channel, slope, area, hydro, start }  各要素满足的沟道格数
//   first    { rain, cell, A, thetaDeg }  起动所需降雨阈值 rain = max(iMin, sourceRain) 在「坡度与面积都达标」的沟道里取最小值；
//            cell 是其中水力反解雨强 iMin 最小的那一格（物源充足时它最先变红）；没有达标沟道时 rain = Infinity、cell = -1
//   biggest  { cell, A, thetaDeg, iMin }  「坡度与面积都达标」的沟道里汇水面积最大的一格；没有这样的沟道时为 null
export function evaluate(fields, params = {}) {
  const { rain = 0, dM = 0.05, C = 0.5, W = 31.25, sourceOK = false, sourceRain = 0 } = params;
  const total = fields.A.length;
  const k = new Uint8Array(total);
  const start = new Uint8Array(total);
  const slopeOK = new Uint8Array(total);
  const areaOK = new Uint8Array(total);
  const hydroOK = new Uint8Array(total);
  const iMin = new Float32Array(total);
  const tanMin = Math.tan(CRITERIA.slopeMinDeg * DEG);
  const counts = { channel: 0, slope: 0, area: 0, hydro: 0, start: 0 };
  let firstRain = Infinity;
  let minNeed = Infinity;
  let minNeedCell = -1;
  let bigCell = -1;
  let bigA = -1;
  for (let c = 0; c < total; c++) {
    if (!fields.channel[c]) continue;
    counts.channel++;
    const A = fields.A[c];
    const tan = fields.S[c];
    const slope = tan >= tanMin;
    const area = A >= criticalArea(tan);
    const need = rainForDischarge(qMin(dM, tan), A, W, C);
    const hydro = rain >= need;
    iMin[c] = need;
    slopeOK[c] = slope ? 1 : 0;
    areaOK[c] = area ? 1 : 0;
    hydroOK[c] = hydro ? 1 : 0;
    if (slope) counts.slope++;
    if (area) counts.area++;
    if (hydro) counts.hydro++;
    const n = (slope ? 1 : 0) + (area ? 1 : 0) + (hydro ? 1 : 0) + (sourceOK ? 1 : 0);
    k[c] = n;
    if (n === 4) {
      start[c] = 1;
      counts.start++;
    }
    if (slope && area) {
      if (A > bigA) {
        bigA = A;
        bigCell = c;
      }
      if (need < minNeed) {
        minNeed = need;
        minNeedCell = c;
      }
      const all = Math.max(need, sourceRain);
      if (all < firstRain) firstRain = all;
    }
  }
  const biggest =
    bigCell >= 0
      ? { cell: bigCell, A: bigA, thetaDeg: Math.atan(fields.S[bigCell]) / DEG, iMin: iMin[bigCell] }
      : null;
  const first = {
    rain: firstRain,
    cell: minNeedCell,
    A: minNeedCell >= 0 ? fields.A[minNeedCell] : 0,
    thetaDeg: minNeedCell >= 0 ? Math.atan(fields.S[minNeedCell]) / DEG : 0,
  };
  return { k, start, slopeOK, areaOK, hydroOK, iMin, counts, sourceOK: !!sourceOK, first, biggest };
}

// ---------------------------------------------------------------- 下泄路径
// flowPaths(grid, fields, startMask, { maxPaths })：从每个「起动沟道的源头」沿 D8 流向追到出流口或汇入已画出的路径。
// 源头 = 起动格里没有上游起动格的格子；按汇水面积从大到小取前 maxPaths 条。
// 返回 [{ head, cells: [格下标...], points: [[x, y], ...] }]，points 为域坐标。
export function flowPaths(grid, fields, startMask, { maxPaths = DEMO.maxPaths } = {}) {
  const N = grid.N;
  const total = N * N;
  const indeg = new Uint8Array(total);
  for (let c = 0; c < total; c++) {
    if (!startMask[c]) continue;
    const n = fields.next[c];
    if (n >= 0 && startMask[n]) indeg[n]++;
  }
  const heads = [];
  for (let c = 0; c < total; c++) if (startMask[c] && indeg[c] === 0) heads.push(c);
  heads.sort((a, b) => fields.A[b] - fields.A[a] || a - b);
  const visited = new Uint8Array(total);
  const step = 2 / (N - 1);
  const out = [];
  for (const head of heads) {
    if (out.length >= maxPaths) break;
    const cells = [];
    const points = [];
    let c = head;
    let guard = 0;
    while (c >= 0 && !visited[c] && guard++ < total) {
      visited[c] = 1;
      cells.push(c);
      points.push([-1 + (c % N) * step, -1 + ((c / N) | 0) * step]);
      c = fields.next[c];
    }
    if (cells.length >= 2) out.push({ head, cells, points });
  }
  return out;
}

// ---------------------------------------------------------------- 一维流动（起动后的冲刷与堆积）
// 点「开始泥石流」后沿 D8 沟道做一维流动：前缘按流速沿沟道推进，陡沟段冲刷下切，沟口堆积成扇。
// 系数全部是演示设定（见 FLOW 的注释与界面「公式与出处」）。
export const FLOW = {
  manningN: 0.05, // 曼宁糙率 n，演示设定（山地溪流卵石夹大漂石河床一档的量级）
  shields: 0.047, // 临界希尔兹数 θ_c，演示设定
  rho: 2000, // 泥石流容重（kg/m³），演示设定
  rhoS: 2650, // 颗粒密度（kg/m³），演示设定
  g: 9.8, // 重力加速度（m/s²），演示设定
  sMin: 0.002, // 比降下限：洼地与平底取不到比降时用它，演示设定
  depositSlopeDeg: 8, // 沉积坡度阈值：沟床坡度低于它算沉积区，演示设定
  erodeRate: 1.1e-5, // 冲刷速率系数（m/(Pa·s)）：下切速率 = 系数 × 超额剪应力，演示设定
  maxCutStepM: 0.25, // 单步下切上限（m），演示设定
  maxCutM: 16, // 单格累计下切上限（m），演示设定
  fanFraction: 0.25, // 每步沉积悬移质的比例，演示设定
  fanNominalM: 3, // 扇体名义厚度（m）：按累计方量定扇体半径，演示设定
  fanRMin: 2, // 扇体最小半径（格），演示设定
  fanRMax: 16, // 扇体最大半径（格），演示设定
  fanClimbM: 12, // 堆积只落在原始高程不超过「扇顶原始高程 + 这个值」的格点上，演示设定
  fanMaxM: 30, // 单格累计堆积上限（m），演示设定
  dt: 60, // 模拟步长（s），演示设定
};

// 流量 Q = C·I·A（m³/s）：I 为雨强（mm/d）换算成的 m/s，A 为汇水面积（m²）
export function flowDischarge(rainMmPerDay, A, C) {
  if (!(A > 0) || !(C > 0)) return 0;
  return C * rainMmPerDay * MM_PER_DAY_TO_M_PER_S * A;
}

// 泥深 h_f = (n·Q/(W·√S))^(3/5)（m）：曼宁均匀流在宽浅沟道里的水深
export function flowDepth(Q, S, W, n = FLOW.manningN) {
  if (!(Q > 0) || !(S > 0) || !(W > 0) || !(n > 0)) return 0;
  return Math.pow((n * Q) / (W * Math.sqrt(S)), 3 / 5);
}

// 流速 v = (1/n)·h_f^(2/3)·√S（m/s）
export function flowVelocity(hf, S, n = FLOW.manningN) {
  if (!(hf > 0) || !(S > 0) || !(n > 0)) return 0;
  return (Math.pow(hf, 2 / 3) * Math.sqrt(S)) / n;
}

// 沟底剪应力 τ = ρ·g·h_f·S（Pa）
export function bedShear(hf, S, rho = FLOW.rho, g = FLOW.g) {
  if (!(hf > 0) || !(S > 0)) return 0;
  return rho * g * hf * S;
}

// 临界剪应力 τ_c = θ_c·(ρ_s − ρ)·g·d_M（Pa）：d_M 为堆积物平均粒径（m）
export function criticalShear(dM, shields = FLOW.shields, rhoS = FLOW.rhoS, rho = FLOW.rho, g = FLOW.g) {
  const d = Number(dM);
  if (!(d > 0)) return Infinity;
  return shields * (rhoS - rho) * g * d;
}

// 扇体半径（格）：按累计堆积方量与名义厚度反算，夹在 [fanRMin, fanRMax]
export function fanRadius(volumeM3, cellM) {
  const area = cellM * cellM;
  if (!(area > 0) || !(volumeM3 > 0)) return FLOW.fanRMin;
  const r = Math.sqrt(volumeM3 / (Math.PI * area * FLOW.fanNominalM));
  return Math.min(FLOW.fanRMax, Math.max(FLOW.fanRMin, r));
}

// createFlow(grid, fields, paths)：按当前栅格与下泄路径建一份一维流动状态。
//   h0  流动前的河床高程（米），h 是流动中的河床高程（米）；两者都是栅格数据的拷贝，不改栅格。
//   paths  每条沟道一条：front 前缘已走过的格数（可为小数）、pool 本沟道的悬移质（m³）、
//          apex 沉积区起点（扇顶）在路径上的下标；没有沉积区的支沟 apex = -1、down 是它并入的下游沟道下标。
//   erodeZone  冲刷段掩膜（各沟道扇顶以上的格点），扇体不往这些格点上堆。
export function createFlow(grid, fields, paths) {
  const { N, cellM } = grid;
  const total = N * N;
  const sDep = Math.tan(FLOW.depositSlopeDeg * DEG);
  const owner = new Int32Array(total).fill(-1);
  const list = (paths || []).map((p) => ({
    head: p.head,
    cells: p.cells,
    points: p.points,
    front: 0,
    pool: 0,
    fanM3: 0,
    apex: -1,
    down: -1,
    step: new Float32Array(p.cells.length),
  }));
  list.forEach((p, idx) => {
    for (const c of p.cells) owner[c] = idx;
  });
  const erodeZone = new Uint8Array(total);
  list.forEach((p) => {
    const n = p.cells.length;
    for (let k = 0; k < n; k++) {
      const d = fields.dir[p.cells[k]];
      p.step[k] = d >= 0 ? D8.stepFactor[d] : 1;
    }
    // 沉积区 = 沟道下游连续的、坡度低于阈值的格段；扇顶在它的起点
    let a = n;
    while (a > 0 && fields.S[p.cells[a - 1]] < sDep) a--;
    if (a < n) p.apex = a;
    else if (fields.next[p.cells[n - 1]] < 0) p.apex = n - 1; // 没有低坡段但到出流口：扇顶在沟口
    else p.down = owner[fields.next[p.cells[n - 1]]]; // 支沟并入下游沟道，泥沙往下游输移
    const erodeEnd = p.apex >= 0 ? p.apex : n;
    for (let k = 0; k < erodeEnd; k++) erodeZone[p.cells[k]] = 1;
  });
  return {
    N,
    cellM,
    h: Float32Array.from(grid.data),
    h0: Float32Array.from(grid.data),
    paths: list,
    erodeZone,
    A: fields.A,
    next: fields.next,
    steps: 0,
    erodedM3: 0, // 累计冲刷方量（m³）
    depositedM3: 0, // 累计堆积方量（m³）
  };
}

// 沟道第 k 格沿程比降：取河床高差 ÷ 该步水平距离，夹到比降下限；出流口没有下游格，取上一步的比降。
function pathSlope(flow, path, k) {
  const { h, cellM } = flow;
  const n = path.cells.length;
  const c = path.cells[k];
  let down = -1;
  let dist = path.step[k];
  if (k < n - 1) down = path.cells[k + 1];
  else if (flow.next[c] >= 0) down = flow.next[c];
  if (down < 0) {
    if (n >= 2) return Math.max((h[path.cells[n - 2]] - h[c]) / (cellM * path.step[n - 2]), FLOW.sMin);
    return FLOW.sMin;
  }
  const s = (h[c] - h[down]) / (cellM * dist);
  return s > FLOW.sMin ? s : FLOW.sMin;
}

// 把 V（m³）堆到扇顶周围的格点上：抛物线形权重 w = 1 − (d/R)²，R 随累计方量增长；
// 只落在原始高程不超过「扇顶原始高程 + fanClimbM」且不在冲刷段上的格点，单格累计堆积不超过 fanMaxM。
// 返回实际堆上去的方量（m³）。
function depositFan(flow, path, V) {
  const { N, cellM, h, h0, erodeZone } = flow;
  const apex = path.cells[path.apex];
  path.fanM3 += V;
  const R = fanRadius(path.fanM3, cellM);
  const r = Math.ceil(R);
  const ai = apex % N;
  const aj = (apex / N) | 0;
  const top = h0[apex] + FLOW.fanClimbM;
  const cells = [];
  const ws = [];
  let wsum = 0;
  for (let dj = -r; dj <= r; dj++) {
    for (let di = -r; di <= r; di++) {
      const i = ai + di;
      const j = aj + dj;
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const d = Math.hypot(di, dj);
      if (d >= R) continue;
      const c = j * N + i;
      if (h0[c] > top || erodeZone[c]) continue;
      if (h[c] - h0[c] >= FLOW.fanMaxM) continue;
      const w = 1 - (d / R) * (d / R); // 抛物线形权重：扇顶最厚，向外变薄
      cells.push(c);
      ws.push(w);
      wsum += w;
    }
  }
  if (!(wsum > 0)) return 0;
  const area = cellM * cellM;
  let put = 0;
  for (let q = 0; q < cells.length; q++) {
    const c = cells[q];
    let dz = (V * ws[q]) / (wsum * area);
    const room = FLOW.fanMaxM - (h[c] - h0[c]);
    if (dz > room) dz = room;
    if (!(dz > 0)) continue;
    h[c] += dz;
    put += dz;
  }
  return put * area;
}

// stepFlow(flow, params)：推进一步。
// params: { rain（mm/d）, C, W（m）, dM（m）, dt（s） }
//   1) 前缘：按前缘所在格的流速 v = (1/n)·h_f^(2/3)·√S 前进 v·dt ÷ 该步水平距离（格）；
//   2) 冲刷：已到达的冲刷段格点，τ > τ_c 时河床下切 k_e·(τ − τ_c)·dt，单步与累计都有上限；
//   3) 输移：支沟前缘到汇入点后，本沟道的悬移质并入下游沟道；
//   4) 堆积：前缘到扇顶后，每步把本沟道悬移质的 fanFraction 沉积成扇。
// 返回 { erodedM3（本步冲刷方量）, depositedM3（本步堆积方量）, active（发生下切的格数）, arrived（全部前缘是否到位） }。
export function stepFlow(flow, params = {}) {
  const p = { rain: 0, C: 0.5, W: 31.25, dM: 0.05, dt: FLOW.dt, ...params };
  const { cellM, h, h0, paths, A } = flow;
  const cellArea = cellM * cellM;
  const tauC = criticalShear(p.dM);
  let erodedM3 = 0;
  let active = 0;
  let arrived = true;
  for (const path of paths) {
    const n = path.cells.length;
    // 1) 前缘推进
    if (path.front < n) {
      const k = Math.min(n - 1, Math.floor(path.front));
      const c = path.cells[k];
      const S = pathSlope(flow, path, k);
      const hf = flowDepth(flowDischarge(p.rain, A[c], p.C), S, p.W);
      path.front = Math.min(n, path.front + (flowVelocity(hf, S) * p.dt) / (cellM * path.step[k]));
    }
    if (path.front < n) arrived = false;
    // 2) 冲刷：下切量记进本沟道的悬移质
    const wet = Math.floor(path.front);
    const erodeEnd = path.apex >= 0 ? path.apex : n;
    let cut = 0;
    for (let k = 0; k < wet && k < erodeEnd; k++) {
      const c = path.cells[k];
      const cutNow = h0[c] - h[c];
      if (cutNow >= FLOW.maxCutM) continue;
      const S = pathSlope(flow, path, k);
      const hf = flowDepth(flowDischarge(p.rain, A[c], p.C), S, p.W);
      const tau = bedShear(hf, S);
      if (!(tau > tauC)) continue;
      let dz = FLOW.erodeRate * (tau - tauC) * p.dt;
      if (dz > FLOW.maxCutStepM) dz = FLOW.maxCutStepM;
      if (cutNow + dz > FLOW.maxCutM) dz = FLOW.maxCutM - cutNow;
      if (!(dz > 0)) continue;
      h[c] = h0[c] - (cutNow + dz);
      cut += dz;
      active++;
    }
    const cutM3 = cut * cellArea;
    path.pool += cutM3;
    erodedM3 += cutM3;
    // 3) 支沟并入下游沟道
    if (path.down >= 0 && path.front >= n && path.pool > 0) {
      paths[path.down].pool += path.pool;
      path.pool = 0;
    }
  }
  // 4) 堆积
  let depositedM3 = 0;
  for (const path of paths) {
    if (path.apex < 0 || path.front < path.apex + 1 || !(path.pool > 0)) continue;
    const got = depositFan(flow, path, path.pool * FLOW.fanFraction);
    path.pool -= got;
    depositedM3 += got;
  }
  flow.steps++;
  flow.erodedM3 += erodedM3;
  flow.depositedM3 += depositedM3;
  return { erodedM3, depositedM3, active, arrived };
}

// resetFlow(flow)：把河床、悬移质与前缘恢复到流动开始前
export function resetFlow(flow) {
  flow.h.set(flow.h0);
  for (const p of flow.paths) {
    p.front = 0;
    p.pool = 0;
    p.fanM3 = 0;
  }
  flow.steps = 0;
  flow.erodedM3 = 0;
  flow.depositedM3 = 0;
  return flow;
}

// flowStats(flow)：按当前河床统计冲刷与堆积。
//   erodedM3 / depositedM3  冲刷方量（Σ 高程降低量）与堆积方量（Σ 高程升高量），乘单格面积
//   poolM3                  还在悬移、尚未沉积的方量
//   maxCutM / maxFillM      最大下切与最大堆积厚度（米）
//   cutCells / fillCells    发生下切与堆积的格数
//   progress                前缘平均推进比例（0–1）；arrived 全部前缘是否到位
export function flowStats(flow) {
  const { h, h0, cellM, paths } = flow;
  const area = cellM * cellM;
  let cut = 0;
  let fill = 0;
  let maxCut = 0;
  let maxFill = 0;
  let cutCells = 0;
  let fillCells = 0;
  for (let k = 0; k < h.length; k++) {
    const d = h[k] - h0[k];
    if (d < -1e-4) {
      cut -= d;
      cutCells++;
      if (-d > maxCut) maxCut = -d;
    } else if (d > 1e-4) {
      fill += d;
      fillCells++;
      if (d > maxFill) maxFill = d;
    }
  }
  let pool = 0;
  let wet = 0;
  let total = 0;
  let arrived = true;
  for (const p of paths) {
    pool += p.pool;
    wet += Math.min(p.cells.length, p.front);
    total += p.cells.length;
    if (p.front < p.cells.length) arrived = false;
  }
  return {
    erodedM3: cut * area,
    depositedM3: fill * area,
    poolM3: pool,
    maxCutM: maxCut,
    maxFillM: maxFill,
    cutCells,
    fillCells,
    progress: total ? wet / total : 0,
    arrived,
    steps: flow.steps,
  };
}

// flowZones(flow)：下切区（高程比流动前低）与堆积区（高程比流动前高）的 0/1 掩膜，叠加层用
export function flowZones(flow) {
  const total = flow.h.length;
  const cut = new Uint8Array(total);
  const deposit = new Uint8Array(total);
  for (let k = 0; k < total; k++) {
    const d = flow.h[k] - flow.h0[k];
    if (d < -1e-4) cut[k] = 1;
    else if (d > 1e-4) deposit[k] = 1;
  }
  return { cut, deposit };
}

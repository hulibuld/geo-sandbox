// rainlab.core.js —— 04-B 降雨阈值实验室的纯计算部分（不 import 外壳、不碰 DOM、不碰 three）。
// 方法链：合成降雨 → 事件切分 → 有效降雨量 → 强度 → I–D 阈值线 → 两族估计量 → 口径谱
//         → 判别指标 → 三区投票 → 样本量门槛 → 阈值带宽。
// 全部由分布公式 + 固定 seed 生成，不内嵌任何数据表；合成编录不是真实记录。

import { makeRng } from '../core.js';
import { cite } from './citations.js';

// ---------------------------------------------------------------- 随机种子
// 只接受正整数（纯数字且在安全整数范围内），其余一律算非法；非法时返回 null。
export function parseSeed(text) {
  const s = String(text).trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// ---------------------------------------------------------------- 口径与参照参数
export const SOURCES = [
  { id: 'A', name: 'A 均匀型', desc: '日雨量 p ~ Exp(λ)，λ 取使年雨量约 1200 mm；仅 5—9 月为汛期（非汛期不产雨）' },
  { id: 'B', name: 'B 阵性型', desc: 'p ~ Gamma(k = 0.6, θ)，θ 取使年雨量约 1200 mm；有雨日次日有雨概率 0.5' },
  { id: 'C', name: 'C 台风型', desc: '每年 2—3 场强事件（80—200 mm/d，持续 2—4 d）+ 背景小雨（Exp(λ)）' },
];

export const WINDOWS = [
  { id: 'full', name: '全窗口' },
  { id: 'slide', name: '截至滑坡日' },
];

export const ESTIMATORS = [
  { id: 'ols', name: '最小二乘' },
  { id: 'q20', name: '分位回归 τ = 0.2' },
  { id: 'q40', name: '分位回归 τ = 0.4' },
  { id: 'q60', name: '分位回归 τ = 0.6' },
  { id: 'q80', name: '分位回归 τ = 0.8' },
];

export const SPLITS = [
  { id: 'demo', name: '本演示自定口径' },
  { id: 'public', name: '公开对照口径' },
];

// 口径谱与投票只取 0.7 / 0.8 两档；α 滑块在 0.70—0.80 之间连续拖动。
export const ALPHAS = [0.7, 0.8];
export const TAUS = [0.2, 0.4, 0.6, 0.8];
export const TARGET_HALF_WIDTHS = [0.2, 0.15, 0.1, 0.05];
// SE(β) 超过这个值（ln 单位）视为斜率不可辨识：95% 区间比参照斜率本身还宽，拟合出的 c 与 β 没有意义。
// 事件历时几乎相同（SD(ln D) 接近 0）时会出现这种情况。
export const SE_USABLE = 1;

// 事件切分参数。demo = 本演示自定口径；public = 公开对照口径（出处见 REFERENCE.splitCitation）。
// 13 d 历时上限是演示设定，未找到公开系数。
export const SPLIT_RULES = {
  demo: { start: 4, quiet: 2, cap: 13 },
  public: { start: 5, dryQuiet: 2, wetQuiet: 4, cap: 13, dry: 0.1 },
};

// 参照参数：已发表文献的阈值式系数（公式参数，不是数据集）。口径为 α = 0.8、I = P_e / D。
// citation / splitCitation 用规范式出处（作者（年份）期刊），与界面「公式与出处」取自同一张登记表。
export const REFERENCE = {
  olsBeta: -0.7592,
  olsC: [32.8, 44.9, 70.4, 103.7],
  quantC: [30.0, 47.5, 58.0, 121.9],
  quantBeta: [-0.643, -0.7843, -0.6541, -0.897],
  citation: `出处：${cite('liu2024')}，表 1`,
  splitCitation: `出处：${cite('huang2022')}`,
};

// 合成编录用到的隐藏真阈值：I_true = 40 · D^(−0.75)（演示设定，界面上不画这条线）。
export const TRUTH = { c: 40, beta: -0.75 };

// ---------------------------------------------------------------- 1 合成降雨
// 年长 365 d（不区分闰年）。汛期 = 5—9 月，共 153 d。
const FLOOD_START = 120; // 5 月 1 日（0 起算的年内日序）
const FLOOD_END = 272; // 9 月 30 日
const ANNUAL_MM = 1200;
const B_DRY_TO_WET = 0.2; // B 源：干日转湿日的概率（演示设定）；湿日转湿日固定 0.5

export function isFloodDay(dayOfYear) {
  return dayOfYear >= FLOOD_START && dayOfYear <= FLOOD_END;
}

// generateRain(source, years, seed) → Float32Array(years × 365)，单位 mm/d。
// 逐日、逐年按固定顺序消耗伪随机数，所以同一 seed 下加样本 = 延长同一条序列。
export function generateRain(source, years, seed) {
  const rng = makeRng(Number(seed) || 1);
  const days = Math.max(1, Math.floor(years)) * 365;
  const p = new Float32Array(days);
  const lambdaA = (FLOOD_END - FLOOD_START + 1) / ANNUAL_MM; // 153 个汛期日凑够 1200 mm
  if (source === 'B') {
    // 阵性型：马尔可夫链（湿→湿 0.5、湿→干 0.5、干→湿 q，q 为演示设定），平稳湿日占比 π = q / (0.5 + q)。
    // θ 取使年雨量约 1200 mm：年均湿日 365·π 天，湿日雨量均值 k·θ。
    const q = B_DRY_TO_WET;
    const pi = q / (0.5 + q);
    const theta = ANNUAL_MM / (365 * pi) / 0.6;
    let wet = false;
    for (let d = 0; d < days; d++) {
      wet = rng.next() < (wet ? 0.5 : q);
      p[d] = wet ? rng.gamma(0.6, theta) : 0;
    }
    return p;
  }
  for (let y = 0; y < Math.max(1, Math.floor(years)); y++) {
    const base = y * 365;
    // 背景雨：A 与 C 共用同一套指数分布（汛期）
    for (let d = FLOOD_START; d <= FLOOD_END; d++) p[base + d] = rng.exp(lambdaA);
    if (source === 'C') {
      // 台风：每年 2—3 场，落在汛期内，场与场之间至少隔 12 d
      const count = 2 + (rng.next() < 0.5 ? 1 : 0);
      let cursor = FLOOD_START + 5 + rng.int(20);
      for (let c = 0; c < count; c++) {
        const dur = 2 + rng.int(3); // 2—4 d
        for (let k = 0; k < dur && cursor + k <= FLOOD_END; k++) p[base + cursor + k] = 80 + 120 * rng.next(); // 80—200 mm/d
        cursor += dur + 12 + rng.int(20);
        if (cursor > FLOOD_END) break;
      }
    }
  }
  return p;
}

// ---------------------------------------------------------------- 2 事件切分
// demo：日雨量 ≥ 4 mm 起；其后连续 2 日 < 4 mm 止；历时上限 13 d。
// public：日雨量 > 5 mm 起；干旱期（非汛期）连续 2 日无雨或湿润期（汛期）连续 4 日无雨止；历时上限同样 13 d。
// 事件的末日取最后一个有雨日，分隔用的无雨日不计入历时。
export function splitEvents(p, split = 'demo') {
  const rule = SPLIT_RULES[split] || SPLIT_RULES.demo;
  const n = p.length;
  const events = [];
  let i = 0;
  const isRain = (v) => (split === 'public' ? v >= rule.dry : v >= rule.start);
  const starts = (v) => (split === 'public' ? v > rule.start : v >= rule.start);
  while (i < n) {
    if (!starts(p[i])) {
      i++;
      continue;
    }
    let last = i; // 最后一个有雨日
    let quiet = 0;
    let j = i + 1;
    while (j < n) {
      const doy = j % 365;
      const need = split === 'public' ? (isFloodDay(doy) ? rule.wetQuiet : rule.dryQuiet) : rule.quiet;
      if (isRain(p[j])) {
        last = j;
        quiet = 0;
      } else {
        quiet++;
        if (quiet >= need) break;
      }
      j++;
    }
    const len = Math.min(last - i + 1, rule.cap);
    events.push({ start: i, n: len, slideDay: 0, positive: false });
    i = last + 1;
  }
  return events;
}

// ---------------------------------------------------------------- 3 有效降雨量与强度
// P_e = Σ_{k=0}^{n−1} α^(n−1−k) · p[k]（权重以末日为锚，末日权重 1）；I = P_e / D。
export function effectiveRain(p, start, n, alpha) {
  let sum = 0;
  let w = 1;
  for (let k = n - 1; k >= 0; k--) {
    sum += w * p[start + k];
    w *= alpha;
  }
  return sum;
}

// ---------------------------------------------------------------- 4 合成编录
// 基准口径（α = 0.8、全窗口、I = P_e / D）下逐日算强度，首次超过隐藏真阈值 I_true = 40·D^(−0.75) 的那一天记为滑坡日。
// 编录只取决于降雨序列与事件切分，与界面上的 α / 窗口无关。
export function buildCatalog(p, events) {
  for (const e of events) {
    let day = 0;
    for (let k = 1; k <= e.n; k++) {
      const intensity = effectiveRain(p, e.start, k, 0.8) / k;
      if (intensity >= TRUTH.c * Math.pow(k, TRUTH.beta)) {
        day = k;
        break;
      }
    }
    e.slideDay = day;
    e.positive = day > 0;
  }
  return events;
}

// buildLab({ source, years, seed, split }) → { p, events, nEvents, nPositive, annualMean }
export function buildLab({ source = 'A', years = 20, seed = 2024, split = 'demo' } = {}) {
  const p = generateRain(source, years, seed);
  const events = buildCatalog(p, splitEvents(p, split));
  let nPositive = 0;
  for (const e of events) if (e.positive) nPositive++;
  let total = 0;
  for (let k = 0; k < p.length; k++) total += p[k];
  return { p, events, nEvents: events.length, nPositive, annualMean: total / Math.max(1, years) };
}

// ---------------------------------------------------------------- 5 口径取样
// 窗口：full = 事件全长；slide = 正事件截到滑坡日（负事件没有滑坡日，仍取全长）。
// 返回 { D, I, pos, n, nPos }：D 历时（d）、I 强度（mm/d）、pos 是否正事件。
export function eventSamples(p, events, { window = 'full', alpha = 0.8 } = {}) {
  const n = events.length;
  const D = new Float32Array(n);
  const I = new Float32Array(n);
  const pos = new Uint8Array(n);
  let nPos = 0;
  for (let k = 0; k < n; k++) {
    const e = events[k];
    const len = window === 'slide' && e.slideDay > 0 ? Math.min(e.slideDay, e.n) : e.n;
    D[k] = len;
    I[k] = effectiveRain(p, e.start, len, alpha) / len;
    pos[k] = e.positive ? 1 : 0;
    if (e.positive) nPos++;
  }
  return { D, I, pos, n, nPos };
}

// ---------------------------------------------------------------- 6 两族估计量
// 最小二乘：对 ln I、ln D 回归。σ = 残差标准差（自由度 n−2），SD(ln D) 为样本标准差（自由度 n−1）。
export function fitOLS(x, y) {
  const n = x.length;
  if (n < 3) return null;
  let sx = 0;
  let sy = 0;
  for (let k = 0; k < n; k++) {
    sx += x[k];
    sy += y[k];
  }
  const mx = sx / n;
  const my = sy / n;
  let sxx = 0;
  let sxy = 0;
  for (let k = 0; k < n; k++) {
    const dx = x[k] - mx;
    sxx += dx * dx;
    sxy += dx * (y[k] - my);
  }
  if (!(sxx > 0)) return null;
  const b = sxy / sxx;
  const a = my - b * mx;
  let sse = 0;
  for (let k = 0; k < n; k++) {
    const r = y[k] - (a + b * x[k]);
    sse += r * r;
  }
  const sigma = Math.sqrt(sse / Math.max(1, n - 2));
  const sdX = Math.sqrt(sxx / Math.max(1, n - 1));
  return finishFit(a, b, sigma, sdX, n);
}

// 分位回归：迭代重加权最小二乘（IRLS）。权重 w_i = τ / |r_i|（r_i > 0）或 (1 − τ) / |r_i|（r_i < 0），
// 每轮做一次加权最小二乘，迭代至系数变化小于 1e-6。|r_i| 下限取 1e-6，避免除零。
export function fitQuantile(x, y, tau, { maxIter = 200, tol = 1e-6 } = {}) {
  const n = x.length;
  const start = fitOLS(x, y);
  if (!start) return null;
  let a = start.a;
  let b = start.b;
  for (let iter = 0; iter < maxIter; iter++) {
    let sw = 0;
    let swx = 0;
    let swy = 0;
    let swxx = 0;
    let swxy = 0;
    for (let k = 0; k < n; k++) {
      const r = y[k] - (a + b * x[k]);
      const ar = Math.max(Math.abs(r), 1e-6);
      const w = (r > 0 ? tau : 1 - tau) / ar;
      sw += w;
      swx += w * x[k];
      swy += w * y[k];
      swxx += w * x[k] * x[k];
      swxy += w * x[k] * y[k];
    }
    const den = sw * swxx - swx * swx;
    if (!(Math.abs(den) > 1e-12)) break;
    const nb = (sw * swxy - swx * swy) / den;
    const na = (swy - nb * swx) / sw;
    const delta = Math.abs(na - a) + Math.abs(nb - b);
    a = na;
    b = nb;
    if (delta < tol) break;
  }
  let sse = 0;
  for (let k = 0; k < n; k++) {
    const r = y[k] - (a + b * x[k]);
    sse += r * r;
  }
  const sigma = Math.sqrt(sse / Math.max(1, n - 2));
  const mx = x.reduce((s, v) => s + v, 0) / n;
  let sxx = 0;
  for (let k = 0; k < n; k++) sxx += (x[k] - mx) * (x[k] - mx);
  const sdX = Math.sqrt(sxx / Math.max(1, n - 1));
  return finishFit(a, b, sigma, sdX, n);
}

function finishFit(a, b, sigma, sdX, n) {
  // SE(β) = σ / (SD(ln D) · √(n−1))
  const se = sdX > 0 ? sigma / (sdX * Math.sqrt(Math.max(1, n - 1))) : NaN;
  return { a, b, c: Math.exp(a), beta: b, sigma, sdX, n, se };
}

export function tauOf(estimator) {
  const m = /^q(\d+)$/.exec(estimator);
  return m ? Number(m[1]) / 100 : null;
}

// 取正样本的 (ln D, ln I) 后按估计量族拟合。
export function fitSamples(samples, estimator = 'ols') {
  const { D, I, pos, n } = samples;
  const xs = [];
  const ys = [];
  for (let k = 0; k < n; k++) {
    if (!pos[k] || !(D[k] > 0) || !(I[k] > 0)) continue;
    xs.push(Math.log(D[k]));
    ys.push(Math.log(I[k]));
  }
  const tau = tauOf(estimator);
  return tau == null ? fitOLS(xs, ys) : fitQuantile(xs, ys, tau);
}

// ---------------------------------------------------------------- 7 口径谱
// 3 源 × 2 窗口 × 2 α = 12 格；每格用最小二乘输出 c、β、SE(β) 与相对参照偏差。
// 斜率偏差 % = (β_cell − (−0.7592)) / 0.7592 × 100；
// 截距偏差 % = (c_cell − c_ref) / c_ref × 100，c_ref 取 32.8 / 44.9 / 70.4 / 103.7 中与 c_cell 最接近的一档（最近档匹配是演示设定）。
export function spectrumCell(lab, window, alpha) {
  const samples = eventSamples(lab.p, lab.events, { window, alpha });
  const fit = fitSamples(samples, 'ols');
  if (!fit) return { window, alpha, n: samples.nPos, c: NaN, beta: NaN, se: NaN, slopeDev: NaN, interceptDev: NaN, cRef: NaN };
  let cRef = REFERENCE.olsC[0];
  for (const c of REFERENCE.olsC) if (Math.abs(Math.log(c) - Math.log(fit.c)) < Math.abs(Math.log(cRef) - Math.log(fit.c))) cRef = c;
  return {
    window,
    alpha,
    n: fit.n,
    c: fit.c,
    beta: fit.beta,
    se: fit.se,
    slopeDev: ((fit.beta - REFERENCE.olsBeta) / Math.abs(REFERENCE.olsBeta)) * 100,
    interceptDev: ((fit.c - cRef) / cRef) * 100,
    cRef,
  };
}

// labs：{ A, B, C } 三个 buildLab 的结果。返回 12 格（按源 A/B/C、窗口全/滑、α 0.7/0.8 排列）。
export function spectrum(labs) {
  const cells = [];
  for (const src of SOURCES) {
    const lab = labs[src.id];
    for (const w of WINDOWS) for (const alpha of ALPHAS) cells.push({ source: src.id, ...spectrumCell(lab, w.id, alpha) });
  }
  return cells;
}

// ---------------------------------------------------------------- 8 判别指标
// 判正规则：I ≥ c · D^β。POD = TP/(TP+FN)；FAR = FP/(TP+FP)。
// AUC：固定 β，c 在对数尺度上取 201 个等距点扫阈值，得到 (FPR, TPR) 点列后梯形积分。
export function metrics(samples, c, beta) {
  const { D, I, pos, n } = samples;
  let tp = 0;
  let fn = 0;
  let fp = 0;
  let tn = 0;
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < n; k++) {
    if (!(D[k] > 0) || !(I[k] > 0)) continue;
    const hit = I[k] >= c * Math.pow(D[k], beta);
    if (pos[k]) {
      if (hit) tp++;
      else fn++;
    } else if (hit) fp++;
    else tn++;
    const v = Math.log(I[k]) - beta * Math.log(D[k]); // = ln c 的判别量
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const nPos = tp + fn;
  const nNeg = fp + tn;
  let auc = NaN;
  if (nPos > 0 && nNeg > 0 && hi > lo) {
    const M = 201;
    const pts = [
      [0, 0],
      [1, 1],
    ];
    for (let m = 0; m < M; m++) {
      const lc = lo + ((hi - lo) * m) / (M - 1);
      let a = 0;
      let b = 0;
      for (let k = 0; k < n; k++) {
        if (!(D[k] > 0) || !(I[k] > 0)) continue;
        const hit = Math.log(I[k]) - beta * Math.log(D[k]) >= lc;
        if (pos[k]) {
          if (hit) a++;
        } else if (hit) b++;
      }
      pts.push([b / nNeg, a / nPos]);
    }
    // 按 FPR 升序积分；FPR 相同的点（竖直段）按 TPR 升序排，竖直段宽度为零、不贡献面积。
    // 只按 FPR 排会让竖直段的端点次序不定，梯形面积随之为 0.25 或 0.5。
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    auc = 0;
    for (let m = 1; m < pts.length; m++) auc += ((pts[m][1] + pts[m - 1][1]) / 2) * (pts[m][0] - pts[m - 1][0]);
  }
  return {
    tp,
    fn,
    fp,
    tn,
    pod: nPos > 0 ? tp / nPos : NaN,
    far: tp + fp > 0 ? fp / (tp + fp) : NaN,
    auc,
  };
}

// ---------------------------------------------------------------- 9 三区投票
// K=2：截至滑坡日窗口、α = 0.8，两估计量族各一条成员线（最小二乘 + 分位回归 τ = 0.2）。
// K=4：全窗口、2 α（0.8 / 0.7）× 2 估计量族 = 4 条成员线。
// 判定规则（演示设定）：全部成员判超 → 可判正；全部成员判未超 → 可判负；成员不一致 → 不可判定。
export const VOTE_MEMBERS = {
  K2: [
    { window: 'slide', alpha: 0.8, estimator: 'ols' },
    { window: 'slide', alpha: 0.8, estimator: 'q20' },
  ],
  K4: [
    { window: 'full', alpha: 0.8, estimator: 'ols' },
    { window: 'full', alpha: 0.8, estimator: 'q20' },
    { window: 'full', alpha: 0.7, estimator: 'ols' },
    { window: 'full', alpha: 0.7, estimator: 'q20' },
  ],
};

// 拟合一组成员线：返回 [{ ...member, c, beta }]（拟合失败时 c / beta 为 NaN）。
export function memberLines(lab, members) {
  return members.map((m) => {
    const fit = fitSamples(eventSamples(lab.p, lab.events, { window: m.window, alpha: m.alpha }), m.estimator);
    return { ...m, c: fit ? fit.c : NaN, beta: fit ? fit.beta : NaN };
  });
}

// 对同一事件逐个成员判超（每个成员按自己的窗口与 α 取该事件的 D、I），输出三区计数。
export function vote(lab, lines) {
  const { p, events } = lab;
  let positive = 0;
  let negative = 0;
  let undecided = 0;
  for (const e of events) {
    let yes = 0;
    let no = 0;
    for (const ln of lines) {
      if (!Number.isFinite(ln.c) || !Number.isFinite(ln.beta)) continue;
      const len = ln.window === 'slide' && e.slideDay > 0 ? Math.min(e.slideDay, e.n) : e.n;
      const intensity = effectiveRain(p, e.start, len, ln.alpha) / len;
      if (intensity >= ln.c * Math.pow(len, ln.beta)) yes++;
      else no++;
    }
    if (yes > 0 && no === 0) positive++;
    else if (no > 0 && yes === 0) negative++;
    else undecided++;
  }
  const total = events.length;
  return { positive, negative, undecided, total, undecidedRate: total > 0 ? undecided / total : NaN };
}

// ---------------------------------------------------------------- 10 样本量门槛
// SE(β) = σ / (SD(ln D) · √(n−1))；按 SE ∝ n^(−1/2) 反解目标半宽 h 所需正样本数：
// n = 1 + (σ / (SD(ln D) · h))²。h 取 SE(β) 口径，属演示设定。
export function sampleThresholds(fit) {
  if (!fit || !(fit.sdX > 0)) return TARGET_HALF_WIDTHS.map((h) => ({ h, n: NaN }));
  return TARGET_HALF_WIDTHS.map((h) => ({ h, n: Math.ceil(1 + Math.pow(fit.sigma / (fit.sdX * h), 2)) }));
}

// ---------------------------------------------------------------- 11 阈值带宽
// W(D) = 同一源下 8 条曲线（2 窗口 × 2 α × 2 估计量族，分位族取 τ = 0.2 档）
// 在同一历时 D 处纵坐标上界与下界之比（无量纲比值，不是绝对跨度，也不是置信区间）。
export function bandwidthCurves(lab) {
  const lines = [];
  for (const w of WINDOWS) {
    for (const alpha of ALPHAS) {
      for (const estimator of ['ols', 'q20']) {
        const fit = fitSamples(eventSamples(lab.p, lab.events, { window: w.id, alpha }), estimator);
        if (fit) lines.push({ window: w.id, alpha, estimator, c: fit.c, beta: fit.beta, se: fit.se });
      }
    }
  }
  return lines;
}

export function bandwidth(lines, Ds) {
  return Ds.map((D) => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const ln of lines) {
      const v = ln.c * Math.pow(D, ln.beta);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return lo > 0 ? hi / lo : NaN;
  });
}

// 阈值线上的一点：I = c · D^β
export function lineAt(line, D) {
  return line.c * Math.pow(D, line.beta);
}

// ---------------------------------------------------------------- 12 结构核对与最贴近格
// 把一组数值换成名次（1 起，升序；非有限值排最前）。并列不取平均名次：连续量上并列的概率为零。
function rankOf(values) {
  const idx = values.map((v, i) => [Number.isFinite(v) ? v : -Infinity, i]);
  idx.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const ranks = new Array(values.length);
  for (let k = 0; k < idx.length; k++) ranks[idx[k][1]] = k + 1;
  return ranks;
}

// sourceOrders(base, cells)：逐源比较同源 4 格（2 窗口 × 2 α）按斜率偏差的名次是否不变。
// 返回 { total, same }：total = 源数，same = 名次完全一致的源数。cells 按 spectrum 的顺序排列（每源 4 格）。
export function sourceOrders(base, cells) {
  const total = SOURCES.length;
  let same = 0;
  for (let s = 0; s < total; s++) {
    const lo = s * 4;
    const rb = rankOf(base.slice(lo, lo + 4).map((c) => c.slopeDev));
    const rc = rankOf(cells.slice(lo, lo + 4).map((c) => c.slopeDev));
    if (rb.length === 4 && rc.length === 4 && rb.every((v, k) => v === rc[k])) same++;
  }
  return { total, same };
}

// structureCompare(base, cells)：当前 12 格与基准样本量下的 12 格逐格比较。
// 返回 { n, signSame, rankSame, rho, absBase, absNow, seMinRatio, seMaxRatio, orderSame, orderTotal }：
//   signSame  偏差符号没变的格数；rankSame  名次没变的格数；rho  名次的 Spearman 秩相关；
//   absBase / absNow  偏差绝对值的均值（看口径偏差有没有随样本增加而收窄）；
//   seMinRatio / seMaxRatio  当前 SE(β) 与基准 SE(β) 之比的最小值与最大值（看抽样误差收窄了多少）；
//   orderSame / orderTotal  同源 4 格名次没变的源数（见 sourceOrders）。
export function structureCompare(base, cells) {
  const n = Math.min(base.length, cells.length);
  const empty = {
    n: 0,
    signSame: 0,
    rankSame: 0,
    rho: NaN,
    absBase: NaN,
    absNow: NaN,
    seMinRatio: NaN,
    seMaxRatio: NaN,
    orderSame: 0,
    orderTotal: SOURCES.length,
  };
  if (!n) return empty;
  let signSame = 0;
  let absBase = 0;
  let absNow = 0;
  for (let k = 0; k < n; k++) {
    const b = base[k].slopeDev;
    const c = cells[k].slopeDev;
    if (!Number.isFinite(b) || !Number.isFinite(c)) continue;
    if (Math.sign(b) === Math.sign(c)) signSame++;
    absBase += Math.abs(b);
    absNow += Math.abs(c);
  }
  const rb = rankOf(base.map((c) => c.slopeDev));
  const rc = rankOf(cells.map((c) => c.slopeDev));
  let rankSame = 0;
  let d2 = 0;
  for (let k = 0; k < n; k++) {
    if (rb[k] === rc[k]) rankSame++;
    d2 += (rb[k] - rc[k]) * (rb[k] - rc[k]);
  }
  const rho = n > 1 ? 1 - (6 * d2) / (n * (n * n - 1)) : NaN;
  let seMin = Infinity;
  let seMax = -Infinity;
  for (let k = 0; k < n; k++) {
    const b = base[k].se;
    const c = cells[k].se;
    if (!(b > 0) || !(c > 0) || b > SE_USABLE || c > SE_USABLE) continue; // 斜率不可辨识的格不计入收窄倍数
    const r = c / b;
    if (r < seMin) seMin = r;
    if (r > seMax) seMax = r;
  }
  const ord = sourceOrders(base, cells);
  return {
    n,
    signSame,
    rankSame,
    rho,
    absBase: absBase / n,
    absNow: absNow / n,
    seMinRatio: Number.isFinite(seMin) ? seMin : NaN,
    seMaxRatio: Number.isFinite(seMax) ? seMax : NaN,
    orderSame: ord.same,
    orderTotal: ord.total,
  };
}

// closestCells(cells, count)：偏差绝对值最小的 count 格的下标（升序），拟合失败的格不参与。
export function closestCells(cells, count = 2) {
  const list = [];
  for (let k = 0; k < cells.length; k++) if (Number.isFinite(cells[k].slopeDev)) list.push(k);
  list.sort((p, q) => Math.abs(cells[p].slopeDev) - Math.abs(cells[q].slopeDev) || p - q);
  return list.slice(0, count);
}

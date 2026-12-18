// smoke-rainlab.mjs —— 04-B 降雨阈值实验室纯计算部分（rainlab.core.js）的 Node 自测。
// 运行：node scripts/smoke-rainlab.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  SOURCES,
  WINDOWS,
  ESTIMATORS,
  SPLITS,
  ALPHAS,
  TAUS,
  TARGET_HALF_WIDTHS,
  SPLIT_RULES,
  REFERENCE,
  TRUTH,
  SE_USABLE,
  isFloodDay,
  generateRain,
  splitEvents,
  effectiveRain,
  buildCatalog,
  buildLab,
  eventSamples,
  fitOLS,
  fitQuantile,
  tauOf,
  fitSamples,
  spectrum,
  metrics,
  VOTE_MEMBERS,
  memberLines,
  vote,
  sampleThresholds,
  bandwidthCurves,
  bandwidth,
  lineAt,
  structureCompare,
  sourceOrders,
  closestCells,
} from '../src/modules/rainlab.core.js';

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
const DEFAULTS = { source: 'A', years: 20, seed: 2024, split: 'demo' };
const allLabs = (years, seed = 2024, split = 'demo') => ({
  A: buildLab({ source: 'A', years, seed, split }),
  B: buildLab({ source: 'B', years, seed, split }),
  C: buildLab({ source: 'C', years, seed, split }),
});
const labs20 = allLabs(20);

// 独立写法：按定义直接算有效降雨量（权重以末日为锚）
function peByDefinition(p, start, n, alpha) {
  let sum = 0;
  for (let k = 0; k < n; k++) sum += Math.pow(alpha, n - 1 - k) * p[start + k];
  return sum;
}
// 独立写法：分位回归 IRLS（显式加权正规方程）
function naiveQuantile(x, y, tau) {
  const n = x.length;
  let a = 0;
  let b = 0;
  for (let iter = 0; iter < 200; iter++) {
    let sw = 0;
    let swx = 0;
    let swy = 0;
    let swxx = 0;
    let swxy = 0;
    for (let i = 0; i < n; i++) {
      const r = y[i] - (a + b * x[i]);
      const w = (r > 0 ? tau : 1 - tau) / Math.max(Math.abs(r), 1e-6);
      sw += w;
      swx += w * x[i];
      swy += w * y[i];
      swxx += w * x[i] * x[i];
      swxy += w * x[i] * y[i];
    }
    const nb = (sw * swxy - swx * swy) / (sw * swxx - swx * swx);
    const na = (swy - nb * swx) / sw;
    const delta = Math.abs(na - a) + Math.abs(nb - b);
    a = na;
    b = nb;
    if (delta < 1e-6) break;
  }
  return { a, b };
}
function pinLoss(x, y, a, b, tau) {
  let sum = 0;
  for (let i = 0; i < x.length; i++) {
    const r = y[i] - (a + b * x[i]);
    sum += r > 0 ? tau * r : (1 - tau) * -r;
  }
  return sum;
}

check('口径清单：3 源 × 2 窗口 × 5 估计量 × 2 切分；α 两档、τ 四档、半宽四档', () => {
  assert(SOURCES.map((s) => s.id).join('') === 'ABC', '降水源');
  assert(WINDOWS.map((w) => w.id).join(',') === 'full,slide', '窗口');
  assert(ESTIMATORS.map((e) => e.id).join(',') === 'ols,q20,q40,q60,q80', '估计量族');
  assert(SPLITS.map((s) => s.id).join(',') === 'demo,public', '事件切分口径');
  assert(ALPHAS.join(',') === '0.7,0.8' && TAUS.join(',') === '0.2,0.4,0.6,0.8', 'α 与 τ');
  assert(TARGET_HALF_WIDTHS.join(',') === '0.2,0.15,0.1,0.05', '目标半宽');
  assert(SPLIT_RULES.demo.start === 4 && SPLIT_RULES.demo.quiet === 2 && SPLIT_RULES.demo.cap === 13, '演示切分参数');
  assert(SPLIT_RULES.public.start === 5 && SPLIT_RULES.public.dryQuiet === 2 && SPLIT_RULES.public.wetQuiet === 4, '公开切分参数');
  assert(REFERENCE.olsBeta === -0.7592 && REFERENCE.olsC.join(',') === '32.8,44.9,70.4,103.7', '参照最小二乘');
  assert(REFERENCE.quantC.join(',') === '30,47.5,58,121.9' && REFERENCE.quantBeta.join(',') === '-0.643,-0.7843,-0.6541,-0.897', '参照分位回归');
  assert(TRUTH.c === 40 && TRUTH.beta === -0.75, '隐藏真阈值');
  assert(tauOf('ols') === null && tauOf('q20') === 0.2 && tauOf('q80') === 0.8, 'tauOf');
  assert(isFloodDay(119) === false && isFloodDay(120) && isFloodDay(272) && isFloodDay(273) === false, '汛期边界');
});

check('同一 seed 加样本＝延长同一条序列；换 seed 序列不同', () => {
  for (const src of ['A', 'B', 'C']) {
    const short = generateRain(src, 20, 2024);
    const long = generateRain(src, 30, 2024);
    assert(short.length === 20 * 365 && long.length === 30 * 365, `${src} 序列长度`);
    for (let k = 0; k < short.length; k++) {
      if (short[k] !== long[k]) throw new Error(`${src} 源第 ${k} 日与延长序列不一致`);
    }
    const other = generateRain(src, 20, 2025);
    let diff = 0;
    for (let k = 0; k < short.length; k++) if (short[k] !== other[k]) diff++;
    // A、C 源非汛期恒为 0，只有汛期 153 天 × 20 年会变，所以门槛按 30% 取
    assert(diff > short.length * 0.3, `${src} 源换 seed 后应有明显不同（不同 ${diff} 日）`);
    assert(short.every((v) => v >= 0 && Number.isFinite(v)), `${src} 源日雨量非负有限`);
  }
});

check('A 源：仅汛期产雨，年雨量约 1200 mm', () => {
  const p = generateRain('A', 200, 2024);
  let total = 0;
  for (let d = 0; d < p.length; d++) {
    const doy = d % 365;
    if (!isFloodDay(doy)) assert(p[d] === 0, `非汛期第 ${d} 日有雨 ${p[d]}`);
    total += p[d];
  }
  const annual = total / 200;
  near(annual, 1200, 36, '200 年平均年雨量');
  near(labs20.A.annualMean, 1177, 1, '默认 20 年样本的年雨量');
});

check('B 源：年雨量约 1200 mm；湿日次日有雨概率 0.5；干日转湿 0.2', () => {
  const p = generateRain('B', 200, 2024);
  let total = 0;
  let wet = 0;
  let ww = 0;
  let dd = 0;
  let dw = 0;
  for (let d = 0; d < p.length; d++) {
    total += p[d];
    const w = p[d] > 0;
    if (w) wet++;
    if (d === 0) continue;
    const prev = p[d - 1] > 0;
    if (prev) {
      dd++;
      if (w) ww++;
    } else {
      dw++;
      if (w) ww += 0; // 占位，保持变量含义清晰
    }
  }
  // 干日转湿单独统计
  let dryDays = 0;
  let dryToWet = 0;
  for (let d = 1; d < p.length; d++) {
    if (p[d - 1] > 0) continue;
    dryDays++;
    if (p[d] > 0) dryToWet++;
  }
  void dw;
  near(total / 200, 1200, 60, '200 年平均年雨量');
  near(ww / dd, 0.5, 0.02, '湿日次日有雨概率');
  near(dryToWet / dryDays, 0.2, 0.02, '干日次日有雨概率');
  near(wet / p.length, 0.2 / 0.7, 0.01, '湿日占比');
  near(labs20.B.annualMean, 1263, 1, '默认 20 年样本的年雨量');
});

check('C 源：每年 2—3 场强事件（80—200 mm/d、持续 2—4 d）+ 与 A 同量级的背景雨', () => {
  const p = generateRain('C', 200, 2024);
  let strong = 0;
  let background = 0;
  let bad = 0;
  let over = 0; // 背景指数分布的尾巴偶尔也会 ≥ 80 mm：孤立一天，或紧贴强事件多出一天
  for (let y = 0; y < 200; y++) {
    const runs = [];
    let cur = 0;
    for (let d = 0; d < 365; d++) {
      const v = p[y * 365 + d];
      if (v >= 80) {
        strong += v;
        cur++;
        if (v > 200) bad++;
      } else {
        background += v;
        if (cur) runs.push(cur);
        cur = 0;
      }
    }
    if (cur) runs.push(cur);
    // 强事件至少持续 2 d；只数持续 2 d 以上的连续段
    const events = runs.filter((r) => r >= 2);
    if (events.length < 2 || events.length > 3) bad++;
    for (const r of events) {
      if (r > 4) over++;
      if (r < 2) bad++;
    }
  }
  assert(bad === 0, `强事件场次或持续天数越界 ${bad} 处`);
  assert(over <= 2, `强事件被背景雨拖长 ${over} 处`);
  near(background / 200, 1200, 140, '背景年雨量');
  near(labs20.C.annualMean, 2134, 1, '默认 20 年样本的年雨量');
});

check('事件切分（本演示口径）：≥4 mm 起、连续 2 日 <4 mm 止、历时上限 13 d', () => {
  const p = Float32Array.from([5, 6, 2, 2, 0, 0, 7, 0, 0, 0]);
  const ev = splitEvents(p, 'demo');
  assert(ev.length === 2, `应切出 2 场，实际 ${ev.length}`);
  assert(ev[0].start === 0 && ev[0].n === 2, `第 1 场 start=${ev[0].start} n=${ev[0].n}`);
  assert(ev[1].start === 6 && ev[1].n === 1, `第 2 场 start=${ev[1].start} n=${ev[1].n}`);
  // 3.9 mm 不算起点，4 mm 算
  assert(splitEvents(Float32Array.from([3.9, 0, 0]), 'demo').length === 0, '3.9 mm 不应起事件');
  assert(splitEvents(Float32Array.from([4, 0, 0]), 'demo').length === 1, '4 mm 应起事件');
  // 末尾没有凑够 2 个无雨日：历时取到最后一个有雨日
  const tail = splitEvents(Float32Array.from([6, 5, 5, 0]), 'demo');
  assert(tail.length === 1 && tail[0].n === 3, `末尾事件历时 ${tail.length ? tail[0].n : '无'}`);
  // 连续 20 个雨日：截断到 13 d，超出部分不另起事件
  const long = splitEvents(new Float32Array(30).fill(10), 'demo');
  assert(long.length === 1 && long[0].start === 0 && long[0].n === 13, `长事件 ${JSON.stringify(long)}`);
  // 真实序列：默认样本 A 源 320 场
  assert(labs20.A.nEvents === 320, `A 源 20 年事件数 ${labs20.A.nEvents}`);
});

check('事件切分（公开对照口径）：>5 mm 起；干旱期连续 2 日无雨止、湿润期连续 4 日无雨止', () => {
  // 非汛期（日序 < 120）：连续 2 日无雨（< 0.1 mm）即止
  const dry = new Float32Array(365);
  dry[10] = 6;
  dry[12] = 7; // 中间只隔 1 个无雨日：仍算同一场，历时 3 d
  const e1 = splitEvents(dry, 'public');
  assert(e1.length === 1 && e1[0].start === 10 && e1[0].n === 3, `干旱期事件 ${JSON.stringify(e1)}`);
  // 隔 2 个无雨日：拆成两场
  const dry2 = new Float32Array(365);
  dry2[10] = 6;
  dry2[13] = 7;
  const e1b = splitEvents(dry2, 'public');
  assert(e1b.length === 2 && e1b[0].n === 1 && e1b[1].start === 13 && e1b[1].n === 1, `隔 2 个无雨日 ${JSON.stringify(e1b)}`);
  // 0.2 mm 算有雨：事件延续到下一个有雨日
  const d2 = new Float32Array(365);
  d2[10] = 6;
  d2[11] = 0.2;
  d2[12] = 0.05;
  d2[13] = 0.05;
  const e2 = splitEvents(d2, 'public');
  assert(e2.length === 1 && e2[0].n === 2, `0.2 mm 应算有雨：${JSON.stringify(e2)}`);
  // 恰好 5 mm 不起事件
  const d3 = new Float32Array(365);
  d3[10] = 5;
  assert(splitEvents(d3, 'public').length === 0, '5 mm 不应起事件');
  // 汛期（日序 120—272）：要连续 4 日无雨才止
  const wet = new Float32Array(365);
  wet[120] = 6;
  wet[124] = 7;
  const e4 = splitEvents(wet, 'public');
  assert(e4.length === 1 && e4[0].start === 120 && e4[0].n === 5, `湿润期事件 ${JSON.stringify(e4)}`);
  // 公开口径同样套 13 d 上限
  const long = splitEvents(new Float32Array(30).fill(10), 'public');
  assert(long.length === 1 && long[0].n === 13, '公开口径 13 d 上限');
  // 两种口径在默认样本上给出不同的事件数
  assert(buildLab({ ...DEFAULTS, split: 'public' }).nEvents !== labs20.A.nEvents, '两种切分口径应给出不同事件数');
});

check('有效降雨量：P_e = Σ α^(n−1−k)·p[k]，与手算一致', () => {
  const p = [10, 20, 30];
  near(effectiveRain(p, 0, 3, 0.8), 30 + 0.8 * 20 + 0.64 * 10, 1e-9, 'α = 0.8');
  near(effectiveRain(p, 0, 3, 1), 60, 1e-9, 'α = 1');
  near(effectiveRain(p, 0, 3, 0), 30, 1e-9, 'α = 0');
  near(effectiveRain(p, 1, 2, 0.8), 30 + 0.8 * 20, 1e-9, '起点偏移');
  // 随机核对：与按定义直接算的结果一致
  const lab = labs20.A;
  for (let k = 0; k < 40; k++) {
    const e = lab.events[k * 7];
    near(effectiveRain(lab.p, e.start, e.n, 0.7), peByDefinition(lab.p, e.start, e.n, 0.7), 1e-3, `第 ${k} 场`);
  }
  // α 越小，长历时事件的有效雨强越低
  for (const src of ['A', 'B', 'C']) {
    const lab = labs20[src];
    let longer = 0;
    let total = 0;
    for (const e of lab.events) {
      if (e.n < 5) continue;
      total++;
      if (effectiveRain(lab.p, e.start, e.n, 0.7) < effectiveRain(lab.p, e.start, e.n, 0.8)) longer++;
    }
    assert(longer === total, `${src} 源：${total} 场长历时事件里有 ${total - longer} 场 α=0.7 时反而更高`);
  }
});

check('合成编录：事件内强度首次超过隐藏真阈值的那一天记为滑坡日', () => {
  // [10, 10, 100]：第 3 日 P_e = 114.4、I = 38.13 ≥ 40·3^(−0.75) = 17.50；前两日不超
  const p = Float32Array.from([10, 10, 100, 0, 0]);
  const ev = buildCatalog(p, splitEvents(p, 'demo'));
  assert(ev.length === 1 && ev[0].slideDay === 3 && ev[0].positive === true, `滑坡日 ${JSON.stringify(ev)}`);
  // 从不超阈值：没有滑坡记录
  const q = Float32Array.from([5, 5, 0, 0]);
  const ev2 = buildCatalog(q, splitEvents(q, 'demo'));
  assert(ev2.length === 1 && ev2[0].slideDay === 0 && ev2[0].positive === false, '不应记滑坡');
  // 默认样本的正事件数
  assert(labs20.A.nPositive === 23 && labs20.B.nPositive === 134 && labs20.C.nPositive === 57, '默认样本正事件数');
  // 编录只取决于降雨序列与切分，与界面 α / 窗口无关：eventSamples 不改写 events
  const before = JSON.stringify(labs20.A.events);
  eventSamples(labs20.A.p, labs20.A.events, { window: 'slide', alpha: 0.7 });
  assert(JSON.stringify(labs20.A.events) === before, '取样不应改写编录');
  // 固定 seed 可复现
  const again = buildLab(DEFAULTS);
  assert(JSON.stringify(again.events) === JSON.stringify(labs20.A.events), '同参数两次结果应一致');
});

check('口径取样：全窗口取事件全长；截至滑坡日把正事件截到滑坡日', () => {
  const p = Float32Array.from([10, 10, 100, 5, 5, 5, 5, 5, 5, 5, 0, 0]);
  const lab = { p, events: buildCatalog(p, splitEvents(p, 'demo')) };
  assert(lab.events[0].n === 10 && lab.events[0].slideDay === 3, '构造的事件');
  const full = eventSamples(lab.p, lab.events, { window: 'full', alpha: 0.8 });
  const slide = eventSamples(lab.p, lab.events, { window: 'slide', alpha: 0.8 });
  near(full.D[0], 10, 1e-9, '全窗口历时');
  near(full.I[0], peByDefinition(p, 0, 10, 0.8) / 10, 1e-4, '全窗口强度');
  near(slide.D[0], 3, 1e-9, '截至滑坡日历时');
  near(slide.I[0], 114.4 / 3, 1e-4, '截至滑坡日强度');
  assert(full.n === 1 && full.nPos === 1 && full.pos[0] === 1, '样本计数');
  // 负事件没有滑坡日：两个窗口下完全相同
  const q = Float32Array.from([5, 5, 0, 0]);
  const neg = { p: q, events: buildCatalog(q, splitEvents(q, 'demo')) };
  const nf = eventSamples(neg.p, neg.events, { window: 'full', alpha: 0.8 });
  const ns = eventSamples(neg.p, neg.events, { window: 'slide', alpha: 0.8 });
  assert(nf.D[0] === ns.D[0] && nf.I[0] === ns.I[0] && ns.pos[0] === 0, '负事件两窗口应一致');
});

check('最小二乘：无噪声数据还原真值；SE(β) = σ / (SD(ln D)·√(n−1))', () => {
  const x = [0, 0.5, 1, 1.5, 2, 2.5];
  const y = x.map((v) => 2 + 3 * v);
  const f = fitOLS(x, y);
  near(f.a, 2, 1e-9, '截距');
  near(f.b, 3, 1e-9, '斜率');
  near(f.c, Math.exp(2), 1e-9, 'c = e^a');
  near(f.sigma, 0, 1e-9, '残差标准差');
  near(f.se, 0, 1e-9, 'SE');
  // 带残差：手算 σ 与 SE
  const y2 = [1.1, 1.9, 3.2, 3.8, 5.3, 5.7];
  const g = fitOLS(x, y2);
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y2.reduce((s, v) => s + v, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (let k = 0; k < n; k++) {
    sxx += (x[k] - mx) ** 2;
    sxy += (x[k] - mx) * (y2[k] - my);
  }
  const b = sxy / sxx;
  const a = my - b * mx;
  let sse = 0;
  for (let k = 0; k < n; k++) sse += (y2[k] - (a + b * x[k])) ** 2;
  near(g.b, b, 1e-12, '斜率');
  near(g.sigma, Math.sqrt(sse / (n - 2)), 1e-12, 'σ');
  near(g.se, Math.sqrt(sse / (n - 2)) / (Math.sqrt(sxx / (n - 1)) * Math.sqrt(n - 1)), 1e-12, 'SE(β)');
  assert(fitOLS([0, 1], [0, 1]) === null, 'n < 3 应返回 null');
  assert(fitOLS([1, 1, 1, 1], [0, 1, 2, 3]) === null, 'ln D 无变化应返回 null');
});

check('分位回归（IRLS）：无噪声还原；四档 τ 不交叉；与独立写法一致；目标函数不劣于最小二乘线', () => {
  const x = [];
  const y = [];
  for (let k = 0; k < 40; k++) {
    const v = Math.log(1 + k * 0.3);
    x.push(v);
    y.push(1.2 - 0.8 * v + (k % 5 === 0 ? -0.5 : k % 5 === 1 ? 0.1 : 0.35));
  }
  for (const tau of TAUS) {
    const clean = fitQuantile(x, x.map((v) => 0.7 - 1.1 * v), tau);
    near(clean.a, 0.7, 1e-6, `τ=${tau} 无噪声截距`);
    near(clean.b, -1.1, 1e-6, `τ=${tau} 无噪声斜率`);
    const f = fitQuantile(x, y, tau);
    const ref = naiveQuantile(x, y, tau);
    near(f.a, ref.a, 1e-5, `τ=${tau} 与独立写法截距一致`);
    near(f.b, ref.b, 1e-5, `τ=${tau} 与独立写法斜率一致`);
    const ols = fitOLS(x, y);
    assert(pinLoss(x, y, f.a, f.b, tau) <= pinLoss(x, y, ols.a, ols.b, tau) + 1e-9, `τ=${tau} 的目标函数应不劣于最小二乘线`);
  }
  // 同一 x 处，τ 越大拟合值越高（分位线不交叉）
  const fits = TAUS.map((tau) => fitQuantile(x, y, tau));
  for (const xv of [Math.log(1), Math.log(6), Math.log(12.7)]) {
    for (let k = 1; k < fits.length; k++) {
      const lo = fits[k - 1].a + fits[k - 1].b * xv;
      const hi = fits[k].a + fits[k].b * xv;
      assert(hi >= lo - 1e-3, `x=${xv.toFixed(2)} 处 τ=${TAUS[k]} 的拟合值 ${hi.toFixed(4)} 低于 τ=${TAUS[k - 1]} 的 ${lo.toFixed(4)}`);
    }
  }
});

check('判别指标：POD / FAR / AUC 边界值与手算一致', () => {
  // 阈值 I = 40·D^(−1)：(1,40) 判超、(2,20) 判超、(3,10) 未超、(4,15) 判超
  const s = { D: Float32Array.from([1, 2, 3, 4]), I: Float32Array.from([40, 20, 10, 15]), pos: Uint8Array.from([1, 1, 0, 0]), n: 4 };
  const m = metrics(s, 40, -1);
  assert(m.tp === 2 && m.fn === 0 && m.fp === 1 && m.tn === 1, `计数 ${JSON.stringify(m)}`);
  near(m.pod, 1, 1e-12, 'POD');
  near(m.far, 1 / 3, 1e-12, 'FAR');
  near(m.auc, 0.5, 1e-9, 'AUC（正样本判别量都等于 40，负样本 30 与 60）');
  // 完全分开：AUC = 1、FAR = 0
  const s2 = { D: Float32Array.from([1, 2, 1, 2]), I: Float32Array.from([100, 100, 10, 10]), pos: Uint8Array.from([1, 1, 0, 0]), n: 4 };
  const m2 = metrics(s2, 40, -1);
  assert(m2.tp === 2 && m2.fp === 0 && m2.fn === 0 && m2.tn === 2, '完全分开的计数');
  near(m2.auc, 1, 1e-9, 'AUC');
  near(m2.far, 0, 1e-12, 'FAR');
  // 全部漏报：POD = 0
  const s3 = { D: Float32Array.from([1, 1]), I: Float32Array.from([1, 100]), pos: Uint8Array.from([1, 0]), n: 2 };
  const m3 = metrics(s3, 1e6, 0);
  assert(m3.tp === 0 && m3.fn === 1 && m3.fp === 0 && m3.tn === 1, '全部漏报');
  near(m3.pod, 0, 1e-12, 'POD');
  assert(Number.isNaN(m3.far), '没有判超事件时 FAR 无定义');
  // 判正规则是 I ≥ c·D^β（等于算超）
  const s4 = { D: Float32Array.from([2]), I: Float32Array.from([20]), pos: Uint8Array.from([1]), n: 1 };
  assert(metrics(s4, 40, -1).tp === 1, 'I = c·D^β 应判超');
  assert(metrics(s4, 40.0001, -1).tp === 0, 'I < c·D^β 不判超');
});

check('三区投票：全部判超 → 可判正；全部判未超 → 可判负；不一致 → 不可判定', () => {
  const p = Float32Array.from([10, 10, 10, 0, 0, 60, 60, 0, 0, 0, 60, 5, 0, 0]);
  const events = [
    { start: 0, n: 3, slideDay: 0, positive: false },
    { start: 5, n: 2, slideDay: 2, positive: true },
    { start: 10, n: 2, slideDay: 1, positive: true },
  ];
  const lines = [
    { window: 'full', alpha: 0.8, c: 30, beta: -0.5 },
    { window: 'slide', alpha: 0.8, c: 70, beta: -0.5 },
  ];
  const v = vote({ p, events }, lines);
  assert(v.positive === 1 && v.negative === 1 && v.undecided === 1 && v.total === 3, `三区计数 ${JSON.stringify(v)}`);
  near(v.undecidedRate, 1 / 3, 1e-12, '不可判定率');
  // 成员线拟合失败（NaN）时不参与表决
  const v2 = vote({ p, events }, [{ ...lines[0], c: NaN }, lines[1]]);
  assert(v2.total === 3 && v2.positive + v2.negative + v2.undecided === 3, '含 NaN 成员时计数仍闭合');
  // 默认样本：K=2 与 K=4 的成员数与定义
  assert(VOTE_MEMBERS.K2.length === 2 && VOTE_MEMBERS.K2.every((m) => m.window === 'slide' && m.alpha === 0.8), 'K=2 定义');
  assert(VOTE_MEMBERS.K4.length === 4 && VOTE_MEMBERS.K4.every((m) => m.window === 'full'), 'K=4 定义');
  const k2 = vote(labs20.A, memberLines(labs20.A, VOTE_MEMBERS.K2));
  assert(k2.total === labs20.A.nEvents && k2.undecidedRate > 0 && k2.undecidedRate < 0.2, `A 源 K=2 ${JSON.stringify(k2)}`);
  const k4 = vote(labs20.A, memberLines(labs20.A, VOTE_MEMBERS.K4));
  assert(k4.undecided >= k2.undecided, 'K=4 的成员更多，不可判定不应少于 K=2');
});

check('样本量门槛：n = 1 + (σ / (SD(ln D)·h))²，四档半宽单调', () => {
  const th = sampleThresholds({ sigma: 0.3, sdX: 0.5 });
  assert(th.map((t) => t.n).join(',') === '10,17,37,145', `手算门槛 ${th.map((t) => t.n).join(',')}`);
  // SE ∝ n^(−1/2)：把门槛代回，SE(β) 应等于目标半宽
  for (const t of th) near(0.3 / (0.5 * Math.sqrt(t.n - 1)), t.h, 0.3 / (0.5 * Math.sqrt(t.n - 1)) * 0.12, `h=${t.h} 的反算 SE`);
  const real = sampleThresholds(fitSamples(eventSamples(labs20.A.p, labs20.A.events, { window: 'full', alpha: 0.8 }), 'ols'));
  assert(real.map((t) => t.n).join(',') === '11,19,41,161', `A 源默认样本门槛 ${real.map((t) => t.n).join(',')}`);
  for (let k = 1; k < real.length; k++) assert(real[k].n > real[k - 1].n, '半宽越窄所需样本越多');
  assert(sampleThresholds(null).every((t) => Number.isNaN(t.n)), '无拟合时返回 NaN');
});

check('阈值带宽：W(D) = 同一 D 处上界与下界之比（无量纲）', () => {
  const lines = [
    { c: 10, beta: 0 },
    { c: 20, beta: 0 },
    { c: 40, beta: -1 },
  ];
  const w = bandwidth(lines, [1, 2, 4]);
  near(w[0], 4, 1e-12, 'D = 1');
  near(w[1], 2, 1e-12, 'D = 2');
  near(w[2], 2, 1e-12, 'D = 4');
  near(lineAt({ c: 40, beta: -0.75 }, 4), 40 * Math.pow(4, -0.75), 1e-12, '阈值线上一点');
  const curves = bandwidthCurves(labs20.B);
  assert(curves.length === 8, `同一源应有 8 条曲线，实际 ${curves.length}`);
  const wb = bandwidth(curves, [1, 2, 4, 8, 13]);
  assert(wb.every((v) => v >= 1 && Number.isFinite(v)), '带宽不小于 1');
});

check('口径谱：12 格、偏差定义、最贴近两格', () => {
  const cells = spectrum(labs20);
  assert(cells.length === 12, '12 格');
  assert(cells[0].source === 'A' && cells[0].window === 'full' && cells[0].alpha === 0.7 && cells[3].window === 'slide' && cells[3].alpha === 0.8, '排列顺序');
  assert(cells[4].source === 'B' && cells[8].source === 'C', '按源排列');
  for (const c of cells) {
    near(c.slopeDev, ((c.beta - REFERENCE.olsBeta) / Math.abs(REFERENCE.olsBeta)) * 100, 1e-9, '斜率偏差定义');
    const nearest = REFERENCE.olsC.reduce((best, v) => (Math.abs(Math.log(v) - Math.log(c.c)) < Math.abs(Math.log(best) - Math.log(c.c)) ? v : best));
    assert(c.cRef === nearest, '截距参照取最近档');
    near(c.interceptDev, ((c.c - c.cRef) / c.cRef) * 100, 1e-9, '截距偏差定义');
    assert(c.n === labs20[c.source].nPositive, '每格样本数 = 该源正事件数');
    assert(c.slopeDev < 0, `${c.source} ${c.window} α=${c.alpha} 的斜率偏差应为负（${c.slopeDev.toFixed(1)}%）`);
  }
  const near2 = closestCells(cells);
  assert(near2.length === 2 && near2[0] !== near2[1], '最贴近两格');
  assert(cells[near2[0]].alpha === 0.8 && cells[near2[1]].alpha === 0.8, '默认样本下最贴近的两格 α 同为 0.8');
  assert(cells[near2[0]].source !== cells[near2[1]].source, '最贴近的两格来自不同降水源');
  // 结构核对函数：手造两格
  const base = [{ slopeDev: -30 }, { slopeDev: -10 }, { slopeDev: 20 }];
  const now = [{ slopeDev: -25 }, { slopeDev: 5 }, { slopeDev: 18 }];
  const sc = structureCompare(base, now);
  // 符号：第 2 格由负变正，不一致；名次：三格都没变
  assert(sc.signSame === 2 && sc.rankSame === 3 && sc.n === 3, `手造结构 ${JSON.stringify(sc)}`);
  near(sc.rho, 1, 1e-12, '秩相关');
  near(sc.absBase, 20, 1e-12, '基准偏差均值');
  near(sc.absNow, 16, 1e-12, '当前偏差均值');
  // 手造的格没有 se：SE 比值为 NaN；源数按 SOURCES 算（手造 3 格不是 4 的倍数，同源比较为空）
  assert(Number.isNaN(sc.seMinRatio) && Number.isNaN(sc.seMaxRatio), '没有 SE 时比值为 NaN');
  assert(sc.orderTotal === 3 && sc.orderSame === 0, `手造数据的同源排序 ${sc.orderSame}/${sc.orderTotal}`);
  // 同源排序：名次全同算一致，换两格名次就不一致
  const four = [{ slopeDev: -30 }, { slopeDev: -10 }, { slopeDev: -5 }, { slopeDev: 20 }];
  assert(sourceOrders(four, four).same === 1 && sourceOrders(four, four).total === 3, '同源排序：名次全同');
  const swapped = [{ slopeDev: -30 }, { slopeDev: -5 }, { slopeDev: -10 }, { slopeDev: 20 }];
  assert(sourceOrders(four, swapped).same === 0, '同源排序：名次互换后不一致');
});

check('验收：拖 α 从 0.8 到 0.7，β 明显变陡', () => {
  for (const src of ['A', 'B', 'C']) {
    for (const w of WINDOWS) {
      const b8 = fitSamples(eventSamples(labs20[src].p, labs20[src].events, { window: w.id, alpha: 0.8 }), 'ols');
      const b7 = fitSamples(eventSamples(labs20[src].p, labs20[src].events, { window: w.id, alpha: 0.7 }), 'ols');
      assert(b7.beta < b8.beta - 0.05, `${src} ${w.id}：β(0.8)=${b8.beta.toFixed(3)}，β(0.7)=${b7.beta.toFixed(3)}`);
    }
  }
  near(fitSamples(eventSamples(labs20.A.p, labs20.A.events, { window: 'full', alpha: 0.8 }), 'ols').beta, -1.1366, 1e-3, 'A 源全窗口 α=0.8 的 β');
});

check('验收：换窗口为「截至滑坡日」，短历时几乎不变、长历时被压低（截短）', () => {
  let shortN = 0;
  let shortSame = 0;
  let longN = 0;
  let longLess = 0;
  const ratios = [];
  for (const src of ['A', 'B', 'C']) {
    const lab = labs20[src];
    const f = eventSamples(lab.p, lab.events, { window: 'full', alpha: 0.8 });
    const s = eventSamples(lab.p, lab.events, { window: 'slide', alpha: 0.8 });
    for (let k = 0; k < f.n; k++) {
      if (!f.pos[k]) continue;
      if (f.D[k] <= 3) {
        shortN++;
        if (s.D[k] === f.D[k]) shortSame++;
      }
      if (f.D[k] >= 8) {
        longN++;
        if (s.D[k] < f.D[k]) longLess++;
        ratios.push(s.D[k] / f.D[k]);
      }
    }
  }
  assert(shortN > 0 && longN > 0, '样本里应同时有短历时与长历时的正事件');
  assert(shortSame / shortN >= 0.6, `短历时正事件 ${shortN} 个里只有 ${shortSame} 个历时不变`);
  assert(longLess / longN >= 0.8, `长历时正事件 ${longN} 个里只有 ${longLess} 个被截短`);
  ratios.sort((p, q) => p - q);
  const median = ratios[Math.floor(ratios.length / 2)];
  assert(median < 0.8, `长历时事件截短后的历时比中位数 ${median.toFixed(2)}`);
});

check('验收：加样本只收窄区间，不改变口径偏差', () => {
  const labs100 = allLabs(100);
  const c20 = spectrum(labs20);
  const c100 = spectrum(labs100);
  for (let k = 0; k < 12; k++) {
    assert(c100[k].se < c20[k].se * 0.6, `${c20[k].source} ${c20[k].window} α=${c20[k].alpha}：SE ${c20[k].se.toFixed(3)} → ${c100[k].se.toFixed(3)}`);
    assert(c100[k].n > c20[k].n * 4, '正样本数应随样本量增加');
  }
  const sc = structureCompare(c20, c100);
  assert(sc.signSame === 12, `符号一致 ${sc.signSame}/12`);
  assert(sc.rho >= 0.9, `秩相关 ${sc.rho.toFixed(3)}`);
  assert(sc.absNow >= 0.7 * sc.absBase, `偏差绝对值均值 ${sc.absBase.toFixed(1)}% → ${sc.absNow.toFixed(1)}%`);
  assert(sc.seMaxRatio < 0.6 && sc.seMinRatio > 0, `SE 收窄倍数 ${sc.seMinRatio.toFixed(3)}—${sc.seMaxRatio.toFixed(3)}`);
  assert(sc.orderSame === 3 && sc.orderTotal === 3, `同源口径排序不变 ${sc.orderSame}/${sc.orderTotal}`);
  // 同源内的口径排序不变：全窗口 0.7 < 全窗口 0.8 < 截至滑坡日 0.7 < 截至滑坡日 0.8
  for (const cells of [c20, c100]) {
    for (let s = 0; s < 3; s++) {
      const g = cells.slice(s * 4, s * 4 + 4).map((c) => c.slopeDev);
      assert(g[0] < g[1] && g[1] < g[2] && g[2] < g[3], `同源口径排序 ${g.map((v) => v.toFixed(1)).join(' < ')}`);
    }
  }
});

check('默认样本的判别指标与计数闭合', () => {
  const lab = labs20.A;
  const s = eventSamples(lab.p, lab.events, { window: 'full', alpha: 0.8 });
  const fit = fitSamples(s, 'ols');
  const m = metrics(s, fit.c, fit.beta);
  assert(m.tp === 13 && m.fn === 10 && m.fp === 15 && m.tn === 282, `计数 ${JSON.stringify(m)}`);
  assert(m.tp + m.fn === s.nPos && m.fp + m.tn === s.n - s.nPos, '计数闭合');
  near(m.pod, 13 / 23, 1e-12, 'POD');
  near(m.far, 15 / 28, 1e-12, 'FAR');
  assert(m.auc > 0.9 && m.auc <= 1, `AUC ${m.auc}`);
  // 正样本不足 3 个时拟合返回 null
  const few = { D: Float32Array.from([1, 2]), I: Float32Array.from([10, 10]), pos: Uint8Array.from([1, 1]), n: 2 };
  assert(fitSamples(few, 'ols') === null && fitSamples(few, 'q40') === null, '正样本不足应返回 null');
});

check('斜率不可辨识（SE(β) > 1）的格不计入收窄倍数', () => {
  const cells = spectrum(allLabs(100, 2024, 'public'));
  // 公开对照口径下 A 源 100 年只有 100 场事件：全窗口两格拟合不出来（null），C 源全窗口两格 SE 爆炸
  const cFull = cells.find((x) => x.source === 'C' && x.window === 'full' && x.alpha === 0.8);
  assert(cFull.se > SE_USABLE, `C 源全窗口 SE ${cFull.se}`);
  const aFull = cells.find((x) => x.source === 'A' && x.window === 'full' && x.alpha === 0.8);
  assert(!Number.isFinite(aFull.se), 'A 源全窗口应为 null');
  const sc = structureCompare(cells, cells);
  assert(sc.seMinRatio === 1 && sc.seMaxRatio === 1, `同一组格自比：${sc.seMinRatio}—${sc.seMaxRatio}`);
  // 手造：SE 不可辨识的一格被跳过
  const hand = [{ slopeDev: -10, se: 0.1 }, { slopeDev: -20, se: 5 }];
  const handNow = [{ slopeDev: -10, se: 0.05 }, { slopeDev: -20, se: 5 }];
  const sh = structureCompare(hand, handNow);
  near(sh.seMinRatio, 0.5, 1e-12, '只算可辨识的一格');
  near(sh.seMaxRatio, 0.5, 1e-12, '只算可辨识的一格');
});

// ---------------------------------------------------------------- 与气象 / 泥石流的联动口径
check('联动口径：当前雨强在阈值线上的历时，写回气象雨强的强度取 D = 1 d', () => {
  const lab = buildLab({ source: 'A', years: 20, seed: 2024, split: 'demo' });
  const samples = eventSamples(lab.p, lab.events, { window: 'full', alpha: 0.8 });
  const fit = fitSamples(samples, 'ols');
  assert(fit && Number.isFinite(fit.c) && fit.c > 0 && fit.beta < 0, '应有可用的拟合');
  // 「写回气象雨强」写的是阈值线在 D = 1 d 处的强度，也就是 c
  near(lineAt(fit, 1), fit.c, 1e-12, 'D = 1 d 处的强度');
  // 当前雨强落在阈值曲线上的历时 D* = (rain / c)^(1/β)：代回阈值线应回到雨强
  for (const rain of [10, 30, 60, 100]) {
    const D = Math.pow(rain / fit.c, 1 / fit.beta);
    near(lineAt(fit, D), rain, rain * 1e-9, `雨强 ${rain} mm/d 在阈值线上的历时`);
    if (rain < fit.c) assert(D > 1, `雨强 ${rain} 低于 c = ${fit.c.toFixed(1)} 时历时应大于 1 d（${D.toFixed(2)}）`);
    if (rain > fit.c) assert(D < 1, `雨强 ${rain} 高于 c = ${fit.c.toFixed(1)} 时历时应小于 1 d（${D.toFixed(2)}）`);
  }
  // 参照线的规范式出处（build.mjs 的出处三要素扫描按同一张登记表核对）
  assert(String(REFERENCE.citation).startsWith('出处：'), 'REFERENCE.citation 是规范式出处');
  assert(String(REFERENCE.splitCitation).startsWith('出处：'), 'REFERENCE.splitCitation 是规范式出处');
});

// ---------------------------------------------------------------- 主图的版面与可拖圆点（源码核对）
const here = dirname(fileURLToPath(import.meta.url));

check('阈值图：版面走剖面那套排布（量字、碰撞检测、放不下丢弃），不再用硬编码边距', () => {
  const src = readFileSync(resolve(here, '../src/modules/rainlab.js'), 'utf8');
  assert(src.includes("import { registerModule, registerMessages, layoutProfile } from '../shell/index.js'"), '从外壳的共用实例引入剖面那套排布');
  // 只看主图（drawMain）：面板里的三张副图与明细表不在本条范围内，仍是各自的硬编码边距
  const a = src.indexOf('function drawMain(');
  const b = src.indexOf('// ---------------------------------------------------------------- 读数条与讲解条');
  assert(a > 0 && b > a, '源码里应当能找到 drawMain');
  const main = src.slice(a, b);
  assert(main.includes('const layout = layoutProfile({'), '主图用 layoutProfile 排版');
  assert(main.includes('const area = layout.plot;'), '绘图区取排布结果');
  assert(!/const (left|right|top|bottom|padX|tickH|axisH|legendH|headerH) = /.test(main), '主图里不再有硬编码的边距常量');
  assert(!main.includes('Math.max(60, w - left'), '不再用硬编码边距算绘图区宽度');
  assert(!main.includes('layoutRow('), '说明行与图例不再自己折行（改由排布按量字折行、碰撞检测）');
  assert(main.includes("notes: [t('rainlab.note.1')"), '三条常驻说明作为说明行交给排布');
});

check('阈值图：圆点可拖——上下改共用雨强、左右改历时，圆点两侧给出起动 / 不起动的判读', () => {
  const src = readFileSync(resolve(here, '../src/modules/rainlab.js'), 'utf8');
  assert(src.includes("el.addEventListener('pointerdown'"), '主图画布监听 pointerdown');
  assert(src.includes("el.addEventListener('pointermove'"), '主图画布监听 pointermove');
  assert(src.includes('installProbe()'), '进入模块时挂上圆点的指针事件');
  assert(src.includes('setState({ weather: { rain } })'), '上下拖动写回共用雨强');
  assert(src.includes('probe.lnD = LN_D0 + tx * (LN_D1 - LN_D0)'), '左右拖动改历时');
  assert(src.includes('starts: ok && rain >= Ith'), '按「雨强 ≥ 该历时的阈值」判读起动');
  assert(src.includes('DEMO.rainMax'), '雨强夹在共用滑块量程内');
  const dict = readFileSync(resolve(here, '../src/modules/rainlab.i18n.js'), 'utf8');
  for (const key of ["'rainlab.probe.start'", "'rainlab.probe.nostart'", "'rainlab.probe.th'", "'rainlab.probe.read'", "'rainlab.probe.verdict'"]) {
    assert(dict.includes(key), `词典里有 ${key}`);
  }
  assert(dict.includes('圆点可以直接拖'), '提示条写明圆点可拖');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) {
  console.log('FAILED');
  process.exit(1);
}
console.log('ALL PASS');

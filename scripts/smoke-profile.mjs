// smoke-profile.mjs —— 剖面图与图例的文字排布自测。
// 运行：node scripts/smoke-profile.mjs   通过时最后一行输出 ALL PASS
// 只测不依赖 canvas 的纯函数：layoutProfile（剖面图文字的包围盒与位置；热岛剖面与阈值图也走这一套）、
// filterLegendLabels（图例刻度标签的像素过滤）、nearestSampleIndex 与 fmtRead（悬停读数取点与写法）。量字用固定规则，不碰 DOM。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { layoutProfile, filterLegendLabels, nearestSampleIndex, fmtRead } from '../src/shell/profile.js';

const here = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- 断言工具
let passed = 0;
let failed = 0;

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

// 量字：汉字与全角标点按一个字号宽，其余按 0.55 个字号宽
function makeMeasure(fontSize) {
  return (s) => {
    let w = 0;
    for (const ch of String(s)) w += ch.codePointAt(0) > 0x2e80 ? fontSize : fontSize * 0.55;
    return w;
  };
}

function hit(a, b) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

function ticks(labels) {
  return labels.map((label, i) => ({ label, t: i / (labels.length - 1) }));
}

const X_LABELS = ['0', '500', '1000', '1500', '2000', '2500', '3000'];
const Y_LABELS = ['-200', '0', '200', '400', '600', '800'];
const S_LABELS = ['0', '10', '20', '30'];
const TEXT = {
  title: 'A→B 剖面',
  veText: '垂直夸张 VE = 1.60×（受图高限制，实际 0.99×）',
  disclaimer: '剖面上的坡度因 VE 失真，真实坡度以等高线图为准',
  axisX: '水平距离 m',
  axisY: '海拔 m',
};

// 排一次版并把通用约束全部断言一遍：不出画布、不进绘图区、两两不相交
function verify(width, height, fontSize, { hasSeries = false } = {}) {
  const measure = makeMeasure(fontSize);
  const layout = layoutProfile({
    width,
    height,
    fontSize,
    measure,
    measureBold: measure,
    xTicks: ticks(X_LABELS),
    yTicks: ticks(Y_LABELS),
    sTicks: hasSeries ? ticks(S_LABELS) : [],
    title: TEXT.title,
    veText: TEXT.veText,
    disclaimer: TEXT.disclaimer,
    axisX: TEXT.axisX,
    axisY: TEXT.axisY,
    endLabels: { a: 'A', b: 'B' },
    hasSeries,
    seriesLabels: hasSeries
      ? [
          { text: '降雨（mm）', css: 'rgb(31,111,235)' },
          { text: '径流（mm）', css: 'rgb(47,133,90)' },
        ]
      : [],
  });
  const tag = `${width}×${height} 字号 ${fontSize}${hasSeries ? ' 带额外曲线' : ''}`;
  const { plot, texts } = layout;
  assert(plot.w > 20 && plot.h > 20, `${tag}：绘图区太小（${plot.w}×${plot.h}）`);
  assert(plot.x >= 0 && plot.y >= 0, `${tag}：绘图区左上角出画布`);
  assert(plot.x + plot.w <= width && plot.y + plot.h <= height, `${tag}：绘图区右下角出画布`);
  const plotBox = { x0: plot.x, y0: plot.y, x1: plot.x + plot.w, y1: plot.y + plot.h };
  for (const it of texts) {
    const b = it.box;
    assert(b.x1 > b.x0 && b.y1 > b.y0, `${tag}：文字「${it.text}」的包围盒是空的`);
    assert(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= width && b.y1 <= height, `${tag}：文字「${it.text}」出画布`);
    assert(!hit(b, plotBox), `${tag}：文字「${it.text}」压进绘图区`);
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      assert(!hit(texts[i].box, texts[j].box), `${tag}：文字「${texts[i].text}」与「${texts[j].text}」相交`);
    }
  }
  return layout;
}

// ---------------------------------------------------------------- 1. 三种面板宽度
for (const width of [400, 800, 1408]) {
  check(`剖面图：${width}×190 时所有文字两两不相交、不出画布、不压绘图区`, () => {
    const layout = verify(width, 190, 11);
    const ids = layout.texts.map((it) => it.id);
    assert(ids.includes('title'), `${width}：标题必须保留`);
    assert(ids.includes('ve'), `${width}：垂直夸张说明必须保留`);
    assert(ids.includes('axisX') && ids.includes('axisY'), `${width}：两个坐标轴标题必须保留`);
    assert(ids.includes('endA') && ids.includes('endB'), `${width}：端点标签 A / B 必须保留`);
    assert(ids.filter((id) => id.startsWith('x:')).length >= 2, `${width}：横轴刻度保留得太少`);
    assert(ids.filter((id) => id.startsWith('y:')).length >= 2, `${width}：纵轴刻度保留得太少`);
  });
}

check('剖面图：标题行与绘图区之间留了一行高度，标题文字不贴着曲线', () => {
  const layout = verify(800, 190, 11);
  const title = layout.texts.find((it) => it.id === 'title');
  const gap = layout.plot.y - title.box.y1;
  assert(gap >= 11 * 1.3, `标题行底边到绘图区上沿只有 ${gap}px`);
});

check('剖面图：纵轴标题竖排、端点标签在绘图区外', () => {
  const layout = verify(800, 190, 11);
  const axisY = layout.texts.find((it) => it.id === 'axisY');
  assert(typeof axisY.rotate === 'number' && axisY.rotate !== 0, '纵轴标题应当竖排');
  const endA = layout.texts.find((it) => it.id === 'endA');
  const endB = layout.texts.find((it) => it.id === 'endB');
  assert(endA.box.x1 <= layout.plot.x, '端点标签 A 应在绘图区左侧之外');
  assert(endB.box.x0 >= layout.plot.x + layout.plot.w, '端点标签 B 应在绘图区右侧之外');
});

// ---------------------------------------------------------------- 2. 字体档位与额外曲线
for (const fontSize of [9.9, 11, 12.65]) {
  for (const width of [400, 800, 1408]) {
    check(`剖面图：字号 ${fontSize}、宽 ${width} 时排布仍然成立`, () => {
      verify(width, 190, fontSize);
    });
  }
}

for (const width of [400, 800, 1408]) {
  check(`剖面图：宽 ${width} 带额外曲线（右侧纵轴 + 图例行）时排布仍然成立`, () => {
    const layout = verify(width, 190, 11, { hasSeries: true });
    assert(layout.rows.legend !== null, '带额外曲线时应当有图例行');
    assert(layout.texts.some((it) => it.id.startsWith('series:')), '图例文字应当排进去');
  });
}

// ---------------------------------------------------------------- 3. 放不下时按优先级舍弃
check('剖面图：宽度不够时舍弃右侧说明，标题与垂直夸张说明保留', () => {
  const layout = verify(400, 190, 11);
  assert(layout.dropped.includes('disclaimer'), '400 宽时右侧说明应当被舍弃');
  assert(!layout.dropped.includes('title'), '标题不允许被舍弃');
  assert(!layout.dropped.includes('ve'), '垂直夸张说明优先于右侧说明，不该被舍弃');
});

check('剖面图：宽度够时三段文字都在', () => {
  for (const width of [800, 1408]) {
    const layout = verify(width, 190, 11);
    for (const id of ['title', 've', 'disclaimer']) {
      assert(!layout.dropped.includes(id), `${width} 宽时 ${id} 不该被舍弃`);
    }
  }
});

check('剖面图：极窄面板只丢低优先级文字，不缩小字号', () => {
  const layout = verify(220, 190, 11);
  assert(!layout.dropped.includes('title'), '标题优先保留');
  assert(layout.dropped.includes('disclaimer'), '右侧说明先丢');
  assert(layout.dropped.includes('ve'), '再丢垂直夸张说明');
  // 放不下的刻度文字直接丢弃，不缩小字号
  const kept = layout.texts.filter((it) => it.id.startsWith('x:'));
  assert(kept.length >= 1, '横轴刻度至少保留一个');
});

// ---------------------------------------------------------------- 4. 图例标签的像素过滤
function legendGap(stops, kept, heightPx) {
  const pos = kept.map((i) => Math.min(1, Math.max(0, stops[i].t)) * heightPx).sort((a, b) => a - b);
  let min = Infinity;
  for (let i = 1; i < pos.length; i++) min = Math.min(min, pos[i] - pos[i - 1]);
  return min;
}

check('图例：间距过密的标签被跳过，相邻标签间距都不小于字号 × 1.3，首尾保留', () => {
  // 实测重叠的那组：0 在 50.89%、30 在 57.38%，132 像素高里只差约 8.6 像素
  const stops = [0, 0.1, 0.3, 0.5089, 0.5738, 0.7, 0.85, 1].map((t) => ({ t, label: String(Math.round(t * 100)) }));
  const heightPx = 132;
  const fontSize = 11;
  const kept = filterLegendLabels({ stops, heightPx, fontSize });
  assert(kept.includes(0), '最低的标签必须保留');
  assert(kept.includes(stops.length - 1), '最高的标签必须保留');
  assert(!(kept.includes(3) && kept.includes(4)), '相距不足的两个标签不能同时保留');
  const gap = legendGap(stops, kept, heightPx);
  assert(gap >= fontSize * 1.3, `相邻标签最小间距 ${gap} 小于 ${fontSize * 1.3}`);
});

check('图例：字号随档位变大时过滤更严，间距约束依然成立', () => {
  const stops = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1].map((t) => ({ t, label: 'x' }));
  for (const fontSize of [9.9, 11, 12.65]) {
    const kept = filterLegendLabels({ stops, heightPx: 132, fontSize });
    assert(kept.includes(0) && kept.includes(stops.length - 1), `字号 ${fontSize}：首尾必须保留`);
    const gap = legendGap(stops, kept, 132);
    assert(gap >= fontSize * 1.3, `字号 ${fontSize}：相邻标签最小间距 ${gap} 不达标`);
  }
});

check('图例：标签很少时全部保留，空输入返回空数组', () => {
  const one = [{ t: 0.4, label: 'a' }];
  assert(filterLegendLabels({ stops: one, heightPx: 132, fontSize: 11 }).join(',') === '0', '只有一个标签时保留它');
  const two = [
    { t: 0, label: 'a' },
    { t: 1, label: 'b' },
  ];
  assert(filterLegendLabels({ stops: two, heightPx: 132, fontSize: 11 }).join(',') === '0,1', '两个标签都保留');
  assert(filterLegendLabels({ stops: [], heightPx: 132, fontSize: 11 }).length === 0, '空输入返回空数组');
});

check('图例：位置相同的两个标签只留一个（首尾仍然保留）', () => {
  const stops = [
    { t: 0, label: 'a' },
    { t: 0.5, label: 'b' },
    { t: 0.5, label: 'c' },
    { t: 1, label: 'd' },
  ];
  const kept = filterLegendLabels({ stops, heightPx: 132, fontSize: 11 });
  assert(kept.includes(0) && kept.includes(3), '首尾必须保留');
  assert(!(kept.includes(1) && kept.includes(2)), '同一位置的两个标签只留一个');
});

// ---------------------------------------------------------------- 5. 说明行（notes）：阈值图的三条常驻说明走这一套
const NOTES = ['合成数据 · 演示方法 · 非任何真实县域的结论', '合成编录，非真实记录', '合成降雨与合成编录由分布公式 + 固定 seed 生成，不内嵌任何数据表'];

function layoutWithNotes(width, height, fontSize, notes) {
  const measure = makeMeasure(fontSize);
  return layoutProfile({
    width,
    height,
    fontSize,
    measure,
    measureBold: measure,
    xTicks: ticks(X_LABELS),
    yTicks: ticks(Y_LABELS),
    sTicks: [],
    title: TEXT.title,
    veText: TEXT.veText,
    disclaimer: TEXT.disclaimer,
    axisX: TEXT.axisX,
    axisY: TEXT.axisY,
    endLabels: { a: 'A', b: 'B' },
    hasSeries: false,
    seriesLabels: [],
    notes,
  });
}

// 通用约束：不出画布、不进绘图区、两两不相交
function assertLayout(layout, width, height, tag) {
  const { plot, texts } = layout;
  const plotBox = { x0: plot.x, y0: plot.y, x1: plot.x + plot.w, y1: plot.y + plot.h };
  for (const it of texts) {
    const b = it.box;
    assert(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= width && b.y1 <= height, `${tag}：文字「${it.text}」出画布`);
    assert(!hit(b, plotBox), `${tag}：文字「${it.text}」压进绘图区`);
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      assert(!hit(texts[i].box, texts[j].box), `${tag}：文字「${texts[i].text}」与「${texts[j].text}」相交`);
    }
  }
}

check('说明行：排在标题行下面、绘图区上沿之上；每多一行，绘图区上沿下移一行高度', () => {
  const base = layoutWithNotes(800, 190, 11, []);
  const withNotes = layoutWithNotes(800, 190, 11, NOTES);
  const rows = withNotes.texts.filter((it) => it.id.startsWith('note:'));
  assert(rows.length === NOTES.length, `宽 800 时三条说明各占一行（实际 ${rows.length} 行）`);
  const title = withNotes.texts.find((it) => it.id === 'title');
  for (const r of rows) {
    assert(r.box.y0 >= title.box.y1, '说明行在标题行下面');
    assert(r.box.y1 <= withNotes.plot.y, '说明行在绘图区上沿之上');
  }
  const lh = Math.ceil(11 * 1.2);
  const moved = withNotes.plot.y - base.plot.y;
  assert(Math.abs(moved - NOTES.length * (lh + 2)) < 1e-9, `绘图区上沿应下移 ${NOTES.length} ×（行高 + 行距）= ${NOTES.length * (lh + 2)}，实际 ${moved}`);
  assertLayout(withNotes, 800, 190, '带说明行 800×190');
});

check('说明行：窄画布上按量字折行，不出画布、不与别的文字相交', () => {
  for (const width of [220, 400]) {
    const layout = layoutWithNotes(width, 260, 11, NOTES);
    const rows = layout.texts.filter((it) => it.id.startsWith('note:'));
    assert(rows.length >= NOTES.length, `${width} 宽：说明行应当折行（${rows.length} 行）`);
    for (const r of rows) assert(r.box.x1 <= width - 8 + 1e-9, `${width} 宽：说明行「${r.text}」出了画布`);
    assertLayout(layout, width, 260, `带说明行 ${width}×260`);
  }
});

check('说明行：不给 notes 与给空数组的排布逐项相同（剖面图自己的版面不受影响）', () => {
  const a = layoutWithNotes(800, 190, 11, []);
  const b = layoutWithNotes(800, 190, 11, undefined);
  assert(JSON.stringify(a) === JSON.stringify(b), '两种写法应给出同一份排布');
  assert(a.texts.every((it) => !it.id.startsWith('note:')), '没有说明行时不排 note 文字');
});

// ---------------------------------------------------------------- 6. 悬停读数：取点与写法
check('nearestSampleIndex：按距离取最近的采样点，两端与空数组', () => {
  const dist = Float32Array.from([0, 10, 20, 30, 40]);
  assert(nearestSampleIndex(dist, -5) === 0, '小于起点取第 0 个');
  assert(nearestSampleIndex(dist, 0) === 0, '恰在第 0 个');
  assert(nearestSampleIndex(dist, 4) === 0, '4 离 0 更近');
  assert(nearestSampleIndex(dist, 6) === 1, '6 离 10 更近');
  assert(nearestSampleIndex(dist, 15) === 1, '15 离 10 与 20 等距时取靠前的');
  assert(nearestSampleIndex(dist, 16) === 2, '16 离 20 更近');
  assert(nearestSampleIndex(dist, 40) === 4, '恰在末点');
  assert(nearestSampleIndex(dist, 999) === 4, '超过末点取末点');
  assert(nearestSampleIndex(new Float32Array(0), 1) === -1, '空数组返回 -1');
  assert(nearestSampleIndex(null, 1) === -1, '没有数组返回 -1');
  const single = Float32Array.from([7]);
  assert(nearestSampleIndex(single, 0) === 0 && nearestSampleIndex(single, 100) === 0, '只有一个采样点时恒取它');
});

check('fmtRead：读数写法（绝对值不小于 100 写整数，否则一位小数；非有限数写「—」）', () => {
  assert(fmtRead(1234.56) === '1235', `1234.56 应写成 1235：${fmtRead(1234.56)}`);
  assert(fmtRead(-250.2) === '-250', `-250.2 应写成 -250：${fmtRead(-250.2)}`);
  assert(fmtRead(99.94) === '99.9', `99.94 应写成 99.9：${fmtRead(99.94)}`);
  assert(fmtRead(-12.34) === '-12.3', `-12.34 应写成 -12.3：${fmtRead(-12.34)}`);
  assert(fmtRead(0) === '0.0', `0 应写成 0.0：${fmtRead(0)}`);
  assert(fmtRead(NaN) === '—' && fmtRead(Infinity) === '—', '不是有限数时写「—」，不伪造数值');
});

check('剖面图：画布上有悬停指针事件，读数文案走词典，并对外给出最近一次读数（源码核对）', () => {
  const src = readFileSync(resolve(here, '../src/shell/profile.js'), 'utf8');
  assert(src.includes("canvas.addEventListener('pointermove'"), '应当监听 pointermove');
  assert(src.includes("canvas.addEventListener('pointerdown'"), '应当监听 pointerdown（触摸点按也能读数）');
  assert(src.includes("canvas.addEventListener('pointerleave'"), '应当监听 pointerleave（移出收起十字线）');
  assert(src.includes("t('profile.readout')"), '读数文案走词典 profile.readout');
  assert(src.includes('nearestSampleIndex(line.dist'), '按横轴位置取最近的采样点');
  assert(/readout\(\) \{\s*return lastReadout/.test(src), '对外给出最近一次读数（验收句柄）');
  const dict = readFileSync(resolve(here, '../src/shell/i18n.js'), 'utf8');
  for (const key of ["'profile.readout'"]) assert(dict.split(key).length - 1 === 3, `词典里 ${key} 三种语言各一条`);
});

check('剖面图：悬停读数的重算频率按画质档——默认档两次重算至少隔 90 毫秒，精致档每次指针事件都重算（源码核对；行为实测见执行记录）', () => {
  const src = readFileSync(resolve(here, '../src/shell/profile.js'), 'utf8');
  assert(src.includes('export const HOVER_GAP_MS = 90'), '默认档的最小间隔是一个导出常量');
  assert(src.includes('const gap = fineQuality() ? 0 : HOVER_GAP_MS'), '间隔按画质档取值');
  assert(src.includes('hoverLater = p'), '被节流挡下的位置留着，到点补算');
  assert(src.includes('hoverStats()'), '对外给出重算统计（验收句柄）');
  const shell = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(shell.includes('createProfile(profileCanvas, { theme, getQuality'), '外壳把画质档传给剖面图');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
console.log(failed ? 'PROFILE SMOKE FAILED' : 'ALL PASS');
process.exit(failed ? 1 : 0);

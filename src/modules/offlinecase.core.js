// offlinecase.core.js —— C3 外部离线求解器对照：算例包导出对象与示意参考输出校验 / 对比（纯函数）。
// 约束：纯函数，不碰 DOM、不碰 three、不运行外部程序、不发起网络请求。
export const CASE_VERSION = 1;
export const REFERENCE_PRODUCER = 'offline-reference';
export const WET_THRESHOLD = 1e-4; // 湿润判定水深 m

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isArrayLike = (v) => v != null && typeof v.length === 'number';

// buildCaseBundle：拼出外部算例包的文本与对象
// opts: { n, dx, z, rain:[{t, mmH}], manning, duration, boundary, landcover?, caseId? }
export function buildCaseBundle(opts = {}) {
  const n = Math.floor(Number(opts.n));
  if (!(n >= 2)) throw new Error('buildCaseBundle：n 必须是不小于 2 的整数');
  const dx = Number(opts.dx);
  if (!(dx > 0) || !Number.isFinite(dx)) throw new Error('buildCaseBundle：dx 必须为正数');
  if (!isArrayLike(opts.z) || opts.z.length !== n * n) throw new Error('buildCaseBundle：高程数组长度必须等于 n×n');
  const z = new Array(n * n);
  for (let k = 0; k < z.length; k++) {
    const v = Number(opts.z[k]);
    if (!Number.isFinite(v)) throw new Error(`buildCaseBundle：高程第 ${k} 项不是有限数`);
    z[k] = Math.round(v * 1000) / 1000;
  }
  const rainIn = Array.isArray(opts.rain) ? opts.rain : [];
  const rain = rainIn.map((r, i) => {
    const t = Number(r && r.t);
    const mmH = Number(r && (r.mmH !== undefined ? r.mmH : r.rate));
    if (!Number.isFinite(t) || !Number.isFinite(mmH)) throw new Error(`buildCaseBundle：雨强序列第 ${i} 项不合法`);
    return { t, mmH };
  });
  const manning = Number.isFinite(Number(opts.manning)) ? Number(opts.manning) : 0.04;
  const duration = Number.isFinite(Number(opts.duration)) ? Number(opts.duration) : 0;
  const boundary = opts.boundary === 'closed' ? 'closed' : 'open';
  const caseId = typeof opts.caseId === 'string' && opts.caseId ? opts.caseId : `case-n${n}`;
  const caseJson = {
    version: CASE_VERSION,
    caseId,
    n,
    dx,
    manning,
    duration,
    boundary,
    rain,
    z,
  };
  let landcoverTxt = '';
  if (isArrayLike(opts.landcover) && opts.landcover.length === n * n) {
    const lines = [];
    for (let k = 0; k < n * n; k++) {
      const c = Math.floor(Number(opts.landcover[k]));
      lines.push(String(c === 1 || c === 2 || c === 3 ? c : 0));
    }
    landcoverTxt = lines.join('\n') + '\n';
  }
  let rainCsv = 'time_s,rain_mm_h\n';
  for (const r of rain) rainCsv += `${r.t},${r.mmH}\n`;
  const readmeTxt = [
    '外部算例包字段说明（本应用自定义格式，不是任何外部软件的日志或输入格式）',
    '',
    'case.json',
    `  version：格式版本，当前为 ${CASE_VERSION}。`,
    `  caseId：算例标识，便于人工区分。`,
    `  n：计算网格边长（正方形 n×n 格）。`,
    `  dx：单格水平间距，单位米。`,
    `  manning：曼宁糙率系数 n（演示值）。`,
    `  duration：模拟总时长，单位秒。`,
    `  boundary：边界条件，open 为开放边界（越界水流丢弃），closed 为闭环边界。`,
    `  rain：雨强序列数组，每项 { t: 起始时刻秒, mmH: 雨强毫米每小时 }。`,
    `  z：床面高程数组，长度 n×n，按行优先（先行后列），单位米。`,
    '',
    'rain.csv',
    '  time_s：时间，单位秒；rain_mm_h：雨强，单位毫米每小时。第一行为表头。',
    '',
    'landcover.txt（可选）',
    '  每行一个整数码，共 n×n 行，行优先；0=跟随自动分类，1=建成区，2=水体，3=绿地。',
    '',
    '若离线环境提供了外部求解器，算例包可交由其人工运行；',
    '将输出按上述字段填成 JSON 后在本面板下方载入对照：',
    '  { "caseId": "…", "producedBy": "offline-reference", "n": 64, "dx": 31.25,',
    '    "times": [秒…], "depth": [[每帧 n×n 水深米…]…], "note": "…" }',
  ].join('\n');
  const files = [
    { name: 'case.json', text: JSON.stringify(caseJson, null, 2) },
    { name: 'rain.csv', text: rainCsv },
    { name: 'README.txt', text: readmeTxt },
  ];
  if (landcoverTxt) files.splice(2, 0, { name: 'landcover.txt', text: landcoverTxt });
  return { caseJson, rainCsv, landcoverTxt, readmeTxt, files };
}

// validateReference(input) → { ok:true, case } | { ok:false, reason }
// 接受对象或 JSON 文本；字段：caseId, producedBy='offline-reference', n, dx, times:[s], depth:[帧数组…], note
export function validateReference(input) {
  let data = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input);
    } catch (e) {
      return { ok: false, reason: '不是合法的 JSON 文本' };
    }
  }
  if (!isPlain(data)) return { ok: false, reason: '顶层必须是对象' };
  if (typeof data.caseId !== 'string' || !data.caseId) return { ok: false, reason: '缺 caseId' };
  if (data.producedBy !== REFERENCE_PRODUCER) return { ok: false, reason: 'producedBy 必须为 offline-reference' };
  const n = Number(data.n);
  if (!Number.isInteger(n) || n < 2) return { ok: false, reason: 'n 必须是不小于 2 的整数' };
  const dx = Number(data.dx);
  if (!Number.isFinite(dx) || !(dx > 0)) return { ok: false, reason: 'dx 必须为正数' };
  if (!Array.isArray(data.times) || !data.times.length) return { ok: false, reason: 'times 必须是非空数组' };
  for (let i = 0; i < data.times.length; i++) {
    const v = Number(data.times[i]);
    if (!Number.isFinite(v) || v < 0) return { ok: false, reason: `times[${i}] 不合法` };
    if (i > 0 && v < Number(data.times[i - 1])) return { ok: false, reason: 'times 必须不减' };
  }
  if (!Array.isArray(data.depth) || data.depth.length !== data.times.length) {
    return { ok: false, reason: 'depth 帧数与 times 长度不一致' };
  }
  const frames = [];
  for (let f = 0; f < data.depth.length; f++) {
    const fr = data.depth[f];
    if (!isArrayLike(fr) || fr.length !== n * n) return { ok: false, reason: `depth[${f}] 长度应为 n×n` };
    const arr = new Float64Array(n * n);
    for (let k = 0; k < arr.length; k++) {
      const v = Number(fr[k]);
      if (!Number.isFinite(v) || v < 0) return { ok: false, reason: `depth[${f}][${k}] 不合法` };
      arr[k] = v;
    }
    frames.push(arr);
  }
  return {
    ok: true,
    case: {
      caseId: data.caseId,
      producedBy: data.producedBy,
      n,
      dx,
      times: data.times.map(Number),
      depth: frames,
      note: typeof data.note === 'string' ? data.note : '',
    },
  };
}

function frameArray(frame) {
  if (isArrayLike(frame) && isPlain(frame) === false) return frame;
  if (frame && isArrayLike(frame.data)) return frame.data;
  if (isPlain(frame) && isArrayLike(frame.depth)) return frame.depth;
  return frame;
}

// compareWithLocal(localFrame, refFrame) → { maxDepthDiff, meanDepthDiff, wetAreaLocal, wetAreaRef, rms }
// 两帧长度必须一致（n×n）；wetArea 以湿润格数计（水深 > 1e-4 m）。
export function compareWithLocal(localFrame, refFrame) {
  const a = frameArray(localFrame);
  const b = frameArray(refFrame);
  if (!isArrayLike(a) || !isArrayLike(b)) throw new Error('compareWithLocal：需要两帧数组');
  if (a.length !== b.length) throw new Error(`compareWithLocal：两帧长度不一致（${a.length} vs ${b.length}）`);
  const len = a.length;
  let maxAbs = 0;
  let sumAbs = 0;
  let sumSq = 0;
  let wetA = 0;
  let wetB = 0;
  for (let k = 0; k < len; k++) {
    const va = Number(a[k]) || 0;
    const vb = Number(b[k]) || 0;
    const d = va - vb;
    const ad = Math.abs(d);
    if (ad > maxAbs) maxAbs = ad;
    sumAbs += ad;
    sumSq += d * d;
    if (va > WET_THRESHOLD) wetA++;
    if (vb > WET_THRESHOLD) wetB++;
  }
  return {
    maxDepthDiff: maxAbs,
    meanDepthDiff: len ? sumAbs / len : 0,
    wetAreaLocal: wetA,
    wetAreaRef: wetB,
    rms: len ? Math.sqrt(sumSq / len) : 0,
  };
}

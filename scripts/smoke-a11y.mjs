// smoke-a11y.mjs —— 无障碍与色盲友好的静态核对：模板语义、键盘路径、主题对比度、色板明度。
// 运行：node scripts/smoke-a11y.mjs   通过时最后一行输出 ALL PASS
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { hypsometricColor, slopeColor } from '../src/core.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const html = read('src/index.template.html');
const css = html.slice(html.indexOf('<style'), html.indexOf('</style>'));
const panel = read('src/shell/panel.js');
const settings = read('src/shell/settings.js');
const shell = read('src/shell/index.js');
const view2d = read('src/shell/view2d.js');

let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name}`);
    console.log(`     ${err.message}`);
  }
}
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg}：期望 ${JSON.stringify(a)}，实际 ${JSON.stringify(b)}`);
}
function assert(v, msg) {
  if (!v) throw new Error(msg);
}

function block(selector) {
  const i = css.indexOf(selector);
  if (i < 0) return '';
  const s = css.indexOf('{', i);
  const e = css.indexOf('}', s);
  return css.slice(s + 1, e);
}
function vars(selector) {
  const out = {};
  for (const m of block(selector).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
function lum(hex) {
  const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function ratio(a, b) {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

check('模板语义：提示条与通知是 aria-live 状态区', () => {
  assert(/<footer id="hint"[^>]*role="status"[^>]*aria-live="polite"/.test(html), '#hint 缺 role=status / aria-live');
  assert(/<div id="notice"[^>]*role="status"[^>]*aria-live="polite"/.test(html), '#notice 缺 role=status / aria-live');
});

check('模板语义：时间轴可聚焦并带 slider 语义，2D / 3D 画布可聚焦', () => {
  assert(/id="time-axis-track"[^>]*role="slider"[^>]*tabindex="0"/.test(html), '时间轴缺 role=slider / tabindex');
  assert(/id="time-axis-track"[^>]*aria-valuemin="0"[^>]*aria-valuemax="24"[^>]*aria-valuenow/.test(html), '时间轴缺 aria-valuemin/max/now');
  assert(/id="view2d"[^>]*role="application"[^>]*tabindex="0"/.test(html), '2D 画布缺 role=application / tabindex');
  assert(/id="view3d"[^>]*role="application"[^>]*tabindex="0"/.test(html), '3D 画布缺 role=application / tabindex');
});

check('面板控件：slider / select / input 用 label for 关联，slider 写 aria-valuetext，canvas 有 role=img 与名称', () => {
  assert(/name\.htmlFor = input\.id/.test(panel), 'slider 缺 label for 关联');
  assert(/input\.setAttribute\('aria-valuetext', text\)/.test(panel), 'slider 缺 aria-valuetext');
  assert(/name\.htmlFor = sel\.id/.test(panel), 'select 缺 label for 关联');
  assert(/name\.htmlFor = field\.id/.test(panel), 'input 缺 label for 关联');
  assert(/el\.setAttribute\('role', 'img'\)/.test(panel), 'canvas 缺 role=img');
  assert(/el\.setAttribute\('aria-label', label \? String\(label\) : t\('aria\.chart'\)\)/.test(panel), 'canvas 缺 aria-label');
  assert(/el\.setAttribute\('role', 'group'\)/.test(panel), 'readout 缺 role=group');
  assert(/head\.setAttribute\('aria-controls', inner\.id\)/.test(panel), '分组头缺 aria-controls');
  assert(/content\.contains\(active\)/.test(panel), '面板 clear 没处理焦点');
});

check('设置页键盘：Esc 关闭、打开移入焦点、关闭还焦点、单选组方向键 + 游标焦点', () => {
  assert(/ev\.key === 'Escape' && open/.test(settings), '设置页缺 Esc 关闭');
  assert(/inner\.querySelector\('\.set-opt\[aria-checked="true"\]'\)/.test(settings), '打开设置页没移入焦点');
  assert(/buttonEl\.focus\(\)/.test(settings), '关闭设置页没还焦点');
  assert(/ArrowRight/.test(settings) && /ArrowLeft/.test(settings) && /Home/.test(settings) && /End/.test(settings), '单选组缺方向键 / Home / End');
  assert(/btn\.tabIndex = on \? 0 : -1/.test(settings), '单选组缺游标焦点');
  assert(/focusTarget\(\)/.test(settings), '重建后没还原焦点');
});

check('时间轴键盘：方向键 / PageUp / PageDown / Home / End 调时刻并更新 aria-valuetext', () => {
  assert(/timeTrackEl\.addEventListener\('keydown'/.test(shell), '时间轴缺键盘处理');
  assert(/aria-valuetext/.test(shell), '时间轴缺 aria-valuetext 同步');
  assert(/aria-valuenow/.test(shell), '时间轴缺 aria-valuenow 同步');
});

check('2D 画布键盘：方向键移动 A 端点，Alt + 方向键移动 B 端点', () => {
  assert(/canvas\.tabIndex = 0/.test(view2d), '2D 画布不可聚焦');
  assert(/canvas\.addEventListener\('keydown'/.test(view2d), '2D 画布缺键盘处理');
  assert(/e\.altKey \? 'b' : 'a'/.test(view2d), '2D 键盘缺 A / B 端点切换');
});

check('动效与高对比偏好：减少动效、更高对比度、强制色彩三套媒体查询齐全', () => {
  assert(/@media \(prefers-reduced-motion: reduce\)/.test(css) && /transition-duration: 0\.001ms !important/.test(css), '缺减少动效全局规则');
  assert(/@media \(prefers-contrast: more\)/.test(css), '缺更高对比度规则');
  assert(/@media \(forced-colors: active\)/.test(css), '缺强制色彩规则');
  assert(/window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)/.test(shell), '地形过渡没尊重减少动效');
});

check('色盲友好：设置项默认开启，图例与地表叠 6 档纹理（斜线 / 反斜线 / 点 / 交叉 / 横线）', () => {
  assert(/colorblind: 'on'/.test(settings), '色觉辅助默认值不是开启');
  for (let i = 1; i <= 5; i++) assert(new RegExp(`\\.legend-patterns \\.pat-${i}`).test(css), `缺图例纹理 .pat-${i}`);
  assert(/const PATTERN_BANDS = 6/.test(shell), '地表纹理档数不是 6');
  assert(/patternMask\(bi, k % N, \(k \/ N\) \| 0\)/.test(shell), '地表着色没叠纹理');
  assert(/classList\.add\('legend-patterns'\)|className = 'legend-patterns'/.test(shell), '图例没叠纹理');
  assert(/--pat-ink/.test(css) && /\[data-theme="dark"\][\s\S]*?--pat-ink/.test(css), '纹理墨色没按深浅主题分开');
});

check('非文本对比度：浅色 / 深色主题下边框、按钮边、关键读数边都 ≥ 3:1（WCAG 1.4.11）', () => {
  const light = vars(':root');
  const dark = vars('[data-theme="dark"]');
  for (const [name, v] of [
    ['浅色', light],
    ['深色', dark],
  ]) {
    for (const [label, a, b] of [
      ['面板边框', '--line', '--panel-bg'],
      ['按钮边框', '--btn-line', '--btn-bg'],
      ['关键读数边', '--key-line', '--key-bg'],
    ]) {
      assert(v[a] && v[b], `${name} 缺 ${a} / ${b}`);
      const r = ratio(v[a], v[b]);
      assert(r >= 3, `${name} ${label} 对比度 ${r.toFixed(2)} < 3`);
    }
  }
});

check('色板：高程色带灰度明度单调递增（黑白色觉可读高低）', () => {
  const heights = [-300, -200, -100, -50, 0, 30, 60, 100, 150, 250, 350, 500, 700, 900, 1200, 1500, 1800, 2000];
  let prev = -1;
  for (const h of heights) {
    const [r, g, b] = hypsometricColor(h);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    assert(y >= prev - 0.5, `高程 ${h} m 的灰度明度 ${y.toFixed(1)} 低于上一档 ${prev.toFixed(1)}`);
    prev = y;
  }
});

check('软件 3D：接收 A–B 端点并沿地表投影画剖面线（含 A / B 端点标注）', () => {
  const soft = read('src/shell/soft3d.js');
  assert(/function setAB\(a, b\)/.test(soft), 'soft3d 缺 setAB');
  assert(/grid\.sample\(x, z\)/.test(soft), 'soft3d 没有按地表高程采样 A–B 线');
  assert(/endPt\(pts\[0\], 'A'\)/.test(soft) && /endPt\(pts\[pts\.length - 1\], 'B'\)/.test(soft), 'soft3d 缺 A / B 端点标注');
  assert(/if \(soft3d\) soft3d\.setAB\(a, b\)/.test(shell), '外壳没有把 A–B 端点传给软件 3D');
});

check('色板：坡度 0° 偏冷（蓝 > 红）、45° 偏暖（红 > 蓝），避开红绿对置', () => {
  const gentle = slopeColor(0);
  const steep = slopeColor(45);
  assert(gentle[2] > gentle[0], `0° 应偏蓝：${gentle}`);
  assert(steep[0] > steep[2], `45° 应偏暖：${steep}`);
});

if (failed) {
  console.log(`A11Y SMOKE FAILED: ${failed} 项失败`);
  process.exit(1);
}
console.log('ALL PASS');

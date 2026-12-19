// smoke-shell.mjs —— 外壳自测：设置六项 / 面板折叠 / 固定「显示」分组 / 方案库 / state.view 不触发栅格重建。
// 运行：node scripts/smoke-shell.mjs   通过时最后一行输出 ALL PASS
// 用最小 DOM 桩装出模板里的页面结构，再把真正的外壳 mount 上去；不引入任何第三方库。
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { CITATIONS } from '../src/modules/citations.js';

const here = dirname(fileURLToPath(import.meta.url));
const TPL = readFileSync(resolve(here, '../src/index.template.html'), 'utf8');
const css = TPL.slice(TPL.indexOf('<style>') + 7, TPL.indexOf('</style>'));
const bodyHtml = TPL.slice(TPL.indexOf('<body>') + 6, TPL.indexOf('<script id="app-bundle">'));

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

function eq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg}：期望 ${e}，实际 ${a}`);
}

// ---------------------------------------------------------------- CSS 变量表（解析模板里的真实 CSS）
function parseVars(selector) {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`模板里找不到 ${selector}`);
  const block = css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i));
  const out = {};
  for (const d of block.split(';')) {
    const k = d.indexOf(':');
    if (k > 0) out[d.slice(0, k).trim()] = d.slice(k + 1).trim();
  }
  return out;
}
const VARS_LIGHT = parseVars(':root');
const VARS_DARK = parseVars('[data-theme="dark"]');

// ---------------------------------------------------------------- DOM 桩
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function makeCtx2D() {
  const store = {};
  return new Proxy(store, {
    get(target, prop) {
      if (prop === 'measureText') return (s) => ({ width: String(s).length * 6 });
      if (prop === 'createImageData' || prop === 'getImageData') {
        return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      }
      if (prop === 'createRadialGradient' || prop === 'createLinearGradient') {
        return () => ({ addColorStop() {} });
      }
      if (prop in target) return target[prop];
      return () => {};
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
}

// 选择器只支持「标签 / #id / .class」的组合与后代关系，够外壳与本自测用
function matchCompound(el, compound) {
  const m = /^([a-zA-Z][\w-]*)?((?:[#.][\w-]+)*)$/.exec(compound);
  if (!m) return false;
  if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
  for (const part of m[2].match(/[#.][\w-]+/g) || []) {
    if (part[0] === '#') {
      if (el.getAttribute('id') !== part.slice(1)) return false;
    } else if (!el.classList.contains(part.slice(1))) return false;
  }
  return true;
}

function matches(el, selector) {
  const parts = selector.trim().split(/\s+/);
  if (!matchCompound(el, parts[parts.length - 1])) return false;
  let node = el.parentNode;
  for (let i = parts.length - 2; i >= 0; i--) {
    while (node && !matchCompound(node, parts[i])) node = node.parentNode;
    if (!node) return false;
    node = node.parentNode;
  }
  return true;
}

function descendants(el, out = []) {
  for (const c of el.children) {
    out.push(c);
    descendants(c, out);
  }
  return out;
}

class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentNode = null;
    this._attrs = new Map();
    this._text = '';
    this._html = '';
    this._listeners = new Map();
    this.hidden = false;
    this.clientWidth = 640;
    this.clientHeight = 360;
    this.width = 0;
    this.height = 0;
    this.type = '';
    this.value = '';
    this.checked = false;
    this.name = '';
    this.disabled = false;
    this.title = '';
    this.href = '';
    this.download = '';
    const self = this;
    this.style = {
      setProperty(k, v) {
        this[k] = String(v);
      },
      getPropertyValue(k) {
        return this[k] || '';
      },
    };
    this.classList = {
      add: (c) => {
        const s = new Set(self._classes());
        s.add(c);
        self.setAttribute('class', [...s].join(' '));
      },
      remove: (c) => {
        const s = new Set(self._classes());
        s.delete(c);
        self.setAttribute('class', [...s].join(' '));
      },
      contains: (c) => self._classes().includes(c),
      toggle: (c, force) => {
        const on = force === undefined ? !self.classList.contains(c) : !!force;
        if (on) self.classList.add(c);
        else self.classList.remove(c);
        return on;
      },
    };
    this.dataset = new Proxy(
      {},
      {
        get: (_, k) => (self.hasAttribute(`data-${kebab(String(k))}`) ? self.getAttribute(`data-${kebab(String(k))}`) : undefined),
        set: (_, k, v) => {
          self.setAttribute(`data-${kebab(String(k))}`, String(v));
          return true;
        },
        has: (_, k) => self.hasAttribute(`data-${kebab(String(k))}`),
      },
    );
  }

  _classes() {
    return (this.getAttribute('class') || '').split(/\s+/).filter(Boolean);
  }

  setAttribute(k, v) {
    this._attrs.set(k, String(v));
    if (k === 'hidden') this.hidden = true;
  }

  getAttribute(k) {
    return this._attrs.has(k) ? this._attrs.get(k) : null;
  }

  hasAttribute(k) {
    return this._attrs.has(k);
  }

  appendChild(node) {
    if (node.parentNode) node.parentNode.removeChild(node);
    node.parentNode = this;
    this.children.push(node);
    return node;
  }

  append(...nodes) {
    for (const n of nodes) this.appendChild(n);
  }

  // 外壳把模块主操作条 prepend 到面板内容最上面，测试桩也得有
  prepend(...nodes) {
    for (const n of [...nodes].reverse()) this.insertBefore(n, this.children[0] || null);
  }

  insertBefore(node, ref) {
    if (node.parentNode) node.parentNode.removeChild(node);
    node.parentNode = this;
    const i = ref ? this.children.indexOf(ref) : -1;
    if (i < 0) this.children.push(node);
    else this.children.splice(i, 0, node);
    return node;
  }

  removeChild(node) {
    const i = this.children.indexOf(node);
    if (i >= 0) this.children.splice(i, 1);
    node.parentNode = null;
  }

  remove() {
    if (this.parentNode) this.parentNode.removeChild(this);
  }

  get parentElement() {
    return this.parentNode;
  }

  get className() {
    return this.getAttribute('class') || '';
  }

  set className(v) {
    this.setAttribute('class', String(v));
  }

  get isConnected() {
    let n = this;
    while (n.parentNode) n = n.parentNode;
    return n === document.documentElement;
  }

  // 向上找第一个匹配选择器的祖先（含自己）：外壳的地貌选择条用它判断点击落在哪个按钮上
  closest(sel) {
    let n = this;
    while (n) {
      if (matches(n, sel)) return n;
      n = n.parentNode;
    }
    return null;
  }

  get textContent() {
    return this._text + this.children.map((c) => c.textContent).join('');
  }

  set textContent(v) {
    for (const c of this.children) c.parentNode = null;
    this.children.length = 0;
    this._text = String(v);
  }

  get innerHTML() {
    return this._html;
  }

  set innerHTML(v) {
    this.textContent = '';
    this._html = String(v);
  }

  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }

  fire(type, ev = {}) {
    for (const fn of this._listeners.get(type) || []) fn({ type, preventDefault() {}, ...ev });
  }

  click() {
    this.fire('click');
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight };
  }

  // 聚焦：自测桩里只记下「当前焦点在谁身上」（焦点陷阱的断言用它）
  focus() {
    document._active = this;
  }

  setPointerCapture() {}

  releasePointerCapture() {}

  hasPointerCapture() {
    return false;
  }

  getContext(type) {
    if (type !== '2d') return null; // 没有 WebGL：外壳走 2D 回退
    if (!this._ctx2d) this._ctx2d = makeCtx2D();
    return this._ctx2d;
  }

  querySelector(sel) {
    return descendants(this).find((el) => matches(el, sel)) || null;
  }

  querySelectorAll(sel) {
    return descendants(this).filter((el) => matches(el, sel));
  }
}

const VOID = new Set(['meta', 'link', 'br', 'hr', 'img', 'input']);
function parseBody(src) {
  const root = new El('body');
  const stack = [root];
  const re = /<\/?([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[4] !== undefined) {
      const txt = m[4].trim();
      if (txt) stack[stack.length - 1]._text += txt;
      continue;
    }
    const tag = m[1];
    if (m[0][1] === '/') {
      stack.pop();
      continue;
    }
    const el = new El(tag);
    for (const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) el.setAttribute(a[1], a[2] === undefined ? '' : a[2]);
    if (el.hasAttribute('hidden')) el.hidden = true;
    stack[stack.length - 1].appendChild(el);
    if (!m[3] && !VOID.has(tag)) stack.push(el);
  }
  return root;
}

const documentElement = new El('html');
const bodyEl = parseBody(bodyHtml);
documentElement.appendChild(bodyEl);
// 文档级监听（窄屏下抽屉的关闭方式挂在文档上）：记下来，自测里按事件类型逐个触发
const docListeners = new Map();
const document = {
  documentElement,
  body: bodyEl,
  title: '',
  _active: null,
  get activeElement() {
    return this._active || bodyEl;
  },
  createElement: (tag) => new El(tag),
  getElementById: (id) => documentElement.querySelector(`#${id}`),
  addEventListener(type, fn) {
    if (!docListeners.has(type)) docListeners.set(type, []);
    docListeners.get(type).push(fn);
  },
};
globalThis.document = document;
function fireDoc(type, ev = {}) {
  for (const fn of docListeners.get(type) || []) fn({ type, preventDefault() {}, ...ev });
}

const storage = new Map();
let storageThrows = false;
const localStorage = {
  getItem: (k) => {
    if (storageThrows) throw new Error('storage denied');
    return storage.has(k) ? storage.get(k) : null;
  },
  setItem: (k, v) => {
    if (storageThrows) throw new Error('storage denied');
    storage.set(k, String(v));
  },
};
// 媒体查询桩：每条查询一个对象，matches 按视口宽度算（prefers-color-scheme 恒为假）；setWidth(w) 改宽度并触发变化回调
const mqls = new Map();
function evalQuery(query, w) {
  if (/prefers-color-scheme/.test(query)) return false;
  const max = /max-width:\s*(\d+)px/.exec(query);
  const min = /min-width:\s*(\d+)px/.exec(query);
  let ok = true;
  if (max) ok = ok && w <= Number(max[1]);
  if (min) ok = ok && w >= Number(min[1]);
  return ok;
}
function matchMedia(query) {
  const q = String(query);
  if (!mqls.has(q)) {
    mqls.set(q, {
      media: q,
      matches: false,
      _ls: [],
      addEventListener(type, fn) {
        if (type === 'change') this._ls.push(fn);
      },
      removeEventListener() {},
    });
  }
  return mqls.get(q);
}
function setWidth(w) {
  window.innerWidth = w;
  for (const [q, m] of mqls) {
    const next = evalQuery(q, w);
    if (next === m.matches) continue;
    m.matches = next;
    for (const fn of m._ls.slice()) fn();
  }
}
// 地址栏与历史：分享链接把状态写进地址栏片段（#s=…），自测里用桩记下写入结果；
// replaceState 收到不带片段的地址（只留路径与查询串）时片段清空
const locationStub = { href: 'file:///dist/index.html', pathname: '/dist/index.html', search: '', hash: '' };
// 会话存储：分享链接会话把之后的调整记在这里（每条查询一个标签页一份）
const sessionStore = new Map();
const sessionStorage = {
  getItem: (k) => (sessionStore.has(k) ? sessionStore.get(k) : null),
  setItem: (k, v) => sessionStore.set(k, String(v)),
  removeItem: (k) => sessionStore.delete(k),
};
// 剪贴板：记录写进去的文本（分享链接复制到剪贴板用）
const clipboardWrites = [];
// 窗口级监听（焦点陷阱挂在 window 的 keydown 上）：记下来，自测里按事件类型逐个触发
const winListeners = new Map();
function fireWin(type, ev = {}) {
  for (const fn of winListeners.get(type) || []) fn({ type, preventDefault() {}, ...ev });
}
const window = {
  devicePixelRatio: 1,
  innerWidth: 1366, // 视口宽度：窄屏 / 中等宽度的媒体查询与抽屉的侧边滑动都按它判断
  localStorage,
  sessionStorage,
  location: locationStub,
  history: {
    replaceState(_state, _title, url) {
      const next = String(url == null ? '' : url);
      const cut = next.indexOf('#');
      const frag = cut >= 0 ? next.slice(cut) : '';
      const base = cut >= 0 ? next.slice(0, cut) : next;
      locationStub.hash = frag;
      if (base) {
        const q = base.indexOf('?');
        locationStub.pathname = q >= 0 ? base.slice(0, q) : base;
        locationStub.search = q >= 0 ? base.slice(q) : '';
      }
      locationStub.href = `file://${locationStub.pathname}${locationStub.search}${frag}`;
    },
  },
  matchMedia,
  getComputedStyle: (el) => ({
    getPropertyValue: (name) => {
      if (!name.startsWith('--')) return '';
      const table = el.getAttribute('data-theme') === 'dark' ? VARS_DARK : VARS_LIGHT;
      return table[name] || '';
    },
  }),
  addEventListener(type, fn) {
    if (!winListeners.has(type)) winListeners.set(type, []);
    winListeners.get(type).push(fn);
  },
};
globalThis.window = window;
Object.defineProperty(globalThis, 'navigator', {
  value: {
    clipboard: {
      writeText(text) {
        clipboardWrites.push(String(text));
        return Promise.resolve();
      },
    },
  },
  configurable: true,
  writable: true,
});

let rafQ = [];
let rafSeq = 0;
globalThis.requestAnimationFrame = (cb) => {
  const id = ++rafSeq;
  rafQ.push({ id, cb });
  return id;
};
globalThis.cancelAnimationFrame = (id) => {
  rafQ = rafQ.filter((r) => r.id !== id);
};
function flush(n = 1) {
  for (let i = 0; i < n; i++) {
    const q = rafQ;
    rafQ = [];
    for (const r of q) r.cb(performance.now());
  }
}

// 定时器桩：动画时序（面板收起后再滑入设置页）靠 setTimeout 串起来，自测里手动触发
let timerQ = [];
let timerSeq = 0;
globalThis.setTimeout = (cb, ms) => {
  const id = ++timerSeq;
  timerQ.push({ id, cb, ms });
  return id;
};
globalThis.clearTimeout = (id) => {
  timerQ = timerQ.filter((t) => t.id !== id);
};
function flushTimers() {
  const q = timerQ;
  timerQ = [];
  for (const t of q) t.cb();
}

// 间隔定时器桩：蓄水与下渗的定时器（setInterval）同样手动触发，自测里不依赖真实时间。
// 回调里没被 clearInterval 的定时器在下一拍继续排在队列里。
let intervalQ = [];
let intervalSeq = 0;
const clearedIntervals = new Set();
globalThis.setInterval = (cb, ms) => {
  const id = ++intervalSeq;
  intervalQ.push({ id, cb, ms });
  return id;
};
globalThis.clearInterval = (id) => {
  clearedIntervals.add(id);
  intervalQ = intervalQ.filter((t) => t.id !== id);
};
function flushIntervals() {
  const q = intervalQ;
  intervalQ = [];
  for (const t of q) {
    t.cb();
    if (!clearedIntervals.has(t.id)) intervalQ.push(t);
  }
}

// ---------------------------------------------------------------- 0. 模板
check('模板：标题、主 tab、地形类型按钮、随机再造、帧率读数、设置按钮全在顶栏同一排', () => {
  const app = document.getElementById('app');
  eq(
    app.children.map((c) => c.getAttribute('id')),
    ['topbar', 'sub-tabs', 'stage', 'panel', 'settings', 'hint', 'bottom-nav', 'terrain-sheet'],
    '#app 的行顺序（不再有单独的地形按钮行；最后两项是窄屏才显示的底部导航与地貌选择条）',
  );
  const top = document.getElementById('topbar');
  assert(top.querySelector('#main-tabs') !== null, '主 tab 在顶栏里');
  assert(top.querySelector('#terrain-buttons') !== null, '地形类型按钮在顶栏里');
  assert(top.querySelector('#btn-random') !== null, '随机再造按钮在顶栏里');
  assert(top.querySelector('#btn-settings') !== null, '设置按钮在顶栏里');
  assert(top.querySelector('#fps') !== null, '帧率读数还在顶栏里');
  assert(document.getElementById('terrain-bar') === null, '单独的地形按钮行已经去掉');
  assert(document.getElementById('view-toggle') === null, '顶栏不再有 3D / 2D 切换');
  assert(document.getElementById('btn-fps') === null, '顶栏不再有帧率按钮');
  assert(document.getElementById('fps').hidden === true, '帧率读数默认隐藏');
  const vars = parseVars('#app');
  assert(!vars['grid-template-areas'].includes('terrain'), '网格里不再有地形按钮行');
});

check('模板：十三项（四个主标签 + 七个地貌按钮 + 随机再造 / 地形塑造）同处可横向滑动的一段，标题与右侧控件在段外', () => {
  const top = document.getElementById('topbar');
  const scroll = document.getElementById('top-scroll');
  const right = document.getElementById('top-right');
  eq(top.children.map((c) => c.getAttribute('id') || c.tagName), ['H1', 'top-scroll', 'top-right'], '顶栏三段：标题 / 可滑动段 / 右侧固定段');
  eq(scroll.children.map((c) => c.getAttribute('id')), ['main-tabs', 'terrain-buttons', 'btn-terrain-menu', 'btn-random', 'btn-shape'], '可滑动段里依次是主标签、地貌按钮、「地貌」按钮（中等宽度才显示）、随机再造、地形塑造');
  eq(right.children.map((c) => c.getAttribute('id')), ['fps', 'btn-labels', 'btn-formulas', 'btn-guide', 'btn-settings'], '右侧固定段：帧率、图上文字、公式与出处、说明、设置');
  eq(parseVars('#topbar')['flex-wrap'], 'nowrap', '顶栏不换行，永远只有一行');
  eq(parseVars('#top-scroll')['overflow-x'], 'auto', '十三项所在的一段放不下时内部横向滑动');
  eq(parseVars('#top-scroll')['flex'], '1 1 auto', '这一段占掉标题与右侧固定段之外的全部宽度');
  eq(parseVars('#top-right')['flex'], '0 0 auto', '右侧固定段不参与收缩');
  eq(parseVars('#topbar h1')['flex'], '0 0 auto', '标题不参与收缩');
});

check('图上文字：一键开关与视角交互期间收起文字的接线', () => {
  assert(bodyHtml.includes('id="btn-labels"'), '顶栏有「图上文字」按钮');
  const v3 = readFileSync(resolve(here, '../src/shell/viewport3d.js'), 'utf8');
  assert(v3.includes('INTERACT_IDLE_MS'), '视角交互有停手延时');
  assert(v3.includes('setMoving(true)') && v3.includes('setMoving(false)'), '视角交互起止都接管文字显隐');
  assert(v3.includes("controls.addEventListener('end', () => setMoving(false))"), '相机拖动 / 旋转 / 滚轮的结束事件恢复文字');
  assert(v3.includes('setLabelsVisible(on)'), '3D 的 A/B 字母跟随总开关');
  const ov = readFileSync(resolve(here, '../src/shell/overlays.js'), 'utf8');
  assert(ov.includes('!labelsVisible || textMoving'), '叠加层文字同时受总开关与交互状态约束');
  const v2 = readFileSync(resolve(here, '../src/shell/view2d.js'), 'utf8');
  assert(v2.includes('function textShown()'), '2D 有同一套文字显隐判据');
  assert(v2.includes('setLabelsVisible(on)'), '2D 标注跟随总开关');
});

check('模板：控件外观基座（边框、底色、悬停、按下、选中、键盘焦点）与四档层级都在', () => {
  // 基座规则是一串选择器（.btn, .tab, .plain, ...），这里按整块规则取
  const base = css.slice(css.indexOf('.btn,'), css.indexOf('}', css.indexOf('.btn,')));
  assert(base.includes('border: 1px solid var(--btn-line)'), '基座有边框');
  assert(base.includes('background: var(--btn-bg)'), '基座有底色');
  assert(base.includes('color: var(--btn-ink)'), '基座文字用按钮色，不用蓝色文字当标识');
  assert(base.includes('white-space: nowrap'), '基座文字不换行');
  assert(base.includes('min-width: max-content'), '基座按钮不被压到比自己的文字还窄（文字不裁切、不叠字）');
  assert(/\.panel-actions > \.entry-btn \{[^}]*min-width: max-content/.test(css), '过程入口按键同样不被压到比文字还窄');
  assert(css.includes('.btn:hover'), '基座有悬停态');
  assert(css.includes('.btn:active'), '基座有按下态');
  assert(css.includes('.btn:focus-visible'), '基座有键盘焦点态');
  assert(css.includes('.btn[aria-checked="true"]') && css.includes('.btn.on'), '基座有选中态（.on 与 aria-* 都算）');
  for (const cls of ['.tab', '.plain', '.terrain-btn', '.subtab', '.chip', '.scheme-btn', '.ctl-button button', '.set-confirm', '.set-opt']) {
    assert(base.includes(`${cls},`) || base.includes(`${cls} {`), `${cls} 并入基座`);
  }
  // 四档层级：分组标题、主操作、关键读数、次要说明
  for (const cls of ['.lvl-title', '.lvl-action', '.lvl-key', '.lvl-note']) assert(css.includes(cls), `层级体系里有 ${cls}`);
  assert(css.includes('.panel-section,\n.set-title'), '分组标题并入标题档');
  assert(css.includes('.panel-actions .ctl-button button.btn.lvl-action'), '主操作条里只有标了主操作的按钮走主操作档');
  assert(!/\.panel-actions \.ctl-button button,\s*\n\.btn\.lvl-action/.test(css), '主操作条里的其余按钮不再跟着走主操作档');
  assert(css.includes('.ctl-value'), '关键读数走读数档');
  // 关键读数不再用蓝色文字
  assert(!/\.ctl-value \{[^}]*var\(--accent\)/.test(css), '关键读数不用蓝色文字');
  // 设置页不再有蓝色当前值
  assert(!css.includes('.set-value'), '设置页不再有蓝色当前值');
  // 分组标题本身是可点击的按钮：按钮外观 + 展开时的选中态
  assert(/\.panel-section \{[^}]*border: 0;/.test(css), '分组标题不再画描边盒子（靠留白与字重分层）');
  assert(/\.panel-section \{[^}]*background: transparent/.test(css), '分组标题不再铺底色');
  assert(/\.panel-group\.open > \.panel-section \{[^}]*box-shadow: inset 3px 0 0 var\(--sel-line\)/.test(css), '展开的分组在左侧留一条选中色竖条并加粗');
  assert(css.includes('.panel-section:hover') && css.includes('.panel-section:active') && css.includes('.panel-section:focus-visible'), '分组标题有悬停、按下、键盘焦点态');
  assert(css.includes('.panel-group.open > .panel-section {'), '分组标题展开时有选中态');
  // 复选框整行是开关按钮，勾选时有选中态
  assert(/\.ctl-checkbox label \{[^}]*border: 0;/.test(css), '复选框整行不再画描边盒子');
  assert(/\.ctl-checkbox\.on label \{[^}]*box-shadow: inset 3px 0 0 var\(--sel-line\)/.test(css), '勾选时整行加粗并在左侧留一条选中色竖条');
  assert(css.includes('.ctl-checkbox.on label'), '复选框勾选时有选中态');
  // 过程入口按键在主操作条里等宽并列
  assert(css.includes('.panel-actions > .entry-btn'), '入口按键在主操作条里有自己的排布规则');
});

check('模板：方位指向画布浮在主视区一角；剖面区顶上一行时间轴（按键、时分读数、0–24 时的轴）', () => {
  const viewport = document.getElementById('viewport');
  const compass = document.getElementById('compass');
  assert(compass !== null && compass.parentNode === viewport, '方位指向画布在主视区里');
  const c = parseVars('#compass');
  eq(c.position, 'absolute', '方位指向浮在画布上');
  eq(c['pointer-events'], 'none', '方位指向不拦指针事件，拖动画布不受影响');
  assert(parseFloat(c.width) > 0 && parseFloat(c.height) > 0, `方位指向有固定尺寸：${c.width} × ${c.height}`);

  const profile = document.getElementById('profile');
  eq(profile.children.map((el) => el.getAttribute('id')), ['timebar', 'profile-plot'], '剖面区里依次是时间轴一行与剖面画布');
  const bar = document.getElementById('timebar');
  eq(bar.children.map((el) => el.getAttribute('id')), ['btn-time', 'time-now', 'time-axis'], '时间轴一行里依次是按键、时刻读数、轴');
  assert(document.getElementById('btn-time').tagName === 'BUTTON', '暂停时刻 / 继续是按键');
  eq(document.getElementById('btn-time').textContent, '继续', '模板里按键初始文字是「继续」（昼夜流转默认关着）');
  assert(/^\d{2}:\d{2}$/.test(document.getElementById('time-now').textContent), '时刻读数只写时分');
  const ticks = document.getElementById('time-axis-track').querySelectorAll('.time-tick');
  eq(ticks.map((el) => el.textContent), ['00', '06', '12', '18', '24'], '轴上五个刻度');
  eq(ticks.map((el) => el.getAttribute('style')), ['left: 0%', 'left: 25%', 'left: 50%', 'left: 75%', 'left: 100%'], '刻度按 0–24 时等距排');
  eq(parseVars('#time-axis-track')['touch-action'], 'none', '时间轴可拖动：按住拖动时不触发浏览器的滚动手势');
  eq(parseVars('#profile')['flex-direction'], 'column', '剖面区纵向排：时间轴一行在上，剖面画布占满其余高度');
  eq(parseVars('#profile-plot')['flex'], '1 1 auto', '剖面画布占满时间轴一行之外的高度');
});

check('模板：图标用 data URI 内联（不带任何地址），并带页面说明与分享预览标签', () => {
  const head = TPL.slice(0, TPL.indexOf('</head>'));
  const links = head.match(/<link\b[^>]*>/g) || [];
  eq(links.length, 1, 'head 里只有一条 link 声明（图标）');
  assert(
    /^<link rel="icon" href="data:image\/svg\+xml,[A-Za-z0-9._~%!$&'()*+,;=:@\/-]+">$/.test(links[0]),
    `图标声明的写法不对：${links[0]}`,
  );
  assert(!/https?:\/\//.test(links[0]), '图标声明里没有 http(s) 地址');
  assert(/<meta name="description" content="[^"]{10,}">/.test(head), '有 meta description');
  for (const tag of ['og:type', 'og:title', 'og:description', 'twitter:card', 'twitter:title', 'twitter:description']) {
    assert(head.includes(`<meta property="${tag}"`) || head.includes(`<meta name="${tag}"`), `有 ${tag}`);
  }
  assert(!/https?:\/\//.test(head), 'head 里没有任何 http(s) 地址');
});

check('模板：窄屏（≤768px）结构重排——底部导航承载主标签 / 地貌 / 参数 / 设置，参数面板与设置页是从底部弹出的抽屉', () => {
  const nav = document.getElementById('bottom-nav');
  eq(nav.children.map((c) => c.getAttribute('id')), ['nav-main', 'nav-actions'], '底部导航两排：主标签一排、三个入口一排');
  eq(
    nav.querySelector('#nav-actions').children.map((c) => c.getAttribute('id')),
    ['nav-terrain', 'nav-panel', 'nav-settings'],
    '入口依次是地貌、参数、设置',
  );
  const sheet = document.getElementById('terrain-sheet');
  eq(sheet.hidden, true, '地貌选择条默认收起');
  assert(css.includes('#bottom-nav, #terrain-sheet { display: none; }'), '桌面端底部导航与地貌选择条不参与布局');
  const i = css.indexOf('@media (max-width: 768px)');
  assert(i > 0, '有一段 ≤768px 的媒体查询');
  const m = css.slice(i);
  assert(m.includes('grid-template-areas: "top" "sub" "stage" "hint" "nav"'), '窄屏网格：顶栏 / 子标签 / 主视区 / 提示条 / 底部导航');
  assert(m.includes('#top-scroll, #btn-settings { display: none; }'), '窄屏顶栏只留标题与帧率');
  assert(/#bottom-nav \{[^}]*grid-area: nav[^}]*display: flex/.test(m), '底部导航占最下面一行并参与布局');
  assert(/#panel \{[^}]*position: fixed[^}]*transform: translateY\(105%\)/.test(m), '参数面板是固定定位的抽屉，默认滑到屏幕外');
  assert(/#settings \{[^}]*position: fixed[^}]*transform: translateY\(105%\)/.test(m), '设置页同样是抽屉');
  assert(m.includes('.panel-toggle { display: none; }'), '窄屏不再显示面板左侧的收起竖条（由底部导航的「参数」开关）');
});

check('模板：首访引导卡（对话框）盖在整页上，顶栏有「说明」按钮', () => {
  const guide = document.getElementById('guide');
  assert(guide !== null, '引导卡在页面里');
  eq(guide.getAttribute('role'), 'dialog', '是对话框');
  eq(guide.hidden, true, '模板里默认收起');
  assert(guide.parentNode === document.body, '引导卡不在 #app 里（盖在整页上）');
  eq(guide.querySelectorAll('.guide-card').length, 1, '一张说明卡');
  assert(document.getElementById('guide-title') !== null && document.getElementById('guide-what') !== null, '有标题与一句话说明');
  assert(document.getElementById('guide-list') !== null && document.getElementById('guide-close') !== null, '有操作清单与关闭按钮');
  assert(document.getElementById('btn-guide') !== null, '顶栏有「说明」按钮');
  assert(css.includes('.guide {') && css.includes('.guide-card'), '引导卡有样式');
});

check('模板：「公式与出处」顶栏按钮与弹层（两栏网格，小屏改单列）', () => {
  const f = document.getElementById('formulas');
  assert(f !== null, '弹层在页面里');
  eq(f.getAttribute('role'), 'dialog', '是对话框');
  eq(f.getAttribute('aria-modal'), 'true', '是模态对话框');
  eq(f.hidden, true, '模板里默认收起');
  assert(f.parentNode === document.body, '弹层不在 #app 里（盖在整页上）');
  assert(document.getElementById('formulas-title') !== null && document.getElementById('formulas-body') !== null, '有标题与内容容器');
  assert(document.getElementById('formulas-close') !== null, '有独立关闭按钮');
  const btn = document.getElementById('btn-formulas');
  assert(btn !== null, '顶栏有「公式与出处」按钮');
  eq(btn.getAttribute('aria-haspopup'), 'dialog', '按钮声明打开弹层');
  eq(btn.getAttribute('aria-controls'), 'formulas', '按钮关联弹层');
  assert(css.includes('.formulas-grid { display: grid; grid-template-columns: 1fr 1fr;'), '弹层内容两栏网格');
  assert(css.includes('.formulas-grid { grid-template-columns: 1fr; }'), '小屏改成单列');
  assert(css.includes('#formulas-close { width: 100%'), '关闭按钮样式与说明卡一致');
});

check('模板：3D / 2D 可交互画布与剖面 / 方位指向都有文本替代', () => {
  for (const [id, role, label] of [
    ['view3d', 'application', '3D 地形视图'],
    ['view2d', 'application', '2D 俯视图'],
    ['compass', 'img', '方位指向'],
    ['profile-canvas', 'img', 'A→B 剖面图'],
  ]) {
    const el = document.getElementById(id);
    eq(el.getAttribute('role'), role, `${id} 的 role`);
    eq(el.getAttribute('aria-label'), label, `${id} 的初始文字说明`);
  }
  assert(/#view3d:focus-visible, #view2d:focus-visible/.test(css), '3D / 2D 画布聚焦时有焦点框');
});

check('源码约束：改动的文件不发起网络请求、不含外部地址与 emoji', () => {
  const files = [
    '../src/shell/index.js',
    '../src/shell/panel.js',
    '../src/shell/panel-global.js',
    '../src/shell/profile.js',
    '../src/shell/settings.js',
    '../src/shell/i18n.js',
    '../src/shell/state.js',
    '../src/shell/rainSound.js',
    '../src/shell/compass.js',
    '../src/core.js',
    '../src/modules/terrain.js',
    '../src/modules/debris.js',
    '../src/modules/heat.js',
    '../src/modules/rainlab.js',
  ];
  for (const rel of files) {
    const src = readFileSync(resolve(here, rel), 'utf8');
    assert(!/\bfetch\s*\(/.test(src), `${rel} 里出现了 fetch(`);
    assert(!/XMLHttpRequest/.test(src), `${rel} 里出现了 XMLHttpRequest`);
    assert(!/new\s+Worker/.test(src), `${rel} 里出现了 new Worker`);
    assert(!/https?:\/\//.test(src), `${rel} 里出现了 http(s) 地址`);
    assert(!/\p{Extended_Pictographic}/u.test(src), `${rel} 里出现了 emoji`);
  }
});

check('地形实验室：降水 / 流水侵蚀 / 风沙侵蚀三个过程入口都建成按键，展开时按键换成选中态（源码核对）', () => {
  const src = readFileSync(resolve(here, '../src/modules/terrain.js'), 'utf8');
  const dict = readFileSync(resolve(here, '../src/modules/terrain.i18n.js'), 'utf8');
  assert(src.includes("b.className = 'btn entry-btn'"), '入口按键走控件基座（.btn entry-btn）');
  assert(src.includes('buildEntries(ctx, { rain: rainSec, flow: flowSec, wind: windSec })'), '三个过程分组各挂一个入口按键');
  for (const key of ['rain', 'flow', 'wind']) assert(dict.includes(`'terrain.entry.${key}':`), `词典里有 terrain.entry.${key}`);
  assert(src.includes("buttons[key].classList.toggle('on', on)") && src.includes("buttons[key].setAttribute('aria-pressed'"), '分组展开时按键换成选中态');
});

// ---------------------------------------------------------------- 1. 共享状态
const { state, setState } = await import('../src/core.js');
const { SKY, clockText, skyState } = await import('../src/shell/render/atmosphere.js');

check('state.view 默认值齐全', () => {
  eq(
    state.view,
    { paper: 'atlas', sheet: 'A3', lightAz: 315, lightInt: 1, autoRotate: false, bloom: false, fog: 0.3, dust: 0, xray: false, labels: true },
    'state.view',
  );
});

// ---------------------------------------------------------------- 2. 设置六项（独立实例，先于外壳）
const { createSettings, settingsSnapshot, SETTINGS_KEYS } = await import('../src/shell/settings.js');

function settingsRows(panelEl) {
  return panelEl.querySelectorAll('.set-row');
}

// 某一项当前选中的选项按钮（分段按钮里 aria-checked 为 true 的那一个）
function selectedOpt(panelEl, key) {
  const row = settingsRows(panelEl).find((r) => r.dataset.key === key);
  return row.querySelectorAll('.set-opt').find((b) => b.getAttribute('aria-checked') === 'true') || null;
}

function chooseIn(panelEl, key, value) {
  const row = settingsRows(panelEl).find((r) => r.dataset.key === key);
  const btn = row.querySelectorAll('.set-opt').find((b) => b.dataset.value === value);
  assert(btn !== undefined, `设置项 ${key} 里没有选项 ${value}`);
  btn.click();
}

check('设置：八项默认值与八行顺序', () => {
  storage.clear();
  const panelEl = new El('section');
  const buttonEl = new El('button');
  const s = createSettings({ panelEl, buttonEl });
  eq(s.state, { locale: 'zh-CN', appearance: 'system', colorblind: 'on', fontSize: 'medium', quality: 'default', view: '3d', fps: 'off', projection: 'off' }, '八项默认值');
  eq(SETTINGS_KEYS, ['locale', 'appearance', 'colorblind', 'fontSize', 'quality', 'view', 'fps', 'projection'], '键名顺序');
  eq(settingsSnapshot(), s.state, 'settingsSnapshot 与实例一致');
  eq(settingsRows(panelEl).length, 0, '设置页默认关闭');
  eq(panelEl.querySelector('.set-inner') !== null, true, '内容挂在内层容器里');

  buttonEl.click();
  eq(settingsRows(panelEl).length, 8, '设置页八行');
  eq(panelEl.classList.contains('open'), false, '刚打开时还没加 open 类（停在滑入起点）');
  flush(2);
  eq(panelEl.classList.contains('open'), true, '两帧之后加上 open 类，开始滑入');
  eq(
    settingsRows(panelEl).map((r) => r.querySelector('.set-name').textContent).join('|'),
    '语言|外观|色觉辅助（纹理）|字体大小|画质|视图|帧率显示|投影模式',
    '八行项目名',
  );
  eq(
    settingsRows(panelEl)
      .map((r) => r.querySelectorAll('.set-opt').filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.textContent).join(''))
      .join('|'),
    '简体中文|跟随系统|开启|中|默认|3D|隐藏|关',
    '八行当前选中的选项',
  );
  eq(
    settingsRows(panelEl).map((r) => r.querySelectorAll('.set-opt').map((b) => b.textContent).join('/')).join('|'),
    '简体中文/繁體中文/English (U.S.)|浅色/深色/跟随系统|开启/关闭|小/中/大|默认/精致|3D/2D|显示/隐藏|关/开',
    '每一项的全部选项都直接摆在界面上',
  );
  eq(
    settingsRows(panelEl).map((r) => r.querySelectorAll('.set-opt').every((b) => b.classList.contains('btn'))),
    [true, true, true, true, true, true, true, true],
    '每个选项都是带 .btn 外观的按钮',
  );
  const notes = panelEl.querySelectorAll('.set-note').map((n) => n.textContent);
  assert(notes.some((x) => x.startsWith('开启后，地表着色与图例按色阶叠加')), '色觉辅助那行下面有说明');
  assert(
    notes.some((x) => x === '默认档：雨粒子用基础量，泛光与云片关闭，像素比上限 2；精致档：粒子全量，泛光与云片开启，像素比上限 2。'),
    '画质说明文字',
  );
  assert(panelEl.querySelector('.set-confirm') !== null, '底部有关闭按钮');
  eq(panelEl.querySelector('.set-confirm').textContent, '关闭', '按钮文字是「关闭」');
  panelEl.querySelector('.set-confirm').click();
  eq(panelEl.classList.contains('open'), false, '点「关闭」后立刻去掉 open 类，开始滑回右侧');
  eq(settingsRows(panelEl).length, 8, '滑出期间内容还在');
  flushTimers();
  eq(settingsRows(panelEl).length, 0, '点「关闭」后设置页关闭');
  eq(panelEl.hidden, true, '滑出结束后真正隐藏');
});

check('设置：写入与回读（点选、程序化写入、localStorage）', () => {
  const panelEl = new El('section');
  const buttonEl = new El('button');
  const seen = [];
  const s = createSettings({ panelEl, buttonEl, onChange: (k) => seen.push(k) });
  buttonEl.click();
  chooseIn(panelEl, 'quality', 'fine');
  eq(s.state.quality, 'fine', '点选后实例里是 fine');
  eq(seen, ['quality'], 'onChange 收到 quality');
  eq(storage.get('geo-sandbox.settings.quality'), 'fine', '写入 localStorage');
  eq(selectedOpt(panelEl, 'quality').textContent, '精致', '选中项跟着变');
  eq(selectedOpt(panelEl, 'quality').classList.contains('on'), true, '选中项带 .on 类');

  assert(s.set('fps', 'on') === true, '程序化写入合法值返回 true');
  eq(s.state.fps, 'on', '程序化写入生效');
  assert(s.set('fps', 'maybe') === false, '程序化写入非法值返回 false');
  eq(s.state.fps, 'on', '非法值不改变当前值');
  assert(s.set('perf', 'low') === false, '已废弃的性能档键写不进去');

  const again = createSettings({ panelEl: new El('section'), buttonEl: new El('button') });
  eq(again.state.quality, 'fine', '新实例回读到 fine');
  eq(again.state.fps, 'on', '新实例回读到 on');
});

check('设置：localStorage 里是非法值时回退默认，存储抛错时静默回退', () => {
  storage.clear();
  for (const key of SETTINGS_KEYS) storage.set(`geo-sandbox.settings.${key}`, 'illegal');
  const s = createSettings({ panelEl: new El('section'), buttonEl: new El('button') });
  eq(s.state, { locale: 'zh-CN', appearance: 'system', colorblind: 'on', fontSize: 'medium', quality: 'default', view: '3d', fps: 'off', projection: 'off' }, '非法值回退默认');

  storageThrows = true;
  let threw = false;
  let s2 = null;
  try {
    s2 = createSettings({ panelEl: new El('section'), buttonEl: new El('button') });
    s2.set('quality', 'fine');
  } catch (e) {
    threw = true;
  }
  assert(!threw, '存储抛错时不报错');
  eq(s2.state.quality, 'fine', '存储抛错时本次会话内仍然生效');
  storageThrows = false;
  for (const m of mqls.values()) m._ls.length = 0; // 前面几个设置实例的「跟随系统」监听不再参与后面的断言
  storage.clear();
});

// ---------------------------------------------------------------- 3. 装外壳
const shellMod = await import('../src/shell/index.js');
const { createPanel } = await import('../src/shell/panel.js');
const { registerTerrainType, registerGroup, registerModule, registerLazyModule, mountShell, terrain, resolveView } = shellMod;

registerTerrainType({
  id: 'test-plane',
  name: '测试斜面',
  order: 0,
  defaults: {},
  build: () => ({ heightAt: (x, y) => 200 + 300 * x + 100 * y, N: 33 }),
});
registerTerrainType({
  id: 'test-hidden',
  name: '不进顶栏的地形',
  order: 1,
  inBar: false,
  defaults: {},
  build: () => ({ heightAt: (x) => 100 * x, N: 33 }),
});
setState({ terrain: { type: 'test-plane' } });

registerGroup({ id: 'terrain', name: '地形实验室', order: 0 });
registerGroup({ id: 'hazard', name: '地灾模拟', order: 1 });

// 分区加载：这两个模块只登记占位项（不在首屏初始化），由首帧之后的空闲回调登记
let lazyLoads = 0;
let lazyEntered = 0;
function registerLazy(id, group, name) {
  registerLazyModule({
    id,
    group,
    name,
    load: () => {
      lazyLoads++;
      return Promise.resolve().then(() => {
        registerModule({
          id,
          group,
          name,
          onEnter() {
            lazyEntered++;
          },
        });
      });
    },
  });
}
registerLazy('lazy-a', 'hazard', '延迟甲');
registerLazy('lazy-b', 'hazard', '延迟乙');

let enterCount = 0;
registerModule({
  id: 'demo',
  group: 'terrain',
  name: '演示',
  onEnter(ctx) {
    enterCount++;
    ctx.panel.section('演示分组');
    ctx.panel.slider({ label: '起伏', min: 0.2, max: 3, step: 0.05, value: 1, onInput: () => {} });
  },
});
registerModule({
  id: 'demo2',
  group: 'terrain',
  name: '演示二',
  onEnter(ctx) {
    ctx.panel.section('第二组');
  },
});

const shell = mountShell(document.getElementById('app'));
const ctx = shell.ctx;
flush(2);

// ---------------------------------------------------------------- 3.2 画布的文本替代与键盘相机（第十轮批次 C 第 4 条）
check('画布文本替代：地貌、高程范围与操作方式写进 aria-label；换地貌后跟着重写', () => {
  const text = () => shell.canvasText();
  const g0 = terrain.grid();
  eq(text().view3dRole, 'application', '3D 画布的 role（可交互画布）');
  eq(text().view2dRole, 'application', '2D 画布的 role（可交互画布）');
  const a3 = text().view3d;
  assert(a3.includes('测试斜面'), `3D 说明里有当前地貌：${a3}`);
  assert(a3.includes(`${Math.round(g0.min)}`) && a3.includes(`${Math.round(g0.max)}`), `3D 说明里有高程范围：${a3}`);
  assert(a3.includes('方向键平移') && a3.includes('数字 0 复位'), `3D 说明里有键盘操作：${a3}`);
  const a2 = text().view2d;
  assert(a2.includes('测试斜面') && a2.includes('等高距'), `2D 说明里有地貌与等高距：${a2}`);
  assert(text().profile.includes('剖面图') && text().compass.includes('方位'), '剖面与方位指向也有文字说明');

  // 换地貌：过渡结束后说明里的地貌名与高程范围跟着换（过渡期间不重写；这里把时钟拨过去）
  const realNow = Object.getPrototypeOf(performance).now;
  let now = realNow.call(performance);
  performance.now = () => now;
  try {
    terrain.setType('test-hidden');
    now += 700; // 换地貌的过渡 600 ms
    flush(2);
    assert(text().view3d.includes('不进顶栏的地形'), `换地貌后 3D 说明：${text().view3d}`);
    assert(!text().view3d.includes('测试斜面'), '旧地貌名不在了');
    terrain.setType('test-plane');
    now += 700;
    flush(2);
    assert(text().view3d.includes('测试斜面'), `换回原貌：${text().view3d}`);
  } finally {
    delete performance.now;
  }
  ctx.rebuildTerrain(); // 收尾：按当前地貌重刷一次，后面几项自测从干净状态开始
  flush(2);
});

check('键盘相机：3D 画布可聚焦，方向键 / Shift + 方向键 / 加减键 / 0 各走一条路径（源码核对；真机实测见执行记录）', () => {
  const src = readFileSync(resolve(here, '../src/shell/viewport3d.js'), 'utf8');
  assert(src.includes('canvas.tabIndex = 0'), '3D 画布可聚焦');
  assert(src.includes("canvas.addEventListener('keydown', onKeyDown)"), '画布上挂了按键监听');
  for (const frag of ['panByPixels(-KEY_PAN_PX, 0)', 'panByPixels(KEY_PAN_PX, 0)', 'panByPixels(0, -KEY_PAN_PX)', 'panByPixels(0, KEY_PAN_PX)', 'rotateByDegrees(KEY_ROT_DEG, 0)', 'rotateByDegrees(0, KEY_ROT_DEG)', 'zoomBy(KEY_ZOOM)', 'zoomBy(1 / KEY_ZOOM)', 'applyDefaultView()']) {
    assert(src.includes(frag), `源码里有 ${frag}`);
  }
  assert(src.includes('defaultViewOn = false; // 用户自己动过相机'), '键盘动过相机后不再自动套用默认视角');
  // 自测桩里拿不到 WebGL：相机句柄如实报告不可用，但画布照样可聚焦
  eq(shell.camera().ok, false, '桩环境里没有 WebGL');
  eq(shell.camera().focusable, true, '3D 画布可聚焦');
});

// ---------------------------------------------------------------- 3.1 首访引导（第十轮批次 C 第 3 条）
check('首访引导：第一次打开盖上说明卡（一句话 + 四条操作），点「开始使用」关闭并记住；顶栏「说明」再打开', () => {
  const guide = document.getElementById('guide');
  const close = document.getElementById('guide-close');
  const btn = document.getElementById('btn-guide');
  eq(shell.guide(), { open: true, seen: false }, '首访：说明卡打开、还没看过');
  eq(guide.hidden, false, '说明卡可见');
  eq(document.getElementById('guide-title').textContent, '这页是干嘛的', '标题');
  assert(document.getElementById('guide-what').textContent.length > 20, '一句话说明这页是干嘛的');
  eq(document.getElementById('guide-list').children.length, 4, '四条基本操作');
  eq(close.textContent, '开始使用', '关闭按钮文字');
  eq(btn.textContent, '说明', '顶栏按钮文字');

  close.click();
  eq(shell.guide(), { open: false, seen: true }, '关闭后记住');
  eq(guide.hidden, true, '说明卡收起');
  eq(storage.get('geo-sandbox.guide.seen'), '1', '记在存储里');

  btn.click();
  eq(shell.guide().open, true, '顶栏「说明」再打开');
  btn.click();
  eq(shell.guide().open, false, '再点一次关闭');
  eq(storage.get('geo-sandbox.guide.seen'), '1', '关闭状态不变');
});

// ---------------------------------------------------------------- 3.5 分区加载（延迟登记）
const drain = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};

check('外壳：首屏只登记已登记的模块，延迟模块停在占位项里', () => {
  eq(shell.loaded(), ['demo', 'demo2'], '首屏已登记的模块');
  eq(shell.pending(), ['lazy-a', 'lazy-b'], '尚未登记的占位项');
  eq(lazyLoads, 0, '首屏期间没有加载');
  eq(lazyEntered, 0, '首屏期间没有初始化');
  eq(shell.activeModule(), 'demo', '首屏进入的是首屏模块');
});

// 空闲预登记：首帧之后的空闲回调把占位项逐个登记（只登记，不进入）
flushTimers();
await drain();
flushTimers();
await drain();
check('外壳：首屏出图后的空闲回调把延迟模块逐个登记，不初始化', () => {
  eq(lazyLoads, 2, '两个延迟模块都加载了');
  eq(shell.pending(), [], '占位项已清空');
  assert(shell.loaded().includes('lazy-a') && shell.loaded().includes('lazy-b'), '两个模块都已登记');
  eq(lazyEntered, 0, '只登记，不进入');
  eq(shell.activeModule(), 'demo', '当前模块不变');
});

const panelEl = document.getElementById('panel');
const content = panelEl.querySelector('.panel-content');
const groups = () => content.querySelectorAll('.panel-group');
const groupTitles = () => groups().map((g) => g.querySelector('.panel-section-text').textContent);
const groupByTitle = (title) => groups().find((g) => g.querySelector('.panel-section-text').textContent === title) || null;
const headOf = (g) => g.querySelector('.panel-section');
const bodyOf = (g) => g.querySelector('.panel-group-body');
const settingsEl = document.getElementById('settings');
const settingsBtn = document.getElementById('btn-settings');

function openSettings() {
  if (settingsEl.hidden) settingsBtn.click();
  flushTimers(); // 面板收起动画结束后设置页才出现
  flush(2); // 再过两帧设置页加上 open 类
}
function closeSettings() {
  if (!settingsEl.hidden) settingsEl.querySelector('.set-confirm').click();
  flushTimers(); // 设置页滑出后面板才展开
}
const choose = (key, value) => chooseIn(settingsEl, key, value);

// 控件所在的 .panel-group（找不到时返回 null）
function groupOf(el) {
  let n = el.parentNode;
  while (n && !n.classList.contains('panel-group')) n = n.parentNode;
  return n || null;
}

// 「显示」分组当前这一版控件（语言切换会重建，所以每次现取）
function displayControls() {
  const group = groupByTitle('显示') || groupByTitle('Display');
  const body = bodyOf(group);
  return {
    group,
    body,
    selects: body.querySelectorAll('select'),
    checkboxes: body.querySelectorAll('input').filter((i) => i.type === 'checkbox'),
    ranges: body.querySelectorAll('input').filter((i) => i.type === 'range'),
    textInputs: body.querySelectorAll('input').filter((i) => i.type === 'text'),
    buttons: body.querySelectorAll('.ctl-button').map((r) => r.querySelector('button')),
    rows: () => body.querySelectorAll('.scheme-row'),
    list: () => body.querySelector('.scheme-list'),
  };
}

check('公式与出处：打开弹层只列 citations.js 登记文献（规范式 + 登记链接），关闭与 Esc 把焦点还给按钮', () => {
  const f = document.getElementById('formulas');
  const btn = document.getElementById('btn-formulas');
  const close = document.getElementById('formulas-close');
  const body = document.getElementById('formulas-body');
  eq(btn.textContent, '公式与出处', '顶栏按钮文字');
  btn.click();
  eq(f.hidden, false, '点击打开弹层');
  eq(document.getElementById('formulas-title').textContent, '公式与出处', '弹层标题');
  eq(close.textContent, '关闭', '关闭按钮文字');
  const entries = Object.values(CITATIONS);
  const links = body.querySelectorAll('a');
  eq(links.length, entries.length, '链接条数等于登记文献数');
  eq(links.map((a) => a.getAttribute('href')), entries.map((c) => c.url), '链接地址用登记值');
  eq(links.map((a) => a.textContent), entries.map((c) => c.title), '链接文字是登记的论文名称');
  const text = body.textContent;
  for (const c of entries) assert(text.includes(`${c.authors}（${c.year}）${c.journal}`), `有规范式：${c.authors}（${c.year}）${c.journal}`);
  assert(text.includes('演示设定'), '右栏有静态说明');
  assert(body.querySelectorAll('.formulas-col').length === 2, '两栏结构（文献登记 + 静态说明）');
  assert(document.activeElement === close, '打开后焦点在关闭按钮');
  fireWin('keydown', { key: 'Tab', shiftKey: false });
  assert(document.activeElement === close, 'Tab 焦点留在弹层内');
  fireWin('keydown', { key: 'Escape' });
  eq(f.hidden, true, 'Esc 关闭');
  assert(document.activeElement === btn, 'Esc 关闭后焦点还给顶栏按钮');
  btn.click();
  close.click();
  eq(f.hidden, true, '关闭按钮关闭');
  assert(document.activeElement === btn, '关闭按钮关闭后焦点回到顶栏按钮');
  document._active = null;
});

check('外壳：地形按钮只渲染 inBar 不为 false 的类型，types() 里全部保留', () => {
  const ids = document.getElementById('terrain-buttons').children.map((b) => b.dataset.type);
  eq(ids, ['test-plane'], '顶栏地形按钮');
  eq(terrain.types().map((t) => t.id), ['test-plane', 'test-hidden'], 'terrain.types() 仍列出全部');
  eq(terrain.types().map((t) => t.inBar), [true, false], 'inBar 标记');
});

// 模拟一次带捕获阶段的点击：外层祖先先收到，再轮到目标；中途 stopPropagation 就停下
function clickThrough(target) {
  const chain = [];
  for (let n = target; n; n = n.parentNode) chain.unshift(n);
  const ev = {
    type: 'click',
    stopped: false,
    preventDefault() {},
    stopPropagation() {
      this.stopped = true;
    },
  };
  for (const n of chain) {
    for (const fn of n._listeners.get('click') || []) fn(ev);
    if (ev.stopped) break;
  }
  return ev;
}

check('顶栏：十三项所在的一段可拖动横滑、滚轮横滑；拖动之后紧跟的点击不算', () => {
  const scroll = document.getElementById('top-scroll');
  scroll.scrollLeft = 0;

  scroll.fire('pointerdown', { clientX: 300, pointerId: 1, button: 0 });
  scroll.fire('pointermove', { clientX: 298, pointerId: 1 }); // 只动了 2 px：算点按，不算拖动
  eq(scroll.scrollLeft, 0, '4 px 以内不滑动');
  eq(scroll.classList.contains('dragging'), false, '4 px 以内不加拖动类');
  scroll.fire('pointermove', { clientX: 250, pointerId: 1 });
  eq(scroll.scrollLeft, 50, '按住左键往左拖 50 px，这一段滑动 50 px');
  eq(scroll.classList.contains('dragging'), true, '拖动中带 dragging 类');
  scroll.fire('pointerup', { clientX: 250, pointerId: 1 });
  eq(scroll.classList.contains('dragging'), false, '松手后去掉 dragging 类');
  flushTimers(); // 清掉「拖动后那一次点击不算」的标记

  // 右键不拖
  scroll.fire('pointerdown', { clientX: 300, pointerId: 3, button: 2 });
  scroll.fire('pointermove', { clientX: 100, pointerId: 3 });
  eq(scroll.scrollLeft, 50, '右键拖动不滑动');
  scroll.fire('pointerup', { clientX: 100, pointerId: 3 });

  // 滚轮：纵向滚动在这一段里变成横向滑动；本来就是横向的（触控板双指横滑）交给浏览器
  scroll.fire('wheel', { deltaY: 120, deltaX: 0 });
  eq(scroll.scrollLeft, 170, '滚轮纵向滚动 120，这一段横向滑动 120');
  let prevented = false;
  scroll.fire('wheel', { deltaY: 0, deltaX: 80, preventDefault() { prevented = true; } });
  eq(prevented, false, '横向滚动不拦截');
  eq(scroll.scrollLeft, 170, '横向滚动交给浏览器，这一段不动');

  // 拖动之后紧跟的那次点击不算：按钮的 click 不该被触发
  let clicked = 0;
  const probe = new El('button');
  probe.addEventListener('click', () => {
    clicked++;
  });
  scroll.appendChild(probe); // 挂在这一段里的探针按钮：只数点击，不触发任何真实功能
  scroll.fire('pointerdown', { clientX: 300, pointerId: 2, button: 0 });
  scroll.fire('pointermove', { clientX: 200, pointerId: 2 });
  scroll.fire('pointerup', { clientX: 200, pointerId: 2 });
  clickThrough(probe);
  eq(clicked, 0, '拖动之后紧跟的点击被拦掉');
  flushTimers();

  // 没拖动的点击照常
  clickThrough(probe);
  eq(clicked, 1, '没拖动的点击照常触发');
  probe.remove();
  scroll.scrollLeft = 0;
});

check('外壳：ctx 新增项（quality / water / view / blockBase），ctx.perf 已去掉', () => {
  eq(ctx.quality, 'default', 'ctx.quality 默认档');
  assert(ctx.perf === undefined, 'ctx.perf 不再存在');
  assert(ctx.view === state.view, 'ctx.view 是 state.view 的引用');
  eq(Object.keys(ctx.water).sort(), ['addRain', 'fillTo', 'infiltrate', 'initWater', 'resetWater', 'setLevel', 'water', 'waterStats'], 'ctx.water 的导出');
  const grid = terrain.grid();
  eq(ctx.blockBase(), grid.min - 60, 'ctx.blockBase() 是基底高程（米）');
});

check('外壳：WebGL 不可用时 3D 走软件渲染兜底，不再强制降回 2D', () => {
  eq(state.ui.view, '3d', 'state.ui.view 保持 3d');
  eq(document.getElementById('view2d').hidden, true, '2D 画布隐藏');
  eq(document.getElementById('view3d').hidden, true, 'WebGL 画布隐藏');
  eq(document.getElementById('view-soft3d').hidden, false, '软件 3D 画布可见');
  eq(
    document.getElementById('notice').textContent,
    '当前浏览器不支持 WebGL2，已改用软件 3D 渲染（Canvas 2D）：可拖动旋转、滚轮缩放，也可在设置里切到 2D',
    '提示条',
  );
});

// ---------------------------------------------------------------- 4. 面板折叠
check('面板：分组默认收起；「显示」固定分组按 order 排在模块分组之后', () => {
  eq(groupTitles(), ['演示分组', '同条件基线对比', '显示'], '分组顺序：模块分组 100 在前，基线对比 500 居中，「显示」900 沉底');
  for (const g of groups()) {
    const title = g.querySelector('.panel-section-text').textContent;
    eq(g.classList.contains('open'), false, `${title} 默认收起`);
    eq(headOf(g).getAttribute('aria-expanded'), 'false', `${title} 的 aria-expanded`);
    eq(bodyOf(g).hidden, true, `${title} 的内容默认隐藏`);
  }
  eq(enterCount, 1, '启动时进入模块一次');
});

check('面板：点标题展开 / 收起，展开状态按 v2 键持久化', () => {
  headOf(groupByTitle('演示分组')).click();
  let g = groupByTitle('演示分组');
  eq(g.classList.contains('open'), true, '点开后展开');
  eq(bodyOf(g).hidden, false, '内容可见');
  eq(headOf(g).getAttribute('aria-expanded'), 'true', 'aria-expanded');
  eq(JSON.parse(storage.get('geo-sandbox.panel.open.v2')), ['演示分组'], '展开状态写入 localStorage（v2 键）');

  headOf(g).click();
  eq(groupByTitle('演示分组').classList.contains('open'), false, '再点收起');
  eq(JSON.parse(storage.get('geo-sandbox.panel.open.v2')), [], '收起后从 localStorage 里去掉');

  headOf(groupByTitle('演示分组')).click();
  const fresh = createPanel(new El('aside'));
  eq(fresh.section('演示分组').isOpen(), true, '新面板实例按标题记住展开状态');
  eq(fresh.section('别的分组').isOpen(), false, '没点过的分组仍然默认收起');
});

check('面板：order 排序、defaultOpen 默认展开、手动收起记住、resetOpenState 回到默认', () => {
  for (const k of ['geo-sandbox.panel.open.v2', 'geo-sandbox.panel.collapsed']) storage.delete(k);
  const fresh = createPanel(new El('aside'));
  const pinnedSec = fresh.section('固定组', { pinned: true, key: 'pin' });
  const mainSec = fresh.section('主参组', { key: 'main', defaultOpen: true });
  const plainSec = fresh.section('普通组', { key: 'plain' });
  const titles = () => fresh.el.querySelectorAll('.panel-group').map((g) => g.querySelector('.panel-section-text').textContent);
  eq(titles(), ['主参组', '普通组', '固定组'], '按 order 排：普通组 100 在前，pinned 固定组 900 在后（同 order 按加入顺序）');
  eq(mainSec.isOpen(), true, 'defaultOpen 的分组默认展开');
  eq(plainSec.isOpen(), false, '普通分组默认收起');
  eq(pinnedSec.isOpen(), false, '固定分组未写 defaultOpen 时默认收起');
  headOf(mainSec.el).click();
  eq(mainSec.isOpen(), false, '手动收起 defaultOpen 分组');
  const again = createPanel(new El('aside'));
  eq(again.section('主参组', { key: 'main', defaultOpen: true }).isOpen(), false, '手动收起后记住，不再被默认展开顶开');
  fresh.clear();
  eq(titles(), ['固定组'], 'clear() 后普通分组都被清掉，固定分组仍在');
  const late = fresh.section('后加组', { key: 'late' });
  eq(titles(), ['后加组', '固定组'], '新加入的普通组按 order 插在固定组之前');
  eq(late.isOpen(), false, '后加组默认收起');
  fresh.resetOpenState();
  eq(JSON.parse(storage.get('geo-sandbox.panel.open.v2')), [], 'resetOpenState 清空展开集合');
  // 新面板上验证恢复默认：defaultOpen 重新展开、手动收起记录被清掉
  const fresh2 = createPanel(new El('aside'));
  const m2 = fresh2.section('主参组', { key: 'main', defaultOpen: true });
  m2.setOpen(false);
  eq(JSON.parse(storage.get('geo-sandbox.panel.open.v2')), ['~main'], 'defaultOpen 分组手动收起以 ~key 记入 v2 存储');
  fresh2.resetOpenState();
  eq(m2.isOpen(), true, 'resetOpenState 后 defaultOpen 分组回到默认展开');
  eq(JSON.parse(storage.get('geo-sandbox.panel.open.v2')), [], 'resetOpenState 后存储清空');
  fresh2.section('显示', { pinned: true, key: 'display' }).headerAction({ label: '恢复默认折叠', ariaLabel: '恢复默认折叠', onClick: () => fresh2.resetOpenState() });
  const action = fresh2.el.querySelector('.panel-section-action');
  assert(action !== null, '固定分组标题行右侧有恢复默认折叠按钮');
  eq(action.getAttribute('aria-label'), '恢复默认折叠', '按钮带可访问名称');
  m2.setOpen(false);
  action.click();
  eq(m2.isOpen(), true, '点恢复默认折叠后各分组回到默认');
});

check('面板：setOpen 展开 / 收起分组，onOpenChange 跟着回调（入口按键靠它同步选中态）', () => {
  const fresh = createPanel(new El('aside'));
  const sec = fresh.section('入口组');
  const seen = [];
  sec.onOpenChange((on) => seen.push(on));
  eq(seen, [false], '登记时按当前状态回调一次');
  sec.setOpen(true);
  eq(sec.isOpen(), true, 'setOpen(true) 展开');
  eq(sec.el.classList.contains('open'), true, '分组带 open 类');
  eq(sec.body.hidden, false, '内容可见');
  eq(seen, [false, true], '展开时回调');
  sec.setOpen(true);
  eq(seen, [false, true], '状态没变不重复回调');
  sec.el.querySelector('.panel-section').click(); // 点标题走同一条路
  eq(sec.isOpen(), false, '点标题收起');
  eq(seen, [false, true, false], '收起时回调');
});

check('面板：主操作按钮带 lvl-action 类（走主操作档），普通按钮只有 btn', () => {
  const fresh = createPanel(new El('aside'));
  fresh.section('入口组');
  fresh.button({ label: '普通', onClick() {} });
  fresh.button({ label: '主操作', primary: true, onClick() {} });
  const btns = fresh.el.querySelectorAll('.ctl-button').map((r) => r.querySelector('button'));
  eq(btns.map((b) => b.className), ['btn', 'btn lvl-action'], '两个按钮的类名');
});

check('面板：小标题走标题档（.panel-subtitle），说明文字仍走次要说明档（.ctl-text）', () => {
  const fresh = createPanel(new El('aside'));
  fresh.section('入口组');
  fresh.subtitle('上游参数');
  fresh.text('说明');
  const sub = fresh.el.querySelector('.panel-subtitle');
  assert(sub !== null && sub.textContent === '上游参数', '小标题挂进分组里');
  eq(fresh.el.querySelectorAll('.ctl-text').length, 1, '说明文字仍是 .ctl-text');
});

check('面板：复选框整行带选中态（.on），勾选与 set() 都会同步', () => {
  const fresh = createPanel(new El('aside'));
  fresh.section('入口组');
  let last = null;
  const box = fresh.checkbox({ label: '开关', value: false, onChange: (v) => (last = v) });
  const row = fresh.el.querySelector('.ctl-checkbox');
  eq(row.classList.contains('on'), false, '没勾时整行不带 on');
  const input = row.querySelector('input');
  input.checked = true;
  input.fire('change');
  eq(last, true, 'onChange 收到 true');
  eq(row.classList.contains('on'), true, '勾选后整行带 on');
  box.set(false);
  eq(row.classList.contains('on'), false, 'set(false) 后整行不带 on');
});

check('面板：整体收起到最右侧窄边，收起状态持久化', () => {
  const toggle = panelEl.querySelector('.panel-toggle');
  eq(panelEl.classList.contains('panel-collapsed'), false, '默认展开');
  eq(toggle.getAttribute('aria-label'), '收起面板', '收起按钮的提示文字');
  toggle.click();
  eq(panelEl.classList.contains('panel-collapsed'), true, '点后收起');
  eq(content.hidden, false, '收起动画期间内容还在文档流里（靠透明度淡出）');
  flushTimers();
  eq(content.hidden, true, '动画结束后内容隐藏，只留窄边');
  eq(storage.get('geo-sandbox.panel.collapsed'), '1', '收起状态写入 localStorage');
  eq(toggle.getAttribute('aria-label'), '展开面板', '按钮提示文字换成展开');

  const fresh = createPanel(new El('aside'));
  eq(fresh.isCollapsed(), true, '新面板实例记住收起状态');
  eq(fresh.el.classList.contains('panel-collapsed'), true, '新实例根元素带收起类');

  toggle.click();
  eq(panelEl.classList.contains('panel-collapsed'), false, '再点展开');
  eq(content.hidden, false, '展开时内容立刻回来');
  eq(storage.get('geo-sandbox.panel.collapsed'), '0', '展开状态写入 localStorage');
  eq(createPanel(new El('aside')).isCollapsed(), false, '新实例记住展开状态');
});

check('面板：收起控件是面板最左侧的竖条，只留箭头，展开与收起的箭头方向相反，宽度带缓入缓出过渡', () => {
  const toggle = panelEl.querySelector('.panel-toggle');
  const arrow = toggle.querySelector('.panel-toggle-arrow');
  assert(arrow !== null, '收起控件里有箭头');
  eq(toggle.getAttribute('aria-label'), '收起面板', '展开时的提示文字');
  assert(panelEl.children[0] === toggle, '收起控件是面板的第一个子元素，排在内容左边');
  const rule = parseVars('.panel-toggle');
  eq(rule.position, undefined, '收起控件不绝对定位，不再浮在右上角');
  eq(rule.width, '22px', '竖条宽度与收起后的窄边一致');
  eq(rule['border-right'], '1px solid var(--line)', '竖条右侧有一条分隔线');
  eq(parseVars('.panel-toggle-text').display, 'none', '竖条里不显示文字');
  eq(rule['align-items'], 'center', '箭头在竖条里垂直居中');
  eq(rule['justify-content'], 'center', '箭头在竖条里水平居中');
  eq(parseVars('.panel-toggle-arrow')['border-left-color'], 'var(--muted)', '展开时箭头由左边框画成，指向右侧（面板内容在右边）');
  eq(parseVars('#panel.panel-collapsed .panel-toggle-arrow')['border-right'], '5px solid var(--muted)', '收起时箭头改由右边框画成，指向左侧（面板从右边缘向左展开），方向相反');
  const panel = parseVars('#panel');
  eq(panel['flex-direction'], 'row', '面板横向排列：竖条在左、内容在右');
  eq(panel.transition, 'width 280ms cubic-bezier(0.45, 0, 0.55, 1)', '面板宽度过渡：280 ms 缓入缓出');
  eq(parseVars('#settings').transition, 'width 300ms cubic-bezier(0.45, 0, 0.55, 1)', '设置页外框宽度过渡：300 ms 缓入缓出');
  eq(parseVars('.set-inner').transition, 'transform 300ms cubic-bezier(0.45, 0, 0.55, 1)', '设置页内容平移过渡：300 ms 缓入缓出');
});

check('面板：收起 / 展开词条三种语言都有', () => {
  const src = readFileSync(resolve(here, '../src/shell/i18n.js'), 'utf8');
  for (const key of ['panel.collapseText', 'panel.expandText']) {
    const hits = src.match(new RegExp(`'${key.replace('.', '\\.')}': '[^']+'`, 'g')) || [];
    eq(hits.length, 3, `${key} 在三种语言里各有一条`);
  }
});

check('设置：点设置后面板先收起、设置页再从右侧滑入；关闭时设置页先滑回、面板再展开；自动收起不写存储', () => {
  const toggle = panelEl.querySelector('.panel-toggle');
  if (panelEl.classList.contains('panel-collapsed')) toggle.click();
  eq(panelEl.classList.contains('panel-collapsed'), false, '先处于展开状态');
  storage.delete('geo-sandbox.panel.collapsed'); // 之后自动收起 / 恢复都不该写它

  settingsBtn.click(); // 这一段看的是时序，所以直接点，不走会冲掉动画的 openSettings()
  eq(panelEl.classList.contains('panel-collapsed'), true, '点设置后面板立刻开始收起');
  eq(settingsEl.hidden, true, '面板还没收完，设置页先不出现');
  eq(storage.get('geo-sandbox.panel.collapsed'), undefined, '自动收起不写存储');
  flushTimers();
  eq(content.hidden, true, '面板内容让位');
  eq(settingsEl.hidden, false, '面板收起后设置页出现');
  eq(settingsEl.classList.contains('open'), false, '刚出现时停在滑入起点');
  flush(2);
  eq(settingsEl.classList.contains('open'), true, '设置页从右侧滑入');

  settingsEl.querySelector('.set-confirm').click();
  eq(settingsEl.classList.contains('open'), false, '关闭时设置页立刻开始滑回右侧');
  eq(panelEl.classList.contains('panel-collapsed'), true, '面板等设置页滑出后才展开');
  flushTimers();
  eq(settingsEl.hidden, true, '设置页滑出后隐藏');
  eq(panelEl.classList.contains('panel-collapsed'), false, '关闭后恢复展开');
  eq(content.hidden, false, '面板内容回来');
  eq(storage.get('geo-sandbox.panel.collapsed'), undefined, '恢复也不写存储');

  toggle.click(); // 之前就是手动收起的
  eq(storage.get('geo-sandbox.panel.collapsed'), '1', '手动收起写存储');
  flushTimers();
  settingsBtn.click();
  eq(panelEl.classList.contains('panel-collapsed'), true, '设置页打开时仍是窄边');
  eq(settingsEl.hidden, false, '面板本来就收着，不用等，设置页立刻出现');
  flush(2);
  settingsEl.querySelector('.set-confirm').click();
  flushTimers();
  eq(settingsEl.hidden, true, '设置页已隐藏');
  eq(panelEl.classList.contains('panel-collapsed'), true, '关闭后保持收起');
  eq(storage.get('geo-sandbox.panel.collapsed'), '1', '存储里仍是手动收起');
  toggle.click(); // 收尾：恢复展开
  flushTimers();
  eq(panelEl.classList.contains('panel-collapsed'), false, '收尾恢复展开');
});

check('面板：clear() 只清模块分组，「显示」固定分组切模块后仍在', () => {
  shell.enter('demo2');
  eq(groupTitles(), ['第二组', '同条件基线对比', '显示'], '切模块后：模块分组在前，固定基线对比与「显示」按 order 在后');
  ctx.panel.clear();
  eq(groupTitles(), ['同条件基线对比', '显示'], 'clear() 后只剩两个固定分组');
  const g = groupByTitle('显示');
  assert(g !== null && g.parentNode === content, '「显示」分组仍在面板里');
  eq(g.querySelectorAll('select').length, 3, '「显示」分组的控件还在');
});

check('外壳：主操作条排在模块分组之上，模块调 clear() 清不掉它，切模块时清空', () => {
  const bar = content.querySelector('.panel-actions');
  assert(bar !== null && bar.parentNode === content, '主操作条挂在面板内容里');
  assert(content.children[0] === bar, '主操作条在面板内容最上面，排在所有分组之上');
  // 演示模块不在下渗白名单里，外壳不再往主操作条里补「下渗」
  eq(bar.querySelectorAll('button').map((b) => b.textContent), [], '演示模块不在白名单：主操作条里没有「下渗」');
  // 模块用 ctx.actions + panel.inSection 把主操作按钮挂进来
  ctx.panel.inSection({ el: bar, body: bar }, () => {
    ctx.panel.button({ label: '开始', primary: true, onClick() {} });
    ctx.panel.button({ label: '重置', onClick() {} });
  });
  eq(bar.querySelectorAll('button').length, 2, '按钮挂进了主操作条');
  eq(bar.querySelectorAll('button').map((b) => b.className), ['btn lvl-action', 'btn'], '主操作条里只有标了主操作的按钮带主操作档，其余留在基座的普通档');
  ctx.panel.clear();
  assert(content.children[0] === bar, '模块自己调 clear() 后主操作条仍在最上面');
  eq(bar.querySelectorAll('button').length, 2, 'clear() 不清主操作条里的控件');
  shell.enter('demo');
  assert(content.children[0] === bar, '切模块后主操作条仍在最上面');
  eq(bar.querySelectorAll('button').map((b) => b.textContent), [], '切模块后外壳清空了上一模块的主操作，演示模块不再补「下渗」');
  eq(groupTitles(), ['演示分组', '同条件基线对比', '显示'], '切模块后分组照常：模块分组在前，基线对比与「显示」在后');
});

check('面板整体收起：主操作条浮到画布上，提示条出现「展开参数面板」按钮；展开后各回原位', () => {
  const i18nSrc = readFileSync(resolve(here, '../src/shell/i18n.js'), 'utf8');
  for (const key of ['hint.expandPanel', 'aria.topScroll']) {
    const hits = i18nSrc.match(new RegExp(`'${key.replace('.', '\\.')}': '[^']+'`, 'g')) || [];
    eq(hits.length, 3, `${key} 在三种语言里各有一条`);
  }
  const bar = content.querySelector('.panel-actions');
  const viewport = document.getElementById('viewport');
  const hintMore = document.getElementById('hint').querySelector('.hint-more');
  const toggle = panelEl.querySelector('.panel-toggle');
  ctx.panel.inSection({ el: bar, body: bar }, () => {
    ctx.panel.button({ label: '开始', onClick() {} });
  });
  eq(bar.querySelectorAll('button').map((b) => b.textContent), ['开始'], '主操作条里有模块挂的「开始」（演示模块不在下渗白名单）');
  eq(bar.querySelectorAll('button').every((b) => b.classList.contains('btn')), true, '主操作按钮走控件基座');
  assert(bar.parentNode === content, '面板展开时主操作条在面板内容里');
  eq(hintMore.hidden, true, '面板展开时提示条没有展开按钮');
  eq(hintMore.textContent, '', '面板展开时按钮文字为空');

  toggle.click(); // 手动收起
  assert(bar.parentNode === viewport, '收起后主操作条浮到画布上');
  eq(bar.classList.contains('stage-actions'), true, '浮在画布上时带 stage-actions 类');
  eq(viewport.querySelectorAll('.panel-actions').length, 1, '画布上只有这一条主操作条');
  eq(hintMore.hidden, false, '收起后提示条出现展开按钮');
  eq(hintMore.textContent, '展开参数面板', '展开按钮文字');
  eq(hintMore.classList.contains('btn'), true, '展开按钮走控件基座');
  flushTimers();
  eq(content.hidden, true, '面板内容照常在动画结束后隐藏');
  assert(bar.parentNode === viewport, '内容隐藏期间主操作条仍在画布上（按钮看得见）');
  // 收起期间模块重画面板：主操作条不回到已隐藏的面板内容里
  ctx.panel.clear();
  assert(bar.parentNode === viewport, '收起期间 clear() 后主操作条仍在画布上');

  hintMore.click(); // 点提示条上的按钮：面板展开
  eq(panelEl.classList.contains('panel-collapsed'), false, '点提示条按钮后面板展开');
  assert(bar.parentNode === content, '展开后主操作条回到面板内容里');
  assert(content.children[0] === bar, '仍排在面板内容最上面');
  eq(hintMore.hidden, true, '展开后提示条按钮消失');
  flushTimers();

  // 设置页打开期间（自动收起）主操作条同样浮在画布上；提示条按钮不出现（设置页自己占着右侧）
  openSettings();
  assert(bar.parentNode === viewport, '设置页打开期间主操作条浮到画布上');
  eq(hintMore.hidden, true, '自动收起时不出现展开按钮');
  closeSettings();
  assert(bar.parentNode === content, '设置页关闭后主操作条回到面板内容里');
  eq(panelEl.classList.contains('panel-collapsed'), false, '收尾恢复展开');
  shell.enter('demo'); // 收尾：清掉这一段挂进去的按钮
});

// ---------------------------------------------------------------- 5. 固定「显示」分组
check('「显示」分组：控件齐全且默认收起', () => {
  const c = displayControls();
  eq(c.group.classList.contains('open'), false, '默认收起');
  eq(c.selects.map((s) => s.value), ['atlas', 'A3', 'elevation'], '三个下拉的当前值');
  eq(c.selects[0].querySelectorAll('option').map((o) => o.textContent).join('|'), '分层设色制图台|针笔图版|石膏白模', '纸面风格选项');
  eq(c.selects[1].querySelectorAll('option').map((o) => o.textContent).join('|'), 'A4|A3|A2', '幅面选项');
  eq(c.selects[2].querySelectorAll('option').map((o) => o.textContent).join('|'), '高程分层设色|坡度|单色', '着色模式选项');
  // 公里格网开关、2D 晕渲开关、昼夜流转开关与手动光照方位开关也在这个分组里：复选框一共八个，名称与所属分组都要对上
  eq(c.checkboxes.length, 8, '「显示」分组里的复选框数量');
  eq(c.checkboxes.map((x) => x.checked), [false, false, false, false, false, true, false, false], '只有 2D 晕渲默认勾选（昼夜流转默认关闭，手动光照方位默认不勾）');
  eq(c.checkboxes.map((x) => x.parentNode.textContent).join('|'), '线框|线框透视|自动环绕|泛光|公里格网|2D 晕渲|昼夜流转|手动光照方位', '复选框文字');
  for (const x of c.checkboxes) assert(groupOf(x) === c.group, `${x.parentNode.textContent} 属于「显示」分组`);
  eq(content.querySelectorAll('input').filter((i) => i.type === 'checkbox').length, 9, '面板里的复选框：显示分组 8 个 + 基线对比分组的锁定 1 个');
  eq(
    c.ranges.map((r) => [r.min, r.max, r.step, r.value]),
    [
      ['0', '360', '1', String(Math.round(skyState(shell.sky().hour).light.azDeg))],
      ['0.2', '2', '0.05', '1'],
      ['0', '1', '0.01', '0.3'],
      ['0', '1', '0.01', '0'],
      ['0', '24', '0.25', '10'],
    ],
    '五个滑块的范围与当前值（光照方位显示此刻跟着时间轴走的方位）',
  );
  eq(c.ranges[0].disabled, false, '光照方位始终可拖（拖动即改成手动覆盖）');
  eq(c.ranges[4].disabled, false, '时刻滑块可拖');
  assert(/^\d{2}:\d{2}$/.test(c.body.querySelectorAll('.ctl-value')[4].textContent), '时刻按钟点显示');
  eq(c.body.querySelectorAll('.ctl-value')[0].textContent, `跟随时间轴 ${Math.round(skyState(shell.sky().hour).light.azDeg)}°`, '光照方位写着「跟随时间轴」与此刻的方位');
  eq(c.body.querySelectorAll('.ctl-value')[5].textContent, `地表${skyState(shell.sky().hour).hemi.k.toFixed(2)} · 太阳${skyState(shell.sky().hour).light.level.toFixed(2)} · 散射${skyState(shell.sky().hour).scatter.strength.toFixed(2)}`, '三项联动读数按当前时刻写出');
  eq(
    c.buttons.map((b) => b.textContent).join('|'),
    '导出截图|保存|导出方案库|导入方案库|复制分享链接|保存工程文件(.json)|打开工程文件|导出世界 JSON|导出高度图 PNG|导出等高线 SVG|导出高度图元信息|导入世界 JSON|复位视角',
    '十三个按钮（导出截图、方案库、工程文件、世界源导出导入在前，复位视角在显示项后）',
  );
  eq(c.textInputs.length, 1, '方案名输入框');
  eq(c.textInputs[0].placeholder, '给当前方案起个名字', '方案名占位文字');
  eq(c.body.querySelector('.panel-subtitle').textContent, '收藏与方案库', '方案库小标题');
});

check('「显示」分组：控件写状态，状态变化把控件显示同步过来', () => {
  const c = displayControls();
  headOf(c.group).click();
  eq(c.group.classList.contains('open'), true, '点标题展开');

  c.selects[0].value = 'pen';
  c.selects[0].fire('change');
  eq(state.view.paper, 'pen', '纸面风格写入 state.view.paper');
  c.selects[1].value = 'A2';
  c.selects[1].fire('change');
  eq(state.view.sheet, 'A2', '幅面写入 state.view.sheet');
  c.selects[2].value = 'mono';
  c.selects[2].fire('change');
  eq(state.terrain.coloring, 'mono', '着色模式写入 state.terrain.coloring');
  c.checkboxes[0].checked = true;
  c.checkboxes[0].fire('change');
  eq(state.terrain.wire, true, '线框写入 state.terrain.wire');
  c.checkboxes[1].checked = true;
  c.checkboxes[1].fire('change');
  eq(state.view.xray, true, '线框透视写入 state.view.xray');
  c.ranges[0].value = '120';
  c.ranges[0].fire('input');
  eq(state.view.lightAz, 120, '光照方位写入 state.view.lightAz');
  // 拖动光照方位即改成手动覆盖：「手动光照方位」自动勾上，数值文字写着「手动」
  eq(shell.sky().follow, false, '拖动光照方位后光照不再跟着日月走');
  eq(c.checkboxes[7].checked, true, '「手动光照方位」自动勾上');
  eq(c.body.querySelectorAll('.ctl-value')[0].textContent, '手动 120°', '光照方位写着「手动 120°」');
  c.checkboxes[7].checked = false; // 收尾：改回跟随，后面的断言按默认状态走
  c.checkboxes[7].fire('change');
  eq(shell.sky().follow, true, '取消勾选后光照又跟着日月走');
  c.ranges[1].value = '1.5';
  c.ranges[1].fire('input');
  eq(state.view.lightInt, 1.5, '光照强度写入 state.view.lightInt');
  c.checkboxes[2].checked = true;
  c.checkboxes[2].fire('change');
  eq(state.view.autoRotate, true, '自动环绕写入 state.view.autoRotate');
  c.checkboxes[3].checked = true;
  c.checkboxes[3].fire('change');
  eq(state.view.bloom, true, '泛光写入 state.view.bloom');
  c.checkboxes[4].checked = true;
  c.checkboxes[4].fire('change');
  eq(state.marks && state.marks.kmGrid, true, '公里格网写入 state.marks.kmGrid');
  c.ranges[2].value = '0.8';
  c.ranges[2].fire('input');
  eq(state.view.fog, 0.8, '雾浓度写入 state.view.fog');
  c.ranges[3].value = '0.4';
  c.ranges[3].fire('input');
  eq(state.view.dust, 0.4, '尘埃浓度写入 state.view.dust');

  // 外部改状态后 refresh() 把控件显示同步过来
  setState({
    view: { paper: 'plaster', sheet: 'A4', lightAz: 30, lightInt: 0.5, autoRotate: false, bloom: false, fog: 0.1, dust: 0.2, xray: false },
  });
  setState({ terrain: { wire: false, coloring: 'slope' } });
  setState({ marks: { kmGrid: false } });
  eq(c.selects.map((s) => s.value), ['plaster', 'A4', 'slope'], '下拉同步');
  eq(c.checkboxes.length, 8, '同步后「显示」分组里仍是八个复选框');
  eq(c.checkboxes.map((x) => x.checked), [false, false, false, false, false, true, false, false], '复选框同步（2D 晕渲没被关过，仍是默认的开）');
  eq(c.ranges.slice(0, 4).map((r) => r.value), [String(Math.round(skyState(shell.sky().hour).light.azDeg)), '0.5', '0.1', '0.2'], '前四个滑块同步（光照方位在跟随状态下显示此刻跟着时间轴走的方位，手动值存在 state.view.lightAz 里）');
  eq(state.view.lightAz, 30, '手动方位仍写进 state.view.lightAz');
  const hourNow = Number(c.ranges[4].value);
  assert(hourNow >= 0 && hourNow <= 24, `时刻滑块在 0–24 之间：${c.ranges[4].value}`);
});

check('「显示」分组：2D 晕渲默认开，复选框能关能开，状态与外壳句柄跟着走', () => {
  const c = displayControls();
  eq(c.checkboxes[5].parentNode.textContent, '2D 晕渲', '第六个复选框是 2D 晕渲');
  eq(shell.hillshade(), true, '默认开着');
  c.checkboxes[5].checked = false;
  c.checkboxes[5].fire('change');
  eq(state.marks && state.marks.hillshade, false, '关掉后写入 state.marks.hillshade');
  eq(shell.hillshade(), false, '2D 俯视图的晕渲层跟着关掉');
  eq(state.marks && state.marks.kmGrid, false, '关晕渲不改动同命名空间里的公里格网');
  c.checkboxes[5].checked = true;
  c.checkboxes[5].fire('change');
  eq(shell.hillshade(), true, '再勾上，晕渲层回来');
  // 外部把状态改成「关」：控件显示同步过来
  setState({ marks: { ...(state.marks || {}), hillshade: false } });
  eq(c.checkboxes[5].checked, false, '外部关掉后复选框跟着取消勾选');
  eq(shell.hillshade(), false, '外壳句柄如实报告已关');
  c.checkboxes[5].checked = true;
  c.checkboxes[5].fire('change');
  eq(shell.hillshade(), true, '还原成开');
});

check('「显示」分组：导出截图按钮在没有 3D 画面时不报错', () => {
  let threw = false;
  try {
    displayControls().buttons[0].click();
  } catch (e) {
    threw = true;
  }
  assert(!threw, '点导出截图不抛错');
});

check('「显示」分组：昼夜流转、时刻与手动光照方位写进外壳的天空状态', () => {
  const c = displayControls();
  eq(shell.sky().cycle, false, '昼夜流转默认关闭');
  eq(shell.sky().follow, true, '光照默认跟着日月走');
  // 首屏时刻：上午 10 时起；流转默认关着，时刻停在 10 时，要用户手动打开才往前走
  assert(SKY.START_HOUR === 10, `首屏时刻常量：${SKY.START_HOUR}`);
  eq(shell.sky().hour, SKY.START_HOUR, '流转关着时时刻停在首屏时刻');
  // 手动打开昼夜流转：时刻按 0.2 时/秒往前走，走到这里不会超过「已过时间 × 0.2」
  c.checkboxes[6].checked = true;
  c.checkboxes[6].fire('change');
  eq(shell.sky().cycle, true, '手动打开昼夜流转');
  flush(3);
  const h0 = shell.sky().hour;
  const hMax = SKY.START_HOUR + (performance.now() / 1000) * SKY.HOURS_PER_SEC + 0.25;
  assert(h0 >= SKY.START_HOUR && h0 <= hMax, `从上午 10 时开始往前走：${h0}（上限 ${hMax}）`);
  c.ranges[4].value = '13.5';
  c.ranges[4].fire('input');
  eq(shell.sky().hour, 13.5, '拖时刻滑块写进天空状态');
  eq(c.body.querySelectorAll('.ctl-value')[4].textContent, '13:30', '时刻按钟点显示');
  // 关掉昼夜流转：时刻停住，光照仍跟着日月走
  c.checkboxes[6].checked = false;
  c.checkboxes[6].fire('change');
  eq(shell.sky().cycle, false, '关掉昼夜流转');
  eq(shell.sky().follow, true, '关掉流转不影响光照跟着日月走');
  eq(c.ranges[0].disabled, false, '光照方位始终可拖');
  c.checkboxes[6].checked = true;
  c.checkboxes[6].fire('change');
  eq(shell.sky().cycle, true, '再打开昼夜流转');
  // 勾选手动光照方位：光照改回手动，滑块显示手动值并写明是手动
  c.checkboxes[7].checked = true;
  c.checkboxes[7].fire('change');
  eq(shell.sky().follow, false, '勾选手动光照方位后光照不再跟着日月走');
  eq(c.body.querySelectorAll('.ctl-value')[0].textContent, `手动 ${Math.round(state.view.lightAz)}°`, '光照方位写着「手动」与手动值');
  c.checkboxes[7].checked = false;
  c.checkboxes[7].fire('change');
  eq(shell.sky().follow, true, '取消勾选后光照又跟着日月走');
  eq(c.body.querySelectorAll('.ctl-value')[0].textContent, `跟随时间轴 ${Math.round(skyState(shell.sky().hour).light.azDeg)}°`, '光照方位回到「跟随时间轴」与此刻的方位');
});

check('剖面区时间轴：显示网页里的当前时刻（只写时分）、游标按 0–24 时摆；按键暂停后时刻停住，再按继续', () => {
  const btn = document.getElementById('btn-time');
  const now = document.getElementById('time-now');
  const mark = document.getElementById('time-axis-mark');
  const fill = document.getElementById('time-axis-fill');
  eq(now.textContent, clockText(shell.sky().hour), '时刻读数与网页里的当前时刻一致');
  assert(/^([01]\d|2[0-3]):[0-5]\d$/.test(now.textContent), `时刻只写时分：${now.textContent}`);
  eq(btn.textContent, '暂停时刻', '流转中按键写着「暂停时刻」');
  eq(btn.getAttribute('aria-pressed'), 'false', '流转中按键不带选中态');
  // 拖时刻滑块到 13:30：读数与游标跟着变
  const c = displayControls();
  c.ranges[4].value = '13.5';
  c.ranges[4].fire('input');
  eq(now.textContent, '13:30', '时刻读数跟着变');
  eq(mark.style.left, '56.25%', '游标按 0–24 时的比例摆');
  eq(fill.style.width, '56.25%', '已走过的部分按同一比例填充');
  // 按下暂停：时刻停住，按键文字换成「继续」
  btn.click();
  eq(shell.sky().cycle, false, '按下后时刻不再自动往前走');
  eq(btn.textContent, '继续', '按键文字换成继续');
  eq(btn.getAttribute('aria-pressed'), 'true', '暂停中按键带选中态');
  eq(c.checkboxes[6].checked, false, '面板里的昼夜流转跟着关掉');
  const h1 = shell.sky().hour;
  flush(5);
  eq(shell.sky().hour, h1, '暂停后时刻停住');
  eq(now.textContent, '13:30', '暂停后读数不变');
  // 再按一次：继续
  btn.click();
  eq(shell.sky().cycle, true, '再按一次恢复流转');
  eq(btn.textContent, '暂停时刻', '按键文字换回「暂停时刻」');
  eq(btn.getAttribute('aria-pressed'), 'false', '继续后按键不带选中态');
  eq(c.checkboxes[6].checked, true, '面板里的昼夜流转跟着打开');
  // 拖动时间轴：按住轴上某一处拖到另一处，时刻跟着指针走；松开后时刻停在那里
  const track = document.getElementById('time-axis-track');
  track.fire('pointerdown', { clientX: 320, button: 0, pointerId: 1 });
  eq(shell.sky().cycle, false, '拖动时昼夜流转关掉');
  assert(Math.abs(shell.sky().hour - 12) < 1e-9, `按在轴的中点应到 12 时，实际 ${shell.sky().hour}`);
  eq(now.textContent, '12:00', '拖到 12 时的读数');
  track.fire('pointermove', { clientX: 480, pointerId: 1 });
  assert(Math.abs(shell.sky().hour - 18) < 1e-9, `拖到四分之三处应到 18 时，实际 ${shell.sky().hour}`);
  eq(now.textContent, '18:00', '拖到 18 时的读数');
  eq(mark.style.left, '75.00%', '游标跟着指针走');
  track.fire('pointerup', { pointerId: 1 });
  const h2 = shell.sky().hour;
  flush(5);
  eq(shell.sky().hour, h2, '松开后时刻停在该处');
  track.fire('pointermove', { clientX: 100, pointerId: 1 });
  eq(shell.sky().hour, h2, '松开后再移动指针不再改时刻');
  // 拖完按一下继续：恢复流转
  btn.click();
  eq(shell.sky().cycle, true, '拖完按继续恢复流转');
});

check('光照方位与光照强度跟着时间轴走：拖时间轴时太阳方位、光照方向与三项强度同步变化；正午最强、夜晚最弱', () => {
  const c = displayControls();
  const track = document.getElementById('time-axis-track');
  const values = c.body.querySelectorAll('.ctl-value');
  const near2 = (a, b, msg) => assert(Math.abs(a - b) < 1e-9, `${msg}：期望 ${b}，实际 ${a}`);
  const at = (x) => {
    track.fire('pointerdown', { clientX: x, button: 0, pointerId: 1 });
    track.fire('pointerup', { pointerId: 1 });
  };
  const hour0 = shell.sky().hour;
  const az0 = state.view.lightAz;
  if (!shell.sky().follow) {
    c.checkboxes[7].checked = false;
    c.checkboxes[7].fire('change');
  }
  eq(shell.sky().follow, true, '起点：光照跟着日月走');

  // 拖到正午：面板上的光照方位、3D 里的光照方向都跟着到正午方位
  at(320);
  eq(shell.sky().hour, 12, '拖到 12 时');
  const noon = shell.light();
  eq(values[0].textContent, `跟随时间轴 ${Math.round(skyState(12).light.azDeg)}°`, '面板上光照方位跟着到正午方位');
  eq(noon.follow, true, '仍是跟随状态');
  near2(noon.azDeg, skyState(12).light.azDeg, '3D 里生效的光照方位');
  near2(noon.elevDeg, SKY.APEX_ELEV_DEG, '3D 里生效的光照仰角');

  // 拖到日出：方位、仰角与方向向量都跟着变
  at(160);
  eq(shell.sky().hour, 6, '拖到 6 时');
  const dawn = shell.light();
  eq(values[0].textContent, `跟随时间轴 ${Math.round(skyState(6).light.azDeg)}°`, '面板上光照方位跟着到日出方位');
  assert(Math.abs(noon.azDeg - dawn.azDeg) > 60, `正午与日出的光照方位应明显不同：${noon.azDeg} / ${dawn.azDeg}`);
  const d = Math.hypot(noon.dir[0] - dawn.dir[0], noon.dir[1] - dawn.dir[1], noon.dir[2] - dawn.dir[2]);
  assert(d > 0.5, `光照方向向量跟着变：${d}`);
  near2(dawn.azDeg, skyState(6).sun.azDeg, '日出时光照方位就是太阳方位');

  // 拖到午夜：太阳在地平线以下，光照由月亮接手，强度最弱
  at(0);
  eq(shell.sky().hour, 0, '拖到 0 时');
  const night = shell.light();
  near2(night.azDeg, skyState(0).light.azDeg, '午夜光照方位（月光）');

  // 三项强度：正午最强、夜晚最弱，面板读数与 3D 实际强度一致
  assert(noon.level > dawn.level && noon.level > night.level, `太阳光强正午最强：${noon.level} / ${dawn.level} / ${night.level}`);
  assert(noon.surface > dawn.surface && dawn.surface > night.surface, `地表光照正午 > 日出 > 夜晚：${noon.surface} / ${dawn.surface} / ${night.surface}`);
  assert(noon.scatter.strength > dawn.scatter.strength && dawn.scatter.strength > night.scatter.strength, `散射强度正午 > 日出 > 夜晚：${noon.scatter.strength} / ${dawn.scatter.strength} / ${night.scatter.strength}`);
  eq(night.scatter.strength, 0, '夜里没有散射');
  near2(noon.sunIntensity, 1.8 * state.view.lightInt * noon.level, '正午平行光实际强度（1.8 × 手动光照强度 × 太阳光强系数）');
  assert(night.sunIntensity < noon.sunIntensity * 0.5, `夜里平行光明显弱于正午：${night.sunIntensity} / ${noon.sunIntensity}`);
  assert(night.hemiIntensity < noon.hemiIntensity, `夜里环境光弱于正午：${night.hemiIntensity} / ${noon.hemiIntensity}`);
  eq(
    values[5].textContent,
    `地表${skyState(0).hemi.k.toFixed(2)} · 太阳${skyState(0).light.level.toFixed(2)} · 散射${skyState(0).scatter.strength.toFixed(2)}`,
    '面板上的三项联动读数跟着到午夜',
  );

  // 拖动光照方位滑块：改成手动覆盖，文字写明是手动，光照方向不再跟着时间轴走
  c.ranges[0].value = '200';
  c.ranges[0].fire('input');
  eq(shell.sky().follow, false, '拖动光照方位后改成手动覆盖');
  eq(state.view.lightAz, 200, '手动方位写进 state.view.lightAz');
  eq(values[0].textContent, '手动 200°', '光照方位写着「手动 200°」');
  eq(c.checkboxes[7].checked, true, '「手动光照方位」自动勾上');
  const manual = shell.light();
  near2(manual.azDeg, 200, '3D 里生效的光照方位是手动值');
  at(320); // 再拖时间轴：手动覆盖保持不变
  eq(shell.sky().hour, 12, '手动覆盖期间时间轴照常可拖');
  near2(shell.light().azDeg, 200, '手动覆盖期间光照方位不跟时间轴走');

  // 取消勾选：回到跟随
  c.checkboxes[7].checked = false;
  c.checkboxes[7].fire('change');
  eq(shell.sky().follow, true, '取消勾选后回到跟随');
  eq(values[0].textContent, `跟随时间轴 ${Math.round(skyState(12).light.azDeg)}°`, '光照方位回到「跟随时间轴」');

  // 收尾：把时刻与手动方位还原成这一段开始时的值
  setState({ view: { lightAz: az0 } });
  at((hour0 / 24) * 640);
  eq(shell.sky().hour, hour0, '时刻还原');
});

check('方位指向：3D 不显示时收起；显示时每帧按相机朝向与太阳方位重画（源码核对）', () => {
  eq(document.getElementById('compass').hidden, true, '3D 画布隐藏时方位指向跟着收起');
  eq(shell.compass(), null, '没有 3D 画面时方位指向不画');
  const src = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(src.includes('compass.update(v3.viewBasis(), v3.skyState().sun)'), '每帧按相机的右 / 上向量与太阳方位更新');
  assert(src.includes('compassCanvas.hidden = view3dEl.hidden'), '方位指向的显隐跟着 3D 画布走');
  const csrc = readFileSync(resolve(here, '../src/shell/compass.js'), 'utf8');
  assert(csrc.includes('compassPoint(0, right, up)'), '北按相机朝向投到屏幕上');
  assert(csrc.includes('compassPoint(90, right, up)') && csrc.includes('compassPoint(180, right, up)') && csrc.includes('compassPoint(270, right, up)'), '东南西同样按相机朝向投到屏幕上');
});

check('雨声：降水状态要声、雨停后静音；片段内联在源码里并由构建写进产物', () => {
  eq(shell.rainSound(), { want: 0, context: 'none', playing: false, loopSeconds: 0, gain: 0, rms: 0 }, '不下雨时没有音频上下文');
  setState({ weather: { rain: 40 } });
  eq(shell.rainSound().want, 40, '雨强 40 时要声');
  setState({ weather: { rain: 0 } });
  eq(shell.rainSound().want, 0, '雨停后不要声');
  const src = readFileSync(resolve(here, '../src/shell/rainSound.js'), 'utf8');
  const audio = readFileSync(resolve(here, '../src/shell/audio/rain-loop.mp3'));
  assert(src.includes("const RAIN_LOOP_B64 = '__RAIN_LOOP_B64__';"), '源码里是占位符，不带片段本体');
  // 第一次用户操作就解锁：鼠标按下、触摸抬起、按键、点击都算，页面任意一处点一下就行，不必去点降水按钮
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) assert(src.includes(`'${type}'`), `雨声在 ${type} 时解锁`);
  assert(audio.length > 4000 && audio.length < 65536, `片段大小在 4–64 KB 之间：${audio.length}`);
  const id3 = audio[0] === 0x49 && audio[1] === 0x44 && audio[2] === 0x33;
  const sync = audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0;
  assert(id3 || sync, '片段是 MP3 文件头');
  const build = readFileSync(resolve(here, '../build.mjs'), 'utf8');
  assert(build.includes('RAIN_MARK') && build.includes("resolve(root, 'src/shell/audio/rain-loop.mp3')"), '构建时把片段转成 base64 写进占位符');
});

// ---------------------------------------------------------------- 6. state.view 不触发栅格重建
check('state.view 变化不触发栅格重建；state.terrain 几何键变化才重建', () => {
  const v0 = terrain.version();
  const g0 = terrain.grid();
  setState({ view: { fog: 0.55, paper: 'pen', dust: 0.3 } });
  eq(terrain.version(), v0, '只改 view 时栅格版本不变');
  assert(terrain.grid() === g0, '只改 view 时栅格对象不变');
  setState({ terrain: { seed: 9 } });
  eq(terrain.version(), v0 + 1, '改几何键时栅格重建一次');
  assert(terrain.grid() !== g0, '重建后是新栅格');
  setState({ terrain: { wire: true, coloring: 'elevation', ve: 2 } });
  eq(terrain.version(), v0 + 1, 'wire / coloring / ve 不重建');
});

// ---------------------------------------------------------------- 7. 设置页与外壳联动
check('设置：画质两档切换后 ctx.quality 与叠加层画质档跟着变，模块重进', () => {
  shell.enter('demo');
  eq(groupTitles(), ['演示分组', '同条件基线对比', '显示'], '回到演示模块');
  openSettings();
  eq(settingsRows(settingsEl).length, 8, '设置页八行');
  const before = enterCount;
  choose('quality', 'fine');
  eq(ctx.quality, 'fine', 'ctx.quality');
  eq(window.__sandbox.overlays.quality(), 'fine', '叠加层画质档');
  eq(enterCount, before + 1, '画质切换后重进当前模块');
  choose('quality', 'default');
  eq(ctx.quality, 'default', '切回默认档');
  eq(window.__sandbox.overlays.quality(), 'default', '叠加层画质档回到默认');
});

check('设置：视图与帧率显示', () => {
  choose('view', '3d');
  eq(state.ui.view, '3d', '拿不到 WebGL 时选 3D 走软件渲染');
  eq(selectedOpt(settingsEl, 'view').textContent, '3D', '设置页如实显示 3D');
  eq(document.getElementById('fps').hidden, true, '帧率读数默认隐藏');
  choose('fps', 'on');
  eq(document.getElementById('fps').hidden, false, '选显示后帧率读数出现');
  choose('fps', 'off');
  eq(document.getElementById('fps').hidden, true, '选隐藏后帧率读数消失');
});

check('设置：语言切换后「显示」分组保留并换成新语言', () => {
  headOf(groupByTitle('显示')).click(); // 先收起，验证展开状态按固定键记住
  eq(groupByTitle('显示').classList.contains('open'), false, '收起');
  choose('locale', 'en-US');
  eq(document.getElementById('btn-formulas').textContent, 'Formulas and sources', '「公式与出处」按钮换成英文');
  eq(document.getElementById('formulas-title').textContent, 'Formulas and sources', '弹层标题换成英文');
  eq(document.getElementById('formulas-close').textContent, 'Close', '弹层关闭按钮换成英文');
  eq(groupTitles(), ['演示分组', 'Baseline comparison', 'Display'], '切语言后「显示」分组仍在面板里并排在模块分组之后，基线对比分组也换成英文');
  const g = groupByTitle('Display');
  eq(g.classList.contains('open'), false, '收起状态没丢');
  eq(
    g.querySelectorAll('.ctl-button').map((r) => r.querySelector('button').textContent).join('|'),
    'Export image|Save|Export schemes|Import schemes|Copy share link|Save project file (.json)|Open project file|Export world JSON|Export heightmap PNG|Export contours SVG|Export heightmap metadata|Import world JSON|Reset view',
    '按钮文字换成英文（导出截图、方案库、工程文件、世界源四簇在前，复位视角在显示项后）',
  );
  headOf(g).click();
  eq(groupByTitle('Display').classList.contains('open'), true, '点开');
  choose('locale', 'zh-CN');
  eq(document.getElementById('btn-formulas').textContent, '公式与出处', '「公式与出处」按钮切回简体');
  eq(document.getElementById('formulas-title').textContent, '公式与出处', '弹层标题切回简体');
  eq(groupTitles(), ['演示分组', '同条件基线对比', '显示'], '切回简体');
  eq(groupByTitle('显示').classList.contains('open'), true, '展开状态跨语言保持');
  closeSettings();
});

// ---------------------------------------------------------------- 8. 方案库
check('方案库：保存 / 列表 / 调出 / 删除，序列化后 state 与设置都能还原', () => {
  const c = displayControls();
  const nameInput = c.textInputs[0];
  const saveBtn = c.buttons[1];

  eq(c.list().textContent, '还没有保存的方案', '空列表提示');

  setState({ view: { paper: 'pen', fog: 0.42 } });
  setState({ terrain: { seed: 5 } });
  const snapshot = JSON.parse(JSON.stringify(state));
  nameInput.value = '方案一';
  saveBtn.click();

  const list = JSON.parse(storage.get('geo-sandbox.schemes'));
  eq(list.length, 1, '存了一条方案');
  eq(list[0].name, '方案一', '方案名');
  assert(typeof list[0].savedAt === 'number' && list[0].savedAt > 0, 'savedAt 是时间戳');
  eq(list[0].state, snapshot, '存档的 state 是当前 state 的深拷贝');
  eq(list[0].settings, { locale: 'zh-CN', appearance: 'system', colorblind: 'on', fontSize: 'medium', quality: 'default', view: '3d', fps: 'off', projection: 'off' }, '存档的八项设置');
  eq(nameInput.value, '', '保存后清空输入框');
  eq(c.rows().length, 1, '列表里一条');
  eq(c.rows()[0].querySelector('.scheme-name').textContent, '方案一', '列表项名字');
  eq(c.rows()[0].querySelectorAll('button').map((b) => b.textContent).join('|'), '调出|删除', '列表项按钮');

  // 改乱：视图、几何键、画质
  setState({ view: { paper: 'plaster', fog: 0.9 }, terrain: { seed: 77 } });
  openSettings();
  choose('quality', 'fine');
  eq(ctx.quality, 'fine', '画质已改成精致');
  closeSettings();
  const v1 = terrain.version();

  c.rows()[0].querySelectorAll('button')[0].click(); // 调出
  eq(JSON.parse(JSON.stringify(state)), snapshot, '调出后 state 与存档一致');
  eq(ctx.quality, 'default', '调出后画质恢复');
  eq(terrain.version(), v1 + 1, '调出时几何键变化触发了一次栅格重建');
  eq(
    c.selects.map((s) => s.value),
    [snapshot.view.paper, snapshot.view.sheet, snapshot.terrain.coloring],
    '「显示」分组的控件跟着同步',
  );
  eq(c.rows().length, 1, '调出不清空列表');

  c.rows()[0].querySelectorAll('button')[1].click(); // 删除
  eq(c.rows().length, 0, '删除后列表为空');
  eq(JSON.parse(storage.get('geo-sandbox.schemes')), [], '存储里也清空');
  eq(c.list().textContent, '还没有保存的方案', '回到空列表提示');
});

check('方案库：同名保存覆盖，空名字用时间戳顶上', () => {
  const c = displayControls();
  const nameInput = c.textInputs[0];
  const saveBtn = c.buttons[1];
  nameInput.value = '同名';
  saveBtn.click();
  nameInput.value = '同名';
  saveBtn.click();
  eq(JSON.parse(storage.get('geo-sandbox.schemes')).length, 1, '同名覆盖，不新增');
  nameInput.value = '   ';
  saveBtn.click();
  const list = JSON.parse(storage.get('geo-sandbox.schemes'));
  eq(list.length, 2, '空名字也存一条');
  assert(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(list[1].name), `空名字用时间戳：${list[1].name}`);
});

// ---------------------------------------------------------------- 8.1 方案库的携带：导出 / 导入 / 分享链接（第十轮批次 C 第 2 条）
check('方案库：整份导出成 JSON 文件、导入回方案库；不是本页面导出的内容不改方案库', () => {
  const tools = shell.schemeTools();
  const c = displayControls();
  eq(c.rows().length, 2, '起点：方案库里有两条');

  const out = tools.exportFile();
  assert(/^sandbox-schemes-\d{8}-\d{6}\.json$/.test(out.name), `导出文件名：${out.name}`);
  eq(out.count, 2, '导出两条');
  const file = JSON.parse(out.text);
  eq(file.app, 'geo-sandbox', '文件里带应用标识');
  eq(file.version, 1, '文件版本');
  eq(file.schemes.length, 2, '文件里有两条方案');
  eq(file.schemes.map((s) => s.name), ['同名', file.schemes[1].name], '文件里的方案名');
  assert(document.getElementById('hint').textContent.includes('已导出 2 条方案'), `提示条写导出结果：${document.getElementById('hint').textContent}`);

  // 清空方案库再从文件导入
  for (const row of c.rows()) row.querySelectorAll('button')[1].click();
  eq(c.rows().length, 0, '清空后列表为空');
  const res = tools.importText(out.text);
  eq(res, { ok: true, count: 2 }, '导入两条');
  eq(c.rows().length, 2, '导入后列表回到两条');
  eq(JSON.parse(storage.get('geo-sandbox.schemes')).length, 2, '存储里也是两条');
  assert(document.getElementById('hint').textContent.includes('已导入 2 条方案'), `提示条写导入结果：${document.getElementById('hint').textContent}`);

  // 坏内容：不是 JSON、不是本页面导出的结构、条目不合法——都不改方案库
  for (const bad of [
    '这不是 JSON',
    JSON.stringify({ app: '别的应用', schemes: [{ name: '甲', state: {} }] }),
    JSON.stringify({ schemes: [{ name: '  ', state: {} }, { name: '乙' }, null] }),
  ]) {
    eq(tools.importText(bad), { ok: false, count: 0 }, `坏内容被拒：${bad.slice(0, 24)}`);
  }
  eq(c.rows().length, 2, '坏内容不改方案库');
  assert(document.getElementById('hint').textContent.includes('导入失败'), `提示条写导入失败：${document.getElementById('hint').textContent}`);

  // 单个条目也能导入（同名覆盖）
  eq(tools.importText(JSON.stringify({ name: '同名', savedAt: 7, state: { terrain: { seed: 9 } }, settings: { quality: 'fine' } })), { ok: true, count: 1 }, '单条导入');
  eq(c.rows().length, 2, '同名覆盖，不新增');
  eq(JSON.parse(storage.get('geo-sandbox.schemes'))[0].state.terrain.seed, 9, '同名条目被覆盖');

  // 收尾：清空方案库
  for (const row of c.rows()) row.querySelectorAll('button')[1].click();
  eq(c.rows().length, 0, '收尾：方案库清空');
});

// 分享链接：shareLink() 返回 Promise（写地址栏 + 复制剪贴板），先 await 再断言
{
  const tools = shell.schemeTools();
  const g = terrain.grid();
  setState({ terrain: { seed: 4321, erosion: { key: terrain.geometryKey(), N: g.N, data: new Float32Array(g.N * g.N).fill(1.5) } } });
  flush(2);
  const want = JSON.parse(JSON.stringify(state));
  delete want.terrain.edit;
  delete want.terrain.erosion;
  clipboardWrites.length = 0;
  const shared = await tools.shareLink();
  const payload = tools.linkPayload();
  const hash = locationStub.hash;
  const href = locationStub.href;

  check('分享链接：当前配置编码进地址栏片段并复制到剪贴板；读回来的状态与当前一致（不带塑造改动与侵蚀下切量）', () => {
    eq(shared.ok, true, '地址栏写入成功');
    eq(shared.copied, true, '复制到剪贴板成功');
    assert(hash.startsWith('#s='), `地址栏片段：${hash.slice(0, 12)}…`);
    assert(/^#s=[A-Za-z0-9_-]+$/.test(hash), '片段只含 base64url 字符（没有 + / = 与空格）');
    eq(clipboardWrites.length, 1, '剪贴板写了一条');
    eq(clipboardWrites[0], href, '复制的是整条链接');
    assert(document.getElementById('hint').textContent.includes('分享链接已复制到剪贴板'), `提示条写复制结果：${document.getElementById('hint').textContent}`);
    assert(payload !== null, '地址栏里的状态读得回来');
    eq(payload.state, want, '读回来的 state 与当前一致（去掉塑造改动与侵蚀下切量）');
    eq(payload.settings.quality, 'default', '读回来的设置');
  });

  check('分享链接：片段读不出来、不是本页面写的、数值不合法时返回 null 或丢掉坏值', () => {
    locationStub.hash = '#s=@@@不是编码@@@';
    eq(tools.linkPayload(), null, '读不出来的片段返回 null');
    locationStub.hash = '#s=' + Buffer.from(JSON.stringify({ app: '别的应用', state: {} }), 'utf8').toString('base64url');
    eq(tools.linkPayload(), null, '不是本页面写的片段返回 null');
    locationStub.hash = '';
    eq(tools.linkPayload(), null, '没有片段时返回 null');
    locationStub.hash = '#s=' + Buffer.from(JSON.stringify({ app: 'geo-sandbox', version: 1, state: { terrain: { type: 'test-plane', seed: 'abc', ve: 2 } } }), 'utf8').toString('base64url');
    const p = tools.linkPayload();
    assert(p !== null, '合法片段读得回来');
    eq(p.state.terrain, { type: 'test-plane', ve: 2 }, '不是有限数的几何参数被丢掉，其余保留');
    locationStub.hash = '';
    setState({ terrain: { erosion: null } }); // 收尾
    flush(2);
  });
}

// ---------------------------------------------------------------- 9. 视图应用
check('视图：resolveView 纯函数——显示哪个视口由设置项决定，没有 WebGL2 时 3D 走软件兜底', () => {
  eq(resolveView('3d', true), '3d', 'WebGL 可用 + 设置 3D');
  eq(resolveView('2d', true), '2d', 'WebGL 可用 + 设置 2D');
  eq(resolveView('3d', false), '3d', 'WebGL 不可用时 3D 走软件渲染兜底');
  eq(resolveView('2d', false), '2d', 'WebGL 不可用 + 设置 2D');
  eq(resolveView(undefined, true), '3d', '设置值缺失时按 3D');
});

check('视图：重绘 / 重进模块 / 切地形 / 切画质 / 切主题之后，显示的视口都重新按设置应用', () => {
  const want = () => resolveView(storage.get('geo-sandbox.settings.view') || '3d', window.__sandbox.shell.webgl);
  const shown = () => (document.getElementById('view2d').hidden ? '3d' : '2d');
  const settle = (label) => {
    flush(2);
    eq(shown(), want(), `${label} 之后显示的视口`);
  };

  openSettings();
  choose('view', '2d');
  closeSettings();
  settle('在设置里选 2D 并确认');

  shell.enter('demo2');
  settle('重进模块');

  setState({ terrain: { seed: 12 } });
  settle('切换地形');

  openSettings();
  choose('quality', 'fine');
  closeSettings();
  settle('切换画质');

  openSettings();
  choose('appearance', 'dark');
  closeSettings();
  settle('切换主题');

  // 批判第二轮第 14 条：视图签名没变时不再每帧写 DOM，所以这里不再要求「跑偏后下一帧纠正」；
  // 签名变没变才写，见下面「视图：签名没变时这几帧不写 DOM」那一项
  openSettings();
  choose('view', '3d');
  eq(shown(), want(), '拿不到 WebGL 时选 3D 走软件渲染，仍按设置显示 3D');
  closeSettings();
  settle('收尾');
});

check('视图：签名没变时这几帧不写 DOM；大画布挂载 / 摘掉（签名变了）才写', () => {
  // 统计外壳对四个受控元素的写入：画布容器的类名、两个画布与提示区的隐藏属性、提示区文字
  const els = ['viewport', 'view3d', 'view2d', 'notice'].map((id) => document.getElementById(id));
  const textDesc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(els[0]), 'textContent');
  let writes = 0;
  for (const el of els) {
    const setAttribute = el.setAttribute;
    el.setAttribute = function (k, v) {
      if (k === 'class') writes++;
      return setAttribute.call(this, k, v);
    };
    let hidden = el.hidden;
    Object.defineProperty(el, 'hidden', {
      configurable: true,
      get: () => hidden,
      set: (v) => {
        writes++;
        hidden = v;
      },
    });
    Object.defineProperty(el, 'textContent', {
      configurable: true,
      get: () => textDesc.get.call(el),
      set: (v) => {
        writes++;
        textDesc.set.call(el, v);
      },
    });
  }
  const stopCounting = () => {
    for (const el of els) {
      const hidden = el.hidden;
      delete el.setAttribute;
      delete el.textContent;
      delete el.hidden;
      el.hidden = hidden; // 还原成桩元素自己的普通属性
    }
  };

  flush(1);
  const base = writes;
  flush(5);
  eq(writes - base, 0, '签名没变时连续五帧不写 DOM');

  // 签名变了（大画布挂载：3D / 2D 画布都要隐藏）：写一次
  ctx.stage.canvas({ height: 120 });
  flush(1);
  assert(writes > base, '大画布挂载后写了 DOM');
  eq(document.getElementById('view3d').hidden, true, '大画布挂载期间 3D 画布隐藏');
  eq(document.getElementById('view2d').hidden, true, '大画布挂载期间 2D 画布隐藏');
  const afterMount = writes;
  flush(3);
  eq(writes - afterMount, 0, '挂载后签名又不变了：这几帧不再写 DOM');

  // 摘掉大画布：签名再变一次，按设置写回来
  ctx.stage.clear();
  flush(1);
  assert(writes > afterMount, '摘掉大画布后又写了 DOM');
  eq(document.getElementById('view2d').hidden, true, '摘掉后按设置显示 3D（软件画布可见）');
  eq(document.getElementById('view-soft3d').hidden, false, '摘掉后软件 3D 画布可见');
  stopCounting();
});

// ---------------------------------------------------------------- 10. touchTerrain（就地改写后重传）
const { getField } = await import('../src/core.js');
check('外壳：ctx.touchTerrain 就地改写后重传——min/max、坡度缓存、内置场、版本号、栅格对象全部失效重算', () => {
  const v0 = terrain.version();
  const g0 = terrain.grid();
  const data0 = g0.data;
  const slope0 = Float32Array.from(g0.slopeField()); // 先把坡度缓存建起来
  const elev0 = getField('elevation');
  const min0 = g0.min;

  // 就地改写：整块抬高 100 m，再在一处挖一个 500 m 的深坑
  for (let k = 0; k < data0.length; k++) data0[k] += 100;
  data0[5 * g0.N + 5] -= 500;

  const g1 = ctx.touchTerrain();
  assert(g1 !== g0, 'touchTerrain 返回新栅格对象');
  assert(terrain.grid() === g1, 'terrain.grid() 换成新对象');
  assert(g1.data === data0, '数据数组共享：就地改写不复制数据');
  eq(terrain.version(), v0 + 1, '版本号 +1');

  let min = Infinity;
  let max = -Infinity;
  for (const v of g1.data) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  eq(g1.min, min, 'min 按改写后的数据重算');
  eq(g1.max, max, 'max 按改写后的数据重算');
  assert(g1.min !== min0, 'min 跟着改写后的数据变');

  const slope1 = g1.slopeField();
  let changed = 0;
  for (let k = 0; k < slope1.length; k++) if (Math.abs(slope1[k] - slope0[k]) > 1e-3) changed++;
  assert(changed > 0, '坡度缓存清空后重算（不是沿用旧值）');

  const elev1 = getField('elevation');
  assert(elev1 !== elev0, '内置高程字段重装');
  assert(elev1.data === g1.data, '内置高程字段用的是新栅格的数据');
  eq(elev1.min, g1.min, '内置高程字段的 min 同步');
  eq(elev1.max, g1.max, '内置高程字段的 max 同步');

  flush(2); // 下一帧按 flags.terrain 整体重传（2D 回退路径下也不能抛错）
});

// ---------------------------------------------------------------- 11. 动画期间的降负载与侵蚀层就地登记
check('外壳：侵蚀层就地登记不触发栅格重建；动画期间只重传网格与着色，结束后补算一次', () => {
  const v0 = terrain.version();
  const g0 = terrain.grid();
  const layer = { key: terrain.geometryKey(), N: g0.N, data: new Float32Array(g0.N * g0.N) };
  ctx.setErosionLayer(layer);
  assert(state.terrain.erosion === layer, 'state.terrain.erosion 写成这一层');
  eq(layer.key, terrain.geometryKey(), '侵蚀层的几何签名按外壳导出的那一个函数登记');
  eq(terrain.version(), v0, '登记侵蚀层不重建栅格');
  assert(terrain.grid() === g0, '栅格对象不变');
  // 之后改垂直夸张（几何键之外）不能被误判成几何变化而重建
  setState({ terrain: { ve: 2 } });
  flush(2);
  eq(terrain.version(), v0, '改垂直夸张不触发栅格重建');
  ctx.setErosionLayer(null);
  assert(state.terrain.erosion === null, '收尾：侵蚀层清空');

  // 给叠加层与等高线重算计数
  let rebuilds = 0;
  let contours = 0;
  const oRebuild = ctx.overlays.rebuild;
  const oContours = ctx.overlays.contourLayers;
  ctx.overlays.rebuild = function (...a) {
    rebuilds++;
    return oRebuild.apply(this, a);
  };
  ctx.overlays.contourLayers = function (...a) {
    contours++;
    return oContours.apply(this, a);
  };

  // 流动期间：等高线、剖面、2D、图例、叠加层全部暂停，只重传网格与着色
  ctx.beginStream();
  ctx.touchTerrain();
  flush(2);
  eq(rebuilds, 0, '流动期间不重建叠加层');
  eq(contours, 0, '流动期间不重算等高线');
  ctx.endStream();
  flush(2);
  assert(rebuilds >= 1, '流动结束后补算叠加层');
  assert(contours >= 1, '流动结束后补算等高线');

  // 侵蚀过程动画期间：等高线与剖面照常跟着走，叠加层仍暂停
  const r1 = rebuilds;
  const c1 = contours;
  ctx.beginStream({ lines: true });
  ctx.touchTerrain();
  flush(2);
  eq(rebuilds, r1, '侵蚀动画期间不重建叠加层');
  assert(contours > c1, '侵蚀动画期间等高线照常重算');
  ctx.endStream();
  flush(2);
  assert(rebuilds > r1, '侵蚀动画结束后补算叠加层');

  ctx.overlays.rebuild = oRebuild;
  ctx.overlays.contourLayers = oContours;
});

// ---------------------------------------------------------------- 12. 地形塑造（段 D）
const shapeBtn = document.getElementById('btn-shape');
const randomBtn = document.getElementById('btn-random');
const canvas2d = document.getElementById('view2d');
const hintEl = document.getElementById('hint');
// 提示条原文（批判第二轮第 15 条）：塑造模式期间塑造说明并在这条原文后面，不把原文盖掉
const DEFAULT_HINT = '拖动 3D 或 2D 视图中的 A、B 端点看剖面；3D 视图左键平移、滚轮缩放、右键旋转。';
const SHAPE_HINT = '塑造模式：在 2D 俯视图上按住或拖动改地形；再按一次「地形塑造」退出。';
const withShape = (text) => `${text} ${SHAPE_HINT}`;
// 桩画布 640×360：图幅边长 336 px 居中，图幅中心（域坐标 0,0）落在 (320, 180)
const MAP_CX = 320;
const MAP_CY = 180;

// 空转几毫秒：帧循环按真实时间算 dt，dt 为 0 的那一帧不落笔
function spin(ms) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    /* 空转 */
  }
}

// 模拟一笔：按下 →（拖动）→ 停几帧让帧循环落笔 → 抬起
function stroke(points, frames = 3) {
  const [x0, y0] = points[0];
  canvas2d.fire('pointerdown', { clientX: x0, clientY: y0, pointerId: 7 });
  for (const [x, y] of points.slice(1)) canvas2d.fire('pointermove', { clientX: x, clientY: y, pointerId: 7 });
  for (let i = 0; i < frames; i++) {
    spin(6);
    flush(1);
  }
  canvas2d.fire('pointerup', { clientX: x0, clientY: y0, pointerId: 7 });
  flush(2);
}

const editLayer = () => state.terrain.edit;
const layerCopy = () => (editLayer() ? Float32Array.from(editLayer().data) : null);
const layerSum = (d) => {
  let s = 0;
  for (let k = 0; k < d.length; k++) s += d[k];
  return s;
};
// 栅格高程 = 生成高程 + 修正层：与落笔前记下的生成高程逐格核对
function gridMatchesEdit(base) {
  const g = terrain.grid();
  const edit = editLayer();
  if (!edit || edit.data.length !== g.data.length) return false;
  for (let k = 0; k < g.data.length; k++) if (Math.abs(g.data[k] - edit.data[k] - base[k]) > 2e-3) return false;
  return true;
}

check('地形塑造：入口按钮紧跟在「随机再造」右侧，默认不在塑造模式', () => {
  assert(shapeBtn.parentNode === randomBtn.parentNode, '两个按钮在同一排');
  const kids = [...shapeBtn.parentNode.children];
  eq(kids.indexOf(shapeBtn), kids.indexOf(randomBtn) + 1, '塑造按钮排在随机再造右侧紧邻的位置');
  eq(shapeBtn.textContent, '地形塑造', '按钮文字');
  eq(shapeBtn.getAttribute('aria-pressed'), 'false', '默认不在塑造模式');
  eq(shell.shaping().on, false, 'shell.shaping().on 默认 false');
  eq(editLayer(), null, '默认没有高程修正层');
  assert(groupByTitle('地形塑造') === null, '面板里默认没有塑造分组');
});

check('地形塑造：按下进入塑造模式（面板分组、四种笔刷、半径 100–800 m、提示条），再按一次退出', () => {
  shapeBtn.click();
  flush(2);
  eq(shapeBtn.getAttribute('aria-pressed'), 'true', '进入塑造模式');
  eq(shell.shaping().on, true, 'shell.shaping().on');
  const g = groupByTitle('地形塑造');
  assert(g !== null, '面板出现「地形塑造」分组');
  const titles = groupTitles();
  eq(titles[0], '地形塑造', '塑造分组排在面板最上面');
  assert(titles.indexOf('地形塑造') < titles.indexOf('显示'), '塑造分组在「显示」分组之上');
  const body = bodyOf(g);
  const selects = body.querySelectorAll('select');
  eq(selects.length, 1, '一个笔刷下拉');
  eq(
    selects[0].querySelectorAll('option').map((o) => o.textContent).join('|'),
    '抬升|降低|抹平|挖沟',
    '四种笔刷：抬升 / 降低 / 抹平 / 挖沟',
  );
  const ranges = body.querySelectorAll('input').filter((i) => i.type === 'range');
  eq(ranges.length, 2, '半径与强度两个滑块');
  eq(`${ranges[0].min}–${ranges[0].max}`, '100–800', '半径滑块范围 100–800 m');
  eq(ranges[0].value, '300', '半径默认 300 m');
  const buttons = body.querySelectorAll('.ctl-button').map((r) => r.querySelector('button'));
  eq(
    buttons.map((b) => b.textContent).join('|'),
    '撤销|重置编辑|完成',
    '撤销 / 重置编辑 / 完成',
  );
  eq(hintEl.textContent, withShape(DEFAULT_HINT), '提示条在原有提示后面并上塑造说明');

  // 半径可调：滑块改到 650 m，塑造状态跟着变
  ranges[0].value = '650';
  ranges[0].fire('input');
  eq(shell.shaping().radiusM, 650, '半径滑块改到 650 m');
  ranges[0].value = '300';
  ranges[0].fire('input');

  // 再按一次退出
  shapeBtn.click();
  flush(2);
  eq(shapeBtn.getAttribute('aria-pressed'), 'false', '退出塑造模式');
  eq(shell.shaping().on, false, 'shell.shaping().on 回到 false');
  assert(groupByTitle('地形塑造') === null, '退出后塑造分组从面板里摘掉');
  eq(hintEl.textContent, '拖动 3D 或 2D 视图中的 A、B 端点看剖面；3D 视图左键平移、滚轮缩放、右键旋转。', '提示条回到默认说明');
});

check('地形塑造：四种笔刷都能改地形；3D 网格、等高线、俯视图同步跟随；修正层记下全部改动', () => {
  shapeBtn.click();
  flush(2);
  const g = groupByTitle('地形塑造');
  const body = bodyOf(g);
  const sel = body.querySelectorAll('select')[0];
  // 先按当前地形重建一次：记下纯生成高程（前面的自测就地改写过栅格，重建后回到生成值）
  const base = Float32Array.from(ctx.rebuildTerrain().data);
  const v0 = terrain.version();

  // 给 3D 网格与等高线重算计数
  let mesh = 0;
  let contours = 0;
  const oMesh = ctx.viewport3d.setTerrain;
  const oContours = ctx.overlays.contourLayers;
  ctx.viewport3d.setTerrain = function (...a) {
    mesh++;
    return oMesh.apply(this, a);
  };
  ctx.overlays.contourLayers = function (...a) {
    contours++;
    return oContours.apply(this, a);
  };

  const results = {};
  for (const kind of ['raise', 'lower', 'flatten', 'trench']) {
    sel.value = kind;
    sel.fire('change');
    eq(shell.shaping().kind, kind, `笔刷切到 ${kind}`);
    const before = Float32Array.from(terrain.grid().data);
    const meshBefore = mesh;
    const contoursBefore = contours;
    const vBefore = terrain.version();
    stroke([
      [MAP_CX - 40, MAP_CY],
      [MAP_CX + 40, MAP_CY],
    ]);
    const after = terrain.grid().data;
    let changed = 0;
    let maxAbs = 0;
    for (let k = 0; k < after.length; k++) {
      const d = Math.abs(after[k] - before[k]);
      if (d > 1e-4) changed++;
      if (d > maxAbs) maxAbs = d;
    }
    results[kind] = { changed, maxAbs };
    assert(changed > 0, `${kind} 笔刷应改动地形，实际改动 ${changed} 格`);
    assert(mesh > meshBefore, `${kind} 落笔期间 3D 网格应重传`);
    assert(contours > contoursBefore, `${kind} 落笔期间等高线应重算`);
    assert(terrain.version() > vBefore, `${kind} 落笔应让栅格版本前进（剖面与 2D 底图随之刷新）`);
  }
  ctx.viewport3d.setTerrain = oMesh;
  ctx.overlays.contourLayers = oContours;

  // 抬升 / 降低 / 挖沟 走的是同一条落笔路径：按方向核对符号
  const g2 = terrain.grid();
  const edit = editLayer();
  assert(edit && edit.data instanceof Float32Array, 'state.terrain.edit 是 { version, data: Float32Array }');
  eq(edit.N, g2.N, '修正层边长等于栅格边长');
  assert(edit.version >= 4, `修正层版本随落笔前进，实际 ${edit.version}`);
  assert(gridMatchesEdit(base), '栅格高程 = 生成高程 + 修正层（逐格核对）');
  assert(terrain.version() > v0, '四次落笔后栅格版本前进');
  for (const kind of ['raise', 'lower', 'flatten', 'trench']) {
    assert(results[kind].changed > 0 && results[kind].maxAbs > 0, `${kind} 有实际改动量`);
  }
  // 落笔 4 次，撤销栈里 4 步
  eq(shell.shaping().undo, 4, '四笔进撤销栈 4 步');
  console.log(
    `     四种笔刷实测改动格数 / 最大改动量（米）：` +
      ['raise', 'lower', 'flatten', 'trench'].map((k) => `${k} ${results[k].changed} 格 / ${results[k].maxAbs.toFixed(2)}`).join('，'),
  );
});

check('地形塑造：撤销可回退 20 步，第 21 步没有可退；撤销后栅格按「生成高程 + 修正层」重建', () => {
  const g = groupByTitle('地形塑造');
  const body = bodyOf(g);
  const sel = body.querySelectorAll('select')[0];
  sel.value = 'raise';
  sel.fire('change');
  // 先重建一次，再从栅格里减掉修正层得到纯生成高程（上一项已核对过它等于重建后的生成高程）
  const g0 = ctx.rebuildTerrain();
  const e0 = editLayer();
  const base = new Float32Array(g0.data.length);
  for (let k = 0; k < base.length; k++) base[k] = g0.data[k] - e0.data[k];
  const undoBtn = body.querySelectorAll('.ctl-button').map((r) => r.querySelector('button'))[0];
  const readout = () => body.querySelectorAll('.ctl-readout')[0].querySelector('.ctl-value').textContent;

  // 连画 22 笔（每笔都换位置），记下每一笔之后的修正层
  const layers = [Float32Array.from(editLayer().data)]; // L0：四笔之后
  for (let i = 0; i < 22; i++) {
    stroke([[MAP_CX - 100 + i * 6, MAP_CY - 60 + i * 4]]);
    layers.push(layerCopy());
  }
  eq(shell.shaping().undo, 20, '撤销栈封顶 20 步（画了 24 笔）');
  eq(readout(), '20', '面板读数显示可撤销 20 步');
  assert(gridMatchesEdit(base), '24 笔之后栅格仍等于生成高程 + 修正层');

  // 逐步撤销：第 k 次撤销后的修正层等于第 (24-k) 笔之后的那一层
  for (let k = 1; k <= 20; k++) {
    undoBtn.click();
    flush(1);
    eq(shell.shaping().undo, 20 - k, `第 ${k} 次撤销后可撤销 ${20 - k} 步`);
    const want = layers[layers.length - 1 - k];
    const got = editLayer().data;
    let diff = 0;
    for (let i = 0; i < want.length; i++) diff = Math.max(diff, Math.abs(want[i] - got[i]));
    assert(diff < 1e-6, `第 ${k} 次撤销后修正层应回到第 ${layers.length - 1 - k} 笔之后，实际最大偏差 ${diff}`);
    assert(gridMatchesEdit(base), `第 ${k} 次撤销后栅格按生成高程 + 修正层重建`);
  }
  eq(readout(), '0', '撤销 20 步后读数归零');
  // 第 21 步：没有可退的，提示条说明
  undoBtn.click();
  flush(1);
  eq(shell.shaping().undo, 0, '第 21 次撤销栈仍为空');
  eq(hintEl.textContent, withShape('没有可撤销的塑造改动。'), '第 21 次撤销的提示（塑造说明并在其后）');
  console.log(`     撤销 20 步后修正层总和 ${layerSum(editLayer().data).toFixed(2)}，撤销前 ${layerSum(layers[layers.length - 1]).toFixed(2)}`);
});

check('地形塑造：切换地貌或重建地形时修正层清空并在提示条里说明，不静默丢掉；点同一个地貌按钮不清空', () => {
  const typeBefore = state.terrain.type;
  // 先点同一个地貌按钮：不算切换，修正层与撤销栈都留着
  const undoBefore = shell.shaping().undo;
  const sumBefore = layerSum(editLayer().data);
  terrain.setType(typeBefore);
  flush(2);
  assert(editLayer() !== null, '点同一个地貌按钮不清空修正层');
  eq(shell.shaping().undo, undoBefore, '撤销栈也不动');
  assert(Math.abs(layerSum(editLayer().data) - sumBefore) < 1e-3, '修正层内容不动');

  // 随机再造（几何参数变了）：清空 + 提示
  terrain.randomSeed();
  flush(2);
  eq(editLayer(), null, '随机再造后修正层清空');
  eq(shell.shaping().undo, 0, '随机再造后撤销栈清空');
  eq(hintEl.textContent, withShape('地貌或地形已重建，之前的地形塑造改动已清空。'), '提示条说明修正层已清空（塑造说明并在其后）');

  // 再画一笔，然后切换地貌：同样清空 + 提示
  stroke([[MAP_CX, MAP_CY]]);
  assert(editLayer() !== null && layerSum(editLayer().data) !== 0, '再画一笔后有修正层');
  terrain.setType('test-hidden');
  flush(2);
  eq(state.terrain.type, 'test-hidden', '地貌已切换');
  eq(editLayer(), null, '切换地貌后修正层清空');
  eq(shell.shaping().undo, 0, '切换地貌后撤销栈清空');
  eq(hintEl.textContent, withShape('地貌或地形已重建，之前的地形塑造改动已清空。'), '提示条说明修正层已清空（塑造说明并在其后）');
  const g = terrain.grid();
  let maxDiff = 0;
  for (let k = 0; k < g.data.length; k++) maxDiff = Math.max(maxDiff, Math.abs(g.data[k] - (100 * (-1 + (k % g.N) * (2 / (g.N - 1))))));
  assert(maxDiff < 1e-3, `切换地貌后的栅格是纯生成高程（没有残留修正），最大偏差 ${maxDiff}`);

  // 塑造模式仍然开着：可以继续在新地貌上画
  eq(shell.shaping().on, true, '清空修正层不退出塑造模式');
  stroke([[MAP_CX, MAP_CY]]);
  assert(editLayer() !== null && editLayer().key === terrain.geometryKey(), '新地貌上重新建修正层');

  // 收尾：退出塑造模式并清空修正层
  const shape = groupByTitle('地形塑造');
  const done = bodyOf(shape).querySelectorAll('.ctl-button').map((r) => r.querySelector('button'))[2];
  done.click();
  flush(2);
  eq(shell.shaping().on, false, '「完成」按钮退出塑造模式');
  assert(editLayer() !== null, '退出塑造模式后修正层保留（地形保持改造后的样子）');
  terrain.clearEdit(); // 收尾：清空修正层，回到纯生成地形
  ctx.rebuildTerrain();
  assert(editLayer() === null, '收尾：修正层清空');
  terrain.setType('test-plane');
  flush(2);
});

// ---------------------------------------------------------------- 12.4 随机再造的二次确认（第十轮批次 C 第 1 条）
// 塑造成果不被一键销毁：有塑造改动时第一次点只上膛，再点一次才换种子；超时自动取消；没有塑造改动时一次点完。
check('随机再造：有塑造改动时第一次点只上膛（按钮换字、提示条说明后果），再点一次才换种子；超时自动取消；没有塑造改动时一次点完', () => {
  const seedOf = () => state.terrain.seed;
  terrain.clearEdit();
  ctx.rebuildTerrain();
  const s0 = seedOf();
  randomBtn.click();
  flush(2);
  assert(seedOf() !== s0, '没有塑造改动时点一次就换种子');
  eq(randomBtn.textContent, '随机再造', '按钮文字不变');
  eq(randomBtn.classList.contains('is-armed'), false, '不上膛');
  eq(terrain.hasShapingWork(), false, '没有塑造改动');

  // 落一笔：有塑造改动了
  shapeBtn.click();
  flush(2);
  stroke([[MAP_CX, MAP_CY]]);
  assert(terrain.hasShapingWork(), '落笔后有塑造改动');
  const s1 = seedOf();
  const undo1 = shell.shaping().undo;
  randomBtn.click();
  flush(2);
  eq(seedOf(), s1, '第一次点不换种子');
  assert(editLayer() !== null, '修正层还在');
  eq(shell.shaping().undo, undo1, '撤销栈还在');
  eq(randomBtn.textContent, '再点一次确认', '按钮文字换成确认提示');
  eq(randomBtn.classList.contains('is-armed'), true, '按钮带上膛类');
  assert(hintEl.textContent.includes('随机再造会把它们清空'), `提示条说明后果：${hintEl.textContent}`);

  // 超时自动取消：文字与类都还原，种子没变，提示条上那条警告也撤掉（不留「再点一次确认」的残留）；再点一次仍然只是上膛
  flushTimers();
  eq(randomBtn.textContent, '随机再造', '超时后按钮文字还原');
  eq(randomBtn.classList.contains('is-armed'), false, '超时后上膛类去掉');
  eq(seedOf(), s1, '超时后种子没变');
  assert(!hintEl.textContent.includes('随机再造会把它们清空'), `超时后提示条不再残留警告：${hintEl.textContent}`);
  assert(!hintEl.textContent.includes('再点一次'), `超时后提示条不再写着「再点一次」：${hintEl.textContent}`);
  randomBtn.click();
  eq(seedOf(), s1, '取消后再点一次仍然只是上膛');
  eq(randomBtn.classList.contains('is-armed'), true, '重新上膛');
  assert(hintEl.textContent.includes('随机再造会把它们清空'), '重新上膛时提示条再次说明后果');

  // 上膛状态下再点一次才真的换种子
  randomBtn.click();
  flush(2);
  assert(seedOf() !== s1, '上膛后再点一次才换种子');
  eq(randomBtn.textContent, '随机再造', '按钮文字还原');
  eq(randomBtn.classList.contains('is-armed'), false, '上膛类去掉');
  eq(editLayer(), null, '换种子后修正层清空');
  eq(shell.shaping().undo, 0, '换种子后撤销栈清空');

  // 模块面板里的那个「随机再造」按钮走同一个入口（外壳的 ctx.requestRandom）
  const fake = new El('button');
  fake.textContent = '随机再造';
  stroke([[MAP_CX, MAP_CY]]);
  const s2 = seedOf();
  eq(ctx.requestRandom(fake), false, '模块按钮第一次点只上膛');
  eq(fake.textContent, '再点一次确认', '模块按钮文字换成确认提示');
  eq(seedOf(), s2, '模块按钮第一次点不换种子');
  eq(ctx.requestRandom(fake), true, '模块按钮再点一次换种子');
  assert(seedOf() !== s2, '种子变了');
  flushTimers();

  // 上膛期间提示条被别的操作改写过：超时复位只还原按钮，不把新提示盖掉
  stroke([[MAP_CX, MAP_CY]]);
  randomBtn.click();
  assert(hintEl.textContent.includes('随机再造会把它们清空'), '再次上膛，提示条写着后果');
  ctx.hint.set('别的操作写的提示');
  flushTimers();
  eq(randomBtn.textContent, '随机再造', '超时后按钮文字还原');
  assert(hintEl.textContent.includes('别的操作写的提示'), `超时后不盖掉别的操作写的提示：${hintEl.textContent}`);
  assert(!hintEl.textContent.includes('随机再造会把它们清空'), '超时后警告不残留');

  // 收尾：退出塑造模式，清掉塑造改动
  shapeBtn.click();
  flush(2);
  terrain.clearEdit();
  ctx.rebuildTerrain();
  flush(2);
});

// ---------------------------------------------------------------- 12.5 提示条（批判第二轮第 15 条）
// 塑造期间不再把提示条整条写成塑造说明：模块的关键提示留在前面，塑造说明并在其后
check('提示条：塑造期间模块的关键提示不被盖掉（模块提示在前，塑造说明并在其后）', () => {
  const MODULE_HINT = '模块关键提示：没有满足四要素的沟道。';
  let moduleCtx = null; // 外壳调 onState 时只传变化的键，模块自己留着 onEnter 拿到的 ctx
  registerModule({
    id: 'hint-demo',
    group: 'terrain',
    name: '提示演示',
    onEnter(c) {
      moduleCtx = c;
      c.panel.section('提示演示分组');
      c.hint.set(MODULE_HINT);
    },
    onState() {
      if (moduleCtx) moduleCtx.hint.set(MODULE_HINT);
    },
  });

  shell.enter('hint-demo');
  eq(hintEl.textContent, MODULE_HINT, '不在塑造模式：提示条就是模块自己的提示');

  shapeBtn.click(); // 进入塑造模式
  flush(1);
  eq(shell.shaping().on, true, '已进入塑造模式');
  eq(hintEl.textContent, withShape(MODULE_HINT), '进入塑造模式：模块提示在前，塑造说明并在其后');

  setState({ view: { fog: 0.4 } }); // 状态变化：模块的 onState 重写自己的提示
  flush(1);
  eq(hintEl.textContent, withShape(MODULE_HINT), '状态变化后模块提示仍在，塑造说明没有被写成整条');

  shapeBtn.click(); // 退出塑造模式
  flush(1);
  eq(shell.shaping().on, false, '已退出塑造模式');
  eq(hintEl.textContent, DEFAULT_HINT, '退出塑造模式：提示条回到默认说明');

  shell.enter('demo'); // 收尾
  setState({ view: { fog: 0.3 } });
});

// ---------------------------------------------------------------- 12.6 口径标注（批判第二轮第 6 条）
// 标注基准 > 0 的地貌（图例、等高线、剖面标相对沙床的净高）下，水位滑块标题补「（绝对高程）」；值域不变
check('口径标注：标注基准 > 0 的地貌下水位滑块标题补「（绝对高程）」，其余地貌不加，值域不变', () => {
  shellMod.registerMessages('weather', { 'zh-CN': { 'weather.level': '水位' } });
  registerTerrainType({
    id: 'test-dune',
    name: '测试沙丘',
    order: 2,
    defaults: {},
    build: () => ({ heightAt: (x, y) => 203 + 20 * x + 5 * y, N: 33, datumM: 203 }),
  });
  registerModule({
    id: 'level-demo',
    group: 'terrain',
    name: '水位演示',
    onEnter(c) {
      c.panel.section('水位分组');
      c.panel.slider({ label: c.t('weather.level'), min: 0, max: 900, step: 5, value: 203, unit: 'm', onInput() {} });
    },
  });

  const levelRow = () => content.querySelectorAll('.ctl-slider').find((r) => /水位/.test(r.querySelector('.ctl-label').textContent)) || null;
  const labelOf = () => {
    const row = levelRow();
    return row ? row.querySelector('.ctl-label').textContent : null;
  };
  const rangeOf = () => {
    const input = levelRow().querySelector('input');
    return `${input.min}–${input.max}·${input.step}`;
  };

  ctx.rebuildTerrain(); // 上一段收尾时可能留着一段换地貌的过渡：主动重建把它结束，否则 setType 会被拦
  shell.enter('level-demo');
  eq(labelOf(), '水位', '标注基准为 0 的地貌：标题不加后缀');

  terrain.setType('test-dune');
  eq(state.terrain.type, 'test-dune', '地貌确实换了');
  eq(labelOf(), '水位（绝对高程）', '标注基准 > 0 的地貌：标题补「（绝对高程）」');
  eq(rangeOf(), '0–900·5', '值域与步长不变');

  shell.enter('demo');
  shell.enter('level-demo'); // 面板重建后仍按当前基准补
  eq(labelOf(), '水位（绝对高程）', '面板重建后仍带后缀');

  ctx.rebuildTerrain(); // 结束换地貌留下的过渡，才能再切地貌
  terrain.setType('test-plane');
  eq(labelOf(), '水位', '切回标注基准为 0 的地貌：后缀去掉');

  shell.enter('demo'); // 收尾
});

// ---------------------------------------------------------------- 12.7 主操作条里的「下渗」（批判第二轮第 11 条）
// 降水蓄水由外壳按共享雨强驱动，任何模块里拉高雨强都会积水；模块自己没带下渗入口时，外壳往主操作条里补一个
check('主操作条：模块没带下渗入口时外壳补一个「下渗」，点下去反复下渗到没有积水为止；自带的不重复挂', () => {
  registerTerrainType({
    id: 'test-bowl',
    name: '测试洼地',
    order: 3,
    defaults: {},
    build: () => ({ heightAt: (x, y) => 200 + 400 * (x * x + y * y), N: 33 }), // 四周高、中间低：中间是封闭洼地
  });
  registerModule({
    id: 'inf-demo',
    group: 'terrain',
    name: '下渗演示',
    onEnter(c) {
      c.panel.section('降水蓄水');
      c.panel.button({ label: '下渗', onClick() {} }); // 模块自带下渗入口
    },
  });
  // 白名单里的模块（这里用 id=fos 的演示模块）自己没带下渗入口时，外壳才补「下渗」
  registerModule({
    id: 'fos',
    group: 'terrain',
    name: '下渗白名单演示',
    onEnter(c) {
      c.panel.section('演示分组');
    },
  });

  const bar = content.querySelector('.panel-actions');
  const labels = () => bar.querySelectorAll('button').map((b) => b.textContent);

  ctx.rebuildTerrain(); // 结束上一段可能留下的过渡
  terrain.setType('test-bowl');
  shell.enter('demo'); // 演示模块不在白名单：不补「下渗」
  eq(labels(), [], '不在下渗白名单的模块：主操作条里没有「下渗」');
  shell.enter('fos'); // 白名单模块自己没带下渗入口
  eq(labels(), ['下渗'], '白名单模块没带下渗入口：主操作条里是外壳补的「下渗」');

  // 先让洼地里积上水
  ctx.water.addRain(ctx.grid, 0.5);
  const wet0 = ctx.water.waterStats(ctx.grid).wetCells;
  assert(wet0 > 0, `洼地里先有积水（实际 ${wet0} 格）`);

  // 点「下渗」：按步反复下渗，直到没有积水
  bar.querySelectorAll('button')[0].click();
  let ticks = 0;
  while (intervalQ.length && ticks < 400) {
    flushIntervals();
    ticks++;
  }
  eq(intervalQ.length, 0, '没有积水后下渗定时器停掉');
  assert(ticks > 1, `反复下渗了多拍（实际 ${ticks} 拍）`);
  eq(ctx.water.waterStats(ctx.grid).wetCells, 0, '积水全部下渗完');

  // 模块自带下渗按钮：外壳不重复挂
  shell.enter('inf-demo');
  eq(labels(), [], '模块自带下渗入口：主操作条里不再补');

  ctx.rebuildTerrain();
  terrain.setType('test-plane'); // 收尾
  shell.enter('demo');
});

// ---------------------------------------------------------------- 12.8 几何签名（批判第二轮第 13 条）
// 侵蚀层与高程修正层的几何签名统一由外壳导出的 geometryKey 出一份；模块自己算的键与它不一致时写控制台，不再静默
check('几何签名：全仓库只剩一处定义，模块侧四处都调用 terrain.geometryKey()；侵蚀层与修正层的清零判断走同一处', () => {
  const g = terrain.grid();
  const key = terrain.geometryKey();

  const realError = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args.map(String).join(' '));
  try {
    // 模块自己算的键与外壳导出的不一致 → 按外壳的签名登记，并写一条控制台
    const stale = { key: '模块自己算的键', N: g.N, data: new Float32Array(g.N * g.N) };
    ctx.setErosionLayer(stale);
    eq(stale.key, key, '不一致的键被改成外壳导出的签名');
    eq(state.terrain.erosion.key, key, 'state.terrain.erosion 的键是外壳导出的签名');
    eq(errors.length, 1, '不一致时写了一条控制台');
    assert(errors[0].includes('模块自己算的键') && errors[0].includes(key), '控制台里写明了两边的签名');

    // 键一致时不再写控制台
    ctx.setErosionLayer({ key, N: g.N, data: new Float32Array(g.N * g.N) });
    eq(errors.length, 1, '键一致时不再写控制台');
    ctx.setErosionLayer(null);
    eq(errors.length, 1, '清空侵蚀层不写控制台');
  } finally {
    console.error = realError;
  }

  // 签名的形状：八个几何参数按顺序拼接
  const tn = state.terrain;
  eq(key, [tn.type, tn.seed, tn.heightScale, tn.detail, tn.duneKind, tn.windDeg, tn.duneA, tn.duneShow].join('|'), '签名 = 八个几何参数按顺序拼接');

  // 全仓库只剩一处几何签名定义：任何「按地形几何参数拼 '|' 键」的 return 语句都算一份定义。
  // 模块侧再冒出第二份（换了变量名也算），这一项先失败，而不是让某一层被静默丢弃或错用。
  const srcRoot = resolve(here, '../src');
  const jsFiles = [];
  (function walk(dir) {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const p = resolve(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (p.endsWith('.js')) jsFiles.push(p);
    }
  })(srcRoot);
  const KEY_RETURN = /return\s+\[[^\]]*tn\.type[^\]]*tn\.seed[^\]]*\]\.join\('\|'\)/g;
  const defs = [];
  for (const file of jsFiles) {
    const hits = readFileSync(file, 'utf8').match(KEY_RETURN) || [];
    for (const _ of hits) defs.push(file.slice(srcRoot.length + 1));
  }
  eq(defs, ['shell/state.js'], '几何签名函数在仓库里只剩 src/shell/state.js 这一处定义');

  // 模块侧：没有自己的 specKey，也没有第二份字段表；四处取签名都走外壳导出的那一个函数
  const moduleSrc = readFileSync(resolve(here, '../src/modules/terrain.js'), 'utf8');
  assert(!/\bspecKey\b/.test(moduleSrc), '模块侧不再有 specKey');
  assert(!KEY_RETURN.test(moduleSrc), '模块侧不再有自己的签名实现');
  KEY_RETURN.lastIndex = 0;
  const calls = moduleSrc.match(/terrain\.geometryKey\(\)/g) || [];
  eq(calls.length, 4, '模块侧四处取签名都调用 terrain.geometryKey()（liveErosion、对齐、登记、清零判断）');

  // 侵蚀层的清零判断（模块 onState）与塑造修正层的清零判断（外壳 dropStaleEdit）走的是同一处签名
  const shellSrc = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(/if \(e && e\.key !== terrain\.geometryKey\(\)\) \{/.test(moduleSrc), '侵蚀层清零判断按 terrain.geometryKey()');
  assert(/if \(cur && cur\.key === terrain\.geometryKey\(\)\) return;/.test(shellSrc), '修正层清零判断按 terrain.geometryKey()');
  const fields = /return\s+\[([^\]]*tn\.type[^\]]*)\]\.join\('\|'\)/.exec(readFileSync(resolve(here, '../src/shell/state.js'), 'utf8'));
  assert(fields !== null, '源码里找得到 geometryKey');
  eq(fields[1].split(',').map((s) => s.trim().replace(/^tn\./, '')).length, 8, '签名覆盖八个几何参数');
});

// ---------------------------------------------------------------- 13. 地形过渡（批判第二轮第 9 条）
// 过渡时长按帧循环收到的时间戳算，自测里把 performance.now 换成可控的时钟
check('地形过渡：随机再造也走插值过渡（更短、不拦地貌切换）；拖动期间与只清下切量时不过渡', () => {
  const realNow = Object.getPrototypeOf(performance).now;
  let now = realNow.call(performance);
  performance.now = () => now;
  try {
    ctx.rebuildTerrain(); // 上一段收尾时可能留着一段过渡：主动重建会把它结束
    eq(terrain.isMorphing(), false, '起点：没有过渡在跑');
    const v0 = terrain.version();

    // 随机再造：地貌没换、几何签名变了 → 进入过渡（300 ms）
    terrain.randomSeed();
    eq(terrain.isMorphing(), true, '随机再造后进入过渡');
    eq(terrain.version(), v0 + 1, '栅格照常同步重建一次（模块读到的就是新栅格）');
    now += 150;
    flush(1);
    eq(terrain.isMorphing(), true, '150 ms 时过渡还在走');
    now += 200;
    flush(1);
    eq(terrain.isMorphing(), false, '350 ms 时过渡结束');

    // 随机再造的过渡期间地貌切换照常响应；换地貌的过渡（600 ms）期间才拦新的地貌切换
    const other = state.terrain.type === 'test-plane' ? 'test-hidden' : 'test-plane';
    const back = state.terrain.type;
    terrain.randomSeed();
    eq(terrain.isMorphing(), true, '再次随机再造进入过渡');
    eq(terrain.setType(other), true, '随机再造的过渡期间地貌切换照常响应');
    eq(state.terrain.type, other, '地貌确实换了');
    eq(terrain.isMorphing(), true, '换地貌后进入换地貌的过渡');
    eq(terrain.setType(back), false, '换地貌的过渡期间不响应新的地貌切换');
    now += 400;
    flush(1);
    eq(terrain.isMorphing(), true, '400 ms 时换地貌的过渡还在走');
    now += 300;
    flush(1);
    eq(terrain.isMorphing(), false, '700 ms 时换地貌的过渡结束');

    // 拖动期间几何键变化：不过渡（停手后按规格边长补算一次）
    ctx.panel.onInteract(true);
    setState({ terrain: { seed: 4242 } });
    eq(terrain.isMorphing(), false, '拖动期间的几何变化不进入过渡');
    ctx.panel.onInteract(false);
    flushTimers();
    flush(2);
    eq(terrain.isMorphing(), false, '停手补算后也没有过渡');

    // 几何签名没变（只换了下切量）：重建但不过渡
    const g = terrain.grid();
    const v1 = terrain.version();
    setState({ terrain: { erosion: { key: terrain.geometryKey(), N: g.N, data: new Float32Array(g.N * g.N) } } });
    eq(terrain.version(), v1 + 1, '下切量变化照常重建栅格');
    eq(terrain.isMorphing(), false, '几何签名没变时不进入过渡');
    setState({ terrain: { erosion: null } }); // 收尾
    eq(terrain.isMorphing(), false, '收尾：下切量清空同样不进入过渡');
  } finally {
    delete performance.now;
  }
});

// ---------------------------------------------------------------- 分区加载：按需加载
// 首帧之后才登记的占位项不在空闲预登记的队列里：点进它时先加载，标签页显示「加载中」，登记完成后自动进入
{
  let loads = 0;
  let entered = 0;
  registerLazyModule({
    id: 'lazy-c',
    group: 'hazard',
    name: '延迟丙',
    load: () => {
      loads++;
      return Promise.resolve().then(() => {
        registerModule({
          id: 'lazy-c',
          group: 'hazard',
          name: '延迟丙',
          onEnter() {
            entered++;
          },
        });
      });
    },
  });
  const hazardTab = document.getElementById('main-tabs').children.find((b) => b.dataset.group === 'hazard');
  const pendingBefore = shell.pending();
  const accepted = shell.enter('lazy-c');
  const loadingNow = hazardTab.classList.contains('loading');
  const textNow = hazardTab.textContent;
  await drain();
  check('外壳：点进未登记的模块时先加载、标签页显示「加载中」，登记完成后自动进入', () => {
    assert(pendingBefore.includes('lazy-c'), '登记前在占位项里');
    eq(accepted, true, '进入请求被受理');
    eq(loads, 1, 'load 只调一次');
    eq(loadingNow, true, '加载期间标签页标记为加载中');
    assert(textNow.includes('加载中'), `标签页文字带「加载中」：${textNow}`);
    eq(entered, 1, '登记完成后进入模块');
    eq(shell.activeModule(), 'lazy-c', '当前模块是延迟模块');
    assert(!shell.pending().includes('lazy-c'), '占位项已清空');
    eq(hazardTab.classList.contains('loading'), false, '加载结束后标签页恢复');
    eq(hazardTab.textContent, '地灾模拟', '标签页文字恢复成分组名');
  });
}

// ---------------------------------------------------------------- 图例：两种自带底色的纸面
check('图例：针笔图版与石膏白模下不画高程色带，改画「墨线粗细 = 计曲线 / 首曲线」的线型图例', () => {
  const legend = document.getElementById('legend');
  const title = () => legend.querySelector('.legend-title').textContent;
  const rows = () => legend.querySelectorAll('.legend-line-row').map((r) => r.textContent);
  const bar = () => legend.querySelector('.legend-bar');
  const lines = () => legend.querySelector('.legend-lines');

  setState({ view: { paper: 'atlas' } });
  flush(2);
  eq(state.view.paper, 'atlas', '切回分层设色制图台');
  eq(bar() !== null, true, '默认纸面画高程色带');
  eq(lines(), null, '默认纸面不画线型图例');

  setState({ view: { paper: 'pen' } });
  flush(2);
  eq(lines() !== null, true, '针笔图版画线型图例');
  eq(bar(), null, '针笔图版不画色带（表面是同一种纸色）');
  eq(title(), '墨线粗细', '线型图例标题');
  eq(rows(), ['计曲线', '首曲线'], '两行：计曲线、首曲线');
  eq(legend.hidden, false, '线型图例可见');

  setState({ view: { paper: 'plaster' } });
  flush(2);
  eq(lines() !== null, true, '石膏白模画线型图例');
  eq(bar(), null, '石膏白模不画色带');
  eq(rows(), ['计曲线', '首曲线'], '两行：计曲线、首曲线');

  setState({ view: { paper: 'atlas' } });
  flush(2);
  eq(bar() !== null, true, '切回默认纸面后色带回来');
  eq(lines(), null, '线型图例收掉');

  // 自带底色的纸面 + 等高线关掉：色带与线型都不画
  setState({ view: { paper: 'pen' } });
  flush(2);
  eq(lines() !== null, true, '再切针笔图版：线型图例回来');
  ctx.overlays.contours({ interval: 0 }); // 等高距 0 = 不画等高线
  flush(2);
  eq(legend.hidden, true, '等高线关掉后图例收起');
  eq(bar(), null, '这种情形下也不画色带');
  ctx.overlays.contours({ interval: undefined }); // 收尾：回到自动等高距
  flush(2);
  eq(lines() !== null, true, '等高线打开后线型图例回来');
  setState({ view: { paper: 'atlas' } });
  flush(2);
  eq(bar() !== null, true, '收尾：默认纸面的色带回来');
});

// ---------------------------------------------------------------- 窄屏布局
check('窄屏（≤768px）：主标签与地貌按钮挪进底部导航，参数面板 / 设置页变成从底部弹出的抽屉；回到桌面端各回原位', () => {
  const app = document.getElementById('app');
  const nav = document.getElementById('bottom-nav');
  const navMain = document.getElementById('nav-main');
  const sheet = document.getElementById('terrain-sheet');
  const topScroll = document.getElementById('top-scroll');
  const navTerrain = document.getElementById('nav-terrain');
  const navPanel = document.getElementById('nav-panel');
  const navSettings = document.getElementById('nav-settings');
  const toggle = panelEl.querySelector('.panel-toggle');
  if (panelEl.classList.contains('panel-collapsed')) toggle.click(); // 先确定一个状态：面板展开
  const stored = storage.get('geo-sandbox.panel.collapsed');

  eq(window.innerWidth, 1366, '自测默认是桌面宽度');
  eq(shell.layout().mobile, false, '启动时按桌面布局');
  eq(shell.layout().compact, false, '桌面宽度不走弹层档');
  eq(topScroll.children.map((c) => c.getAttribute('id')), ['main-tabs', 'terrain-buttons', 'btn-terrain-menu', 'btn-random', 'btn-shape'], '桌面端：五项都在顶栏可滑动段里（「地貌」按钮在桌面端不显示）');

  setWidth(390); // 窗口变窄
  eq(shell.layout().mobile, true, '切到窄屏布局');
  eq(app.getAttribute('data-mobile'), '1', '#app 带上窄屏标记');
  eq(navMain.children.map((c) => c.getAttribute('id')), ['main-tabs'], '主标签挪进底部导航');
  eq(sheet.children.map((c) => c.getAttribute('id')), ['terrain-buttons', 'btn-random', 'btn-shape'], '地貌按钮、随机再造、地形塑造挪进地貌选择条');
  eq(sheet.hidden, true, '地貌选择条默认收起');
  eq(shell.layout().panelDrawer, false, '参数抽屉默认收起，主视区占满上方');
  eq(storage.get('geo-sandbox.panel.collapsed'), stored, '窄屏的默认收起不写存储');
  flush(1); // 默认档下底部导航高度合并到下一帧量一次
  assert(app.style.getPropertyValue('--nav-h') !== '', '抽屉下沿用 --nav-h 对齐底部导航上沿');

  // 底部导航：地貌选择条开 / 关
  navTerrain.click();
  eq(sheet.hidden, false, '点「地貌」弹出选择条');
  eq(navTerrain.getAttribute('aria-expanded'), 'true', '地貌按钮带展开态');
  navTerrain.click();
  eq(sheet.hidden, true, '再点一次收起');
  // 底部导航：参数抽屉开 / 关
  navPanel.click();
  eq(shell.layout().panelDrawer, true, '点「参数」抽屉弹出');
  eq(panelEl.classList.contains('panel-collapsed'), false, '面板不带收起类');
  eq(navPanel.getAttribute('aria-pressed'), 'true', '参数按钮带选中态');
  eq(storage.get('geo-sandbox.panel.collapsed'), stored, '抽屉开合不写存储');
  // 底部导航：设置抽屉（开着参数抽屉时先让位）
  navSettings.click();
  eq(shell.layout().panelDrawer, false, '打开设置时参数抽屉让位');
  eq(settingsEl.hidden, false, '设置页出现');
  flush(2);
  eq(settingsEl.classList.contains('open'), true, '设置页滑入');
  eq(navSettings.getAttribute('aria-pressed'), 'true', '设置按钮带选中态');
  navSettings.click();
  flushTimers();
  eq(settingsEl.hidden, true, '再点一次设置页收起');
  eq(shell.layout().settings, false, '设置页已关闭');
  navPanel.click();
  eq(shell.layout().panelDrawer, true, '关掉设置页后再点「参数」：抽屉弹出');
  navPanel.click();
  eq(shell.layout().panelDrawer, false, '再点一次抽屉收起');

  setWidth(1366); // 窗口变宽
  eq(shell.layout().mobile, false, '回到桌面布局');
  eq(app.getAttribute('data-mobile'), '0', '窄屏标记去掉');
  eq(topScroll.children.map((c) => c.getAttribute('id')), ['main-tabs', 'terrain-buttons', 'btn-terrain-menu', 'btn-random', 'btn-shape'], '五项按原顺序回到顶栏可滑动段');
  eq(sheet.hidden, true, '地貌选择条收起');
  eq(panelEl.classList.contains('panel-collapsed'), false, '面板恢复到进窄屏之前的展开状态');
  eq(storage.get('geo-sandbox.panel.collapsed'), stored, '全程没有写存储');
});

check('窄屏抽屉的两种关闭方式：点抽屉外的空位关闭；从屏幕侧边往里滑（返回手势的位置）也关闭', () => {
  const app = document.getElementById('app');
  const sheet = document.getElementById('terrain-sheet');
  const navPanel = document.getElementById('nav-panel');
  const navSettings = document.getElementById('nav-settings');
  const navTerrain = document.getElementById('nav-terrain');
  const viewport = document.getElementById('viewport');
  const timeBtn = document.getElementById('btn-time');
  const wide = window.innerWidth;
  const press = (target, x, y) => fireDoc('pointerdown', { target, clientX: x, clientY: y, button: 0, pointerId: 1 });
  const move = (x, y) => fireDoc('pointermove', { clientX: x, clientY: y, pointerId: 1 });
  const release = (x, y) => fireDoc('pointerup', { clientX: x, clientY: y, pointerId: 1 });
  const tap = (target, x, y) => {
    press(target, x, y);
    release(x, y);
  };

  // 桌面端：这两种手势都不拦截（面板不是抽屉，照常展开）
  if (panelEl.classList.contains('panel-collapsed')) panelEl.querySelector('.panel-toggle').click();
  const stored = storage.get('geo-sandbox.panel.collapsed');
  eq(shell.layout().panelDrawer, true, '起点：桌面端面板展开');
  tap(viewport, 300, 200);
  press(viewport, 3, 200);
  move(90, 200);
  release(90, 200);
  eq(shell.layout().panelDrawer, true, '桌面端点空位、侧边滑动都不收起面板');

  setWidth(390); // 窗口变窄
  eq(shell.layout().mobile, true, '切到窄屏布局');
  eq(shell.layout().panelDrawer, false, '参数抽屉默认收起');

  // 1) 点抽屉外的空位关闭
  navPanel.click();
  eq(shell.layout().panelDrawer, true, '点「参数」抽屉弹出');
  eq(document.documentElement.style.getPropertyValue('overscroll-behavior-x'), 'none', '抽屉开着时关掉浏览器自带的左右滑动返回');
  tap(panelEl, 200, 600); // 点在抽屉里：不关
  eq(shell.layout().panelDrawer, true, '点在抽屉里不关');
  tap(timeBtn, 100, 640); // 点在抽屉外的控件上：不关
  eq(shell.layout().panelDrawer, true, '点在抽屉外的按钮上不关');
  press(viewport, 200, 200); // 在抽屉外拖动（转相机）：不关
  move(260, 230);
  release(260, 230);
  eq(shell.layout().panelDrawer, true, '在抽屉外拖动不算点按，不关');
  tap(viewport, 200, 200); // 点在抽屉外的空位：关
  eq(shell.layout().panelDrawer, false, '点抽屉外的空位后参数抽屉收起');
  eq(document.documentElement.style.getPropertyValue('overscroll-behavior-x'), '', '抽屉全收起后恢复浏览器自带的左右滑动返回');

  // 2) 从左缘往里滑（返回手势）关闭；右缘同样
  navPanel.click();
  eq(shell.layout().panelDrawer, true, '再点「参数」抽屉弹出');
  press(viewport, 6, 200);
  move(40, 204);
  eq(shell.layout().panelDrawer, true, '滑得还不够远：不关');
  move(90, 210);
  eq(shell.layout().panelDrawer, false, '从左缘往里滑出 84 px 后参数抽屉收起');
  navPanel.click();
  press(viewport, 386, 200);
  move(320, 205);
  eq(shell.layout().panelDrawer, false, '从右缘往里滑出 66 px 后参数抽屉收起');

  // 从侧边起手、落在抽屉里的空白处同样算返回手势；按在滑块上不算
  navPanel.click();
  eq(shell.layout().panelDrawer, true, '再点「参数」抽屉弹出');
  press(panelEl, 8, 500);
  move(70, 505);
  eq(shell.layout().panelDrawer, false, '从侧边起手、落在抽屉空白处往里滑也收起');
  navPanel.click();
  const slider = panelEl.querySelector('input');
  press(slider, 10, 500);
  move(80, 500);
  eq(shell.layout().panelDrawer, true, '从侧边起手但按在滑块上：不关（免得拖滑块时误关）');
  release(80, 500);

  // 设置抽屉与地貌选择条同理
  navSettings.click();
  flush(2);
  eq(shell.layout().settings, true, '设置抽屉弹出');
  tap(viewport, 200, 200);
  flushTimers();
  eq(shell.layout().settings, false, '点空位后设置抽屉收起');
  navTerrain.click();
  eq(shell.layout().terrainSheet, true, '地貌选择条弹出');
  press(viewport, 5, 200);
  move(80, 200);
  eq(shell.layout().terrainSheet, false, '从左缘往里滑后地貌选择条收起');

  // 没有抽屉开着时：侧滑不产生任何动作
  press(viewport, 5, 200);
  move(120, 200);
  release(120, 200);
  eq(shell.layout().panelDrawer, false, '没有抽屉开着时侧滑：参数抽屉仍是收起的');
  eq(shell.layout().settings, false, '没有抽屉开着时侧滑：设置抽屉仍是收起的');
  eq(shell.layout().terrainSheet, false, '没有抽屉开着时侧滑：地貌选择条仍是收起的');
  eq(storage.get('geo-sandbox.panel.collapsed'), stored, '全程没有写存储');

  setWidth(wide); // 窗口变宽
  eq(shell.layout().mobile, false, '回到桌面布局');
  eq(document.documentElement.style.getPropertyValue('overscroll-behavior-x'), '', '回到桌面端后左右滑动返回照常');
});

// ---------------------------------------------------------------- 投影模式（第十轮批次 C 第 5 条）
check('投影模式：设置里多一档；打开后根字号放大到 1.45 倍并写上 data-projection="1"，关掉后恢复原来的字号', () => {
  const root = document.documentElement;
  eq(root.getAttribute('data-projection'), '0', '默认关');
  eq(root.style.getPropertyValue('--font-scale'), '1', '默认根字号系数 1');
  openSettings();
  choose('projection', 'on');
  eq(root.getAttribute('data-projection'), '1', '打开后写上投影标记');
  eq(root.style.getPropertyValue('--font-scale'), '1.45', '根字号系数 1.45');
  eq(ctx.theme.fontScale(), 1.45, '外壳读到的字号系数同步');
  eq(storage.get('geo-sandbox.settings.projection'), 'on', '写进存储');
  choose('fontSize', 'large');
  eq(root.style.getPropertyValue('--font-scale'), '1.45', '投影模式盖过字体大小档位');
  choose('projection', 'off');
  eq(root.getAttribute('data-projection'), '0', '关掉后标记去掉');
  eq(root.style.getPropertyValue('--font-scale'), '1.15', '回到字体大小档位（大）');
  choose('fontSize', 'medium');
  eq(root.style.getPropertyValue('--font-scale'), '1', '回到中档');
  closeSettings();

  const proj = parseVars('[data-projection="1"]');
  eq(proj['--bg'], '#000000', '投影模式黑底');
  eq(proj['--text'], '#ffffff', '投影模式白字');
  assert(proj['--sel-bg'] && proj['--run-bg'] && proj['--btn-primary-bg'], '投影模式下三套语义色也都有');
  assert(css.indexOf('[data-projection="1"]') > css.indexOf('[data-theme="dark"]'), '投影配色块写在深色块之后（两者同时存在时投影生效）');
});

// ---------------------------------------------------------------- 强调色语义分离（第十轮批次 C 第 6 条）
check('强调色语义分离：选中 / 运行中 / 主操作三套颜色互不相同；动画期间主操作条换成运行中，昼夜流转时时间轴按键换成运行中', () => {
  for (const [name, v] of [
    ['浅色', parseVars(':root')],
    ['深色', parseVars('[data-theme="dark"]')],
    ['投影', parseVars('[data-projection="1"]')],
  ]) {
    const sel = v['--sel-bg'];
    const run = v['--run-bg'];
    const pri = v['--btn-primary-bg'];
    assert(sel && run && pri, `${name}：三套颜色都定义了`);
    assert(new Set([sel, run, pri]).size === 3, `${name}：选中 ${sel} / 运行中 ${run} / 主操作 ${pri} 互不相同`);
  }
  assert(css.includes('.btn.is-running') && css.includes('.panel-actions.is-running .ctl-button button.btn.lvl-action'), '运行中有自己的样式规则');
  assert(css.includes('run-pulse'), '运行中带呼吸点动画');
  assert(/--btn-on-bg: var\(--sel-bg\)/.test(css), '选中态走「选中」这一套颜色');

  const actions = document.getElementById('panel').querySelector('.panel-actions');
  const timeBtn = document.getElementById('btn-time');
  if (shell.running().cycle) timeBtn.click(); // 前面的自测可能让昼夜流转开着：先停住
  eq(shell.running(), { stream: false, cycle: false, infiltrate: false }, '起点：都不在运行');
  ctx.beginStream();
  eq(shell.running().stream, true, '动画期间');
  eq(actions.classList.contains('is-running'), true, '主操作条带运行中类');
  eq(actions.getAttribute('data-running'), '1', 'data-running 为 1');
  ctx.endStream();
  eq(actions.classList.contains('is-running'), false, '动画结束后去掉');

  timeBtn.click();
  eq(shell.running().cycle, true, '昼夜流转开着');
  eq(timeBtn.classList.contains('is-running'), true, '时间轴按键带运行中类');
  timeBtn.click();
  eq(shell.running().cycle, false, '时刻停住');
  eq(timeBtn.classList.contains('is-running'), false, '暂停后去掉运行中类');
  flush(1);
});

// ---------------------------------------------------------------- 面板描边盒子（第十轮批次 C 第 7 条）
check('面板描边盒子减少：分组标题与复选框整行不再画边框，靠留白与字重分层', () => {
  const sec = /\.panel-section \{([^}]*)\}/.exec(css);
  assert(sec !== null, '找得到分组标题的规则');
  assert(/border: 0;/.test(sec[1]), '分组标题没有边框');
  assert(/background: transparent/.test(sec[1]), '分组标题不铺底色');
  assert(/margin: 16px 0 6px/.test(sec[1]), '分组标题上方留白 16px');
  assert(/font-weight: 600/.test(sec[1]), '收起时 600 字重');
  assert(/\.panel-group\.open > \.panel-section \{[^}]*font-weight: 700/.test(css), '展开时 700 字重');
  const cb = /\.ctl-checkbox label \{([^}]*)\}/.exec(css);
  assert(cb !== null && /border: 0;/.test(cb[1]), '复选框整行没有边框');
  // 可点击控件本身照旧保留边框（控件要有边界）
  const base = css.slice(css.indexOf('.btn,'), css.indexOf('}', css.indexOf('.btn,')));
  assert(base.includes('border: 1px solid var(--btn-line)'), '控件基座照旧有边框');
});

// ---------------------------------------------------------------- 顶栏视觉分级（第十轮批次 C 第 8 条）
check('顶栏视觉分级：主标签大一号加粗、地貌按钮小一号弱化；22px 缩略图已删除', () => {
  const tab = parseVars('.tab');
  const tb = parseVars('.terrain-btn');
  assert(parseFloat(tab['font-size']) > parseFloat(tb['font-size']), `主标签字号 ${tab['font-size']} 大于地貌按钮 ${tb['font-size']}`);
  eq(tab['font-weight'], '600', '主标签加粗');
  const topTb = parseVars('#topbar .terrain-btn');
  eq(topTb['color'], 'var(--top-muted)', '顶栏里的地貌按钮用弱化色');
  eq(topTb['background'], 'transparent', '顶栏里的地貌按钮不铺底色');
  assert(parseVars('#topbar .terrain-btn.on')['box-shadow'].includes('inset'), '地貌按钮选中时只描一圈边');
  assert(!css.includes('.terrain-thumb'), '模板里没有缩略图样式');
  const src = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  assert(!src.includes('drawThumb') && !src.includes('terrain-thumb') && !src.includes('THUMB'), '外壳里不再画缩略图');
  const btn = document.getElementById('terrain-buttons').children[0];
  eq(btn.textContent, '测试斜面', '地貌按钮只有文字');
  eq(btn.children.length, 0, '按钮里没有子元素（没有缩略图画布）');
});

// ---------------------------------------------------------------- 第十二轮
// 1 分享链接刷新不再回旧快照
check('分享链接：恢复后清掉地址栏片段；之后的调整记进本标签页的会话存档，再启动时按存档恢复（不回旧快照）', () => {
  const { stripShareHash } = shellMod;

  // 纯函数：地址栏带 #s=… 时清掉片段，只留路径与查询串
  locationStub.hash = '#s=abc';
  locationStub.search = '';
  eq(stripShareHash(locationStub, window.history), true, '清片段成功');
  eq(locationStub.hash, '', '地址栏片段清空');
  eq(locationStub.href, 'file:///dist/index.html', '地址栏只剩路径');
  locationStub.search = '?x=1';
  eq(stripShareHash(locationStub, window.history), true, '带查询串时也成功');
  eq(locationStub.href, 'file:///dist/index.html?x=1', '查询串留着，片段清空');
  locationStub.search = '';
  eq(stripShareHash({}, {}), false, '没有地址栏与历史时返回 false');
  eq(stripShareHash(locationStub, { replaceState() { throw new Error('denied'); } }), false, '改不了地址栏时返回 false');

  // 会话存档：写进去的是此刻的调整（与分享链接同一口径：不带塑造改动与侵蚀下切量）
  const tools = shell.schemeTools();
  setState({ terrain: { seed: 7788 } });
  flush(2);
  eq(tools.sessionSave(), true, '会话存档写入成功');
  const saved = tools.sessionLoad();
  eq(saved.state.terrain.seed, 7788, '存档里是此刻的调整');
  eq(saved.state.terrain.erosion, undefined, '存档不带侵蚀下切量');
  eq(saved.settings.quality, ctx.quality, '存档带当前设置');
  sessionStore.clear();
  eq(tools.sessionLoad(), null, '没有存档时读不到');
  sessionStore.set('geo-sandbox.share.session', '这不是 JSON');
  eq(tools.sessionLoad(), null, '坏存档读不出来');
  sessionStore.clear();

  // 真装一遍：带分享片段启动 → 恢复、片段清掉、存档写上；调整后触发 pagehide 补写；再不带片段启动 → 按存档恢复
  const payload = { app: 'geo-sandbox', version: 1, state: { terrain: { seed: 4242 } }, settings: null };
  const hash = `#s=${Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')}`;
  const boot = (h) => {
    const docEl = new El('html');
    const body = parseBody(bodyHtml);
    docEl.appendChild(body);
    const doc = {
      documentElement: docEl,
      body,
      title: '',
      _active: null,
      get activeElement() {
        return this._active || body;
      },
      createElement: (tag) => new El(tag),
      getElementById: (id) => docEl.querySelector(`#${id}`),
      addEventListener() {},
    };
    const prevDoc = globalThis.document;
    globalThis.document = doc;
    locationStub.hash = h;
    try {
      return mountShell(docEl.querySelector('#app'));
    } finally {
      globalThis.document = prevDoc;
    }
  };
  const s1 = boot(hash);
  eq(state.terrain.seed, 4242, '带片段启动：按链接恢复');
  eq(locationStub.hash, '', '恢复后地址栏片段清掉');
  eq(s1.linkSession().link, true, '这个标签页记成链接会话');
  assert(sessionStore.has('geo-sandbox.share.session'), '会话存档已写入');
  // 之后的调整：状态一变就按防抖排队，离开 / 刷新页面时补写
  setState({ terrain: { seed: 9090 } });
  eq(sessionStore.has('geo-sandbox.share.session'), true, '调整后存档还在（上一版）');
  fireWin('pagehide');
  const after = JSON.parse(sessionStore.get('geo-sandbox.share.session'));
  eq(after.state.terrain.seed, 9090, '刷新前补写的存档是之后的调整');
  const s2 = boot('');
  eq(state.terrain.seed, 9090, '不带片段再启动：保留的是之后的调整，不是链接里的旧快照 4242');
  eq(s2.linkSession().link, true, '按存档恢复的标签页仍是链接会话');
  eq(locationStub.hash, '', '地址栏没有片段');

  const src = readFileSync(resolve(here, '../src/shell/index.js'), 'utf8');
  const i = src.indexOf('applyLinked(link);');
  const j = src.indexOf('stripShareHash()', i);
  assert(i > 0 && j > i && j - i < 200, '链接恢复后立刻清掉地址栏片段');
  assert(src.includes('globalSection.sessionLoad()'), '启动时没有片段就按会话存档恢复');
  assert(src.includes("window.addEventListener('pagehide', saveSession)"), '离开 / 刷新页面时补写存档');

  // 收尾：清掉存档与片段，后续装的几个外壳不再跑
  sessionStore.clear();
  locationStub.hash = '';
  locationStub.href = `file://${locationStub.pathname}${locationStub.search}`;
  rafQ = [];
  timerQ = [];
  intervalQ = [];
});

// 3 按画质档降级的常驻开销（外壳这一侧：底部导航高度的测量粒度；溅落与悬停读数的断言在各自的自测里）
check('按画质档降级的常驻开销：默认档把底部导航高度的测量合并到每帧一次，精致档每次尺寸事件都量', () => {
  openSettings();
  choose('quality', 'default');
  closeSettings();
  eq(shell.perf().quality, 'default', '起点是默认档');
  const before = shell.perf().navSyncRuns;
  fireWin('resize');
  fireWin('resize');
  fireWin('resize');
  eq(shell.perf().navSyncRuns, before, '默认档：三次尺寸事件都排在下一帧，还没量');
  flush(1);
  eq(shell.perf().navSyncRuns, before + 1, '默认档：三次合并成一次测量');

  openSettings();
  choose('quality', 'fine');
  closeSettings();
  eq(shell.perf().quality, 'fine', '切到精致档');
  const fineBefore = shell.perf().navSyncRuns;
  fireWin('resize');
  fireWin('resize');
  fireWin('resize');
  eq(shell.perf().navSyncRuns, fineBefore + 3, '精致档：三次尺寸事件量三次');
  openSettings();
  choose('quality', 'default');
  closeSettings();
  eq(shell.perf().quality, 'default', '切回默认档');
});

check('按画质档降级的常驻开销：悬停读数默认档按间隔节流（到点补算），精致档每次指针事件都重算', () => {
  const canvas = document.getElementById('profile-canvas');
  const wait = (ms) => {
    const t0 = performance.now();
    while (performance.now() - t0 < ms);
  };
  openSettings();
  choose('quality', 'default');
  closeSettings();
  const a0 = shell.perf().hover;
  eq(a0.gapMs, 90, '默认档两次重算至少隔 90 毫秒');
  canvas.fire('pointermove', { clientX: 100, clientY: 100 });
  const a1 = shell.perf().hover;
  eq(a1.accepted, a0.accepted + 1, '第一次指针事件当场接受');
  canvas.fire('pointermove', { clientX: 110, clientY: 100 });
  canvas.fire('pointermove', { clientX: 120, clientY: 100 });
  const a2 = shell.perf().hover;
  eq(a2.accepted, a1.accepted, '默认档：紧接着的两次被节流挡下，不重算');
  eq(a2.skipped, a1.skipped + 2, '记下被挡下的次数');
  wait(110); // 间隔过了
  canvas.fire('pointermove', { clientX: 130, clientY: 100 });
  eq(shell.perf().hover.accepted, a1.accepted + 1, '间隔过了之后的新位置当场接受（排队中的补算被取消）');

  openSettings();
  choose('quality', 'fine');
  closeSettings();
  eq(shell.perf().hover.gapMs, 0, '精致档不限间隔');
  const f0 = shell.perf().hover.accepted;
  canvas.fire('pointermove', { clientX: 140, clientY: 100 });
  canvas.fire('pointermove', { clientX: 150, clientY: 100 });
  canvas.fire('pointermove', { clientX: 160, clientY: 100 });
  eq(shell.perf().hover.accepted, f0 + 3, '精致档：三次指针事件都重算');
  openSettings();
  choose('quality', 'default');
  closeSettings();
  eq(shell.perf().quality, 'default', '切回默认档');
});

// 4 手机端触摸目标
check('模板：手机端底部导航与地貌选择条里的按钮点击区域不小于 44×44', () => {
  const m = css.slice(css.indexOf('@media (max-width: 768px)'));
  for (const sel of ['#nav-main .tab', '#nav-actions .btn', '#terrain-sheet .terrain-btn, #terrain-sheet .plain']) {
    const r = new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`).exec(m);
    assert(r !== null, `窄屏规则里有 ${sel}`);
    assert(/min-height: 44px/.test(r[1]), `${sel} 的最小高度是 44px`);
    assert(/min-width: 44px/.test(r[1]), `${sel} 的最小宽度是 44px`);
  }
});

// 5 中等宽度（769–1024px）：地貌按钮收进弹层
check('中等宽度（769–1024px）：七个地貌按钮收进弹层，顶栏留「地貌」按钮，随机再造 / 地形塑造仍在顶栏', () => {
  const i = css.indexOf('@media (min-width: 769px) and (max-width: 1024px)');
  assert(i > 0, '有一段 769–1024px 的媒体查询');
  const m = css.slice(i, css.indexOf('@media (max-width: 768px)'));
  assert(/#btn-terrain-menu \{ display: inline-flex/.test(m), '「地貌」按钮在这一档显示');
  assert(/#terrain-sheet \{[^}]*position: fixed[^}]*top: var\(--top-h/.test(m), '弹层贴在顶栏下沿');
  assert(css.includes('#btn-terrain-menu { display: none; }'), '其余宽度不显示这个按钮');

  const app = document.getElementById('app');
  const topScroll = document.getElementById('top-scroll');
  const sheet = document.getElementById('terrain-sheet');
  const menu = document.getElementById('btn-terrain-menu');
  eq(shell.layout().compact, false, '桌面宽度不走弹层档');
  setWidth(1024);
  eq(shell.layout().compact, true, '1024 宽走弹层档');
  eq(shell.layout().mobile, false, '不是窄屏');
  eq(app.getAttribute('data-compact'), '1', '#app 带上弹层档标记');
  eq(sheet.children.map((c) => c.getAttribute('id')), ['terrain-buttons'], '七个地貌按钮收进弹层');
  eq(topScroll.children.map((c) => c.getAttribute('id')), ['main-tabs', 'btn-terrain-menu', 'btn-random', 'btn-shape'], '顶栏里是主标签、「地貌」、随机再造、地形塑造');
  eq(sheet.hidden, true, '弹层默认收起');
  const drawerBefore = shell.layout().panelDrawer;
  menu.click();
  eq(sheet.hidden, false, '点「地貌」弹出弹层');
  eq(menu.getAttribute('aria-expanded'), 'true', '「地貌」按钮带展开态');
  eq(shell.layout().panelDrawer, drawerBefore, '弹层档下参数面板不跟着收起');
  const landBtn = sheet.querySelector('.terrain-btn');
  sheet.fire('click', { target: landBtn });
  eq(sheet.hidden, true, '点弹层里的地貌按钮后弹层收起');
  menu.click();
  fireDoc('pointerdown', { target: document.getElementById('viewport'), clientX: 300, clientY: 300, button: 0, pointerId: 1 });
  fireDoc('pointerup', { clientX: 300, clientY: 300, pointerId: 1 });
  eq(sheet.hidden, true, '点弹层外的空位也收起');

  setWidth(1025);
  eq(shell.layout().compact, false, '1025 宽回到桌面端');
  eq(topScroll.children.map((c) => c.getAttribute('id')), ['main-tabs', 'terrain-buttons', 'btn-terrain-menu', 'btn-random', 'btn-shape'], '地貌按钮按原顺序回到顶栏');
  setWidth(769);
  eq(shell.layout().compact, true, '769 宽走弹层档');
  setWidth(768);
  eq(shell.layout().mobile, true, '768 宽走窄屏');
  eq(shell.layout().compact, false, '窄屏下不重复走弹层档');
  setWidth(1366);
  eq(shell.layout().mobile, false, '回到桌面端');
  eq(shell.layout().compact, false, '桌面端不走弹层档');
});

// 6 弹层焦点陷阱与设置页注释
check('首访引导：对话框开着时 Tab / Shift+Tab 只在卡内循环，焦点跑不到遮罩后面；关闭后不再拦截', () => {
  const guide = document.getElementById('guide');
  const close = document.getElementById('guide-close');
  const btn = document.getElementById('btn-guide');
  const outside = document.getElementById('btn-settings');
  btn.click();
  eq(guide.hidden, false, '说明卡打开');
  close.focus();
  assert(document.activeElement === close, '焦点在关闭按钮上');
  for (let k = 0; k < 3; k++) {
    fireWin('keydown', { key: 'Tab', shiftKey: false });
    assert(document.activeElement === close, `第 ${k + 1} 次 Tab 后焦点仍在卡内`);
  }
  for (let k = 0; k < 3; k++) {
    fireWin('keydown', { key: 'Tab', shiftKey: true });
    assert(document.activeElement === close, `第 ${k + 1} 次 Shift+Tab 后焦点仍在卡内`);
  }
  outside.focus();
  fireWin('keydown', { key: 'Tab' });
  assert(document.activeElement === close, '焦点在遮罩后面时 Tab 把它拉回卡内');
  outside.focus();
  fireWin('keydown', { key: 'Tab', shiftKey: true });
  assert(document.activeElement === close, '焦点在遮罩后面时 Shift+Tab 也把它拉回卡内');
  fireWin('keydown', { key: 'Escape' });
  eq(guide.hidden, true, 'Esc 关闭说明卡');
  outside.focus();
  fireWin('keydown', { key: 'Tab' });
  assert(document.activeElement === outside, '关闭后 Tab 不再被对话框拦截');
  document._active = null;
});

check('文档：设置页头注释写的是底部「关闭」按钮（按钮已改名）', () => {
  const src = readFileSync(resolve(here, '../src/shell/settings.js'), 'utf8');
  const head = src.slice(0, src.indexOf('import'));
  assert(head.includes('「关闭」'), '头注释写的是「关闭」');
  assert(!head.includes('「确认」'), '头注释里不再写「确认」');
});

// ---------------------------------------------------------------- 第十二轮 · 第二批
const { t: shellT } = await import('../src/shell/i18n.js');
const SESSION_STORE_KEY = 'geo-sandbox.share.session';

check('会话存档对所有标签页生效：直接打开的标签页调整后写进存档，再启动按存档恢复并提示「已恢复上次会话」', () => {
  const boot = (h) => {
    const docEl = new El('html');
    const body = parseBody(bodyHtml);
    docEl.appendChild(body);
    const doc = {
      documentElement: docEl,
      body,
      title: '',
      _active: null,
      get activeElement() {
        return this._active || body;
      },
      createElement: (tag) => new El(tag),
      getElementById: (id) => docEl.querySelector(`#${id}`),
      addEventListener() {},
    };
    const prevDoc = globalThis.document;
    globalThis.document = doc;
    locationStub.hash = h;
    try {
      return { shell: mountShell(docEl.querySelector('#app')), doc };
    } finally {
      globalThis.document = prevDoc;
    }
  };

  // 起点：没有存档、没有片段的普通标签页（不是分享链接打开的）
  sessionStore.clear();
  const seed0 = state.terrain.seed;
  const first = boot('');
  eq(first.shell.linkSession().link, false, '直接打开的标签页不是链接会话');
  assert(!sessionStore.has(SESSION_STORE_KEY), '首次打开还没有存档');
  assert(first.doc.getElementById('hint').textContent !== shellT('session.applied'), '首次打开不显示恢复提示');

  // 调整一个参数：防抖到点后存档写上（普通标签页也写）
  setState({ terrain: { seed: 31337 } });
  flushTimers();
  assert(sessionStore.has(SESSION_STORE_KEY), '调整后存档写上');
  eq(JSON.parse(sessionStore.get(SESSION_STORE_KEY)).state.terrain.seed, 31337, '存档里是此刻的调整');

  // 再调整一次，刷新 / 离开页面时补写
  setState({ terrain: { seed: 4242 } });
  fireWin('pagehide');
  eq(JSON.parse(sessionStore.get(SESSION_STORE_KEY)).state.terrain.seed, 4242, '刷新前补写的是最后一次调整');

  // 再启动：不带片段，按存档恢复，提示写中性的「已恢复上次会话」
  const second = boot('');
  eq(state.terrain.seed, 4242, '刷新后参数保留');
  eq(second.shell.linkSession().link, true, '按存档恢复的标签页记成会话');
  eq(second.doc.getElementById('hint').textContent, shellT('session.applied'), '提示文案是「已恢复上次会话」');

  // 对照：地址栏带分享片段时仍以片段为准，提示仍是分享链接那句
  const payload = { app: 'geo-sandbox', version: 1, state: { terrain: { seed: 5150 } }, settings: null };
  const third = boot(`#s=${Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')}`);
  eq(state.terrain.seed, 5150, '带片段启动按链接恢复');
  eq(third.doc.getElementById('hint').textContent, shellT('share.applied'), '带片段启动的提示仍是分享链接那句');
  eq(locationStub.hash, '', '恢复后地址栏片段清掉');

  const dict = readFileSync(resolve(here, '../src/shell/i18n.js'), 'utf8');
  const hits = dict.match(/'session\.applied': '[^']+'/g) || [];
  eq(hits.length, 3, 'session.applied 在三种语言里各有一条');
  assert(hits.some((h) => h.includes('已恢复上次会话')), '简体文案是「已恢复上次会话」');

  // 收尾：还原种子、清掉存档与片段，后续不再跑
  setState({ terrain: { seed: seed0 } });
  sessionStore.clear();
  locationStub.hash = '';
  locationStub.href = `file://${locationStub.pathname}${locationStub.search}`;
  rafQ = [];
  timerQ = [];
  intervalQ = [];
});

check('方位指向：透明底，不画底板与外框，只留方位圈、指针、东南西北与太阳标记；文字带表面色描边', () => {
  const csrc = readFileSync(resolve(here, '../src/shell/compass.js'), 'utf8');
  assert(!csrc.includes('roundRect'), '不再画圆角矩形外框');
  assert(!csrc.includes('legend-bg'), '不再取图例底色铺底板');
  assert(!/ctx\.fillRect|ctx\.fill\(\);\s*\n\s*ctx\.stroke\(\);/.test(csrc.slice(0, csrc.indexOf('// 方位圈'))), '方位圈之前不再有铺底与描边');
  assert(csrc.includes('ctx.clearRect(0, 0, W, H)'), '每帧先清空画布（透明底）');
  assert(csrc.includes('ctx.arc(CX, CY, R, 0, Math.PI * 2)'), '方位圈照旧');
  assert(csrc.includes("theme.get('bad')"), '北半边指针照旧用红色');
  assert(csrc.includes("theme.get('surface')") && csrc.includes('ctx.strokeText('), '东南西北带表面色描边（没有底板时文字仍看得清）');
  const c = parseVars('#compass');
  assert(!('background' in c), '画布没有铺底色');
  eq(c['pointer-events'], 'none', '方位指向照旧不拦指针事件');
});

check('配色与字体：强调色不再是 #1f6feb；面板底色、边框、分组标题、主操作、关键读数各有一套变量，三种主题都定义；3D / 2D 画布读的变量与第六轮的按钮基座原样保留；文字对比度达标', () => {
  assert(!/1f6feb/i.test(TPL), '模板里不再出现 #1f6feb');
  assert(!/@font-face|@import/.test(TPL), '不引入任何外部字体');
  const light = parseVars(':root');
  const dark = parseVars('[data-theme="dark"]');
  const proj = parseVars('[data-projection="1"]');
  const OLD_BLUES = new Set(['#1f6feb', '#1a5fd0', '#4c8dff', '#6ea8ff', '#9fd0ff', '#24405f', '#1d3a5c']);
  for (const [name, v] of [
    ['浅色', light],
    ['深色', dark],
    ['投影', proj],
  ]) {
    for (const key of ['--accent', '--panel-bg', '--title-ink', '--key-bg', '--key-line', '--key-ink']) {
      assert(v[key], `${name}：${key} 有定义`);
    }
    for (const key of ['--accent', '--btn-focus', '--btn-primary-bg', '--btn-primary-hover']) {
      assert(!OLD_BLUES.has(String(v[key]).toLowerCase()), `${name}：${key} 不再是原来的蓝色强调色（${v[key]}）`);
    }
  }
  // 字体：只用页面里已经内联的那一组系统字体
  assert(light['--font-ui'] && light['--font-ui'].includes('"PingFang SC"') && !/url\(/i.test(light['--font-ui']), '字体栈只列系统字体，不带任何地址');
  assert(/body \{[^}]*font-family: var\(--font-ui\)/.test(css), '正文字体走 --font-ui');
  // 层级体系：四档各自的字重与颜色变量
  for (const key of ['--w-title', '--w-action', '--w-key', '--w-label', '--w-note', '--track-title', '--track-key']) {
    assert(light[key], `字重 / 字距变量 ${key} 有定义`);
  }
  assert(/\.lvl-title,\s*\n\.panel-section,\s*\n\.set-title,\s*\n\.panel-subtitle \{[^}]*var\(--title-ink\)[^}]*var\(--w-title\)[^}]*var\(--track-title\)/.test(css), '分组标题走标题墨色 + 标题字重 + 标题字距');
  assert(/\.ctl-value \{[^}]*var\(--key-ink\)[^}]*var\(--w-key\)/.test(css) || /\.lvl-key,\s*\n\.ctl-value \{[^}]*var\(--key-ink\)[^}]*var\(--w-key\)/.test(css), '关键读数走读数墨色 + 读数字重');
  assert(/\.panel-section \{[^}]*color: var\(--title-ink\)/.test(css), '分组标题自己的规则也用标题墨色');
  // 3D / 2D 画布读的那几个变量原样不动（不改场景的纸面风格）
  for (const [key, lv, dv] of [
    ['--surface', '#ffffff', '#18202a'],
    ['--text', '#1f2933', '#e6edf3'],
    ['--muted', '#5f6b7a', '#9aa7b5'],
    ['--viewport', '#dfe9f3', '#0f1822'],
    ['--viewport-2', '#f6f8fa', '#0a0f15'],
    ['--grid', 'rgba(0, 0, 0, 0.08)', 'rgba(255, 255, 255, 0.1)'],
    ['--bad', '#c53030', '#f56565'],
    ['--good', '#2f855a', '#48bb78'],
    ['--warn', '#b7791f', '#ecc94b'],
  ]) {
    eq(light[key], lv, `浅色 ${key} 保持原值`);
    eq(dark[key], dv, `深色 ${key} 保持原值`);
  }
  // 第六轮定下的按钮外观与选中态原样保留
  for (const [key, lv, dv] of [
    ['--btn-bg', '#ffffff', '#1f2933'],
    ['--btn-line', '#6b7785', '#6b7d90'],
    ['--btn-ink', '#1f2933', '#e6edf3'],
    ['--btn-hover-bg', '#eef2f7', '#263241'],
    ['--btn-hover-line', '#9aa7b5', '#55657a'],
    ['--btn-active-bg', '#e2e8f0', '#2b3848'],
    ['--sel-bg', '#1f2933', '#e6edf3'],
    ['--sel-line', '#1f2933', '#e6edf3'],
    ['--sel-ink', '#ffffff', '#10151c'],
    ['--run-bg', '#2f855a', '#48bb78'],
    ['--run-ink', '#ffffff', '#0b1a12'],
  ]) {
    eq(light[key], lv, `浅色 ${key} 保持第六轮原值`);
    eq(dark[key], dv, `深色 ${key} 保持第六轮原值`);
  }

  // 文字对比度（WCAG 2.x 相对亮度）：主操作、分组标题、正文、次要说明、关键读数、选中态、运行中
  const lum = (hex) => {
    const n = parseInt(String(hex).slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const ratio = (a, b) => {
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const report = [];
  for (const [name, v] of [
    ['浅色', light],
    ['深色', dark],
    ['投影', proj],
  ]) {
    for (const [label, fg, bg] of [
      ['主操作', '--btn-primary-ink', '--btn-primary-bg'],
      ['分组标题', '--title-ink', '--panel-bg'],
      ['正文', '--text', '--panel-bg'],
      ['次要说明', '--muted', '--panel-bg'],
      ['关键读数', '--key-ink', '--key-bg'],
      ['选中态', '--sel-ink', '--sel-bg'],
      ['运行中', '--run-ink', '--run-bg'],
    ]) {
      const r = ratio(v[fg], v[bg]);
      report.push(`${name} ${label} ${v[fg]} / ${v[bg]} = ${r.toFixed(2)}`);
      assert(r >= 4.5, `${name} ${label}：对比度 ${r.toFixed(2)} 低于 4.5`);
    }
  }
  console.log(`     对比度：${report.join('；')}`);
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
console.log(failed ? 'SHELL SMOKE FAILED' : 'ALL PASS');
process.exit(failed ? 1 : 0);

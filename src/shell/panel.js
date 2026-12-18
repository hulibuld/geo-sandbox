// shell/panel.js —— 右侧参数面板控件。每次模块 onEnter 前外壳会自动 clear()（外壳固定的分组保留）。
// 面板结构：顶部一条收起 / 展开按钮，下面是若干可折叠分组；分组默认收起，展开状态按标题记在 localStorage。
import { t } from './i18n.js';

const OPEN_KEY = 'geo-sandbox.panel.open'; // 已展开的分组标题（JSON 数组）
const COLLAPSED_KEY = 'geo-sandbox.panel.collapsed'; // 面板整体是否收起（'1' / '0'）

// 面板整体收起 / 展开的宽度过渡时长（毫秒），与模板里 #panel 的 transition 时长一致
export const PANEL_ANIM_MS = 280;

function decimalsOf(step) {
  if (!(step > 0) || step >= 1) return 0;
  if (step >= 0.1) return 1;
  if (step >= 0.01) return 2;
  return 3;
}

function row(cls) {
  const el = document.createElement('div');
  el.className = `ctl ${cls}`;
  return el;
}

function readStore(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    // 写入失败（如 file:// 下被禁用）时静默回退：本次会话内仍然生效，只是不记住
  }
}

function loadOpen() {
  try {
    const list = JSON.parse(readStore(OPEN_KEY) || '[]');
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []);
  } catch (e) {
    return new Set();
  }
}

// 共用：把一个已挂载的 <canvas> 变成 { el, ctx2d, width, height, requestDraw(fn) } 句柄。
// fn(ctx, width, height) 在下一帧调用；画布已按 devicePixelRatio 缩放，width/height 为 CSS 像素，调用前会清空。
// 面板画布与主视区大画布共用这一份实现。返回 { handle, dpr, cancel }。
export function makeCanvasHandle(el, { height, width }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let raf = 0;
  let pending = null;
  const handle = {
    el,
    ctx2d: el.getContext('2d'),
    width: width || el.clientWidth || 288,
    height,
    requestDraw(fn) {
      pending = fn;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const f = pending;
        pending = null;
        if (!f || !el.isConnected) return;
        handle.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        handle.ctx2d.clearRect(0, 0, handle.width, height);
        f(handle.ctx2d, handle.width, height);
      });
    },
    // 画布尺寸刚被重设（内容被清空）时立刻补画一次：尺寸回调发生在浏览器绘制之前，
    // 只等下一帧的话，这一帧画布就是空的
    redrawNow() {
      const f = pending;
      if (!f || !el.isConnected) return;
      pending = null;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      handle.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      handle.ctx2d.clearRect(0, 0, handle.width, height);
      f(handle.ctx2d, handle.width, height);
    },
  };
  el.width = Math.max(1, Math.round(handle.width * dpr));
  el.height = Math.max(1, Math.round(height * dpr));
  return {
    handle,
    dpr,
    cancel() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      pending = null;
    },
  };
}

let uidSeq = 0;
function nextId(prefix) {
  uidSeq += 1;
  return `geo-${prefix}-${uidSeq}`;
}

export function createPanel(root) {
  let canvases = []; // { entry, host, pinned }
  const open = loadOpen(); // 已展开的分组标题
  let collapsed = readStore(COLLAPSED_KEY) === '1';
  let auto = false; // 设置页打开期间强制收起：不写存储，关闭后恢复原状
  let hideTimer = 0; // 收起动画结束后把内容从文档流里拿掉的定时器

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'panel-toggle';
  const arrow = document.createElement('span');
  arrow.className = 'panel-toggle-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  const labelEl = document.createElement('span');
  labelEl.className = 'panel-toggle-text';
  toggle.append(arrow, labelEl);
  toggle.addEventListener('click', () => api.setCollapsed(!collapsed));
  const content = document.createElement('div');
  content.className = 'panel-content';
  root.append(toggle, content);

  const pinned = []; // 外壳固定分组的包裹元素，永远排在最上面
  let body = null; // 当前分组的内容容器；不在分组里时直接挂到 content
  let bodyPinned = false;

  // 滑块拖动（指针按下到抬起）算一次交互：外壳据此在拖动期间暂停等高线 / 2D / 剖面的重算。
  // onInteract 由外壳挂在 api.onInteract 上；单个滑块自己的 onStart / onEnd 在同一对事件里回调。
  let drag = null; // { input, onStart, onEnd }
  function beginDrag(input, onStart, onEnd) {
    if (drag && drag.input === input) return;
    if (drag) endDrag();
    drag = { input, onEnd };
    if (api.onInteract) api.onInteract(true);
    if (onStart) onStart();
  }
  function endDrag() {
    if (!drag) return;
    const { onEnd } = drag;
    drag = null;
    if (onEnd) onEnd();
    if (api.onInteract) api.onInteract(false);
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  // 控件挂载点
  function mount() {
    return body || content;
  }

  function applyCollapsed() {
    const shown = auto || collapsed; // 设置页打开期间一律显示窄边
    root.classList.toggle('panel-collapsed', shown);
    toggle.setAttribute('aria-expanded', shown ? 'false' : 'true');
    const label = t(shown ? 'panel.expand' : 'panel.collapse');
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    labelEl.textContent = t(shown ? 'panel.expandText' : 'panel.collapseText');
    // 收起：宽度过渡先走完，再把内容从文档流里拿掉；展开：内容立刻回来，跟着宽度一起淡入
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = 0;
    }
    if (shown) {
      hideTimer = setTimeout(() => {
        hideTimer = 0;
        if (root.classList.contains('panel-collapsed')) content.hidden = true;
      }, PANEL_ANIM_MS);
    } else {
      content.hidden = false;
    }
    // 外壳据此把主操作条挪到画布上（收起期间主操作按钮仍然看得见）
    if (api.onCollapsedChange) api.onCollapsedChange(shown);
  }

  function saveOpen() {
    writeStore(OPEN_KEY, JSON.stringify([...open]));
  }

  const api = {
    el: root,

    // 外壳挂在这里：滑块拖动开始 / 结束（true / false）
    onInteract: null,

    // 清空面板（外壳在每次 onEnter 前调用）：只清模块自己的内容，外壳固定分组保留
    clear() {
      // 焦点还在被清掉的控件里时先挪到面板收起按钮，避免焦点丢到 body
      const active = typeof document !== 'undefined' ? document.activeElement : null;
      if (active && typeof content.contains === 'function' && content.contains(active) && typeof toggle.focus === 'function') toggle.focus();
      for (const c of canvases) if (!c.pinned) c.entry.cancel();
      canvases = canvases.filter((c) => c.pinned);
      for (const child of [...content.children]) {
        if (pinned.includes(child)) continue;
        child.remove();
      }
      body = null;
      bodyPinned = false;
    },

    // 分组标题：默认收起，点标题展开 / 收起；展开状态按标题记在 localStorage。
    // opts.pinned 为 true 时是外壳固定分组：clear() 不清它，并且永远排在最上面；
    // opts.key 是记展开状态用的键，省略时用标题（标题随语言变时用它保持状态）。
    // 返回 { title, el, body, isOpen(), setTitle(next), clear() }。
    section(title, { pinned: isPinned = false, key } = {}) {
      const text = String(title);
      const storeKey = key == null ? text : String(key);
      const wrap = document.createElement('section');
      wrap.className = 'panel-group';
      const head = document.createElement('button');
      head.type = 'button';
      head.className = 'panel-section';
      const label = document.createElement('span');
      label.className = 'panel-section-text';
      label.textContent = text;
      const mark = document.createElement('span');
      mark.className = 'panel-section-mark';
      mark.setAttribute('aria-hidden', 'true');
      head.append(label, mark);
      const inner = document.createElement('div');
      inner.className = 'panel-group-body';
      inner.id = nextId('section');
      head.setAttribute('aria-controls', inner.id);
      wrap.append(head, inner);

      let isOpen = open.has(storeKey);
      const listeners = []; // 展开 / 收起状态变了要通知的回调（入口按键靠它同步选中态）
      const apply = () => {
        wrap.classList.toggle('open', isOpen);
        inner.hidden = !isOpen;
        head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        for (const fn of listeners) fn(isOpen);
      };
      // 展开 / 收起：点标题与外部调用（setOpen）走同一条路，状态变了才写存储、才通知
      const setOpen = (next) => {
        const on = !!next;
        if (on === isOpen) return;
        isOpen = on;
        if (isOpen) open.add(storeKey);
        else open.delete(storeKey);
        saveOpen();
        apply();
      };
      head.addEventListener('click', () => setOpen(!isOpen));
      apply();

      if (isPinned) {
        const first = [...content.children].find((c) => !pinned.includes(c));
        if (first) content.insertBefore(wrap, first);
        else content.appendChild(wrap);
        pinned.push(wrap);
      } else {
        content.appendChild(wrap);
      }
      body = inner;
      bodyPinned = isPinned;

      return {
        title: text,
        el: wrap,
        body: inner,
        isOpen: () => isOpen,
        setOpen,
        // 展开 / 收起状态变了各调一次；登记时先按当前状态调一次
        onOpenChange(fn) {
          listeners.push(fn);
          fn(isOpen);
        },
        setTitle(next) {
          label.textContent = String(next);
        },
        // 清空这个分组里的内容（外壳固定分组换语言时重建控件用）
        clear() {
          for (const c of canvases) if (c.host === inner) c.entry.cancel();
          canvases = canvases.filter((c) => c.host !== inner);
          inner.textContent = '';
        },
      };
    },

    // 在指定分组里创建控件：期间新增的控件都挂到这个分组的内容容器，结束后恢复原来的挂载点
    inSection(handle, fn) {
      const prevBody = body;
      const prevPinned = bodyPinned;
      body = handle.body;
      bodyPinned = pinned.includes(handle.el);
      try {
        fn();
      } finally {
        body = prevBody;
        bodyPinned = prevPinned;
      }
    },

    // 摘掉一个分组（进入某模式时才出现的分组用）：从面板里移除，固定分组名单、画布与挂载点一并清掉
    removeSection(handle) {
      if (!handle || !handle.el) return false;
      const i = pinned.indexOf(handle.el);
      if (i >= 0) pinned.splice(i, 1);
      for (const c of canvases) if (c.host === handle.body) c.entry.cancel();
      canvases = canvases.filter((c) => c.host !== handle.body);
      if (body === handle.body) {
        body = null;
        bodyPinned = false;
      }
      handle.el.remove();
      return true;
    },

    // 面板整体收起 / 展开：收起后只在最右侧留一条可点开的窄边；状态记在 localStorage。
    // persist 为 false 时只在本轮会话内生效、不写存储（窄屏下抽屉的收起 / 展开用，免得把窄屏的默认收起带到桌面端）。
    setCollapsed(on, { persist = true } = {}) {
      collapsed = !!on;
      if (persist) writeStore(COLLAPSED_KEY, collapsed ? '1' : '0');
      applyCollapsed();
    },
    isCollapsed: () => collapsed,
    // 现在是不是显示成窄边（手动收起，或设置页打开期间自动收起）
    isShownCollapsed: () => auto || collapsed,
    // 外壳挂在这里：面板显示成窄边 / 恢复展开时各调一次（true / false）
    onCollapsedChange: null,

    // 设置页打开期间的自动收起 / 恢复：不写存储，关闭设置页后回到打开之前的状态
    setAutoCollapsed(on) {
      auto = !!on;
      applyCollapsed();
    },
    isAutoCollapsed: () => auto,

    // 语言切换后重写收起按钮的提示文字
    refreshText() {
      applyCollapsed();
    },

    // 滑块：onInput(value: number)。onStart / onEnd 在一次拖动（指针按下到抬起）的首尾各调一次。
    // disabled 为真时滑块置灰不可拖；format 给了就用它写数值文字（默认是「数值 + 单位」）。
    // 返回 { set(v), setDisabled(v) }：set 只改滑块位置与数值文字，不触发 onInput。
    slider({ label, min, max, step, value, unit, onInput, onStart, onEnd, disabled = false, format }) {
      const el = row('ctl-slider');
      const head = document.createElement('div');
      head.className = 'ctl-head';
      const name = document.createElement('label');
      name.className = 'ctl-label';
      name.textContent = label;
      const val = document.createElement('span');
      val.className = 'ctl-value';
      head.append(name, val);
      const input = document.createElement('input');
      input.type = 'range';
      input.id = nextId('slider');
      name.htmlFor = input.id;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step == null ? 1 : step);
      input.value = String(value);
      input.disabled = !!disabled;
      const dec = decimalsOf(step);
      const show = (v) => {
        const text = format ? format(Number(v)) : `${Number(v).toFixed(dec)}${unit ? ` ${unit}` : ''}`;
        val.textContent = text;
        input.setAttribute('aria-valuetext', text);
      };
      show(value);
      input.addEventListener('input', () => {
        const v = Number(input.value);
        show(v);
        if (onInput) onInput(v);
      });
      input.addEventListener('pointerdown', () => beginDrag(input, onStart, onEnd));
      input.addEventListener('change', endDrag);
      input.addEventListener('blur', endDrag);
      el.append(head, input);
      mount().appendChild(el);
      return {
        set(v) {
          input.value = String(v);
          show(Number(input.value));
        },
        setDisabled(v) {
          input.disabled = !!v;
        },
      };
    },

    // 下拉：onChange(value)。返回 { set(v) }：只改选中项，不触发 onChange。
    select({ label, options, value, onChange }) {
      const el = row('ctl-select');
      const name = document.createElement('label');
      name.className = 'ctl-label';
      name.textContent = label;
      const sel = document.createElement('select');
      sel.id = nextId('select');
      name.htmlFor = sel.id;
      for (const o of options || []) {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        sel.appendChild(opt);
      }
      sel.value = value;
      sel.addEventListener('change', () => {
        if (onChange) onChange(sel.value);
      });
      el.append(name, sel);
      mount().appendChild(el);
      return {
        set(v) {
          sel.value = String(v);
        },
      };
    },

    // 复选框：onChange(checked: boolean)。整行是一个可点击的开关按钮，勾选时整行换成选中态（.on）。
    // 返回 { set(v) }：只改勾选状态，不触发 onChange。
    checkbox({ label, value, onChange }) {
      const el = row('ctl-checkbox');
      const wrap = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = !!value;
      const sync = () => el.classList.toggle('on', input.checked);
      input.addEventListener('change', () => {
        sync();
        if (onChange) onChange(input.checked);
      });
      const text = document.createElement('span');
      text.textContent = label;
      wrap.append(input, text);
      el.appendChild(wrap);
      mount().appendChild(el);
      sync();
      return {
        set(v) {
          input.checked = !!v;
          sync();
        },
      };
    },

    // 单行文本输入框：onInput(text)。返回 { set(v), get() }，get() 返回当前输入的字符串。
    input({ label, value, placeholder, onInput }) {
      const el = row('ctl-input');
      const name = document.createElement('label');
      name.className = 'ctl-label';
      name.textContent = label;
      const field = document.createElement('input');
      field.type = 'text';
      field.id = nextId('input');
      name.htmlFor = field.id;
      field.value = value == null ? '' : String(value);
      if (placeholder != null) field.placeholder = String(placeholder);
      field.addEventListener('input', () => {
        if (onInput) onInput(field.value);
      });
      el.append(name, field);
      mount().appendChild(el);
      return {
        set(v) {
          field.value = v == null ? '' : String(v);
        },
        get() {
          return field.value;
        },
      };
    },

    // 按钮：onClick(btn)；onPress / onRelease 在指针按下与抬起（或移出、取消）时各调一次，长按用
    // 外观走模板里的控件基座（.btn）；挂在主操作条里的按钮由样式给主操作档；
    // primary 为 true 时是本面板的主操作，走主操作档（.lvl-action）。
    // 返回按钮元素本身（需要改文字、加状态类时用，例如「随机再造」的二次确认）。
    button({ label, onClick, onPress, onRelease, primary = false }) {
      const el = row('ctl-button');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = primary ? 'btn lvl-action' : 'btn';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        if (onClick) onClick(btn);
      });
      let pressed = false;
      btn.addEventListener('pointerdown', () => {
        pressed = true;
        if (onPress) onPress();
      });
      const release = () => {
        if (!pressed) return;
        pressed = false;
        if (onRelease) onRelease();
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
      el.appendChild(btn);
      mount().appendChild(el);
      return btn;
    },

    // 说明文字（HTML 由模块自己提供，按可信内容插入）
    text(html) {
      const el = row('ctl-text');
      el.innerHTML = html;
      mount().appendChild(el);
    },

    // 分组里的小标题：走标题档（与分组标题同一档字重与颜色），排在分组内容里
    subtitle(text) {
      const el = document.createElement('div');
      el.className = 'panel-subtitle';
      el.textContent = String(text);
      mount().appendChild(el);
    },

    // 只读读数：返回 { set(v) }
    readout({ label, value }) {
      const el = row('ctl-readout');
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', String(label));
      const name = document.createElement('span');
      name.className = 'ctl-label';
      name.textContent = label;
      const val = document.createElement('span');
      val.className = 'ctl-value';
      val.textContent = value == null ? '' : String(value);
      el.append(name, val);
      mount().appendChild(el);
      return {
        set(v) {
          val.textContent = v == null ? '' : String(v);
        },
      };
    },

    // 自写图表画布：返回 { el, ctx2d, width, height, requestDraw(fn) }
    // fn(ctx, width, height) 在下一帧调用；画布已按 devicePixelRatio 缩放，width/height 为 CSS 像素，调用前会清空。
    canvas({ height, width, label }) {
      const el = document.createElement('canvas');
      el.className = 'panel-canvas';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', label ? String(label) : t('aria.chart'));
      el.style.height = `${height}px`;
      el.style.width = width ? `${width}px` : '100%';
      mount().appendChild(el);
      const entry = makeCanvasHandle(el, { height, width });
      canvases.push({ entry, host: body, pinned: bodyPinned });
      return entry.handle;
    },
  };

  applyCollapsed();
  return api;
}

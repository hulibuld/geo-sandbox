// shell/settings.js —— 设置页：语言 / 外观 / 色觉辅助 / 字体大小 / 画质 / 视图 / 帧率显示 / 投影模式。
// 交互：每一项一行，项目名下面直接摆出该选项的分段按钮（全部选项可见，选中项实底反白）→ 点一下立即生效 → 底部「关闭」按钮关掉设置页。
// 八项存 localStorage；读写失败静默回退默认值，不报错。
import { setLocale, t } from './i18n.js';
import { QUALITY } from './render/atmosphere.js';

const STORE_PREFIX = 'geo-sandbox.settings.';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// 设置页滑入 / 滑出的过渡时长（毫秒），与模板里 #settings 的 transition 时长一致
export const SETTINGS_ANIM_MS = 300;

// 字体大小档位对应的根字号缩放系数
export const FONT_SCALE = { small: 0.9, medium: 1, large: 1.15 };
// 投影模式：字号再放大一档并换成高对比配色（适合投到大屏上）；开着时盖过字体大小档位
export const PROJECTION_SCALE = 1.45;

// 当前生效的根字号缩放系数：投影模式开着就用投影档，否则按字体大小档位
export function fontScaleOf(state) {
  return state.projection === 'on' ? PROJECTION_SCALE : FONT_SCALE[state.fontSize];
}

const DEFAULTS = {
  locale: 'zh-CN',
  appearance: 'system',
  colorblind: 'on',
  fontSize: 'medium',
  quality: 'default',
  view: '3d',
  fps: 'off',
  projection: 'off',
};

const ITEMS = [
  { key: 'locale', options: ['zh-CN', 'zh-TW', 'en-US'] },
  { key: 'appearance', options: ['light', 'dark', 'system'] },
  { key: 'colorblind', options: ['on', 'off'] },
  { key: 'fontSize', options: ['small', 'medium', 'large'] },
  { key: 'quality', options: ['default', 'fine'] },
  { key: 'view', options: ['3d', '2d'] },
  { key: 'fps', options: ['on', 'off'] },
  { key: 'projection', options: ['off', 'on'] },
];

// 八项的键名，顺序与设置页一致
export const SETTINGS_KEYS = ITEMS.map((item) => item.key);

// 最近一次 createSettings 的实例
let latest = null;

function readItem(item) {
  try {
    const v = window.localStorage.getItem(STORE_PREFIX + item.key);
    return item.options.includes(v) ? v : DEFAULTS[item.key];
  } catch (e) {
    return DEFAULTS[item.key];
  }
}

function writeItem(key, value) {
  try {
    window.localStorage.setItem(STORE_PREFIX + key, value);
  } catch (e) {
    // 写入失败（如 file:// 下被禁用）时静默回退：本次会话内仍然生效，只是不记住
  }
}

// createSettings({ panelEl, buttonEl, onChange })：panelEl 是盖在右侧参数面板位置的设置页容器。
// onChange(key)：某一项被选中后调用，key ∈ locale / appearance / fontSize / quality / view / fps。
export function createSettings({ panelEl, buttonEl, onChange }) {
  const state = {};
  for (const item of ITEMS) state[item.key] = readItem(item);

  // 内容挂在内层容器里：外框负责宽度过渡，内层负责从右侧平移回原位
  const inner = document.createElement('div');
  inner.className = 'set-inner';
  panelEl.appendChild(inner);
  let hideTimer = 0; // 滑出动画结束后真正隐藏的定时器

  const mql = typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;
  let open = false;

  function resolvedTheme() {
    if (state.appearance !== 'system') return state.appearance;
    return mql && mql.matches ? 'dark' : 'light';
  }

  function applyDom() {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme());
    root.setAttribute('lang', state.locale);
    root.setAttribute('data-projection', state.projection === 'on' ? '1' : '0');
    root.style.setProperty('--font-scale', String(fontScaleOf(state)));
  }

  // 键盘操作后重建界面时把焦点还回同一个选项（或底部关闭按钮）
  let focusAfterRender = null;

  function set(key, value, persist = true) {
    if (state[key] === value) return;
    state[key] = value;
    if (persist) writeItem(key, value);
    if (key === 'locale') setLocale(value);
    applyDom();
    focusAfterRender = { key, value };
    render();
    if (onChange) onChange(key);
  }

  function focusTarget() {
    if (!focusAfterRender) return;
    const { key, value } = focusAfterRender;
    focusAfterRender = null;
    const btn = inner.querySelector(`.set-row[data-key="${key}"] .set-opt[data-value="${value}"]`);
    if (btn && typeof btn.focus === 'function') btn.focus();
  }

  function render() {
    if (!open) return; // 关闭期间不重建：内容留到滑出动画结束再清空
    inner.textContent = '';
    const title = document.createElement('h2');
    title.className = 'set-title';
    title.textContent = t('settings.title');
    inner.appendChild(title);

    for (const item of ITEMS) {
      const row = document.createElement('div');
      row.className = 'set-row';
      row.dataset.key = item.key;

      const name = document.createElement('span');
      name.className = 'set-name';
      name.textContent = t(`settings.${item.key}`);

      // 分段按钮：这一项的全部选项直接摆在界面上，每个选项都是一个看得出来的按钮；
      // 选中项实底反白（.on + aria-checked），点一下立即生效
      const seg = document.createElement('div');
      seg.className = 'set-seg';
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-label', t(`settings.${item.key}`));
      const opts = item.options;
      for (const opt of opts) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn set-opt';
        btn.dataset.value = opt;
        btn.setAttribute('role', 'radio');
        const on = state[item.key] === opt;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
        // 单选组用游标焦点：只有选中项进 Tab 序列，方向键在组内移动并选中
        btn.tabIndex = on ? 0 : -1;
        btn.textContent = t(`settings.${item.key}.${opt}`);
        btn.addEventListener('click', () => set(item.key, opt));
        btn.addEventListener('keydown', (ev) => {
          const cur = opts.indexOf(state[item.key]);
          let next = -1;
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (cur + 1) % opts.length;
          else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (cur - 1 + opts.length) % opts.length;
          else if (ev.key === 'Home') next = 0;
          else if (ev.key === 'End') next = opts.length - 1;
          if (next < 0) return;
          ev.preventDefault();
          set(item.key, opts[next]);
        });
        seg.appendChild(btn);
      }
      row.append(name, seg);
      inner.appendChild(row);

      if (item.key === 'colorblind') {
        const note = document.createElement('p');
        note.className = 'set-note';
        note.textContent = t('settings.colorblind.note');
        inner.appendChild(note);
      }

      if (item.key === 'quality') {
        const note = document.createElement('p');
        note.className = 'set-note';
        // 像素比上限按画质两档的实际取值填，档位改了文案跟着变
        note.textContent = t('settings.quality.note')
          .replace('{default}', String(QUALITY.default.pixelRatioMax))
          .replace('{fine}', String(QUALITY.fine.pixelRatioMax));
        inner.appendChild(note);
      }

      if (item.key === 'projection') {
        const note = document.createElement('p');
        note.className = 'set-note';
        note.textContent = t('settings.projection.note').replace('{scale}', String(PROJECTION_SCALE));
        inner.appendChild(note);
      }
    }

    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'btn set-confirm';
    confirm.textContent = t('settings.confirm');
    confirm.addEventListener('click', () => api.close());
    inner.appendChild(confirm);
    focusTarget();
  }

  const api = {
    state,
    // 程序化写入：值不在该项的选项里时忽略并返回 false；生效过程与点选完全一样（写存储、刷新界面、回调 onChange）。
    // persist 为 false 时只在本轮会话内生效、不写存储（外壳的自动降档用，避免覆盖用户自己选的值）
    set(key, value, persist = true) {
      const item = ITEMS.find((i) => i.key === key);
      if (!item || !item.options.includes(value)) return false;
      set(key, value, persist);
      return true;
    },
    // 打开：先显示外框（宽度停在窄边宽度、内容停在最右侧），下一帧再加上 open 类，过渡才会从右侧滑入
    open() {
      if (open) return;
      open = true;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = 0;
      }
      panelEl.hidden = false;
      panelEl.classList.remove('open');
      buttonEl.setAttribute('aria-expanded', 'true');
      render();
      // 打开后把焦点移进设置页：键盘用户可以直接操作选项，Esc 关闭
      const first = inner.querySelector('.set-opt[aria-checked="true"]') || inner.querySelector('button');
      if (first && typeof first.focus === 'function') first.focus();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (open) panelEl.classList.add('open');
        }),
      );
    },
    // 关闭：先去掉 open 类让内容滑回右侧，过渡结束后再真正隐藏并清空
    close() {
      if (!open) return;
      open = false;
      buttonEl.setAttribute('aria-expanded', 'false');
      panelEl.classList.remove('open');
      // 焦点还给打开设置页的按钮
      if (buttonEl && typeof buttonEl.focus === 'function') buttonEl.focus();
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        hideTimer = 0;
        if (open) return;
        panelEl.hidden = true;
        inner.textContent = '';
      }, SETTINGS_ANIM_MS);
    },
    isOpen: () => open,
    render,
  };

  buttonEl.addEventListener('click', () => (open ? api.close() : api.open()));

  // Esc 关闭设置页（焦点在设置页内时）
  panelEl.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && open) {
      ev.preventDefault();
      ev.stopPropagation();
      api.close();
    }
  });

  // 「跟随系统」：系统深浅色变化时实时跟随
  if (mql) {
    const onSystem = () => {
      if (state.appearance !== 'system') return;
      applyDom();
      if (onChange) onChange('appearance');
    };
    if (typeof mql.addEventListener === 'function') mql.addEventListener('change', onSystem);
    else if (typeof mql.addListener === 'function') mql.addListener(onSystem);
  }

  setLocale(state.locale);
  applyDom();
  latest = api;
  return api;
}

// settingsSnapshot()：八项设置的当前值（外壳的方案库存档用）；还没有实例时给默认值
export function settingsSnapshot() {
  const out = {};
  for (const key of SETTINGS_KEYS) out[key] = latest ? latest.state[key] : DEFAULTS[key];
  return out;
}

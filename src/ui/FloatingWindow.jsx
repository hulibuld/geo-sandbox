// src/ui/FloatingWindow.jsx —— 可拖拽 / 折叠 / 关闭 / 置顶 / 边缘吸附的测绘悬浮窗外壳。
import { useRef } from 'preact/hooks';
import { useWindows, useLocaleTick } from '../store/hooks.js';
import {
  WINDOW_DEFS, closeWindow, toggleCollapse, bringToFront, setWindowPos,
} from '../store/windowStore.js';
import { t } from '../i18n/index.js';

export default function FloatingWindow({ id, children }) {
  useLocaleTick();
  const wins = useWindows();
  const win = wins[id];
  const drag = useRef(null);
  if (!win || !win.open) return null;
  const def = WINDOW_DEFS[id];

  const onDown = (e) => {
    if (e.target.closest('button')) return;
    bringToFront(id);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: win.x, oy: win.y };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    setWindowPos(id, d.ox + (e.clientX - d.sx), d.oy + (e.clientY - d.sy));
  };
  const onUp = (e) => {
    drag.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
  };

  return (
    <section
      class={`float-win${win.collapsed ? ' is-collapsed' : ''}`}
      data-win={id}
      style={{ left: `${win.x}px`, top: `${win.y}px`, width: `${def.w}px`, zIndex: win.z }}
      role="dialog"
      aria-label={t(def.key)}
    >
      <header
        class="float-head"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <h3>{t(def.key)}</h3>
        <div class="float-actions">
          <button
            type="button"
            class="icon-btn"
            title={t('win.collapse')}
            aria-label={t('win.collapse')}
            aria-expanded={!win.collapsed}
            onClick={() => toggleCollapse(id)}
          >
            {win.collapsed ? '▢' : '—'}
          </button>
          <button
            type="button"
            class="icon-btn"
            title={t('win.close')}
            aria-label={t('win.close')}
            onClick={() => closeWindow(id)}
          >
            ×
          </button>
        </div>
      </header>
      {!win.collapsed && (
        <div class="float-body" style={{ maxHeight: `${Math.max(120, def.h - 34)}px` }}>
          {children}
        </div>
      )}
    </section>
  );
}

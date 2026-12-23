// src/ui/FloatingWindow.jsx —— 右侧滑出侧栏容器：常驻 DOM，以 is-open 切换双向缓进缓出，互斥显隐、标题栏与关闭按钮。
import { useWindows, useLocaleTick } from '../store/hooks.js';
import { WINDOW_DEFS, closeWindow } from '../store/windowStore.js';
import { t } from '../i18n/index.js';
import Icon from './icons.jsx';

export default function FloatingWindow({ id, children }) {
  useLocaleTick();
  const wins = useWindows();
  const win = wins[id];
  const open = !!(win && win.open);
  const def = WINDOW_DEFS[id];
  return (
    <aside
      class={`side-panel${id === 'mapprofile' ? ' is-mapprofile' : ''}${open ? ' is-open' : ''}`}
      data-panel={id}
      style={{ width: `${def.w}px` }}
      role="dialog"
      aria-label={t(def.key)}
      aria-hidden={open ? 'false' : 'true'}
    >
      <header class="side-head">
        <h3>{t(def.key)}</h3>
        <button
          type="button"
          class="icon-btn"
          title={t('win.close')}
          aria-label={t('win.close')}
          onClick={() => closeWindow(id)}
        >
          <Icon name="close" size={14} />
        </button>
      </header>
      <div class="side-body">{children}</div>
    </aside>
  );
}

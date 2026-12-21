// src/ui/RightToolRail.jsx —— 右侧 GIS 停靠栏：收起时只有图标，展开后每个按键带名称与一句说明；顶部按键切换两种形态。
import { useStore, useWindows, useLocaleTick } from '../store/hooks.js';
import { toggleWindow } from '../store/windowStore.js';
import { setRailExpanded } from '../store/viewActions.js';
import { t } from '../i18n/index.js';
import Icon from './icons.jsx';

const TOOLS = [
  ['inspector', 'rail.settings', 'rail.inspector.d', 'settings'],
  ['mapprofile', 'rail.mapprofile', 'rail.mapprofile.d', 'mapprofile'],
  ['threshold', 'rail.threshold', 'rail.threshold.d', 'threshold'],
  ['borehole', 'rail.borehole', 'rail.borehole.d', 'borehole'],
  ['compare', 'rail.compare', 'rail.compare.d', 'compare'],
];

export default function RightToolRail() {
  const s = useStore();
  const wins = useWindows();
  useLocaleTick();
  const open = !!s.railExpanded;
  const toggleLabel = open ? t('rail.collapse') : t('rail.expand');
  return (
    <nav class={`right-rail${open ? ' is-open' : ''}`} aria-label={t('rail.label')}>
      <button
        type="button"
        class={`rail-btn rail-toggle${open ? ' is-open' : ''}`}
        data-tip={open ? undefined : toggleLabel}
        aria-label={toggleLabel}
        aria-expanded={open}
        onClick={() => setRailExpanded(!open)}
      >
        <Icon name={open ? 'railCollapse' : 'railExpand'} size={17} />
        {open && <span class="rail-text"><strong>{toggleLabel}</strong></span>}
      </button>
      <span class="rail-sep" aria-hidden="true" />
      {TOOLS.map(([id, key, descKey, icon]) => {
        const on = !!(wins[id] && wins[id].open);
        return (
          <button
            key={id}
            type="button"
            class={`rail-btn${on ? ' is-on' : ''}${open ? ' is-open' : ''}`}
            data-tip={open ? undefined : t(key)}
            aria-label={t(key)}
            aria-pressed={on}
            onClick={() => toggleWindow(id)}
          >
            <Icon name={icon} size={19} />
            {open && (
              <span class="rail-text">
                <strong>{t(key)}</strong>
                <small>{t(descKey)}</small>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

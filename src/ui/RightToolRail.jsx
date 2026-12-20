// src/ui/RightToolRail.jsx —— 右侧 52px 竖向 GIS 停靠栏：8 个高频测绘工具一键直达。
import { useStore, useWindows, useLocaleTick } from '../store/hooks.js';
import { toggleWindow } from '../store/windowStore.js';
import { t } from '../i18n/index.js';
import * as act from '../store/geoActions.js';

const WIN_IDS = ['inspector', 'mapprofile', 'threshold', 'borehole', 'compare'];
const ITEMS = [
  ['inspector', 'rail.settings', '⚙'],
  ['mapprofile', 'rail.mapprofile', '▤'],
  ['threshold', 'rail.threshold', '⚠'],
  ['borehole', 'rail.borehole', '⌖'],
  ['measure', 'rail.measure', '⟷'],
  ['compare', 'rail.compare', '⇄'],
  ['misconceptions', 'rail.qa', '?'],
  ['citations', 'rail.citations', '§'],
];

export default function RightToolRail() {
  const s = useStore();
  const wins = useWindows();
  useLocaleTick();
  return (
    <nav class="right-rail" aria-label={t('rail.label')}>
      {ITEMS.map(([id, key, icon]) => {
        const isWin = WIN_IDS.includes(id);
        const on = id === 'measure' ? !!s.measureMode : isWin ? !!(wins[id] && wins[id].open) : false;
        return (
          <button
            key={id}
            type="button"
            class={`rail-btn${on ? ' is-on' : ''}`}
            title={t(key)}
            aria-label={t(key)}
            aria-pressed={isWin || id === 'measure' ? !!on : undefined}
            onClick={() => {
              if (isWin) toggleWindow(id);
              else if (id === 'measure') act.toggleMeasure();
              else act.openModal(id);
            }}
          >
            <span aria-hidden="true">{icon}</span>
          </button>
        );
      })}
    </nav>
  );
}

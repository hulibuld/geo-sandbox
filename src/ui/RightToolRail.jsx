// src/ui/RightToolRail.jsx —— 右侧 52px 竖向 GIS 停靠栏：线性图标、激活指示条与自绘提示。
import { Fragment } from 'preact';
import { useStore, useWindows, useLocaleTick } from '../store/hooks.js';
import { toggleWindow } from '../store/windowStore.js';
import { t } from '../i18n/index.js';
import * as act from '../store/geoActions.js';
import Icon from './icons.jsx';

const WIN_IDS = ['inspector', 'mapprofile', 'threshold', 'borehole', 'compare'];
const GROUPS = [
  [
    ['inspector', 'rail.settings', 'settings'],
    ['mapprofile', 'rail.mapprofile', 'mapprofile'],
    ['threshold', 'rail.threshold', 'threshold'],
    ['borehole', 'rail.borehole', 'borehole'],
    ['measure', 'rail.measure', 'measure'],
    ['compare', 'rail.compare', 'compare'],
  ],
  [
    ['misconceptions', 'rail.qa', 'qa'],
    ['citations', 'rail.citations', 'citations'],
  ],
];

export default function RightToolRail() {
  const s = useStore();
  const wins = useWindows();
  useLocaleTick();
  return (
    <nav class="right-rail" aria-label={t('rail.label')}>
      {GROUPS.map((group, gi) => (
        <Fragment key={gi}>
          {gi > 0 && <span class="rail-sep" aria-hidden="true" />}
          {group.map(([id, key, icon]) => {
            const isWin = WIN_IDS.includes(id);
            const on = id === 'measure' ? !!s.measureMode : isWin ? !!(wins[id] && wins[id].open) : false;
            return (
              <button
                key={id}
                type="button"
                class={`rail-btn${on ? ' is-on' : ''}`}
                data-tip={t(key)}
                aria-label={t(key)}
                aria-pressed={isWin || id === 'measure' ? !!on : undefined}
                onClick={() => {
                  if (isWin) toggleWindow(id);
                  else if (id === 'measure') act.toggleMeasure();
                  else act.openModal(id);
                }}
              >
                <Icon name={icon} size={19} />
              </button>
            );
          })}
        </Fragment>
      ))}
    </nav>
  );
}

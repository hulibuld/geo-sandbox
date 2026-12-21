// src/ui/TimelineBar.jsx —— 24 小时太阳时滑块与数字钟（与官方 Sky 实时联动）。
import { useStore, useLocaleTick } from '../store/hooks.js';
import { formatClock } from '../scene/skyPhysics.js';
import { setSunHour } from '../store/geoActions.js';
import { t } from '../i18n/index.js';
import Icon from './icons.jsx';
import Range from './controls.jsx';

export default function TimelineBar() {
  const s = useStore();
  useLocaleTick();
  const hour = s.sunHour == null ? 8 : s.sunHour;
  const day = hour >= 6 && hour < 18;
  return (
    <div class="timeline-bar" role="group" aria-label={t('time.label')}>
      <span class={`time-icon${day ? '' : ' is-night'}`} aria-hidden="true">
        <Icon name={day ? 'sun' : 'moon'} size={15} />
      </span>
      <span class="timeline-track">
        <Range
          value={hour}
          min={0}
          max={23.95}
          step={0.05}
          label={t('time.label')}
          onInput={(e) => setSunHour(Number(e.target.value))}
        />
      </span>
      <b class="time-clock">{formatClock(hour)}</b>
    </div>
  );
}

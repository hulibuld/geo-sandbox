// src/ui/TimelineBar.jsx —— 24 小时太阳时滑块、数字钟与自动流逝播放（与官方 Sky 实时联动）。
import { useEffect, useState } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { formatClock } from '../scene/skyPhysics.js';
import { setSunHour } from '../store/geoActions.js';
import { getState } from '../store/sandboxStore.js';
import { t } from '../i18n/index.js';
import Icon from './icons.jsx';
import Range from './controls.jsx';

export const SUN_HOURS_PER_SEC = 0.8; // 自动播放流速：约 30 秒走完一昼夜 24 小时
export const SUN_MAX_HOUR = 23.95; // 与 setSunHour 的上限一致，越过即回绕到 00:00
export function stepSunHour(cur, dtSec) {
  const dt = Math.min(0.1, Math.max(0, Number(dtSec) || 0)); // 单步时限，切后台回来不跳变
  const raw = (Number(cur) || 0) + dt * SUN_HOURS_PER_SEC;
  return raw >= SUN_MAX_HOUR ? Math.max(0, raw - 24) : raw;
}

export default function TimelineBar() {
  const s = useStore();
  useLocaleTick();
  const [playing, setPlaying] = useState(false);
  const hour = s.sunHour == null ? 8 : s.sunHour;
  const day = hour >= 6 && hour < 18;
  useEffect(() => {
    if (!playing) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dtSec = Math.min(0.1, (now - last) / 1000);
      last = now;
      const cur = getState().sunHour;
      setSunHour(stepSunHour(cur == null ? 8 : cur, dtSec));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const label = t(playing ? 'erosion.pause' : 'erosion.play');
  return (
    <div class="timeline-bar" role="group" aria-label={t('time.label')}>
      <span class={`time-icon${day ? '' : ' is-night'}`} aria-hidden="true">
        <Icon name={day ? 'sun' : 'moon'} size={15} />
      </span>
      <button
        type="button"
        class={`time-play${playing ? ' is-playing' : ''}`}
        title={label}
        aria-label={label}
        aria-pressed={playing}
        onClick={() => setPlaying((v) => !v)}
      >
        <Icon name={playing ? 'pause' : 'play'} size={13} />
      </button>
      <span class="timeline-track" onPointerDown={() => setPlaying(false)}>
        <Range
          value={hour}
          min={0}
          max={23.95}
          step={0.05}
          label={t('time.label')}
          onInput={(e) => { setPlaying(false); setSunHour(Number(e.target.value)); }}
        />
      </span>
      <b class="time-clock">{formatClock(hour)}</b>
    </div>
  );
}

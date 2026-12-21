// src/ui/StatusStrip.jsx —— 测绘状态条：比例尺、方位角、垂直夸大、雨强与网格；逐帧直写 DOM，不触发重渲染。
import { useEffect, useRef } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { cartoState } from '../scene/SceneManager.js';
import { t } from '../i18n/index.js';

const STEPS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
const TARGET_PX = 96;

export default function StatusStrip() {
  const s = useStore();
  useLocaleTick();
  const barRef = useRef(null);
  const labelRef = useRef(null);
  const azRef = useRef(null);
  useEffect(() => {
    let raf = 0;
    let lastKey = '';
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const mpp = cartoState.metersPerPx;
      if (!(mpp > 0) || !Number.isFinite(mpp)) return;
      const target = mpp * TARGET_PX;
      let pick = STEPS[0];
      for (const v of STEPS) if (v <= target) pick = v;
      const w = Math.max(24, Math.min(180, pick / mpp));
      const label = pick >= 1000 ? `${pick / 1000} ${t('unit.km')}` : `${pick} ${t('unit.m')}`;
      const az = `${Math.round((((cartoState.azimuth % 360) + 360) % 360))}°`;
      const key = `${w.toFixed(1)}|${label}|${az}`;
      if (key === lastKey) return;
      lastKey = key;
      if (barRef.current) barRef.current.style.width = `${w.toFixed(1)}px`;
      if (labelRef.current) labelRef.current.textContent = label;
      if (azRef.current) azRef.current.textContent = az;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div class="status-strip">
      <span class="scale-bar" title={t('carto.scale')}>
        <i ref={barRef} />
        <b ref={labelRef}>—</b>
      </span>
      <span class="strip-sep" aria-hidden="true" />
      <span class="strip-kv" title={t('carto.azimuth')}>{t('carto.azimuth')}<b ref={azRef}>—</b></span>
      <span class="strip-sep" aria-hidden="true" />
      <span class="strip-kv">{t('profile.ve', { v: Number(s.ve || 1).toFixed(2) })}</span>
      <span class="strip-sep" aria-hidden="true" />
      <span class="strip-kv">{t('rain.label')}<b>{s.rain}</b>{t('unit.mm_d')}</span>
      <span class="strip-sep" aria-hidden="true" />
      <span class="strip-kv strip-end"><b>{s.gridN}×{s.gridN}</b></span>
    </div>
  );
}

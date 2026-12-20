// src/ui/DebrisMonitorBar.jsx —— 泥石流实时监测条：流量 Q、流速 v、最大淤埋深度与 40 帧趋势折线。
import { useRef } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { getSim } from '../store/sandboxStore.js';
import { flowStats } from '../core/physics/debris.core.js';
import { t } from '../i18n/index.js';

export default function DebrisMonitorBar() {
  const s = useStore();
  useLocaleTick();
  const hist = useRef([]);
  const lastVer = useRef(-1);
  const sim = getSim();
  if (!sim || !sim.flow || !sim.flowInfo) return null;
  const st = flowStats(sim.flow);
  const depth = Math.max(0, st.maxFillM || 0);
  const q = Math.max(0, sim.peakRunoff || 0);
  const v = Math.sqrt(9.81 * Math.max(0.05, depth)) * 1.6;
  if (lastVer.current !== s.version) {
    lastVer.current = s.version;
    hist.current.push(Math.min(1, depth / 2));
    if (hist.current.length > 40) hist.current.shift();
  }
  const pts = hist.current.map((y, i) => `${(i / 39) * 120},${26 - y * 24}`).join(' ');
  return (
    <div class="debris-bar" role="status" aria-live="off">
      <strong>{t('debris.title')}</strong>
      <span>{t('debris.q')} <b>{q.toFixed(1)}</b> m³/s</span>
      <span>{t('debris.v')} <b>{v.toFixed(1)}</b> m/s</span>
      <span>{t('debris.depth')} <b>{depth.toFixed(2)}</b> m</span>
      <svg width="120" height="28" viewBox="0 0 120 28" aria-hidden="true">
        <polyline fill="none" stroke="#b4532a" stroke-width="1.6" points={pts} />
      </svg>
    </div>
  );
}

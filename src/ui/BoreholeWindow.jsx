// src/ui/BoreholeWindow.jsx —— SVG 1D 钻孔岩土柱状图：根系层/风化土/基岩、动态浸润水位线与勘察参数。
import { useStore } from '../store/hooks.js';
import { boreholeData } from '../core/geoAnalysis.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import { toggleBoreholePick } from '../store/geoActions.js';

export default function BoreholeWindow() {
  const s = useStore();
  const sim = store.getSim();
  if (!sim) return null;
  if (!s.borehole) {
    return (
      <div class="borehole-empty">
        <p class="win-hint">{t('borehole.noPick')}</p>
        <button type="button" class="btn btn-mini" onClick={toggleBoreholePick}>{t('top.winBorehole')}</button>
      </div>
    );
  }
  const d = boreholeData(sim, s.borehole.i, s.borehole.j);
  const z = Math.max(0.5, d.soilZ);
  const totalDepth = z + 1.6;
  const top = 22;
  const height = 200;
  const yOf = (depth) => top + (depth / totalDepth) * height;
  const rootD = Math.min(0.35, z * 0.3);
  const waterD = Math.min(z, d.waterDepthM);
  const rows = [
    ['borehole.elev', `${d.elev.toFixed(0)} m`],
    ['borehole.slope', `${d.slope.toFixed(1)}°`],
    ['borehole.aspect', `${d.aspect.toFixed(0)}°`],
    ['borehole.catchment', `${Math.round(d.catchmentM2).toLocaleString()} m²`],
    ['borehole.phi', `${d.phiDeg.toFixed(0)}°`],
    ['borehole.cohesion', `${d.cohesion.toFixed(1)} kPa`],
    ['borehole.fos', d.fos.toFixed(2)],
    ['borehole.temp', `${d.temp.toFixed(1)} ℃`],
    ['borehole.precip', `${d.precip.toFixed(0)} mm/d`],
    ['borehole.depth', `${z.toFixed(1)} m`],
  ];
  return (
    <div class="borehole">
      <svg viewBox="0 0 320 244" class="borehole-svg" role="img" aria-label={t('win.borehole')}>
        <rect x="22" y={top} width="54" height={height} fill="#d9d0bd" stroke="#3b3a36" strokeWidth="1.2" />
        <rect x="22" y={top} width="54" height={yOf(rootD) - top} fill="#5d7f3c" stroke="#3b3a36" strokeWidth="0.8" />
        <rect x="22" y={yOf(rootD)} width="54" height={yOf(z) - yOf(rootD)} fill="#b08b5f" stroke="#3b3a36" strokeWidth="0.8" />
        <rect x="22" y={yOf(z)} width="54" height={height - (yOf(z) - top)} fill="#7c7f86" stroke="#3b3a36" strokeWidth="0.8" />
        <line x1="12" y1={yOf(waterD)} x2="86" y2={yOf(waterD)} stroke="#1d64d8" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x="90" y={yOf(waterD) + 4} fontSize="10" fill="#1d64d8" fontFamily="sans-serif">{t('borehole.water')}</text>
        <text x="28" y={top + 14} fontSize="10" fill="#f4f4ee" fontFamily="sans-serif">{t('borehole.veg')}</text>
        <text x="28" y={yOf(rootD) + 14} fontSize="10" fill="#2b2012" fontFamily="sans-serif">{t('borehole.weathered')}</text>
        <text x="28" y={yOf(z) + 14} fontSize="10" fill="#f2f2f2" fontFamily="sans-serif">{t('borehole.bedrock')}</text>
        <text x="10" y={top - 6} fontSize="9" fill="currentColor" fontFamily="monospace">0 m</text>
        <text x="10" y={top + height + 10} fontSize="9" fill="currentColor" fontFamily="monospace">-{totalDepth.toFixed(1)} m</text>
      </svg>
      <dl class="bore-list">
        {rows.map(([k, v]) => (
          <div key={k}><dt>{t(k, { v: '' }).replace(/\s*$/, '').split(' ')[0]}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <button type="button" class="btn btn-mini" onClick={toggleBoreholePick}>{t('borehole.noPick')}</button>
    </div>
  );
}

// src/ui/LayerLegend.jsx —— 专题图层图例：当前图层的色阶与分档标注；色觉辅助开启时各档叠纹理，黑白或灰度下也能分。
// 色阶取自 core/layerColors.js（与地形着色器里各图层的取色公式一一对应），图例和地表永远对得上。
import { useMemo } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import { getSim } from '../store/sandboxStore.js';
import { weatherFields } from '../core/simulation.js';
import { legendColor, legendCss as css } from '../core/layerColors.js';

// bands：[归一化取值, 标注键]；ramp：连续色带；steps：等分档；ends：两端读数。
const LEGENDS = {
  1: { title: 'view.fos', bands: [[0.2, 'legend.fos.bad'], [0.375, 'legend.fos.warn'], [0.6, 'legend.fos.ok']] },
  2: { title: 'view.slope', bands: [[0.07, 'legend.slope.gentle'], [0.35, 'legend.slope.mid'], [0.75, 'legend.slope.steep']] },
  3: { title: 'view.aspect', ramp: true, ticks: [[0, 'compass.n'], [0.25, 'compass.e'], [0.5, 'compass.s'], [0.75, 'compass.w']] },
  4: { title: 'view.flow', bands: [[0.02, 'legend.low'], [0.5, 'legend.mid'], [0.95, 'legend.high']] },
  5: { title: 'view.elev', steps: 6, ends: 'elev' },
  6: { title: 'view.temp', ramp: true, ends: 'temp' },
  7: { title: 'view.precip', ramp: true, ends: 'precip' },
  8: { title: 'view.erode', bands: [[0.1, 'legend.erode.deposit'], [0.5, 'legend.erode.stable'], [0.9, 'legend.erode.cut']], ends: 'erode' },
};

function endsOf(kind, sim) {
  if (kind === 'elev') return [Math.round(sim.grid.min), Math.round(sim.grid.max), 'unit.m'];
  if (kind === 'erode') return [-8, 8, 'unit.m'];
  const wx = weatherFields(sim);
  const arr = kind === 'temp' ? wx.temp : wx.precip;
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < arr.length; k++) {
    if (arr[k] < lo) lo = arr[k];
    if (arr[k] > hi) hi = arr[k];
  }
  return kind === 'temp' ? [lo.toFixed(1), hi.toFixed(1), 'unit.c'] : [Math.round(lo), Math.round(hi), 'unit.mm_d'];
}

export default function LayerLegend() {
  const s = useStore();
  useLocaleTick();
  const view = s.viewMode | 0;
  const sim = getSim();
  const def = LEGENDS[view];
  const wxKey = view === 6 || view === 7 ? `${s.version}|${s.seaTemp}|${s.rain}|${s.windDirDeg}` : '';
  const ends = useMemo(
    () => (def && def.ends && sim ? endsOf(def.ends, sim) : null),
    [def, sim, wxKey, s.version],
  );
  if (!def || !sim) return null;
  const cb = !!s.colorblind;
  const pat = (v) => (cb ? ` pat-${Math.min(5, Math.floor(v * 6))}` : '');
  const swatch = (v, i) => (
    <i key={i} class={`sw${pat(v)}`} style={{ backgroundColor: css(legendColor(view, v)) }} />
  );
  const six = [0, 1, 2, 3, 4, 5].map((i) => (i + 0.5) / 6);
  const showRamp = def.ramp && !cb;
  const showSteps = def.steps || (def.ramp && cb);
  return (
    <div class={`legend${cb ? ' is-cb' : ''}`} role="img" aria-label={`${t('legend.title')} · ${t(def.title)}`}>
      <div class="legend-head">{t(def.title)}</div>
      {def.bands && (
        <ul class="legend-bands">
          {def.bands.map(([v, key], i) => (
            <li key={key}>{swatch(v, i)}<span>{t(key)}</span></li>
          ))}
        </ul>
      )}
      {showSteps && <div class="legend-row">{six.map((v, i) => swatch(v, i))}</div>}
      {showRamp && (
        <div
          class="legend-ramp"
          style={{ background: `linear-gradient(90deg, ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => css(legendColor(view, i / 10))).join(',')})` }}
        />
      )}
      {def.ticks && (
        <div class="legend-ticks">
          {def.ticks.map(([v, key]) => (
            <span key={key} style={{ left: `${v * 100}%` }}>{t(key)}</span>
          ))}
        </div>
      )}
      {ends && (
        <div class="legend-ends">
          <span>{ends[0]} {t(ends[2])}</span>
          <span>{ends[1]} {t(ends[2])}</span>
        </div>
      )}
    </div>
  );
}

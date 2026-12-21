// src/ui/CompareSliderOverlay.jsx —— 暴雨前 / 灾后 分屏拖动对比层。
import { useState } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import { setCompareOpen } from '../store/geoActions.js';
import Range from './controls.jsx';

export default function CompareSliderOverlay() {
  const s = useStore();
  const [pct, setPct] = useState(50);
  if (!s.compareOpen) return null;
  const before = s.beforeShot;
  const after = s.afterShot;
  const innerW = pct <= 0 ? 10000 : 10000 / pct;
  return (
    <div class="compare-overlay" role="dialog" aria-label={t('result.compare')}>
      {before && after ? (
        <div class="compare-stage">
          <img class="compare-img" src={after} alt={t('compare.after')} />
          <div class="compare-before" style={{ width: `${pct}%` }}>
            <img class="compare-img" src={before} alt={t('compare.before')} style={{ width: `${innerW}%` }} />
          </div>
          <div class="compare-handle" style={{ left: `${pct}%` }} aria-hidden="true" />
          <span class="compare-tag is-left">{t('compare.before')}</span>
          <span class="compare-tag is-right">{t('compare.after')}</span>
        </div>
      ) : (
        <p class="compare-empty">{t('compare.empty')}</p>
      )}
      <div class="compare-bar">
        <label>
          {t('result.compare')}
          <Range
            value={pct}
            min={0}
            max={100}
            step={1}
            label={t('result.compare')}
            onInput={(e) => setPct(Number(e.target.value))}
          />
        </label>
        <button type="button" class="btn" onClick={() => setCompareOpen(false)}>{t('win.close')}</button>
      </div>
    </div>
  );
}

// src/ui/PlanCompareWindow.jsx —— 方案 A/B 存档、载入与指标并排对比。
import { useStore } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import { savePlan, loadPlan, clearPlan } from '../store/geoActions.js';
import Icon from './icons.jsx';

function fmtWorks(m) {
  if (!m) return '—';
  const w = m.works || { forest: 0, ditch: 0, wall: 0 };
  return `${w.forest} / ${w.ditch} / ${w.wall}`;
}
function diffClass(a, b, lowerBetter) {
  if (a == null || b == null || a === b) return '';
  const better = lowerBetter ? a < b : a > b;
  return better ? 'is-better' : 'is-worse';
}

export default function PlanCompareWindow() {
  const s = useStore();
  const A = s.plans.A;
  const B = s.plans.B;
  const canSave = !!s.result;
  const rows = [
    ['compare.budget', (m) => (m ? String(m.budgetLeft) : '—'), true],
    ['compare.works', (m) => fmtWorks(m), null],
    ['compare.damaged', (m) => (m ? String(m.damaged) : '—'), true],
    ['compare.stars', (m) => (m ? '★'.repeat(m.stars) || '0' : '—'), false],
    ['compare.volume', (m) => (m ? `${Math.round(m.slideVolumeM3 || 0)} m³` : '—'), true],
  ];
  const numeric = (m, idx) => {
    if (!m) return null;
    if (idx === 0) return m.budgetLeft;
    if (idx === 2) return m.damaged;
    if (idx === 3) return m.stars;
    if (idx === 4) return m.slideVolumeM3;
    return null;
  };
  return (
    <div class="plans">
      <div class="btn-row">
        <button type="button" class="btn btn-mini" disabled={!canSave} onClick={() => savePlan('A')}>{t('compare.saveA')}</button>
        <button type="button" class="btn btn-mini" disabled={!canSave} onClick={() => savePlan('B')}>{t('compare.saveB')}</button>
      </div>
      {!A && !B ? (
        <p class="win-hint">{t('compare.empty')}</p>
      ) : (
        <table class="plan-table">
          <thead>
            <tr>
              <th />
              <th>{t('compare.planA')}</th>
              <th>{t('compare.planB')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, fn, lower], idx) => {
              const na = numeric(A && A.metrics, idx);
              const nb = numeric(B && B.metrics, idx);
              const cls = lower == null ? '' : diffClass(na, nb, lower);
              return (
                <tr key={key}>
                  <td>{t(key)}</td>
                  <td class={cls}>{fn(A && A.metrics)}</td>
                  <td class={cls}>{fn(B && B.metrics)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div class="btn-row">
        {A && <button type="button" class="btn btn-mini" onClick={() => loadPlan('A')}><Icon name="reset" size={12} />{t('compare.planA')}</button>}
        {A && <button type="button" class="btn btn-mini" onClick={() => clearPlan('A')}><Icon name="close" size={12} />{t('compare.planA')}</button>}
        {B && <button type="button" class="btn btn-mini" onClick={() => loadPlan('B')}><Icon name="reset" size={12} />{t('compare.planB')}</button>}
        {B && <button type="button" class="btn btn-mini" onClick={() => clearPlan('B')}><Icon name="close" size={12} />{t('compare.planB')}</button>}
      </div>
    </div>
  );
}

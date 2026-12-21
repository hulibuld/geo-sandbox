// src/ui/ResultModal.jsx —— 灾情复盘弹层：评级/星级、零干预基线、逐户死因、勋章与导出。
import { useEffect } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { scenarioById } from '../core/scenarios.js';
import { gradeResult, buildChiefDiagnosis } from '../core/assessment.js';
import { t } from '../i18n/index.js';
import { dismissResult, resetScene, keepAndRetry, getSim } from '../store/sandboxStore.js';
import { exportHtml, exportPng, setCompareOpen, focusAt } from '../store/geoActions.js';
import Icon from './icons.jsx';

export default function ResultModal() {
  const s = useStore();
  useEffect(() => {
    if (!s.result) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') dismissResult(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [!!s.result]);
  const res = s.result;
  if (!res) return null;
  const sc = scenarioById(s.scenarioId);
  const grade = gradeResult(res, res.budgetLeft, res.budgetMax);
  const works = res.works || { forest: 0, ditch: 0, wall: 0 };
  const rows = (res.houses || []).filter((h) => h.damaged || h.relocated);
  const diag = buildChiefDiagnosis(getSim(), res);
  return (
    <div class="modal-mask" role="dialog" aria-modal="true" aria-label={t('result.title')} onClick={(e) => { if (e.target === e.currentTarget) dismissResult(); }}>
      <div class="modal-card modal-result">
        <header class="modal-head">
          <h2>{t('result.title')} · {t(sc.i18nKey)}</h2>
          <button type="button" class="icon-btn" aria-label={t('win.close')} onClick={dismissResult}><Icon name="close" size={14} /></button>
        </header>
        <div class="result-hero">
          <div class={`grade grade-${grade.grade}`}>
            <strong>{grade.grade}</strong>
            <span>{t('result.grade.' + grade.grade)}</span>
            <em>{'★'.repeat(grade.stars)}{'☆'.repeat(3 - grade.stars)}</em>
          </div>
          <div class="result-kpis">
            <div><b>{res.damaged}</b> / {res.total}<span>{t('dock.damaged', { n: '' })}</span></div>
            <div><b>{res.relocated || 0}</b><span>{t('dock.relocated', { n: '' })}</span></div>
            <div><b>{Math.round(res.slideVolumeM3 || 0)}</b> m³<span>{t('compare.volume')}</span></div>
            <div><b>{works.forest}</b> / {works.ditch} / {works.wall}<span>{t('compare.works')}</span></div>
          </div>
        </div>
        <p class="result-goal">
          {res.goalPass === true ? t('result.goalPass', { p: sc.goalDamageMaxPct })
            : res.goalPass === false ? t('result.goalFail', { p: sc.goalDamageMaxPct })
              : ''}
        </p>
        <p class="result-base">
          {s.baseline ? t('result.baseline', { d: s.baseline.damaged, v: Math.round(s.baseline.slideVolumeM3 || 0) })
            : t('result.baselinePending')}
        </p>
        <p class="result-conclusion">{t(sc.conclusionKey)}</p>
        {diag && (
          <div class="result-diag">
            <h3>{t('diag.title')}</h3>
            <p>{t(diag.key, { n: diag.n || 0, m: Number(diag.metric || 0).toFixed(2) })}</p>
            {diag.x != null && (
              <button type="button" class="btn btn-primary" onClick={() => { dismissResult(); focusAt(diag.x, diag.y); }}>
                {t('diag.locate')}
              </button>
            )}
          </div>
        )}
        {rows.length > 0 && (
          <div class="result-houses">
            <h3>{t('result.houses')}</h3>
            <ul>
              {rows.map((h) => (
                <li key={h.n}>
                  #{h.n} {h.relocated ? t('pos.new') : t('pos.orig')}
                  {' · '}{t('cause.' + h.damageCause)}
                  {h.damaged ? ` · ${Number(h.damageMetric || 0).toFixed(2)} m` : ''}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div class="result-badges">
          <h3>{t('result.badges')}</h3>
          <div class="badge-row">
            {(s.badges || []).map((b) => <span key={b} class="badge">{t('badge.' + b)}</span>)}
            {(s.badges || []).length === 0 && <span class="muted">—</span>}
          </div>
          {(s.newBadges || []).length > 0 && (
            <p class="result-new">{t('result.newBadges', { list: s.newBadges.map((b) => t('badge.' + b)).join(' / ') })}</p>
          )}
        </div>
        <footer class="modal-actions">
          <button type="button" class="btn" onClick={() => { dismissResult(); setCompareOpen(true); }}>{t('result.compare')}</button>
          <button type="button" class="btn" onClick={() => exportPng()}>{t('result.exportPng')}</button>
          <button type="button" class="btn" onClick={() => exportHtml()}>{t('result.exportHtml')}</button>
          <button type="button" class="btn" onClick={() => keepAndRetry()}>{t('result.keepRetry')}</button>
          <button type="button" class="btn btn-primary" onClick={() => { dismissResult(); resetScene(); }}>{t('result.again')}</button>
        </footer>
      </div>
    </div>
  );
}

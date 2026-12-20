import { useEffect, useRef } from 'preact/hooks';
import { scenarioById } from '../core/scenarios.js';
import { BADGES, gradeResult, buildReportMarkdown, downloadReport } from '../core/assessment.js';
import { t } from '../i18n/index.js';
import { resetScene, dismissResult } from '../store/sandboxStore.js';

export default function ResultModal({ state }) {
  const res = state.result;
  const sc = scenarioById(state.scenarioId);
  const focusRef = useRef(null);

  useEffect(() => {
    if (focusRef.current) focusRef.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') dismissResult();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!res) return null;
  const grade = gradeResult(res, res.budgetLeft, res.budgetMax);
  const baseline = state.baseline;
  const badges = state.badges || [];
  const unlocked = state.newBadges || [];
  const dmgHouses = (res.houses || []).filter((h) => h.damaged);
  const exportMd = () => {
    const md = buildReportMarkdown({
      result: res,
      baseline,
      grade,
      badges,
      scenarioName: t(sc.i18nKey),
      landformName: t('landform.' + res.landformId),
      goalP: sc.goalDamageMaxPct,
      dateStr: new Date().toISOString().slice(0, 10),
    });
    downloadReport(md, `geo-report-${res.scenarioId}-${res.rain}mm.md`);
  };
  return (
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div class="modal-card panel-box">
        <h2 id="result-title">{t('result.title')}</h2>
        <p class="result-sub">{t(sc.i18nKey)}</p>
        <div class={'grade-box grade-' + grade}>
          <span class="grade-label">{t('result.gradeLabel')}</span>
          <strong class="grade-letter">{grade}</strong>
          <span class="grade-text">{t('result.grade.' + grade)}</span>
        </div>
        <dl class="result-stats">
          <div>
            <dt>{t('hud.safe', { n: res.safe })}</dt>
            <dd>{t('hud.damaged', { n: res.damaged })} · {t('hud.evacuated', { n: res.evacuated })}</dd>
          </div>
          <div>
            <dt>{t('result.volume', { v: Math.round(res.volumeM3) })}</dt>
            <dd>{t('readout.meanFos')} {Number(res.meanFos).toFixed(2)}</dd>
          </div>
        </dl>
        {res.goalPass != null && (
          <p class={'goal' + (res.goalPass ? ' is-pass' : ' is-fail')}>
            {t(res.goalPass ? 'result.goalPass' : 'result.goalFail', { p: sc.goalDamageMaxPct })}
          </p>
        )}
        <p class="baseline-line">
          {baseline
            ? t('result.baseline', { d: baseline.damaged, v: Math.round(baseline.volumeM3) })
            : t('result.baselinePending')}
        </p>
        <div class="house-detail">
          <h3>{t('result.houseDetails')}</h3>
          {dmgHouses.length ? (
            <ul>
              {dmgHouses.map((h) => (
                <li key={h.n}>{t('result.houseLine', { n: h.n, d: h.deposit.toFixed(2) })}</li>
              ))}
            </ul>
          ) : (
            <p>{t('result.noDamage')}</p>
          )}
        </div>
        <div class="badge-box">
          <h3>{t('result.badges')}</h3>
          <div class="badge-row">
            {BADGES.map((b) => (
              <span key={b} class={'badge-chip' + (badges.includes(b) ? ' is-on' : '')}>
                {t('badge.' + b)}
              </span>
            ))}
          </div>
          {unlocked.length > 0 && (
            <p class="new-badge">
              {t('result.newBadges', { list: unlocked.map((b) => t('badge.' + b)).join(' · ') })}
            </p>
          )}
        </div>
        <p class="conclusion">{t(sc.conclusionKey)}</p>
        <div class="modal-actions">
          <button type="button" class="btn-mech is-primary" ref={focusRef} onClick={() => resetScene()}>
            {t('result.again')}
          </button>
          <button type="button" class="btn-mech" onClick={exportMd}>{t('result.export')}</button>
          <button type="button" class="btn-mech" onClick={() => dismissResult()}>
            {t('drawer.close')}
          </button>
        </div>
      </div>
    </div>
  );
}

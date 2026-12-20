import { useEffect, useRef } from 'preact/hooks';
import { scenarioById } from '../core/scenarios.js';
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
  return (
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div class="modal-card">
        <h2 id="result-title">{t('result.title')}</h2>
        <p class="result-sub">{t(sc.i18nKey)}</p>
        <dl class="result-stats">
          <div>
            <dt>{t('result.safe', { n: res.safe })}</dt>
            <dd>{t('result.damaged', { n: res.damaged })}</dd>
          </div>
          <div>
            <dt>{t('result.volume', { v: Math.round(res.volumeM3) })}</dt>
          </div>
        </dl>
        {res.goalPass != null && (
          <p class={'goal' + (res.goalPass ? ' is-pass' : ' is-fail')}>
            {t(res.goalPass ? 'result.goalPass' : 'result.goalFail', {
              p: sc.goalDamageMaxPct,
            })}
          </p>
        )}
        <p class="conclusion">{t(sc.conclusionKey)}</p>
        <div class="modal-actions">
          <button type="button" class="btn primary" ref={focusRef} onClick={() => resetScene()}>
            {t('result.again')}
          </button>
          <button type="button" class="btn ghost" onClick={() => dismissResult()}>
            {t('drawer.close')}
          </button>
        </div>
      </div>
    </div>
  );
}

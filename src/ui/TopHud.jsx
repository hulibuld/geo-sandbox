import { useEffect, useRef, useState } from 'preact/hooks';
import { SCENARIOS, FREE_LANDFORMS, scenarioById } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { selectScenario } from '../store/sandboxStore.js';
import {
  toggleMode, cycleThemeAction, selectLandform, randomizeSeed,
} from '../store/geoActions.js';

export default function TopHud({ state }) {
  const sc = scenarioById(state.scenarioId);
  const total = state.houses.length;
  const evacuated = state.houses.filter((h) => h.evacuated).length;
  const damaged = state.houses.filter((h) => h.damaged).length;
  const safe = total - evacuated - damaged;
  const budgetText =
    state.budget === Infinity ? t('hud.budgetFree') : t('hud.budget', { left: state.budget });
  const pct =
    sc.budget === Infinity ? 100 : Math.max(0, Math.min(100, (state.budget / sc.budget) * 100));
  const prev = useRef(damaged);
  const [alertKey, setAlertKey] = useState(0);
  useEffect(() => {
    if (damaged > prev.current) setAlertKey((n) => n + 1);
    prev.current = damaged;
  }, [damaged]);
  const running = state.running;
  const progress = Math.max(0, Math.min(1, state.progress || 0));
  const lab = state.mode === 'lab';
  const badgeList = (state.badges || []).map((b) => t('badge.' + b)).join(' · ');
  return (
    <header class="top-hud">
      <div class="hud-bar">
        <div class="brand">
          <h1>{t('app.title')}</h1>
          <span class={'status' + (running ? ' is-running' : '')}>
            {t(running ? 'status.running' : 'status.ready')}
            {running ? ' · ' + state.remainingSec + 's' : ''}
          </span>
        </div>
        <div class="mode-row">
          <button type="button" class={'btn-mech' + (!lab ? ' is-active' : '')}
            aria-pressed={!lab} onClick={() => lab && toggleMode()}>{t('mode.defense')}</button>
          <button type="button" class={'btn-mech' + (lab ? ' is-active' : '')}
            aria-pressed={lab} onClick={() => !lab && toggleMode()}>{t('mode.lab')}</button>
        </div>
        <div class="hud-actions">
          <span class="badge-count" title={badgeList || t('result.badges')}>
            {t('hud.badges', { n: state.badgeCount || 0 })}
          </span>
          <button type="button" class="btn-mech" onClick={() => cycleThemeAction()}
            title={t('theme.' + state.themeMode)}>{t('theme.' + state.themeMode)}</button>
        </div>
      </div>
      <div class="scenario-row">
        {lab ? (
          <>
            {FREE_LANDFORMS.map((l) => (
              <button key={l.id} type="button"
                class={'btn-mech chip' + (l.id === state.landformId ? ' is-active' : '')}
                aria-pressed={l.id === state.landformId}
                onClick={() => selectLandform(l.id)}>{t(l.key)}</button>
            ))}
            <button type="button" class="btn-mech chip seed-btn" onClick={() => randomizeSeed()}>
              {t('lab.randomSeed')}
            </button>
            <span class="seed-tag">{t('lab.seed', { n: state.seed })}</span>
          </>
        ) : (
          SCENARIOS.map((s) => (
            <button key={s.id} type="button"
              class={'btn-mech chip' + (s.id === state.scenarioId ? ' is-active' : '')}
              aria-pressed={s.id === state.scenarioId}
              onClick={() => selectScenario(s.id)}>{t(s.i18nKey)}</button>
          ))
        )}
      </div>
      <div class="stat-row">
        <div class={'stat houses' + (alertKey ? ' is-alert' : '')} key={'house-' + alertKey}
          onAnimationEnd={() => alertKey && setAlertKey(0)}>
          <span>{t('hud.safe', { n: safe })}</span>
          <span class="stat-sep">/</span>
          <span>{t('hud.evacuated', { n: evacuated })}</span>
          <span class="stat-sep">/</span>
          <span class="stat-dmg">{t('hud.damaged', { n: damaged })}</span>
        </div>
        <div class="stat budget">
          <span>{budgetText}</span>
          <div class="bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
        </div>
        {sc.goalDamageMaxPct != null && (
          <div class="stat goal">{t('hud.goal', { p: sc.goalDamageMaxPct })}</div>
        )}
      </div>
      {running && (
        <div class="storm-progress" aria-hidden="true">
          <i style={{ width: progress * 100 + '%' }} />
        </div>
      )}
    </header>
  );
}

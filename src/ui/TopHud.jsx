import { SCENARIOS, scenarioById } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { selectScenario } from '../store/sandboxStore.js';

export default function TopHud({ state }) {
  const sc = scenarioById(state.scenarioId);
  const total = state.houses.length;
  const safe = state.houses.filter((h) => !h.damaged).length;
  const budgetText = state.budget === Infinity ? t('hud.budgetFree') : t('hud.budget', { left: state.budget });
  const pct =
    sc.budget === Infinity ? 100 : Math.max(0, Math.min(100, (state.budget / sc.budget) * 100));
  return (
    <header class="top-hud">
      <div class="brand">
        <h1>{t('app.title')}</h1>
        <span class={'status' + (state.running ? ' is-running' : '')}>
          {t(state.running ? 'status.running' : 'status.ready')}
        </span>
      </div>
      <div class="scenario-row">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            class={'chip' + (s.id === state.scenarioId ? ' is-active' : '')}
            aria-pressed={s.id === state.scenarioId}
            onClick={() => selectScenario(s.id)}
          >
            {t(s.i18nKey)}
          </button>
        ))}
      </div>
      <div class="stat-row">
        <div class="stat">
          <span>{t('hud.houses', { safe, total })}</span>
        </div>
        <div class="stat budget">
          <span>{budgetText}</span>
          <div class="bar" aria-hidden="true">
            <i style={{ width: pct + '%' }} />
          </div>
        </div>
        {sc.goalDamageMaxPct != null && (
          <div class="stat goal">{t('hud.goal', { p: sc.goalDamageMaxPct })}</div>
        )}
      </div>
    </header>
  );
}

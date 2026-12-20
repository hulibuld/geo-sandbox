import { BRUSHES } from '../core/intervention.js';
import { RAIN_MIN, RAIN_MAX } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { setBrush, setRain, undo, toggleStorm, resetScene } from '../store/sandboxStore.js';

const BRUSH_ORDER = ['forest', 'ditch', 'wall', 'evacuate'];

export default function BottomDock({ state }) {
  const locked = state.running;
  return (
    <footer class="bottom-dock">
      <div class="brush-row">
        {BRUSH_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            class={'tool' + (state.brush === id ? ' is-active' : '')}
            aria-pressed={state.brush === id}
            disabled={locked}
            onClick={() => setBrush(id)}
          >
            <span>{t(BRUSHES[id].key)}</span>
            <small>{t('brush.cost', { n: BRUSHES[id].cost })}</small>
          </button>
        ))}
      </div>
      <div class="rain-row">
        <label for="rain-slider">{t('rain.label')}</label>
        <input
          id="rain-slider"
          type="range"
          min={RAIN_MIN}
          max={RAIN_MAX}
          step="5"
          value={state.rain}
          disabled={locked}
          onInput={(e) => setRain(e.currentTarget.value)}
        />
        <span class="rain-value">
          {state.rain} {t('unit.rain')}
        </span>
      </div>
      <div class="action-row">
        <button
          type="button"
          class="btn ghost"
          disabled={locked || !state.undoDepth}
          onClick={() => undo()}
        >
          {t('action.undo')}
        </button>
        <button
          type="button"
          class={'btn primary' + (state.running ? ' is-running' : '')}
          onClick={() => toggleStorm()}
        >
          {t(state.running ? 'action.pause' : 'action.start')}
        </button>
        <button type="button" class="btn ghost" onClick={() => resetScene()}>
          {t('action.reset')}
        </button>
      </div>
    </footer>
  );
}

import { BRUSHES } from '../core/intervention.js';
import { RAIN_MIN, RAIN_MAX } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { setBrush, setRain, undo, toggleStorm, resetScene } from '../store/sandboxStore.js';

const BRUSH_ORDER = ['forest', 'ditch', 'wall', 'evacuate'];

const ICONS = {
  forest: (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M8 1.5 4.6 6.6h1.8L3.8 10.8h3.4V14h1.6v-3.2h3.4L9.6 6.6h1.8L8 1.5Z" fill="currentColor" />
    </svg>
  ),
  ditch: (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M1.5 4h13v1.6h-13V4Zm2 4h9v1.6h-9V8Zm2 4h5v1.6h-5V12Z" fill="currentColor" />
    </svg>
  ),
  wall: (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 4h2.4v2H2V4Zm3.2 0h2.4v2H5.2V4Zm3.2 0H11v2H8.4V4Zm3.2 0H14v2h-2.4V4ZM2 8h12v4H2V8Z" fill="currentColor" />
    </svg>
  ),
  evacuate: (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M7 2h2v6h2.6L8 12.6 4.4 8H7V2ZM2.5 13.2h11V15h-11v-1.8Z" fill="currentColor" />
    </svg>
  ),
};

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
            <span class="tool-ico">{ICONS[id]}</span>
            <span class="tool-text">
              <span>{t(BRUSHES[id].key)}</span>
              <small>{t('brush.cost', { n: BRUSHES[id].cost })}</small>
            </span>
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

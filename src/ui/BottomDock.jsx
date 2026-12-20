// src/ui/BottomDock.jsx —— 底部控制台：民居三态与预算、捏山笔刷、工程笔刷、雨强滑杆、撤销与暴雨主控。
import { useStore } from '../store/hooks.js';
import { BRUSHES } from '../core/intervention.js';
import { SCULPT_BRUSHES, SCULPT_RADII } from '../core/sculpt.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';

const ENGS = ['forest', 'ditch', 'wall', 'evacuate'];
const SCULPTS = ['raise', 'lower', 'smooth', 'trench'];
const RAIN_PRESETS = [[25, 'rain.mod'], [50, 'rain.heavy'], [85, 'rain.storm'], [100, 'rain.extreme']];

export default function BottomDock() {
  const s = useStore();
  const lab = s.mode === 'lab';
  const hc = s.houseCounts || { total: 0, origSafe: 0, relocated: 0, damaged: 0 };
  const free = !Number.isFinite(s.budgetMax);
  const pct = free ? 100 : Math.max(0, Math.min(100, (s.budget / s.budgetMax) * 100));
  const relocating = s.brush === 'evacuate' && s.relocStage !== 'idle';
  const startLabel = s.running ? t('action.pause') : t('action.start');
  return (
    <footer class="bottom-dock">
      {s.hint && <div class="hint-toast" role="status">{t(s.hint, s.hintVars || {})}</div>}
      <div class="dock-row dock-status">
        <span class="house-tag">{t('dock.houses', { n: hc.total })}</span>
        <span class="state-chip is-orig">{t('dock.origSafe', { n: hc.origSafe })}</span>
        <span class="state-chip is-new">{t('dock.relocated', { n: hc.relocated })}</span>
        <span class="state-chip is-bad">{t('dock.damaged', { n: hc.damaged })}</span>
        <div class="budget">
          <div class="budget-bar"><span style={{ width: `${pct}%` }} /></div>
          <em>{free ? t('dock.budgetFree') : t('dock.budget', { left: s.budget, max: s.budgetMax })}</em>
        </div>
        <span class="muted dock-note">{lab ? '' : t('dock.budgetHint')}</span>
      </div>
      {lab && (
        <div class="dock-row dock-sculpt">
          <span class="dock-label">⛏</span>
          {SCULPTS.map((b) => (
            <button
              key={b}
              type="button"
              class={`tool-btn${s.brush === b ? ' is-on' : ''}`}
              aria-pressed={s.brush === b}
              disabled={s.running}
              onClick={() => store.setBrush(b)}
            >
              {t(SCULPT_BRUSHES[b].key)}
            </button>
          ))}
          <div class="seg-row">
            {SCULPT_RADII.map((r, i) => (
              <button key={r} type="button" class={`seg${s.sculptRadius === i ? ' is-on' : ''}`} onClick={() => act.setSculptRadius(i)}>
                {t('brush.radius', { n: r })}
              </button>
            ))}
          </div>
          <span class="muted">{t('brush.free')}</span>
          <button type="button" class="btn btn-mini" disabled={s.running || s.eroding} onClick={store.runErosion}>
            {t('dock.erosion')}
          </button>
        </div>
      )}
      <div class="dock-row dock-main">
        <div class="brush-group">
          {ENGS.map((b) => (
            <button
              key={b}
              type="button"
              class={`brush-btn${s.brush === b ? ' is-on' : ''}`}
              aria-pressed={s.brush === b}
              disabled={s.running}
              onClick={() => store.setBrush(b)}
            >
              <strong>{t('brush.' + b)}</strong>
              <small>{t('brush.mech.' + b)}</small>
              <em>{b === 'evacuate' ? t('brush.costHouse', { n: BRUSHES[b].cost }) : t('brush.costGrid', { n: BRUSHES[b].cost })}</em>
            </button>
          ))}
        </div>
        <div class="rain-group">
          <label class="rain-slider">
            <span>{t('rain.label')} <b>{s.rain} mm/d</b></span>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={s.rain}
              disabled={s.running}
              aria-label={t('rain.label')}
              onInput={(e) => store.setRain(Number(e.target.value))}
            />
          </label>
          <div class="rain-presets">
            {RAIN_PRESETS.map(([v, key]) => (
              <button key={v} type="button" class={`seg${s.rain === v ? ' is-on' : ''}`} disabled={s.running} onClick={() => store.setRain(v)}>
                {t(key)}
              </button>
            ))}
          </div>
        </div>
        <div class="action-group">
          <button type="button" class="btn" disabled={s.running || !s.undoDepth} onClick={store.undo}>
            {s.undoDepth ? t('action.undoN', { n: s.undoDepth }) : t('action.undo')}
          </button>
          <button type="button" class={`btn btn-primary${s.running ? ' is-running' : ''}`} onClick={store.toggleStorm}>
            {startLabel}
          </button>
          <button type="button" class="btn" disabled={s.running} onClick={store.resetScene}>{t('action.reset')}</button>
        </div>
      </div>
      {relocating && (
        <div class="dock-row dock-reloc" role="status">
          <span>{t('dock.relocateStep')}</span>
          <button type="button" class="btn btn-mini" onClick={store.relocateAll}>{t('dock.relocateAll')}</button>
          <button type="button" class="btn btn-mini" onClick={store.cancelRelocate}>{t('dock.cancelPick')}</button>
        </div>
      )}
    </footer>
  );
}

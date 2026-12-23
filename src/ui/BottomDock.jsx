// src/ui/BottomDock.jsx —— 底部控制台：民居三态与预算、捏山笔刷、工程笔刷、雨强滑杆、撤销与暴雨主控。
import { useStore } from '../store/hooks.js';
import { BRUSHES } from '../core/intervention.js';
import { SCULPT_BRUSHES, SCULPT_RADII } from '../core/sculpt.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';
import Icon from './icons.jsx';
import Range from './controls.jsx';

const ENGS = ['forest', 'ditch', 'wall', 'evacuate'];
const ENG_ICONS = { forest: 'forest', ditch: 'ditch', wall: 'wall', evacuate: 'evacuate' };
const SCULPTS = ['raise', 'lower', 'smooth', 'trench'];
const RAIN_PRESETS = [[25, 'rain.mod'], [50, 'rain.heavy'], [85, 'rain.storm'], [100, 'rain.extreme']];

export default function BottomDock() {
  const s = useStore();
  const lab = s.mode === 'lab';
  const hc = s.houseCounts || { total: 0, origSafe: 0, relocated: 0, damaged: 0 };
  const free = !Number.isFinite(s.budgetMax);
  const pct = free ? 100 : Math.max(0, Math.min(100, (s.budget / s.budgetMax) * 100));
  const budgetTone = free ? '' : pct <= 0 ? ' is-out' : pct < 25 ? ' is-low' : '';
  const running = !!s.running;
  const progress = Math.max(0, Math.min(100, Math.round((s.progress || 0) * 100)));
  return (
    <footer class="bottom-dock">
      {(running || s.done) && (
        <div class="dock-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      )}
      <div class="dock-row dock-status">
        <span class="house-tag">{t('dock.houses', { n: hc.total })}</span>
        <span class="state-chip is-orig">{t('dock.origSafe', { n: hc.origSafe })}</span>
        <span class="state-chip is-new">{t('dock.relocated', { n: hc.relocated })}</span>
        <span class={`state-chip is-bad${hc.damaged > 0 ? ' has' : ''}`}>{t('dock.damaged', { n: hc.damaged })}</span>
        <div class={`budget${budgetTone}`}>
          <div class="budget-bar"><span style={{ width: `${pct}%` }} /></div>
          <span class="readout">
            {free ? t('dock.budgetFree') : t('dock.budget', { left: s.budget, max: s.budgetMax })}
          </span>
        </div>
        {running && (
          <span class="readout"><i>{t('dock.remaining', { n: s.remainingSec })}</i><b>{progress}%</b></span>
        )}
        {!lab && <span class="muted dock-note">{t('dock.budgetHint')}</span>}
      </div>

      {lab && (
        <div class="dock-row dock-sculpt">
          <span class="dock-label" aria-hidden="true"><Icon name="sculpt" size={15} /></span>
          {SCULPTS.map((b) => (
            <button
              key={b}
              type="button"
              class={`tool-btn${s.brush === b ? ' is-on' : ''}`}
              aria-pressed={s.brush === b}
              disabled={running}
              onClick={() => store.setBrush(b)}
            >
              {t(SCULPT_BRUSHES[b].key)}
            </button>
          ))}
          <button
            type="button"
            class={`tool-btn${s.brush === 'buildHouse' ? ' is-on' : ''}`}
            aria-pressed={s.brush === 'buildHouse'}
            disabled={running}
            onClick={() => store.setBrush('buildHouse')}
          >
            <Icon name="house" size={13} /> {t('brush.buildHouse')}
          </button>
          <div class="seg-row">
            {SCULPT_RADII.map((r, i) => (
              <button
                key={r}
                type="button"
                class={`seg${s.sculptRadius === i ? ' is-on' : ''}`}
                aria-pressed={s.sculptRadius === i}
                onClick={() => act.setSculptRadius(i)}
              >
                {t('brush.radius', { n: r })}
              </button>
            ))}
          </div>
          <span class="muted">{t('brush.free')}</span>
          <button type="button" class="btn btn-mini" disabled={running || s.eroding} onClick={store.runErosion}>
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
              disabled={running}
              onClick={() => store.setBrush(b)}
            >
              <Icon name={ENG_ICONS[b]} size={18} />
              <strong>{t('brush.' + b)}</strong>
              <em>{b === 'evacuate' ? t('brush.costHouse', { n: BRUSHES[b].cost }) : t('brush.costGrid', { n: BRUSHES[b].cost })}</em>
              <small>{t('brush.mech.' + b)}</small>
            </button>
          ))}
        </div>

        <div class="rain-group">
          <div class="rain-head">
            <Icon name="rain" size={14} />
            <span>{t('rain.label')}</span>
            <span class="readout"><b>{s.rain}</b> {t('unit.mm_d')}</span>
          </div>
          <Range
            value={s.rain}
            min={10}
            max={100}
            step={5}
            disabled={running}
            label={t('rain.label')}
            onInput={(e) => store.setRain(Number(e.target.value))}
          />
          <div class="rain-presets">
            {RAIN_PRESETS.map(([v, key]) => (
              <button
                key={v}
                type="button"
                class={`seg${s.rain === v ? ' is-on' : ''}`}
                aria-pressed={s.rain === v}
                disabled={running}
                onClick={() => store.setRain(v)}
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>

        <div class="action-group">
          <button type="button" class="btn" disabled={running || !s.undoDepth} onClick={store.undo}>
            <Icon name="undo" size={14} />{s.undoDepth ? t('action.undoN', { n: s.undoDepth }) : t('action.undo')}
          </button>
          <button
            type="button"
            class={`btn btn-primary btn-storm${running ? ' is-running' : ''}`}
            onClick={store.toggleStorm}
          >
            <Icon name={running ? 'pause' : 'play'} size={14} />{running ? t('action.pause') : t('action.start')}
          </button>
          <button type="button" class="btn" disabled={running} onClick={store.resetScene}>
            <Icon name="reset" size={14} />{t('action.reset')}
          </button>
        </div>
      </div>
    </footer>
  );
}

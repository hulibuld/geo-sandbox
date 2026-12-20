import { useState } from 'preact/hooks';
import { CITATIONS } from '../core/citations.js';
import { FREE_LANDFORMS } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import {
  setViewMode,
  selectLandform,
  toggleDrawer,
  cycleLocaleAction,
} from '../store/sandboxStore.js';

const VIEWS = [
  { id: 0, key: 'view.real' },
  { id: 1, key: 'view.fos' },
  { id: 2, key: 'view.flow' },
];

const fmt = (n, digits) => (Number.isFinite(n) ? n.toFixed(digits) : '0');

export default function ProDrawer({ state }) {
  const [citationsOpen, setCitationsOpen] = useState(false);
  const r = state.readouts || {};
  const free = state.scenarioId === 'free_sandbox';
  const list = Object.values(CITATIONS);
  return (
    <aside class="pro-wrap">
      <div class="pro-buttons">
        <button type="button" class="locale-pill" onClick={() => cycleLocaleAction()}>
          {t('locale.' + state.locale)}
        </button>
        <button
          type="button"
          class={'drawer-toggle' + (state.drawerOpen ? ' is-open' : '')}
          aria-expanded={state.drawerOpen}
          onClick={() => toggleDrawer()}
        >
          {t('drawer.toggle')}
        </button>
      </div>
      {state.drawerOpen && (
        <div class="pro-drawer">
          <section>
            <h2>{t('drawer.layers')}</h2>
            <div class="seg">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  class={'seg-btn' + (state.viewMode === v.id ? ' is-active' : '')}
                  aria-pressed={state.viewMode === v.id}
                  onClick={() => setViewMode(v.id)}
                >
                  {t(v.key)}
                </button>
              ))}
            </div>
          </section>
          {free && (
            <section>
              <h2>{t('drawer.landform')}</h2>
              <div class="seg">
                {FREE_LANDFORMS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    class={'seg-btn' + (state.landformId === l.id ? ' is-active' : '')}
                    aria-pressed={state.landformId === l.id}
                    onClick={() => selectLandform(l.id)}
                  >
                    {t(l.key)}
                  </button>
                ))}
              </div>
            </section>
          )}
          <section>
            <h2>{t('drawer.readouts')}</h2>
            <dl class="readouts">
              <div>
                <dt>{t('readout.slideArea')}</dt>
                <dd>
                  {fmt(r.slideAreaPct, 1)}
                  {t('unit.percent')}
                </dd>
              </div>
              <div>
                <dt>{t('readout.slideVolume')}</dt>
                <dd>
                  {fmt(r.slideVolumeM3, 0)} {t('unit.volume')}
                </dd>
              </div>
              <div>
                <dt>{t('readout.debris')}</dt>
                <dd>{t('debris.' + (r.debrisStatus || 'idle'))}</dd>
              </div>
              <div>
                <dt>{t('readout.meanFos')}</dt>
                <dd>{fmt(r.meanFos, 2)}</dd>
              </div>
              <div>
                <dt>{t('readout.runoff')}</dt>
                <dd>
                  {fmt(r.peakRunoff, 2)} {t('unit.runoff')}
                </dd>
              </div>
              <div>
                <dt>{t('readout.damage')}</dt>
                <dd>
                  {fmt(r.damagePct, 1)}
                  {t('unit.percent')}
                </dd>
              </div>
            </dl>
          </section>
          <section>
            <button
              type="button"
              class="citations-toggle"
              aria-expanded={citationsOpen}
              onClick={() => setCitationsOpen(!citationsOpen)}
            >
              {t('drawer.citations')}
            </button>
            {citationsOpen && (
              <div class="citations">
                <p>{t('citation.note')}</p>
                <ul>
                  {list.map((c, i) => (
                    <li key={i}>
                      <span>
                        {c.authors}（{c.year}）{c.journal}
                      </span>
                      <strong>{c.title}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}
    </aside>
  );
}

import { useMemo, useState } from 'preact/hooks';
import { CITATIONS } from '../core/citations.js';
import { computeFields, weatherStats } from '../core/physics/weather.core.js';
import { t } from '../i18n/index.js';
import { getSim, setViewMode } from '../store/sandboxStore.js';
import {
  setDrawerTab, setOverlayOption, setSunHour, setVE, setSoil, setSoilZ, setBaseVeg,
  setWeather,
} from '../store/geoActions.js';

const TABS = [{ id: 'view', key: 'tab.view' }, { id: 'geo', key: 'tab.geo' }, { id: 'criteria', key: 'tab.criteria' }];
const VIEWS = [
  { id: 0, key: 'view.real' }, { id: 1, key: 'view.fos' }, { id: 2, key: 'view.flow' },
  { id: 3, key: 'view.elev' }, { id: 4, key: 'view.slope' }, { id: 5, key: 'view.wind' },
];
const SOILS = ['sand', 'loam', 'clay'];
const fmt = (n, d) => (Number.isFinite(n) ? n.toFixed(d) : '0');

function Row({ label, min, max, step, value, disabled, onInput }) {
  return (
    <label class="ctl-row">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
        onInput={(e) => onInput(Number(e.currentTarget.value))} />
    </label>
  );
}

function Chip({ on, label, onClick, disabled }) {
  return (
    <button type="button" class={'btn-mech seg-btn' + (on ? ' is-active' : '')}
      aria-pressed={!!on} disabled={disabled} onClick={onClick}>{label}</button>
  );
}

function WeatherReadout({ state }) {
  const f = useMemo(() => {
    const sim = getSim();
    if (!sim) return null;
    const grid = sim.workGrid || sim.grid;
    return weatherStats(grid, computeFields(grid, { t0: state.seaTemp, rain: state.rain, windDirDeg: state.windDirDeg }));
  }, [state.rain, state.windDirDeg, state.seaTemp, state.version, state.landformId, state.seed]);
  if (!f) return null;
  return (
    <dl class="readouts">
      <div><dt>{t('weather.windward', { v: fmt(f.meanPrecipWindward, 1) })}</dt></div>
      <div><dt>{t('weather.leeward', { v: fmt(f.meanPrecipLeeward, 1) })}</dt></div>
      <div><dt>{t('weather.foehn', { v: fmt(f.maxDelta, 1) })}</dt></div>
    </dl>
  );
}

function ViewTab({ state }) {
  const mins = Math.floor(state.sunHour);
  const mm = Math.round((state.sunHour - mins) * 60);
  const time = `${String(mins).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const opt = (key, val) => setOverlayOption(key, val);
  return (
    <>
      <section>
        <h2>{t('drawer.layers')}</h2>
        <div class="seg">
          {VIEWS.map((v) => (
            <Chip key={v.id} on={state.viewMode === v.id} label={t(v.key)} onClick={() => setViewMode(v.id)} />
          ))}
        </div>
        <div class="toggle-row">
          <Chip on={state.wireMode === 1} label={t('view.wire')} onClick={() => opt('wireMode', state.wireMode === 1 ? 0 : 1)} />
          <Chip on={state.wireMode === 2} label={t('view.xray')} onClick={() => opt('wireMode', state.wireMode === 2 ? 0 : 2)} />
          <Chip on={state.showContours} label={t('view.contours')} onClick={() => opt('showContours', !state.showContours)} />
          <Chip on={state.showWind} label={t('view.windArrows')} onClick={() => opt('showWind', !state.showWind)} />
          <Chip on={state.profileOpen} label={t('view.profile')} onClick={() => opt('profileOpen', !state.profileOpen)} />
        </div>
      </section>
      <section>
        <Row label={`${t('sun.label')} ${time}`} min={5} max={20} step={0.5} value={state.sunHour}
          onInput={(v) => setSunHour(v)} />
      </section>
    </>
  );
}

function GeoTab({ state }) {
  const lab = state.mode === 'lab';
  return (
    <>
      {!lab && <p class="geo-note">{t('geo.labOnly')}</p>}
      <section>
        <h2>{t('geo.soil')}</h2>
        <div class="seg">
          {SOILS.map((s) => (
            <Chip key={s} on={state.soil === s} label={t('soil.' + s)} disabled={!lab} onClick={() => setSoil(s)} />
          ))}
        </div>
        <Row label={t('geo.soilZ', { n: fmt(state.soilZ, 1) })} min={0.5} max={4} step={0.1}
          value={state.soilZ} disabled={!lab} onInput={(v) => setSoilZ(v)} />
        <Row label={t('geo.baseVeg', { n: Math.round(state.baseVeg * 100) })} min={0} max={1} step={0.05}
          value={state.baseVeg} disabled={!lab} onInput={(v) => setBaseVeg(v)} />
        <Row label={t('geo.ve', { n: fmt(state.ve, 1) })} min={0.5} max={5} step={0.1}
          value={state.ve} disabled={!lab} onInput={(v) => setVE(v)} />
      </section>
      <section>
        <h2>{t('tab.geo')}</h2>
        <Row label={t('geo.windDir', { n: Math.round(state.windDirDeg) })} min={0} max={360} step={5}
          value={state.windDirDeg} disabled={!lab} onInput={(v) => setWeather({ windDirDeg: v })} />
        <Row label={t('geo.windSpeed', { n: fmt(state.windSpeed, 1) })} min={0} max={15} step={0.5}
          value={state.windSpeed} disabled={!lab} onInput={(v) => setWeather({ windSpeed: v })} />
        <Row label={t('geo.seaTemp', { n: fmt(state.seaTemp, 0) })} min={0} max={35} step={1}
          value={state.seaTemp} disabled={!lab} onInput={(v) => setWeather({ t0: v })} />
        <WeatherReadout state={state} />
      </section>
    </>
  );
}

function CritRow({ ok, label }) {
  return (
    <div class="crit-row">
      <span class={'light' + (ok ? ' is-on' : '')} />
      <span>{label}</span>
      <b>{t(ok ? 'crit.pass' : 'crit.fail')}</b>
    </div>
  );
}

function CriteriaTab({ state }) {
  const [open, setOpen] = useState(false);
  const r = state.readouts || {};
  const d = state.diagnosis || { applicable: false };
  const list = Object.values(CITATIONS);
  return (
    <>
      <section>
        <h2>{t('crit.title')}</h2>
        <div class="crit-box">
          <div class="crit-head"><span>{t('crit.fos')}</span><b>{fmt(r.meanFos, 2)}</b></div>
          <p class="crit-rule">{t('crit.fosRule')}</p>
          <p class="crit-rule">{t('crit.damage')}</p>
        </div>
        <div class="crit-box">
          <div class="crit-head">
            <span>{t('crit.debris')}</span>
            {d.applicable && <b>{t('crit.channels', { n: d.counts.channel })}</b>}
          </div>
          {!d.applicable ? <p class="crit-rule">{t('crit.notApplicable')}</p> : (
            <>
              <CritRow ok={d.counts.slope > 0} label={t('crit.slope')} />
              <CritRow ok={d.counts.area > 0} label={t('crit.area')} />
              <CritRow ok={d.counts.hydro > 0} label={t('crit.hydro')} />
              <CritRow ok={d.sourceOK} label={t('crit.source')} />
              <p class="crit-rule">{t('crit.start', { n: d.counts.start })}</p>
            </>
          )}
        </div>
      </section>
      <section>
        <h2>{t('drawer.readouts')}</h2>
        <dl class="readouts">
          <div><dt>{t('readout.slideArea')}</dt><dd>{fmt(r.slideAreaPct, 1)}{t('unit.percent')}</dd></div>
          <div><dt>{t('readout.slideVolume')}</dt><dd>{fmt(r.slideVolumeM3, 0)} {t('unit.volume')}</dd></div>
          <div><dt>{t('readout.debris')}</dt><dd>{t('debris.' + (r.debrisStatus || 'idle'))}</dd></div>
          <div><dt>{t('readout.meanFos')}</dt><dd>{fmt(r.meanFos, 2)}</dd></div>
          <div><dt>{t('readout.runoff')}</dt><dd>{fmt(r.peakRunoff, 2)} {t('unit.runoff')}</dd></div>
          <div><dt>{t('readout.damage')}</dt><dd>{fmt(r.damagePct, 1)}{t('unit.percent')}</dd></div>
        </dl>
      </section>
      <section>
        <button type="button" class="btn-mech citations-toggle" aria-expanded={open}
          onClick={() => setOpen(!open)}>{t('drawer.citations')}</button>
        {open && (
          <div class="citations">
            <p>{t('citation.note')}</p>
            <ul>
              {list.map((c, i) => (
                <li key={i}>
                  <span>{c.authors}（{c.year}）{c.journal}</span>
                  <a href={c.url} target="_blank" rel="noreferrer">{c.title}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}

export default function DrawerTabs({ state }) {
  const tab = state.drawerTab || 'view';
  return (
    <div class="drawer-tabs">
      <div class="tab-row">
        {TABS.map((x) => (
          <button key={x.id} type="button" class={'btn-mech tab-btn' + (tab === x.id ? ' is-active' : '')}
            aria-pressed={tab === x.id} onClick={() => setDrawerTab(x.id)}>{t(x.key)}</button>
        ))}
      </div>
      <div class="tab-body">
        {tab === 'view' && <ViewTab state={state} />}
        {tab === 'geo' && <GeoTab state={state} />}
        {tab === 'criteria' && <CriteriaTab state={state} />}
      </div>
    </div>
  );
}

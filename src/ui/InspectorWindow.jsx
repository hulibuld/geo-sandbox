// src/ui/InspectorWindow.jsx —— 8 专题图层切换、叠加显示、气象沙盘滑块与地质参数（自由沙盘可调）。
import { useStore } from '../store/hooks.js';
import { weatherSummary } from '../core/geoAnalysis.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import {
  setViewMode, setOverlayOption, setWeather, setSunHour, setSoil, setSoilZ, setBaseVeg, setVE,
} from '../store/geoActions.js';
import { setShowFps } from '../store/viewActions.js';
import {
  stepErosion, toggleErosionPlay, resetErosion, stepWind, toggleWindPlay, resetWind,
} from '../store/erosionActions.js';
import Range from './controls.jsx';
import Icon from './icons.jsx';

const VIEWS = ['real', 'fos', 'slope', 'aspect', 'flow', 'elev', 'temp', 'precip', 'erode'];
const TOGGLES = [
  ['showContours', 'view.contours'], ['showHachure', 'view.hachure'], ['showKmGrid', 'view.kmGrid'],
  ['showBase', 'view.base'], ['showWind', 'view.windArrows'], ['showParts', 'view.parts'],
  ['colorblind', 'view.colorblind'],
];
const SOILS = [['sand', 'soil.sand'], ['loam', 'soil.loam'], ['clay', 'soil.clay']];

function Slider({ label, value, min, max, step, onChange, unit }) {
  return (
    <label class="slider-row">
      <span>{label}</span>
      <Range value={value} min={min} max={max} step={step} onInput={(e) => onChange(Number(e.target.value))} />
      <em>{value}{unit || ''}</em>
    </label>
  );
}

export default function InspectorWindow() {
  const s = useStore();
  const sim = store.getSim();
  if (!sim) return null;
  const lab = !!sim.scenario.free;
  const ws = weatherSummary(sim);
  const isDay = s.sunHour >= 6 && s.sunHour < 18;
  return (
    <div class="inspector">
      <section>
        <h4>{t('inspector.layers')}</h4>
        <div class="chip-grid">
          {VIEWS.map((v, i) => (
            <button key={v} type="button" class={`chip${s.viewMode === i ? ' is-on' : ''}`} aria-pressed={s.viewMode === i} onClick={() => setViewMode(i)}>
              {t('view.' + v)}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h4>{t('inspector.display')}</h4>
        <div class="chk-grid">
          {TOGGLES.map(([key, label]) => (
            <label key={key} class="chk">
              <input type="checkbox" checked={!!s[key]} onChange={(e) => setOverlayOption(key, e.target.checked)} />
              {t(label)}
            </label>
          ))}
        </div>
        <div class="seg-row">
          <button type="button" class={`seg${s.wireMode === 0 ? ' is-on' : ''}`} onClick={() => setOverlayOption('wireMode', 0)}>{t('view.base')}</button>
          <button type="button" class={`seg${s.wireMode === 1 ? ' is-on' : ''}`} onClick={() => setOverlayOption('wireMode', 1)}>{t('view.wire')}</button>
          <button type="button" class={`seg${s.wireMode === 2 ? ' is-on' : ''}`} onClick={() => setOverlayOption('wireMode', 2)}>{t('view.xray')}</button>
        </div>
        <label class="chk">
          <input type="checkbox" checked={!!s.showFps} onChange={(e) => setShowFps(e.target.checked)} />
          {t('inspector.showFps')}
        </label>
        <Slider label={t('geo.ve', { n: '' })} value={s.ve.toFixed(2)} min={0.5} max={5} step={0.05} unit="×" onChange={(v) => setVE(v)} />
      </section>
      <section>
        <h4>{t('erosion.title')}</h4>
        <div class="seg-row">
          <button type="button" class={`seg${s.erodingPlay ? ' is-on' : ''}`} aria-pressed={!!s.erodingPlay} onClick={toggleErosionPlay}>
            {t('erosion.flow')} · {s.erodingPlay ? t('erosion.pause') : t('erosion.play')}
          </button>
          <button type="button" class="seg" onClick={stepErosion}>{t('erosion.step')}</button>
          <button type="button" class="seg" onClick={resetErosion}>{t('erosion.reset')}</button>
        </div>
        <div class="seg-row">
          <button type="button" class={`seg${s.windPlay ? ' is-on' : ''}`} aria-pressed={!!s.windPlay} onClick={toggleWindPlay}>
            {t('erosion.wind')} · {s.windPlay ? t('erosion.pause') : t('erosion.play')}
          </button>
          <button type="button" class="seg" onClick={stepWind}>{t('erosion.step')}</button>
          <button type="button" class="seg" onClick={resetWind}>{t('erosion.reset')}</button>
        </div>
      </section>
      {/* 气象沙盘与地质参数只在自由沙盘里可调：防灾实训下整段隐去 */}
      {lab && (
        <section>
          <h4>{t('inspector.weather')}</h4>
          <Slider label={t('weather.windDir', { n: '' })} value={Math.round(s.windDirDeg)} min={0} max={360} step={5} unit="°" onChange={(v) => setWeather({ windDirDeg: v })} />
          <Slider label={t('weather.windSpeed', { n: '' })} value={Math.round(s.windSpeed)} min={0} max={20} step={1} unit=" m/s" onChange={(v) => setWeather({ windSpeed: v })} />
          <Slider label={t('weather.t0', { n: '' })} value={Math.round(s.seaTemp)} min={0} max={38} step={1} unit=" ℃" onChange={(v) => setWeather({ t0: v })} />
          <Slider label={<><Icon name={isDay ? 'sun' : 'moon'} size={13} /> {t('weather.sunHour')}</>} value={Math.round(s.sunHour)} min={0} max={23} step={1} unit=" h" onChange={setSunHour} />
          <div class="kv"><span>{t('weather.summitTemp', { v: ws.summitTemp.toFixed(1) })}</span></div>
          <div class="kv"><span>{t('weather.windward', { v: ws.meanPrecipWindward.toFixed(0) })}</span></div>
          <div class="kv"><span>{t('weather.leeward', { v: ws.meanPrecipLeeward.toFixed(0) })}</span></div>
          <div class="kv"><span>{t('weather.foehn', { v: ws.maxDelta.toFixed(1) })}</span></div>
        </section>
      )}
      {lab && (
        <section>
          <h4>{t('inspector.geo')}</h4>
          <div class="seg-row">
            {SOILS.map(([id, key]) => (
              <button key={id} type="button" class={`seg${s.soil === id ? ' is-on' : ''}`} onClick={() => setSoil(id)}>{t(key)}</button>
            ))}
          </div>
          <Slider label={t('geo.soilZ', { n: '' })} value={s.soilZ} min={0.5} max={5} step={0.1} unit=" m" onChange={(v) => setSoilZ(v)} />
          <Slider label={t('geo.veg', { n: '' })} value={Math.round(s.baseVeg * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => setBaseVeg(v / 100)} />
        </section>
      )}
    </div>
  );
}

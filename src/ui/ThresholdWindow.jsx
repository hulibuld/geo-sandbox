// src/ui/ThresholdWindow.jsx —— 灾害判据与阈值仪：FoS 三区、泥石流四要素、逐户受损红线与死因。
import { useStore } from '../store/hooks.js';
import { thresholdData } from '../core/geoAnalysis.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';

let cache = { key: '', data: null };
function readThreshold(sim) {
  const key = `${sim.version}|${sim.rain}|${sim.steps}|${sim.houses.filter((h) => h.damaged).length}`;
  if (cache.key !== key) {
    cache = { key, data: thresholdData(sim) };
  }
  return cache.data;
}

function Bar({ pct, tone }) {
  return (
    <div class="meter">
      <span class={`meter-fill tone-${tone}`} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export default function ThresholdWindow() {
  const s = useStore();
  const sim = store.getSim();
  if (!sim) return null;
  const d = readThreshold(sim);
  const fos = d.fos;
  const db = d.debris;
  return (
    <div class="threshold">
      <section>
        <h4>{t('threshold.fos')}</h4>
        <p class="win-hint">{t('threshold.fosRule')}</p>
        <div class="kv"><span>{t('threshold.slideArea', { v: fos.slidePct.toFixed(1) })}</span><span>FoS {fos.meanFos.toFixed(2)}</span></div>
        <Bar pct={fos.slidePct + fos.warnPct} tone="warn" />
        <Bar pct={fos.slidePct} tone="bad" />
        <div class="kv"><span>{t('threshold.pore', { v: fos.poreRatio.toFixed(2) })}</span></div>
        <div class="kv"><span>{t('threshold.root', { lo: fos.rootMin, hi: fos.rootMax.toFixed(0) })}</span></div>
      </section>
      <section>
        <h4>{t('threshold.debris')}</h4>
        {db.applicable ? (
          <>
            <div class="kv">
              <span>{t('threshold.rainNow', { v: db.rainNow })}</span>
              <span>{db.rainCrit != null ? t('threshold.rainCrit', { v: Math.round(db.rainCrit) }) : '—'}</span>
            </div>
            <Bar pct={db.rainCrit ? (db.rainNow / db.rainCrit) * 100 : 0} tone={db.rainCrit && db.rainNow >= db.rainCrit ? 'bad' : 'ok'} />
            <div class="kv">
              <span>{t('threshold.supply', { v: ((db.sourceAmount / db.sourceThreshold) * 100).toFixed(0) })}</span>
              <span>{t('threshold.start', { n: db.startCount })}</span>
            </div>
            <div class="kv">
              <span>{t('threshold.shear', { a: db.tau.toFixed(1), b: db.tauC.toFixed(1) })}</span>
            </div>
            <Bar pct={db.tauC > 0 ? (db.tau / db.tauC) * 100 : 0} tone={db.tau >= db.tauC ? 'bad' : 'ok'} />
          </>
        ) : (
          <p class="win-hint">{t('threshold.noDebris')}</p>
        )}
      </section>
      <section>
        <h4>{t('threshold.damage')}</h4>
        <p class="win-hint">{t('threshold.damageRule')}</p>
        <ul class="house-list">
          {d.houses.map((h) => (
            <li key={h.n} class={h.damaged ? 'is-bad' : h.relocated ? 'is-moved' : ''}>
              {t('threshold.houseLine', {
                n: h.n,
                pos: h.relocated ? t('pos.new') : t('pos.orig'),
                cause: t('cause.' + h.cause),
                metric: Number(h.damaged ? h.metric : h.deposit || 0).toFixed(2),
              })}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

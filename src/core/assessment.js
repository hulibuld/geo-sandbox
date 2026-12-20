// src/core/assessment.js —— 判据诊断、零干预基线缓存、评级、勋章与 .md 实验报告。
import { channelFields, supplyArea, evaluate, DEMO } from './physics/debris.core.js';
import { effectiveSource } from './intervention.js';
import { createSimulation, startStorm, step, finish } from './simulation.js';
import { t } from '../i18n/index.js';

const BASELINE_CACHE = new Map();
const BASELINE_PENDING = new Map();
const BADGE_KEY = 'geo_badges';
const VISIT_KEY = 'geo_landforms';
export const BADGES = ['zero_loss', 'high_efficiency', 'debris_tamer', 'field_surveyor'];
let badgeState = null;

function readJSON(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* 本地存储不可用时仅本次会话生效 */ }
}
// diagnoseDebris：泥石流四要素诊断。仅在剧本/地貌/种子/雨强/土质变化时重算，刷笔不触发。
export function diagnoseDebris(sim) {
  if (!sim.scenario.debris) return { applicable: false };
  const key = baselineKey(sim);
  if (sim.diagCache && sim.diagKey === key) return sim.diagCache;
  const grid = sim.workGrid;
  const fields = channelFields(grid);
  const supply = supplyArea(grid);
  const src = effectiveSource(sim, supply, sim.rain);
  const ev = evaluate(fields, {
    rain: sim.rain, dM: 0.05, C: 0.5, W: 31.25,
    sourceOK: src >= DEMO.sourceThreshold, sourceRain: 0,
  });
  const out = {
    applicable: true, counts: ev.counts, sourceOK: ev.sourceOK,
    sourceAmount: src, sourceThreshold: DEMO.sourceThreshold,
  };
  sim.diagCache = out;
  sim.diagKey = key;
  return out;
}
export function baselineKey(sim) {
  return [sim.scenario.id, sim.landformId, sim.seed, sim.rain, sim.soil, sim.soilZ, sim.baseVeg].join('|');
}
export function getCachedBaseline(sim) {
  return BASELINE_CACHE.get(baselineKey(sim)) || null;
}
// prefetchBaseline：异步后台运行一次零干预基准并缓存，结算时直接取用，不阻塞弹窗。
export function prefetchBaseline(sim, cb) {
  const key = baselineKey(sim);
  if (BASELINE_CACHE.has(key)) {
    if (cb) cb(BASELINE_CACHE.get(key));
    return;
  }
  if (BASELINE_PENDING.has(key)) {
    if (cb) BASELINE_PENDING.get(key).push(cb);
    return;
  }
  BASELINE_PENDING.set(key, cb ? [cb] : []);
  const opts = {
    landformId: sim.landformId, seed: sim.seed, soil: sim.soil,
    soilZ: sim.soilZ, baseVeg: sim.baseVeg,
  };
  setTimeout(() => {
    if (!BASELINE_CACHE.has(key)) {
      const base = createSimulation(sim.scenario, opts);
      startStorm(base);
      while (base.running) step(base);
      BASELINE_CACHE.set(key, finish(base));
    }
    const cbs = BASELINE_PENDING.get(key) || [];
    BASELINE_PENDING.delete(key);
    for (const f of cbs) f(BASELINE_CACHE.get(key));
  }, 0);
}
export function gradeResult(result, budgetLeft, budgetMax) {
  const remain = Number.isFinite(budgetMax) && budgetMax > 0 ? budgetLeft / budgetMax : 1;
  if (result.damaged === 0 && remain >= 0.2) return 'S';
  if (result.damagePct <= 15) return 'A';
  if (result.damagePct <= 40) return 'B';
  return 'C';
}
function loadBadges() {
  if (!badgeState) badgeState = readJSON(BADGE_KEY, {}) || {};
  return badgeState;
}
function unlock(id) {
  const m = loadBadges();
  if (m[id]) return false;
  m[id] = true;
  writeJSON(BADGE_KEY, m);
  return true;
}
export function getBadges() {
  const m = loadBadges();
  return BADGES.filter((b) => m[b]);
}
export function awardBadges(result, budgetLeft, budgetMax) {
  const got = [];
  if (result.total > 0 && result.damaged === 0 && unlock('zero_loss')) got.push('zero_loss');
  if (gradeResult(result, budgetLeft, budgetMax) === 'S' && unlock('high_efficiency')) got.push('high_efficiency');
  if (result.scenarioId === 'southwest_gorge' && result.goalPass === true && unlock('debris_tamer')) got.push('debris_tamer');
  return got;
}
export function markLandformVisited(id) {
  const list = readJSON(VISIT_KEY, []) || [];
  if (!list.includes(id)) {
    list.push(id);
    writeJSON(VISIT_KEY, list);
  }
  return list.length >= 7 && unlock('field_surveyor');
}
export function buildReportMarkdown({ result, baseline, grade, badges, scenarioName, landformName, goalP, dateStr }) {
  const L = [];
  L.push(`# ${t('report.title')}`, '');
  L.push(`- ${t('report.scenario')}：${scenarioName}`);
  L.push(`- ${t('report.landform')}：${landformName}`);
  L.push(`- ${t('report.params')}：${result.rain} mm/d · ${t('soil.' + result.soil)} · ${result.soilZ} m · seed ${result.seed}`);
  L.push(`- ${t('report.grade')}：${grade}（${t('result.grade.' + grade)}）`, '');
  L.push(`## ${t('report.result')}`, '');
  L.push(`- ${t('hud.safe', { n: result.safe })} / ${t('hud.damaged', { n: result.damaged })} / ${t('hud.evacuated', { n: result.evacuated })}`);
  L.push(`- ${t('result.volume', { v: Math.round(result.volumeM3) })}`);
  L.push(`- ${t('readout.meanFos')}：${result.meanFos.toFixed(2)}`);
  if (result.goalPass != null) {
    L.push(`- ${t(result.goalPass ? 'result.goalPass' : 'result.goalFail', { p: goalP })}`);
  }
  L.push('', `## ${t('report.baseline')}`, '');
  L.push(baseline
    ? `- ${t('result.baseline', { d: baseline.damaged, v: Math.round(baseline.volumeM3) })}`
    : `- ${t('result.baselinePending')}`);
  L.push('', `## ${t('report.houses')}`, '');
  const dmg = (result.houses || []).filter((h) => h.damaged);
  if (dmg.length) for (const h of dmg) L.push(`- ${t('result.houseLine', { n: h.n, d: h.deposit.toFixed(2) })}`);
  else L.push(`- ${t('result.noDamage')}`);
  L.push('', `## ${t('report.badges')}`, '');
  if (badges.length) for (const b of badges) L.push(`- ${t('badge.' + b)}`);
  else L.push('- —');
  L.push('', `_${t('report.footer')} ${dateStr || ''}_`);
  return L.join('\n');
}
export function downloadReport(md, filename) {
  if (typeof document === 'undefined') return;
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'geo-sandbox-report.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

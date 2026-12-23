// src/store/exportActions.js —— 导出（PNG/SVG/HTML/JSON/#s=）、分屏对比、方案 A/B 与窗口布局重置。
import { gradeResult } from '../core/assessment.js';
import { buildSnapshot, applySnapshot, encodeSnapshot, planMetrics } from '../core/snapshot.js';
import {
  buildContourSvg, buildProfileSvg, buildReportHtml, capturePng, downloadText, downloadDataUrl,
} from '../core/reportExport.js';
import { t } from '../i18n/index.js';
import { resetWindowLayout } from './windowStore.js';
import { cartoState } from '../scene/SceneManager.js';
import {
  getState, getSim, notify, syncSim, resetTransient, setHint,
} from './sandboxStore.js';

let sceneCanvas = null;
export function setSceneCanvas(c) { sceneCanvas = c; }

export function setExportOpen(open) { getState().exportOpen = !!open; notify(); }
export function setCompareOpen(open) {
  const st = getState();
  st.compareOpen = !!open;
  if (open && sceneCanvas) {
    try { st.afterShot = sceneCanvas.toDataURL('image/jpeg', 0.78); } catch (e) { st.afterShot = null; }
  }
  notify();
}
export function setBeforeShot(url) {
  const st = getState();
  if (url && !st.beforeShot) st.beforeShot = url;
}

export function savePlan(slot) {
  const st = getState();
  const sim = getSim();
  if (!sim || !st.result) return;
  const g = gradeResult(st.result, st.result.budgetLeft, st.result.budgetMax);
  st.plans = {
    ...st.plans,
    [slot]: {
      snap: buildSnapshot(sim, st),
      metrics: planMetrics(sim, st.result, g, st.baseline),
      at: Date.now(),
    },
  };
  setHint('snap.done');
  notify();
}
export function loadPlan(slot) {
  const st = getState();
  const sim = getSim();
  const plan = st.plans[slot];
  if (!sim || !plan) return;
  resetTransient();
  applySnapshot(sim, plan.snap);
  st.scenarioId = sim.scenario.id;
  st.mode = sim.scenario.free ? 'lab' : 'defense';
  if (plan.snap.a) st.profile = { a: plan.snap.a, b: plan.snap.b || st.profile.b };
  st.result = null;
  syncSim();
  notify();
}
export function clearPlan(slot) {
  const st = getState();
  st.plans = { ...st.plans, [slot]: null };
  notify();
}

export function exportPng() {
  const sim = getSim();
  if (!sim || !sceneCanvas) return;
  const url = capturePng(sceneCanvas, {
    title: t('app.title'), sub: `${t('landform.' + sim.landformId)} · ${sim.rain} mm/d · seed ${sim.seed}`,
    metersPerPx: cartoState.metersPerPx, azimuth: cartoState.azimuth,
  });
  downloadDataUrl(`geo-survey-${sim.landformId}.png`, url);
}
export function exportSvg() {
  const sim = getSim();
  if (!sim) return;
  downloadText(`geo-contours-${sim.landformId}.svg`, buildContourSvg(sim, getState()), 'image/svg+xml;charset=utf-8');
}
export function exportHtml() {
  const sim = getSim();
  const st = getState();
  if (!sim) return;
  const works = { forest: 0, ditch: 0, wall: 0 };
  if (!st.result) {
    const int = sim.int;
    for (let k = 0; k < int.treeCenter.length; k++) {
      if (int.treeCenter[k]) works.forest++;
      if (int.ditch[k]) works.ditch++;
      if (int.wall[k]) works.wall++;
    }
  }
  const res = st.result || {
    houses: sim.houses.map((h, idx) => ({
      n: idx + 1, relocated: !!h.relocated, damaged: !!h.damaged,
      damageCause: h.damageCause || 'none', deposit: h.deposit || 0,
    })),
    works, budgetLeft: sim.budget,
    total: sim.houses.length, damaged: sim.houses.filter((h) => h.damaged).length,
    relocated: sim.houses.filter((h) => h.relocated).length, slideVolumeM3: 0,
  };
  const g = st.result ? gradeResult(st.result, st.result.budgetLeft, st.result.budgetMax) : { grade: '-', stars: 0 };
  const png = sceneCanvas
    ? capturePng(sceneCanvas, { title: t('app.title'), sub: '', metersPerPx: cartoState.metersPerPx, azimuth: cartoState.azimuth })
    : null;
  const html = buildReportHtml({
    title: t('report.title'), sub: `${t('landform.' + sim.landformId)} · ${sim.rain} mm/d`,
    dateStr: new Date().toISOString().slice(0, 10), result: res, grade: g, badges: st.badges,
    baseline: st.baseline, pngDataUrl: png,
    contourSvg: buildContourSvg(sim, st), profileSvg: buildProfileSvg(sim, st.profile),
    causeName: (c) => t('cause.' + c), badgeName: (b) => t('badge.' + b),
    questions: [t('report.q1'), t('report.q2'), t('report.q3')], footer: t('report.footer'),
  });
  downloadText(`geo-report-${sim.landformId}.html`, html, 'text/html;charset=utf-8');
}
export function exportJson() {
  const sim = getSim();
  if (!sim) return;
  downloadText('geo-project.json', JSON.stringify(buildSnapshot(sim, getState()), null, 2), 'application/json;charset=utf-8');
}
export function importJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const snap = JSON.parse(String(reader.result));
      const sim = getSim();
      if (!sim || !applySnapshot(sim, snap)) throw new Error('bad');
      resetTransient();
      const st = getState();
      st.scenarioId = sim.scenario.id;
      st.mode = sim.scenario.free ? 'lab' : 'defense';
      if (snap.a) st.profile = { a: snap.a, b: snap.b || st.profile.b };
      setHint('hint.imported');
      syncSim();
      notify();
    } catch (e) {
      setHint('hint.importFail');
      notify();
    }
  };
  reader.readAsText(file);
}
export async function copyShareLink() {
  const sim = getSim();
  if (!sim) return;
  const code = encodeSnapshot(buildSnapshot(sim, getState()));
  const url = `${location.origin}${location.pathname}#s=${code}`;
  try { history.replaceState(null, '', `#s=${code}`); } catch (e) { /* 地址栏兜底不可用时忽略 */ }
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      ok = true;
    }
  } catch (e) { ok = false; }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch (e) { ok = false; }
  }
  setHint(ok ? 'hint.copied' : 'hint.copyFail');
  notify();
}
export function resetLayout() {
  resetWindowLayout();
  notify();
}

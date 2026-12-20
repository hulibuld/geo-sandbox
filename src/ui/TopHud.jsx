// src/ui/TopHud.jsx —— 顶栏：主模式、核心操作、侧栏入口、工具组与地貌/机位控制的分级布局。
import { useRef } from 'preact/hooks';
import { useStore, useWindows } from '../store/hooks.js';
import { toggleWindow } from '../store/windowStore.js';
import { SCENARIOS, FREE_LANDFORMS, PART_PRESETS, DUNE_KINDS, scenarioById } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { selectScenario } from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';

const WINDOW_BTNS = [
  ['contour2d', 'top.winContour'], ['profile', 'top.winProfile'], ['threshold', 'top.winThreshold'],
  ['borehole', 'top.winBorehole'], ['inspector', 'top.winInspector'], ['compare', 'top.winCompare'],
];
const CAMERAS = [
  ['persp', 'camera.persp'], ['top', 'camera.top'], ['low', 'camera.low'],
  ['village', 'camera.village'], ['profile', 'camera.profile'],
];
const THEMES = [['atlas', 'theme.atlas'], ['night', 'theme.night'], ['projector', 'theme.projector']];
const LOCALES = [['zh-CN', '简'], ['zh-TW', '繁'], ['en', 'EN']];

function Btn({ on, onClick, children, disabled, title, cls = '' }) {
  return (
    <button
      type="button"
      class={`hud-btn${on ? ' is-on' : ''}${cls ? ' ' + cls : ''}`}
      aria-pressed={on == null ? undefined : !!on}
      disabled={disabled}
      title={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function TopHud() {
  const s = useStore();
  const wins = useWindows();
  const fileRef = useRef(null);
  const sc = scenarioById(s.scenarioId);
  const lab = s.mode === 'lab';
  const statusKey = s.eroding ? 'status.eroding' : s.running ? 'status.running' : s.done ? 'status.done' : 'status.ready';
  return (
    <header class="top-hud">
      <div class="hud-row hud-main">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">◈</span>
          <div>
            <strong>{t('app.title')}</strong>
            <small>{t(sc.i18nKey)} · {s.gridN}×{s.gridN}</small>
          </div>
          <span class={`status-pill${s.running ? ' is-live' : s.done ? ' is-done' : ''}`}>{t(statusKey)}</span>
        </div>
        <div class="hud-modes" role="group" aria-label="mode">
          <Btn on={!lab} cls="is-mode" onClick={() => selectScenario(s.scenarioId === 'free_sandbox' ? 'zhejiang_hill' : s.scenarioId)}>{t('mode.defense')}</Btn>
          <Btn on={lab} cls="is-mode" onClick={() => selectScenario('free_sandbox')}>{t('mode.lab')}</Btn>
        </div>
        <span class="hud-sep" aria-hidden="true" />
        <div class="hud-group hud-primary">
          <Btn on={s.lectureOpen} cls="is-major" onClick={act.startLecture}>{t('top.lecture')}</Btn>
          <div class="export-wrap">
            <Btn on={s.exportOpen} cls="is-major" onClick={() => act.setExportOpen(!s.exportOpen)}>{t('top.export')} ▾</Btn>
            {s.exportOpen && (
              <div class="export-menu" role="menu">
                <button type="button" onClick={() => { act.exportPng(); act.setExportOpen(false); }}>{t('export.png')}</button>
                <button type="button" onClick={() => { act.exportSvg(); act.setExportOpen(false); }}>{t('export.svg')}</button>
                <button type="button" onClick={() => { act.exportHtml(); act.setExportOpen(false); }}>{t('export.html')}</button>
                <button type="button" onClick={() => { act.copyShareLink(); act.setExportOpen(false); }}>{t('export.link')}</button>
                <button type="button" onClick={() => { act.exportJson(); act.setExportOpen(false); }}>{t('export.json')}</button>
                <button type="button" onClick={() => fileRef.current && fileRef.current.click()}>{t('export.import')}</button>
                <button type="button" onClick={() => { act.resetLayout(); act.setExportOpen(false); }}>{t('export.resetLayout')}</button>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              class="visually-hidden"
              onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) act.importJsonFile(f); e.target.value = ''; }}
            />
          </div>
          <Btn cls="is-soft" onClick={() => act.openModal('misconceptions')}>{t('top.misconceptions')}</Btn>
          <Btn cls="is-soft" onClick={() => act.openModal('citations')}>{t('top.citations')}</Btn>
        </div>
        <div class="hud-spacer" />
        <div class="hud-group hud-tools">
          <Btn on={s.measureMode} cls="is-soft" onClick={act.toggleMeasure}>{t('top.measure')}</Btn>
          {LOCALES.map(([id, label]) => (
            <Btn key={id} on={s.locale === id} onClick={() => act.setLocaleAction(id)} cls="btn-locale is-mini">{label}</Btn>
          ))}
          {THEMES.map(([id, key]) => (
            <Btn key={id} on={s.theme === id} onClick={() => act.setTheme(id)} cls="is-mini">{t(key)}</Btn>
          ))}
        </div>
      </div>
      <div class="hud-row hud-sub">
        <div class="hud-group hud-panels" role="group" aria-label="panels">
          {WINDOW_BTNS.map(([id, key]) => (
            <Btn key={id} on={wins[id] && wins[id].open} cls="is-tab" onClick={() => toggleWindow(id)}>{t(key)}</Btn>
          ))}
        </div>
        <span class="hud-sep" aria-hidden="true" />
        {lab ? (
          <>
            <div class="hud-group">
              {FREE_LANDFORMS.map((l) => (
                <Btn key={l.id} on={s.landformId === l.id} cls="is-soft" onClick={() => act.selectLandform(l.id)}>{t(l.key)}</Btn>
              ))}
            </div>
            <label class="hud-select">
              <span>{t('lab.partPreset')}</span>
              <select value={s.partId || ''} onChange={(e) => { if (e.target.value) act.selectPart(e.target.value); }}>
                <option value="">—</option>
                {PART_PRESETS.map((p) => <option key={p.id} value={p.id}>{t(p.key)}</option>)}
              </select>
            </label>
            {s.landformId === 'dune' && (
              <div class="hud-group">
                {DUNE_KINDS.map((d) => (
                  <Btn key={d.id} on={s.duneKind === d.id} cls="is-soft" onClick={() => act.selectDuneKind(d.id)}>{t(d.key)}</Btn>
                ))}
              </div>
            )}
            {s.landformId === 'volcano' && (
              <label class="chk hud-chk">
                <input type="checkbox" checked={!!s.singlePeak} onChange={act.toggleSinglePeak} />
                {t('lab.singlePeak')}
              </label>
            )}
            <span class="hud-seed">{t('lab.seed', { n: s.seed })}</span>
            <Btn cls="is-soft" onClick={act.randomizeSeed}>{t('lab.randomSeed')}</Btn>
          </>
        ) : (
          <>
            {SCENARIOS.filter((x) => !x.free).map((x) => (
              <Btn key={x.id} on={s.scenarioId === x.id} cls="is-soft" onClick={() => selectScenario(x.id)}>{t(x.i18nKey)}</Btn>
            ))}
            <span class="hud-goal">{t('hud.goal', { p: sc.goalDamageMaxPct })}</span>
            <span class="hud-goal">{t('hud.badges', { n: s.badgeCount || 0 })}</span>
          </>
        )}
        <div class="hud-spacer" />
        <div class="hud-group">
          {CAMERAS.map(([id, key]) => (
            <Btn key={id} on={s.camPreset === id} cls="is-tab" onClick={() => act.setCamera(id)}>{t(key)}</Btn>
          ))}
          <Btn on={s.autoOrbit} cls="is-tab" onClick={act.toggleAutoOrbit}>{t('camera.orbit')}</Btn>
        </div>
      </div>
    </header>
  );
}

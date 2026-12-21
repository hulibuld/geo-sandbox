// src/ui/TopHud.jsx —— 顶栏三行：指挥条（品牌 / 模式 / 主操作 / 次级工具）、9 专题图层条、上下文与机位条。
import { useRef, useEffect } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { SCENARIOS, FREE_LANDFORMS, PART_PRESETS, DUNE_KINDS, scenarioById } from '../core/scenarios.js';
import { t } from '../i18n/index.js';
import { selectScenario } from '../store/sandboxStore.js';
import { setQuality, setMuted } from '../store/viewActions.js';
import * as act from '../store/geoActions.js';
import Icon from './icons.jsx';

const LAYERS = [
  [0, 'layer.real'], [1, 'layer.fos'], [2, 'layer.slope'], [3, 'layer.aspect'],
  [4, 'layer.flow'], [5, 'layer.elev'], [6, 'layer.temp'], [7, 'layer.precip'], [8, 'layer.erode'],
];
const THEMES = [['atlas', 'theme.atlas'], ['night', 'theme.night'], ['projector', 'theme.projector']];
const LOCALES = [['zh-CN', '简'], ['zh-TW', '繁'], ['en', 'EN']];
const QUALITIES = [['normal', 'q.normal', 'qualityNormal'], ['ultra', 'q.ultra', 'qualityUltra']];

export default function TopHud() {
  const s = useStore();
  useLocaleTick();
  const fileRef = useRef(null);
  const sc = scenarioById(s.scenarioId);
  const lab = s.mode === 'lab';
  const live = s.eroding || s.running;
  const statusKey = s.eroding ? 'status.eroding' : s.running ? 'status.running' : s.done ? 'status.done' : 'status.ready';
  const viewMode = s.viewMode | 0;

  // 导出菜单：点击菜单以外的任意位置即收起
  useEffect(() => {
    if (!s.exportOpen) return undefined;
    const onDocDown = (e) => {
      const wrap = document.querySelector('.export-wrap');
      if (wrap && !wrap.contains(e.target)) act.setExportOpen(false);
    };
    document.addEventListener('pointerdown', onDocDown, true);
    return () => document.removeEventListener('pointerdown', onDocDown, true);
  }, [s.exportOpen]);

  return (
    <header class="top-hud">
      <div class="hud-row hud-main">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true"><Icon name="mark" size={16} /></span>
          <div class="brand-text">
            <strong>{t('app.title')}</strong>
            <small>{t(sc.i18nKey)} · {s.gridN}×{s.gridN}</small>
          </div>
          <span class={`status-pill${live ? ' is-live' : s.done ? ' is-done' : ''}`} role="status">{t(statusKey)}</span>
        </div>

        <div class="hud-modes">
          <button
            type="button"
            class={`mode-btn${!lab ? ' is-on' : ''}`}
            aria-pressed={!lab}
            onClick={() => selectScenario(s.scenarioId === 'free_sandbox' ? 'zhejiang_hill' : s.scenarioId)}
          >
            {t('mode.defense')}
          </button>
          <button
            type="button"
            class={`mode-btn${lab ? ' is-on' : ''}`}
            aria-pressed={lab}
            onClick={() => selectScenario('free_sandbox')}
          >
            {t('mode.lab')}
          </button>
        </div>

        <div class="hud-group hud-primary">
          <button
            type="button"
            class={`hud-btn is-major${s.lectureOpen ? ' is-on' : ''}`}
            aria-pressed={s.lectureOpen}
            onClick={act.startLecture}
          >
            <Icon name="lecture" size={14} />{t('top.lecture')}
          </button>
          <div class="export-wrap">
            <button
              type="button"
              class={`hud-btn is-major${s.exportOpen ? ' is-on' : ''}`}
              aria-expanded={s.exportOpen}
              aria-haspopup="menu"
              onClick={() => act.setExportOpen(!s.exportOpen)}
            >
              <Icon name="export" size={14} />{t('top.export')}<Icon name="chevronDown" size={12} />
            </button>
            {s.exportOpen && (
              <div class="export-menu" role="menu">
                <button type="button" onClick={() => { act.exportPng(); act.setExportOpen(false); }}>{t('export.png')}</button>
                <button type="button" onClick={() => { act.exportSvg(); act.setExportOpen(false); }}>{t('export.svg')}</button>
                <button type="button" onClick={() => { act.exportHtml(); act.setExportOpen(false); }}>{t('export.html')}</button>
                <button type="button" onClick={() => { act.copyShareLink(); act.setExportOpen(false); }}>{t('export.link')}</button>
                <button type="button" onClick={() => { act.exportJson(); act.setExportOpen(false); }}>{t('export.json')}</button>
                <button type="button" onClick={() => { act.setExportOpen(false); if (fileRef.current) fileRef.current.click(); }}>{t('export.import')}</button>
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
        </div>

        <div class="hud-spacer" />

        <div class="hud-group hud-tools">
          {s.showFps && (
            <span class="readout on-bar" aria-live="off"><i>FPS</i><b>{s.liveFps || 0}</b></span>
          )}
          <div class="bar-seg" role="group" aria-label={t('q.normal')}>
            {QUALITIES.map(([id, key, icon]) => (
              <button
                key={id}
                type="button"
                class={`is-icon${s.quality === id ? ' is-on' : ''}`}
                data-tip={t(key)}
                aria-label={t(key)}
                aria-pressed={s.quality === id}
                onClick={() => setQuality(id)}
              >
                <Icon name={icon} size={14} />
              </button>
            ))}
          </div>
          <button
            type="button"
            class={`hud-btn is-icon${s.muted ? ' is-on' : ''}`}
            data-tip={s.muted ? t('top.unmute') : t('top.mute')}
            aria-pressed={s.muted}
            aria-label={s.muted ? t('top.unmute') : t('top.mute')}
            onClick={() => setMuted(!s.muted)}
          >
            <Icon name={s.muted ? 'mute' : 'unmute'} size={15} />
          </button>
          <div class="bar-seg" role="group" aria-label={t('hud.locale')}>
            {LOCALES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                class={s.locale === id ? 'is-on' : ''}
                aria-pressed={s.locale === id}
                onClick={() => act.setLocaleAction(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div class="bar-seg" role="group" aria-label={t('hud.theme')}>
            {THEMES.map(([id, key]) => (
              <button
                key={id}
                type="button"
                class={s.theme === id ? 'is-on' : ''}
                aria-pressed={s.theme === id}
                onClick={() => act.setTheme(id)}
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div class="hud-row hud-layers">
        <span class="hud-cap"><Icon name="layers" size={13} />{t('layer.label')}</span>
        <div class="layer-strip" role="group" aria-label={t('layer.label')}>
          {LAYERS.map(([id, key], i) => (
            <button
              key={id}
              type="button"
              class={`layer-btn${viewMode === id ? ' is-on' : ''}`}
              aria-pressed={viewMode === id}
              onClick={() => act.setViewMode(id)}
            >
              <i>{String(i + 1).padStart(2, '0')}</i><span>{t(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <div class="hud-row hud-context">
        {lab ? (
          <div class="hud-group ctx-lab">
            {FREE_LANDFORMS.map((l) => (
              <button
                key={l.id}
                type="button"
                class={`hud-btn${s.landformId === l.id ? ' is-on' : ''}`}
                aria-pressed={s.landformId === l.id}
                onClick={() => act.selectLandform(l.id)}
              >
                {t(l.key)}
              </button>
            ))}
            <span class="ctx-sep" aria-hidden="true" />
            <label class="hud-select">
              <span>{t('lab.partPreset')}</span>
              <span class="sel">
                <select value={s.partId || ''} onChange={(e) => { if (e.target.value) act.selectPart(e.target.value); }}>
                  <option value="">—</option>
                  {PART_PRESETS.map((p) => <option key={p.id} value={p.id}>{t(p.key)}</option>)}
                </select>
              </span>
            </label>
            {s.landformId === 'dune' && DUNE_KINDS.map((d) => (
              <button
                key={d.id}
                type="button"
                class={`hud-btn${s.duneKind === d.id ? ' is-on' : ''}`}
                aria-pressed={s.duneKind === d.id}
                onClick={() => act.selectDuneKind(d.id)}
              >
                {t(d.key)}
              </button>
            ))}
            {s.landformId === 'volcano' && (
              <label class="chk">
                <input type="checkbox" checked={!!s.singlePeak} onChange={act.toggleSinglePeak} />
                {t('lab.singlePeak')}
              </label>
            )}
            <span class="hud-seed">{t('lab.seed', { n: s.seed })}</span>
            <button type="button" class="hud-btn" onClick={act.randomizeSeed}>{t('lab.randomSeed')}</button>
          </div>
        ) : (
          <div class="hud-group ctx-defense">
            {SCENARIOS.filter((x) => !x.free).map((x) => (
              <button
                key={x.id}
                type="button"
                class={`hud-btn${s.scenarioId === x.id ? ' is-on' : ''}`}
                aria-pressed={s.scenarioId === x.id}
                onClick={() => selectScenario(x.id)}
              >
                {t(x.i18nKey)}
              </button>
            ))}
            <span class="hud-goal">{t('hud.goal', { p: sc.goalDamageMaxPct })}</span>
            <span class="hud-goal">{t('hud.badges', { n: s.badgeCount || 0 })}</span>
          </div>
        )}
        <div class="hud-spacer" />
      </div>
    </header>
  );
}

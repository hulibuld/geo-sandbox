// src/ui/SettingsPopover.jsx —— 右上角设置面板：每一项一行，项目名下面直接摆出该选项的分段按钮
// （全部选项可见，选中项实底反白），点一下立即生效；面板里再放帧率、色觉纹理与公式文献入口。
import { useEffect } from 'preact/hooks';
import { useStore, useLocaleTick } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import * as act from '../store/geoActions.js';
import { setQuality, setShowFps } from '../store/viewActions.js';
import Icon from './icons.jsx';

const LOCALES = [['zh-CN', '简'], ['zh-TW', '繁'], ['en', 'EN']];
const THEMES = [['light', 'theme.light'], ['dark', 'theme.dark']];
const QUALITIES = [['normal', 'q.normal'], ['ultra', 'q.ultra']];

function Row({ label, children }) {
  return (
    <div class="set-row">
      <span class="set-name">{label}</span>
      <div class="set-seg" role="group" aria-label={label}>{children}</div>
    </div>
  );
}

export default function SettingsPopover() {
  const s = useStore();
  useLocaleTick();
  useEffect(() => {
    if (!s.settingsOpen) return undefined;
    const onDocDown = (e) => {
      const wrap = document.querySelector('.settings-wrap');
      if (wrap && !wrap.contains(e.target)) act.setSettingsOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      act.setSettingsOpen(false);
    };
    document.addEventListener('pointerdown', onDocDown, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDocDown, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [s.settingsOpen]);
  if (!s.settingsOpen) return null;
  return (
    <div class="settings-pop" role="dialog" aria-label={t('set.title')}>
      <header class="settings-head">
        <Icon name="settings" size={14} />
        <strong>{t('set.title')}</strong>
      </header>
      <Row label={t('set.quality')}>
        {QUALITIES.map(([id, key]) => (
          <button
            key={id}
            type="button"
            class={`set-opt${s.quality === id ? ' is-on' : ''}`}
            aria-pressed={s.quality === id}
            onClick={() => setQuality(id)}
          >
            {t(key)}
          </button>
        ))}
      </Row>
      <Row label={t('set.locale')}>
        {LOCALES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            class={`set-opt${s.locale === id ? ' is-on' : ''}`}
            aria-pressed={s.locale === id}
            onClick={() => act.setLocaleAction(id)}
          >
            {label}
          </button>
        ))}
      </Row>
      <Row label={t('set.theme')}>
        {THEMES.map(([id, key]) => (
          <button
            key={id}
            type="button"
            class={`set-opt${s.theme === id ? ' is-on' : ''}`}
            aria-pressed={s.theme === id}
            onClick={() => act.setTheme(id)}
          >
            {t(key)}
          </button>
        ))}
      </Row>
      <div class="set-row">
        <span class="set-name">{t('set.display')}</span>
        <div class="set-checks">
          <label class="chk">
            <input type="checkbox" checked={!!s.showFps} onChange={(e) => setShowFps(e.target.checked)} />
            {t('set.fps')}
          </label>
          <label class="chk">
            <input type="checkbox" checked={!!s.colorblind} onChange={(e) => act.setOverlayOption('colorblind', e.target.checked)} />
            {t('set.colorblind')}
          </label>
        </div>
      </div>
      <div class="set-links">
        <button type="button" class="btn btn-mini" onClick={() => { act.setSettingsOpen(false); act.openModal('citations'); }}>
          <Icon name="citations" size={14} />{t('rail.citations')}
        </button>
        <button type="button" class="btn btn-mini" onClick={() => { act.setSettingsOpen(false); act.openModal('misconceptions'); }}>
          <Icon name="qa" size={14} />{t('rail.qa')}
        </button>
      </div>
    </div>
  );
}

// src/ui/PerfAlertModal.jsx —— 精美档连续低帧率时的屏幕正中央降档提示。
import { useStore } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import { setQuality, dismissPerfAlert } from '../store/viewActions.js';

export default function PerfAlertModal() {
  const s = useStore();
  if (!s.perfAlertOpen) return null;
  return (
    <div class="perf-mask" role="dialog" aria-modal="true" aria-label={t('perf.title', { fps: s.liveFps || 0 })}>
      <div class="perf-card">
        <h2>{t('perf.title', { fps: s.liveFps || 0 })}</h2>
        <p>{t('perf.desc')}</p>
        <div class="perf-actions">
          <button
            type="button"
            class="btn btn-primary"
            onClick={() => { setQuality('normal'); dismissPerfAlert(); }}
          >
            {t('perf.switchNormal')}
          </button>
          <button type="button" class="btn" onClick={dismissPerfAlert}>{t('perf.keepUltra')}</button>
        </div>
      </div>
    </div>
  );
}

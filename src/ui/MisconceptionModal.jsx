// src/ui/MisconceptionModal.jsx —— 10 张高中地理易错点问答卡，每张可一键在沙盘演示对应地貌/部位。
import { useEffect } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { lectureData, t } from '../i18n/index.js';
import { closeModal, demoLandform } from '../store/geoActions.js';
import Icon from './icons.jsx';

export default function MisconceptionModal() {
  const s = useStore();
  useEffect(() => {
    if (s.modal !== 'misconceptions') return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s.modal]);
  if (s.modal !== 'misconceptions') return null;
  const cards = lectureData().cards || [];
  return (
    <div class="modal-mask" role="dialog" aria-modal="true" aria-label={t('misc.title')} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
      <div class="modal-card modal-wide">
        <header class="modal-head">
          <h2>{t('misc.title')}</h2>
          <button type="button" class="icon-btn" aria-label={t('win.close')} onClick={closeModal}><Icon name="close" size={14} /></button>
        </header>
        <div class="misc-grid">
          {cards.map((c, i) => (
            <article class="misc-card" key={c.id}>
              <div class="misc-idx">{String(i + 1).padStart(2, '0')}</div>
              <h4>{c.title}</h4>
              <p>{c.body}</p>
              <button type="button" class="btn btn-mini" onClick={() => demoLandform(c.demo)}>
                {t('misc.demo')}
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

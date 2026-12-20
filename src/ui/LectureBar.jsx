// src/ui/LectureBar.jsx —— 7 步互动教学导览浮条：步骤切换自动联动机位、图层与窗口。
import { useStore } from '../store/hooks.js';
import { lectureData, t } from '../i18n/index.js';
import { setLectureStep, exitLecture } from '../store/geoActions.js';

export default function LectureBar() {
  const s = useStore();
  if (!s.lectureOpen) return null;
  const steps = lectureData().steps || [];
  const idx = Math.max(0, Math.min(steps.length - 1, s.lectureStep));
  const step = steps[idx];
  if (!step) return null;
  return (
    <aside class="lecture-bar" role="region" aria-label={t('lecture.title')}>
      <div class="lecture-top">
        <span class="lecture-tag">{t('lecture.title')} · {t('lecture.step', { n: idx + 1 })}</span>
        <button type="button" class="ghost-btn" onClick={exitLecture}>{t('lecture.exit')}</button>
      </div>
      <h3>{step.title}</h3>
      <p>{step.body}</p>
      <div class="lecture-actions">
        <button type="button" class="btn" disabled={idx === 0} onClick={() => setLectureStep(idx - 1)}>
          {t('lecture.prev')}
        </button>
        <div class="lecture-dots" role="tablist" aria-label={t('lecture.title')}>
          {steps.map((x, i) => (
            <button
              type="button"
              key={x.id}
              class={`dot${i === idx ? ' is-on' : ''}`}
              aria-label={`${i + 1}`}
              aria-current={i === idx ? 'step' : undefined}
              onClick={() => setLectureStep(i)}
            />
          ))}
        </div>
        <button
          type="button"
          class="btn btn-primary"
          disabled={idx === steps.length - 1}
          onClick={() => setLectureStep(idx + 1)}
        >
          {t('lecture.next')}
        </button>
      </div>
    </aside>
  );
}

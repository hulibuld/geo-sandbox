// src/ui/StageStack.jsx —— 舞台顶部居中栈：即时提示、教学导览条与异地搬迁指引，互不遮挡。
import { useStore, useLocaleTick } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import LectureBar from './LectureBar.jsx';
import Icon from './icons.jsx';

export default function StageStack() {
  const s = useStore();
  useLocaleTick();
  const relocating = s.brush === 'evacuate' && s.relocStage !== 'idle';
  return (
    <div class="stage-stack">
      {s.hint && (
        <div class="hint-toast" role="status">
          <Icon name="info" size={14} />
          <span>{t(s.hint, s.hintVars || {})}</span>
        </div>
      )}
      <LectureBar />
      {relocating && (
        <div class="reloc-banner" role="status">
          <Icon name="evacuate" size={16} />
          <span>{t('dock.relocateStep')}</span>
          <button type="button" class="btn btn-mini" onClick={store.relocateAll}>{t('dock.relocateAll')}</button>
          <button type="button" class="btn btn-mini" onClick={store.cancelRelocate}>{t('dock.cancelPick')}</button>
        </div>
      )}
    </div>
  );
}

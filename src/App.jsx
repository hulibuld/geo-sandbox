import { useEffect, useRef, useState } from 'preact/hooks';
import {
  initStore,
  subscribe,
  getState,
  getSim,
  paintCell,
  beginStroke,
  endStroke,
} from './store/sandboxStore.js';
import { createSceneManager } from './scene/SceneManager.js';
import { t } from './i18n/index.js';
import TopHud from './ui/TopHud.jsx';
import BottomDock from './ui/BottomDock.jsx';
import ProDrawer from './ui/ProDrawer.jsx';
import ResultModal from './ui/ResultModal.jsx';

export default function App() {
  const canvasRef = useRef(null);
  const [state, setState] = useState(null);

  useEffect(() => {
    initStore();
    setState({ ...getState() });
    const unsub = subscribe((s) => setState({ ...s }));
    const mgr = createSceneManager(canvasRef.current, {
      getState,
      getSim,
      paintCell,
      beginStroke,
      endStroke,
    });
    return () => {
      unsub();
      mgr.dispose();
    };
  }, []);

  useEffect(() => {
    if (state) document.title = t('app.title');
  }, [state && state.locale]);

  return (
    <div class="app-root">
      <canvas ref={canvasRef} class="scene-canvas" />
      {state && <TopHud state={state} />}
      {state && <BottomDock state={state} />}
      {state && <ProDrawer state={state} />}
      {state && state.result && <ResultModal state={state} />}
      {state && state.hint && (
        <div class="hint-toast" role="status">
          {t(state.hint, state.hintVars)}
        </div>
      )}
    </div>
  );
}

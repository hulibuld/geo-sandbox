// src/App.jsx —— 应用外壳：三段弹性布局（顶栏 / 舞台 + 停靠栏 + 侧栏 / 底栏）、初始化、渲染降级与键盘无障碍。
import { useEffect, useRef } from 'preact/hooks';
import { initStore, getSim, getState, setBrush, cancelRelocate } from './store/sandboxStore.js';
import { initWindows, clampWindows, toggleWindow, WINDOW_IDS, WINDOW_DEFS } from './store/windowStore.js';
import { useWindows, useStore } from './store/hooks.js';
import { createSceneManager } from './scene/SceneManager.js';
import { createSoftScene } from './scene/soft3d.js';
import * as act from './store/geoActions.js';
import TopHud from './ui/TopHud.jsx';
import BottomDock from './ui/BottomDock.jsx';
import FloatingWindow from './ui/FloatingWindow.jsx';
import ContourMapWindow from './ui/ContourMapWindow.jsx';
import ProfileWindow from './ui/ProfileWindow.jsx';
import ThresholdWindow from './ui/ThresholdWindow.jsx';
import BoreholeWindow from './ui/BoreholeWindow.jsx';
import InspectorWindow from './ui/InspectorWindow.jsx';
import PlanCompareWindow from './ui/PlanCompareWindow.jsx';
import SceneLabelsOverlay from './ui/SceneLabelsOverlay.jsx';
import MisconceptionModal from './ui/MisconceptionModal.jsx';
import CitationsModal from './ui/CitationsModal.jsx';
import CompareSliderOverlay from './ui/CompareSliderOverlay.jsx';
import ResultModal from './ui/ResultModal.jsx';
import RightToolRail from './ui/RightToolRail.jsx';
import MapProfilePanel from './ui/MapProfilePanel.jsx';
import TimelineBar from './ui/TimelineBar.jsx';
import PerfAlertModal from './ui/PerfAlertModal.jsx';
import DebrisMonitorBar from './ui/DebrisMonitorBar.jsx';
import StageStack from './ui/StageStack.jsx';
import StatusStrip from './ui/StatusStrip.jsx';
import ViewRail from './ui/ViewRail.jsx';
import Compass from './ui/Compass.jsx';
import LayerLegend from './ui/LayerLegend.jsx';
import { dismissResult } from './store/sandboxStore.js';
import { dismissPerfAlert } from './store/viewActions.js';

const RAIL_W = 52;
const RAIL_W_OPEN = 212;

function isTyping(e) {
  const tag = e.target && e.target.tagName;
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
}

function webgl2Available() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}

// 地址栏带 ?soft=1 时强制走软件 3D（验收降级链路用）；否则只在拿不到 WebGL2 时降级。
const forceSoft = typeof location !== 'undefined' && /[?&]soft=1(&|$)/.test(location.search);

export default function App() {
  const canvasRef = useRef(null);
  const smRef = useRef(null);
  const wins = useWindows();
  const s = useStore();
  const openId = WINDOW_IDS.find((id) => wins[id] && wins[id].open);
  const panelW = openId ? WINDOW_DEFS[openId].w : 0;
  const railW = s.railExpanded ? RAIL_W_OPEN : RAIL_W;

  useEffect(() => {
    initStore();
    initWindows();
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let sm = null;
    if (!forceSoft && webgl2Available()) {
      try { sm = createSceneManager(canvas); } catch (e) { sm = null; }
    }
    let target = canvas;
    if (!sm) {
      // WebGL 初始化失败后原画布可能已被占用：拿不到 2D 上下文就换一块干净的画布再走软件渲染。
      if (!target.getContext('2d')) {
        target = canvas.cloneNode(false);
        canvas.replaceWith(target);
      }
      sm = createSoftScene(target);
      getState().soft3d = true;
    }
    act.setSceneCanvas(target);
    smRef.current = sm;
    sm.start();
    const onResize = () => { sm.resize(); clampWindows(); };
    window.addEventListener('resize', onResize);
    const onKey = (e) => {
      if (isTyping(e)) return;
      const st = getState();
      if (e.key === 'Escape') {
        if (st.perfAlertOpen) { dismissPerfAlert(); return; }
        if (st.modal) { act.closeModal(); return; }
        if (st.result) { dismissResult(); return; }
        if (st.settingsOpen) { act.setSettingsOpen(false); return; }
        if (st.compareOpen) { act.setCompareOpen(false); return; }
        if (st.exportOpen) { act.setExportOpen(false); return; }
        if (st.lectureOpen) { act.exitLecture(); return; }
        if (st.relocStage !== 'idle') { cancelRelocate(); return; }
        if (st.brush) { setBrush(null); return; }
        if (st.measureMode) { act.toggleMeasure(); return; }
        if (st.profilePick) { act.clearProfilePick(); return; }
        return;
      }
      const sim = getSim();
      if (!sim) return;
      const onContour = !!(e.target && e.target.classList && e.target.classList.contains('contour-canvas'));
      if (sm.soft) {
        if (onContour) return;
        if (sm.handleKey(e)) e.preventDefault();
        return;
      }
      const controls = sm.controls;
      const cam = sm.camera;
      const step = 0.08;
      if (e.key === '0') { act.setCamera('persp'); return; }
      if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
        const dir = (e.key === '+' || e.key === '=') ? 0.9 : 1.1;
        const off = cam.position.clone().sub(controls.target).multiplyScalar(dir);
        const len = off.length();
        if (len >= controls.minDistance && len <= controls.maxDistance) {
          cam.position.copy(controls.target).add(off);
          controls.update();
        }
        e.preventDefault();
        return;
      }
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const mv = arrows[e.key];
      if (!mv || onContour) return;
      e.preventDefault();
      if (e.shiftKey) {
        const off = cam.position.clone().sub(controls.target);
        const yaw = mv[0] * 0.09;
        const pitch = mv[1] * 0.06;
        const r = Math.hypot(off.x, off.z);
        const ang = Math.atan2(off.x, off.z) + yaw;
        const y = Math.max(0.12, off.y - pitch * r);
        off.set(Math.sin(ang) * r, y, Math.cos(ang) * r);
        cam.position.copy(controls.target).add(off);
        controls.update();
      } else {
        const fwd = controls.target.clone().sub(cam.position);
        fwd.y = 0;
        fwd.normalize();
        const right = { x: -fwd.z, z: fwd.x };
        const dx = (right.x * mv[0] + fwd.x * -mv[1]) * step;
        const dz = (right.z * mv[0] + fwd.z * -mv[1]) * step;
        controls.target.x += dx;
        controls.target.z += dz;
        cam.position.x += dx;
        cam.position.z += dz;
        controls.update();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      sm.dispose();
      smRef.current = null;
    };
  }, []);

  return (
    <div class="app-shell">
      <TopHud />
      <div class="body" style={{ '--panel-w': `${panelW}px`, '--rail-w': `${railW}px` }}>
        <div class="stage">
          <canvas ref={canvasRef} class="scene-canvas" aria-label="3D 地形沙盘" />
          <SceneLabelsOverlay />
          <CompareSliderOverlay />
          <ViewRail />
          <LayerLegend />
          <StageStack />
          <div class="stage-bottom">
            <DebrisMonitorBar />
            <TimelineBar />
          </div>
          <Compass />
          <StatusStrip />
        </div>
        <RightToolRail />
        <FloatingWindow id="mapprofile"><MapProfilePanel /></FloatingWindow>
        <FloatingWindow id="contour2d"><ContourMapWindow /></FloatingWindow>
        <FloatingWindow id="profile"><ProfileWindow /></FloatingWindow>
        <FloatingWindow id="threshold"><ThresholdWindow /></FloatingWindow>
        <FloatingWindow id="borehole"><BoreholeWindow /></FloatingWindow>
        <FloatingWindow id="inspector"><InspectorWindow /></FloatingWindow>
        <FloatingWindow id="compare"><PlanCompareWindow /></FloatingWindow>
      </div>
      <BottomDock />
      <MisconceptionModal />
      <CitationsModal />
      <ResultModal />
      <PerfAlertModal />
    </div>
  );
}

export { toggleWindow };

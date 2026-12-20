// src/App.jsx —— 应用外壳：初始化状态与 3D 场景、悬浮窗布局、键盘无障碍与全局弹层。
import { useEffect, useRef } from 'preact/hooks';
import { initStore, getSim, getState, setBrush, cancelRelocate } from './store/sandboxStore.js';
import { initWindows, clampWindows, toggleWindow } from './store/windowStore.js';
import { createSceneManager } from './scene/SceneManager.js';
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
import LectureBar from './ui/LectureBar.jsx';
import MisconceptionModal from './ui/MisconceptionModal.jsx';
import CitationsModal from './ui/CitationsModal.jsx';
import CompareSliderOverlay from './ui/CompareSliderOverlay.jsx';
import ResultModal from './ui/ResultModal.jsx';
import RightToolRail from './ui/RightToolRail.jsx';
import MapProfilePanel from './ui/MapProfilePanel.jsx';
import TimelineBar from './ui/TimelineBar.jsx';
import PerfAlertModal from './ui/PerfAlertModal.jsx';
import DebrisMonitorBar from './ui/DebrisMonitorBar.jsx';
import { dismissResult } from './store/sandboxStore.js';

function isTyping(e) {
  const tag = e.target && e.target.tagName;
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
}

export default function App() {
  const canvasRef = useRef(null);
  const smRef = useRef(null);
  useEffect(() => {
    initStore();
    initWindows();
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    act.setSceneCanvas(canvas);
    const sm = createSceneManager(canvas);
    smRef.current = sm;
    sm.start();
    const hud = document.querySelector('.top-hud');
    const dock = document.querySelector('.bottom-dock');
    const syncBars = () => {
      const root = document.documentElement;
      if (hud) root.style.setProperty('--hud-h', `${hud.offsetHeight}px`);
      if (dock) root.style.setProperty('--dock-h', `${dock.offsetHeight}px`);
    };
    syncBars();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncBars) : null;
    if (ro) {
      if (hud) ro.observe(hud);
      if (dock) ro.observe(dock);
    }
    const onResize = () => { sm.resize(); clampWindows(); syncBars(); };
    window.addEventListener('resize', onResize);
    const onKey = (e) => {
      if (isTyping(e)) return;
      const st = getState();
      if (e.key === 'Escape') {
        if (st.modal) { act.closeModal(); return; }
        if (st.compareOpen) { act.setCompareOpen(false); return; }
        if (st.lectureOpen) { act.exitLecture(); return; }
        if (st.exportOpen) { act.setExportOpen(false); return; }
        if (st.relocStage !== 'idle') { cancelRelocate(); return; }
        if (st.brush) { setBrush(null); return; }
        if (st.measureMode) { act.toggleMeasure(); return; }
        if (st.profilePick) { act.clearProfilePick(); return; }
        if (st.result) { dismissResult(); return; }
        return;
      }
      const sim = getSim();
      if (!sim) return;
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
      if (!mv) return;
      if (e.target && e.target.classList && e.target.classList.contains('contour-canvas')) return;
      e.preventDefault();
      if (e.shiftKey) {
        const off = cam.position.clone().sub(controls.target);
        const yaw = mv[0] * 0.09;
        const pitch = mv[1] * 0.06;
        const r = Math.hypot(off.x, off.z);
        const ang = Math.atan2(off.x, off.z) + yaw;
        let y = Math.max(0.12, off.y - pitch * r);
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
      if (ro) ro.disconnect();
      sm.dispose();
      smRef.current = null;
    };
  }, []);

  return (
    <div class="app-shell">
      <div class="stage">
        <canvas ref={canvasRef} class="scene-canvas" aria-label="3D 地形沙盘" />
        <SceneLabelsOverlay />
        <CompareSliderOverlay />
        <LectureBar />
        <TimelineBar />
        <DebrisMonitorBar />
      </div>
      <TopHud />
      <RightToolRail />
      <BottomDock />
      <FloatingWindow id="mapprofile"><MapProfilePanel /></FloatingWindow>
      <FloatingWindow id="contour2d"><ContourMapWindow /></FloatingWindow>
      <FloatingWindow id="profile"><ProfileWindow /></FloatingWindow>
      <FloatingWindow id="threshold"><ThresholdWindow /></FloatingWindow>
      <FloatingWindow id="borehole"><BoreholeWindow /></FloatingWindow>
      <FloatingWindow id="inspector"><InspectorWindow /></FloatingWindow>
      <FloatingWindow id="compare"><PlanCompareWindow /></FloatingWindow>
      <MisconceptionModal />
      <CitationsModal />
      <ResultModal />
      <PerfAlertModal />
    </div>
  );
}

export { toggleWindow };

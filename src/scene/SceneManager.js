// src/scene/SceneManager.js —— 3D 渲染循环、轨道控制、3D 直接拖拽 A/B、笔刷/搬迁/测距/钻孔拾取与比例尺状态。
import { WebGLRenderer, Scene, PerspectiveCamera, Vector3, HemisphereLight, DirectionalLight, PCFSoftShadowMap, PCFShadowMap, ACESFilmicToneMapping, SRGBColorSpace, MOUSE, TOUCH } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCsmShadow } from './csmShadow.js';
import { createWindSandLayer } from './WindSandLayer.js';
import { createTerrainMaterial } from './terrainShader.js';
import { createSceneLayers, houseNear, houseAtScreen } from './SceneLayers.js';
import { createPropsLayer } from './PropsLayer.js';
import { createGeoOverlays } from './GeoOverlays.js';
import { createHazardOverlay } from './HazardOverlay.js';
import { createBrushPreview } from './BrushPreview.js';
import { createAtmosphere } from './Atmosphere.js';
import { createCameraRig } from './CameraRig.js';
import { createTerrainPicker } from './terrainPick.js';
import { createWaterSystem } from './waterSystem.js';
import { abLineY } from './PointMarkers.js';
import { heightToY } from './TerrainMesh.js';
import { evaluateRelocationSite } from '../core/relocation.js';
import { getQualitySpec } from '../core/qualityConfig.js';
import { tickFps, resetFpsMonitor } from '../core/fpsMonitor.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';
import { setCameraMoving } from '../store/viewActions.js';

export const cartoState = { metersPerPx: 1, azimuth: 0, zoom: 1, distance: 4 };
export const viewBridge = { project: null, heightAt: null, getSize: () => ({ W: 1, H: 1 }), startABDrag: null };

export function createSceneManager(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const onContextLost = (e) => e.preventDefault();
  canvas.addEventListener('webglcontextlost', onContextLost);
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 0.88; renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.05, 120); camera.position.set(2.7, 2.5, 3.1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09;
  controls.minDistance = 0.8; controls.maxDistance = 9.5; controls.maxPolarAngle = Math.PI * 0.485;
  controls.target.set(0, 0.25, 0); controls.update();
  const hemi = new HemisphereLight(0xffffff, 0xb8ae98, 0.9);
  scene.add(hemi);
  const sun = new DirectionalLight(0xfff2d8, 1.55);
  sun.position.set(2.4, 4.8, 2.0); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -1.7; sun.shadow.camera.right = 1.7; sun.shadow.camera.top = 1.7; sun.shadow.camera.bottom = -1.7;
  sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 14; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.018;
  scene.add(sun);
  const csm = createCsmShadow(scene, camera);
  let csmOn = false;
  let lastQualityId = '';
  function applyQuality(q) {
    if (q.id === lastQualityId) return;
    lastQualityId = q.id;
    renderer.setPixelRatio(Math.min(q.dprCap, window.devicePixelRatio || 1));
    renderer.shadowMap.type = q.shadowSoft ? PCFSoftShadowMap : PCFShadowMap;
    renderer.shadowMap.needsUpdate = true;
    if (sun.shadow.mapSize.x !== q.shadowMapSize) {
      sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
  }
  const material = createTerrainMaterial();
  const layers = createSceneLayers(scene, material);
  const props = createPropsLayer(scene);
  const overlays = createGeoOverlays(scene);
  const waterSys = createWaterSystem(scene);
  const windSand = createWindSandLayer(scene);
  const hazard = createHazardOverlay();
  scene.add(hazard.group);
  const brush = createBrushPreview();
  scene.add(brush.mesh);
  const atm = createAtmosphere(scene, renderer, camera);
  const rig = createCameraRig(camera, controls);
  let moveTimer = 0;
  controls.addEventListener('start', () => {
    rig.cancel();
    if (moveTimer) { clearTimeout(moveTimer); moveTimer = 0; }
    setCameraMoving(true);
  });
  controls.addEventListener('end', () => {
    if (moveTimer) clearTimeout(moveTimer);
    moveTimer = setTimeout(() => { moveTimer = 0; setCameraMoving(false); }, 180);
  });
  // 5 点地形净空：手动旋转/平移时实时钳制，杜绝视角钻入模型内部。
  function clampCameraAbove() {
    const sim = store.getSim();
    const terrain = layers.getTerrain();
    if (!sim || !terrain) return;
    let maxG = terrain.heightAtWorld(camera.position.x, -camera.position.z);
    for (const [dx, dz] of [[0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]]) {
      const g = terrain.heightAtWorld(camera.position.x + dx, -camera.position.z + dz);
      if (g > maxG) maxG = g;
    }
    if (camera.position.y < maxG + 0.25) camera.position.y = maxG + 0.25;
  }
  controls.addEventListener('change', clampCameraAbove);

  const picker = createTerrainPicker(camera, canvas, () => layers.getTerrain());
  const pointerCell = picker.pick;
  const tmpV = new Vector3();
  let W = 1, H = 1, raf = 0, lastTs = 0, lastCamSeq = -1, lastPaintMode = false, wasRunning = false;
  let drag = null, hoverCell = null, lastPaintK = -1, disposed = false;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    if (w === W && h === H) return;
    W = w;
    H = h;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    if (csmOn) csm.refresh();
  }

  // A/B 点位从地面到悬浮线之间整段都能拖：沿线段取 7 个高度采样，命中半径 32 px。
  function poleHit(sx, sy, pt, gy, topY) {
    const y0 = gy(pt[0], pt[1]);
    const out = { x: 0, y: 0, visible: false };
    for (let k = 0; k <= 6; k++) {
      viewBridge.project(pt[0], y0 + ((topY - y0) * k) / 6, -pt[1], out);
      if (out.visible && Math.hypot(out.x - sx, out.y - sy) <= 32) return true;
    }
    return false;
  }

  function startABDrag(which, e, pt) {
    const cell = pointerCell(e);
    const off = cell ? [cell.point.x - pt[0], -cell.point.z - pt[1]] : [0, 0];
    drag = { kind: 'ab', which, off };
    controls.enabled = false;
    canvas.style.cursor = 'crosshair';
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
  }

  function applyControls(paintMode) {
    const mb = controls.mouseButtons;
    mb.LEFT = paintMode ? null : MOUSE.PAN;
    mb.MIDDLE = MOUSE.DOLLY;
    mb.RIGHT = MOUSE.ROTATE;
    controls.touches.ONE = paintMode ? null : TOUCH.PAN;
    controls.touches.TWO = TOUCH.DOLLY_ROTATE;
  }

  function onDown(e) {
    if (e.button !== 0) return;
    if (e.target !== canvas) return;
    const sim = store.getSim();
    const state = store.getState();
    if (!sim) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const terrain = layers.getTerrain();
    if (!state.profilePick && !state.measureMode && !state.boreholePick) {
      const gy = (x, y) => (terrain ? terrain.heightAtWorld(x, y) : heightToY(sim.grid.sample(x, y), sim.datum, sim.ve));
      const lineY = abLineY(state.profile.a, state.profile.b, gy);
      const hit = poleHit(sx, sy, state.profile.a, gy, lineY) ? 'a' : poleHit(sx, sy, state.profile.b, gy, lineY) ? 'b' : '';
      if (hit) {
        e.stopPropagation();
        startABDrag(hit, e, state.profile[hit]);
        return;
      }
    }
    const cell = pointerCell(e);
    if (state.profilePick || state.measureMode || state.boreholePick) {
      if (!cell) return;
      if (state.profilePick) { act.pickProfileCell(cell.i, cell.j); return; }
      if (state.measureMode) { act.measurePick(cell.i, cell.j); return; }
      act.setBorehole(cell.i, cell.j); return;
    }
    if (!state.brush || sim.running) return;
    if (state.brush === 'evacuate' && state.relocStage !== 'pick') {
      const sidx = houseAtScreen(sim, sx, sy, viewBridge.project, terrain);
      if (sidx >= 0) { store.selectRelocHouse(-1, sidx); return; }
    }
    if (!cell) return;
    if (state.brush === 'evacuate') {
      if (state.relocStage === 'pick') store.placeRelocation(cell.k);
      else store.paintCell(cell.k);
      return;
    }
    if (state.brush === 'buildHouse') { store.paintCell(cell.k); return; }
    store.beginStroke();
    lastPaintK = -1;
    drag = { kind: 'brush' };
    store.paintCell(cell.k);
    lastPaintK = cell.k;
  }

  function onMove(e) {
    const sim = store.getSim();
    const state = store.getState();
    if (!sim) return;
    const cell = pointerCell(e);
    hoverCell = cell;
    if (drag && drag.kind === 'ab' && cell) {
      const pt = [
        Math.max(-1, Math.min(1, cell.point.x - drag.off[0])),
        Math.max(-1, Math.min(1, -cell.point.z - drag.off[1])),
      ];
      if (drag.which === 'a') act.setProfile(pt, state.profile.b);
      else act.setProfile(state.profile.a, pt);
      return;
    }
    if (drag && drag.kind === 'brush' && cell) {
      if (cell.k !== lastPaintK) { store.paintCell(cell.k); lastPaintK = cell.k; }
      return;
    }
    if (state.relocStage === 'pick' && cell) {
      store.setRelocPreview(cell);
    }
    if (cell) act.setHoverHouse(houseNear(sim, cell));
    else act.setHoverHouse(null);
  }

  function onUp(e) {
    if (drag && drag.kind === 'brush') store.endStroke();
    if (drag && drag.kind === 'ab') {
      canvas.style.cursor = '';
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    }
    drag = null;
    lastPaintK = -1;
    controls.enabled = true;
  }

  function onLeave() {
    hoverCell = null;
    act.setHoverHouse(null);
  }

  function frame(ts) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    const sim = store.getSim();
    const state = store.getState();
    if (!sim) return;
    tickFps(ts);
    const q = getQualitySpec(state.quality);
    applyQuality(q);
    resize();
    if (state.camSeq !== lastCamSeq) {
      lastCamSeq = state.camSeq;
      rig.flyTo(state.camPreset, sim, state);
    }
    rig.setOrbit(!!state.autoOrbit);
    rig.update(sim);
    state._qualitySpec = q;
    state._timeSec = ts / 1000;
    const sunDir = atm.update(dt, state, sim, hemi, sun);
    state._skyState = atm.getSkyState();
    const { rebuilt, terrain } = layers.update(sim, state, dt, ts / 1000);
    if (rebuilt && csmOn) csm.refresh();
    viewBridge.heightAt = (x, y) => terrain.heightAtWorld(x, y);
    const ultra = q.id === 'ultra';
    if (ultra !== csmOn) {
      csmOn = ultra; sun.visible = !ultra;
      if (ultra) csm.enable(); else csm.disable();
      renderer.shadowMap.needsUpdate = true;
    }
    props.update(sim, state, ts / 1000, terrain, state._skyState, q);
    waterSys.update(sim, state, dt, ts / 1000, terrain, q);
    overlays.update(sim, state, dt, ts / 1000, terrain);
    windSand.update(sim, state, dt, ts / 1000, terrain, q);
    hazard.update(sim, state, dt, ts / 1000, terrain, q);
    if (sim.running && !wasRunning) {
      try { act.setBeforeShot(canvas.toDataURL('image/jpeg', 0.72)); } catch (e) { /* 截图失败不影响仿真 */ }
    }
    wasRunning = sim.running;
    const paintMode = !!state.brush && !sim.running;
    if (paintMode !== lastPaintMode) { applyControls(paintMode); lastPaintMode = paintMode; }
    if (!sim.running && state.relocStage === 'pick' && state.relocPreview) {
      brush.setSite(sim, state.relocPreview, ts / 1000, terrain);
    } else if (!sim.running && hoverCell && state.brush && !drag && state.relocStage !== 'pick') {
      brush.setCell(sim, hoverCell.k, state.brush, ts / 1000, null, state.sculptRadius, terrain);
    } else if (!drag) {
      brush.hide();
    }
    controls.update();
    if (csmOn) { camera.updateMatrixWorld(); csm.update(state._skyState); }
    const dist = camera.position.distanceTo(controls.target);
    const fov = (camera.fov * Math.PI) / 180;
    cartoState.metersPerPx = (sim.grid.metersPerUnit * 2 * dist * Math.tan(fov / 2)) / Math.max(1, H);
    cartoState.zoom = 1 / dist;
    cartoState.distance = dist;
    cartoState.azimuth = (Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z) * 180) / Math.PI;
    renderer.render(scene, camera);
  }

  viewBridge.project = (x, y, z, out) => {
    tmpV.set(x, y, z).project(camera);
    out.x = (tmpV.x * 0.5 + 0.5) * W;
    out.y = (-tmpV.y * 0.5 + 0.5) * H;
    out.visible = tmpV.z > -1 && tmpV.z < 1 && out.x > -60 && out.x < W + 60 && out.y > -60 && out.y < H + 60;
    return out;
  };
  viewBridge.getSize = () => ({ W, H });
  viewBridge.camera = camera;
  viewBridge.startABDrag = (which, e) => {
    const st = store.getState();
    startABDrag(which, e, which === 'a' ? st.profile.a : st.profile.b);
  };

  const downHost = canvas.parentElement || canvas;
  downHost.addEventListener('pointerdown', onDown, true);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize);

  function start() {
    if (raf || disposed) return;
    lastTs = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function dispose() {
    if (moveTimer) { clearTimeout(moveTimer); moveTimer = 0; }
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    downHost.removeEventListener('pointerdown', onDown, true);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    window.removeEventListener('resize', resize);
    controls.dispose();
    csm.disable();
    layers.dispose();
    props.dispose();
    waterSys.dispose();
    windSand.dispose();
    overlays.dispose();
    hazard.dispose();
    atm.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { start, dispose, resize, controls, camera, renderer, scene };
}

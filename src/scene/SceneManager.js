// src/scene/SceneManager.js —— 3D 渲染循环、轨道控制、3D 直接拖拽 A/B、笔刷/搬迁/测距/钻孔拾取与比例尺状态。
import {
  WebGLRenderer, Scene, PerspectiveCamera, Vector3, Raycaster, Vector2, HemisphereLight,
  DirectionalLight, PCFSoftShadowMap, SRGBColorSpace, MOUSE, TOUCH,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createTerrainMaterial } from './terrainShader.js';
import { createSceneLayers, houseNear } from './SceneLayers.js';
import { createPropsLayer } from './PropsLayer.js';
import { createGeoOverlays } from './GeoOverlays.js';
import { createHazardOverlay } from './HazardOverlay.js';
import { createBrushPreview } from './BrushPreview.js';
import { createAtmosphere } from './Atmosphere.js';
import { createCameraRig } from './CameraRig.js';
import { heightToY } from './TerrainMesh.js';
import { evaluateRelocationSite } from '../core/relocation.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';

export const cartoState = { metersPerPx: 1, azimuth: 0, zoom: 1, distance: 4 };
export const viewBridge = { project: null, heightAt: null, getSize: () => ({ W: 1, H: 1 }) };

export function createSceneManager(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.05, 120);
  camera.position.set(2.7, 2.5, 3.1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.minDistance = 0.8;
  controls.maxDistance = 9.5;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.target.set(0, 0.25, 0);
  controls.update();
  const hemi = new HemisphereLight(0xffffff, 0xb8ae98, 0.9);
  scene.add(hemi);
  const sun = new DirectionalLight(0xfff2d8, 1.55);
  sun.position.set(2.4, 4.8, 2.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -1.7;
  sun.shadow.camera.right = 1.7;
  sun.shadow.camera.top = 1.7;
  sun.shadow.camera.bottom = -1.7;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 14;
  scene.add(sun);
  const material = createTerrainMaterial();
  const layers = createSceneLayers(scene, material);
  const props = createPropsLayer(scene);
  const overlays = createGeoOverlays(scene);
  const hazard = createHazardOverlay();
  scene.add(hazard.group);
  const brush = createBrushPreview();
  scene.add(brush.mesh);
  const atm = createAtmosphere(scene, renderer);
  const rig = createCameraRig(camera, controls);
  controls.addEventListener('start', () => rig.cancel());

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const tmpV = new Vector3();
  let W = 1;
  let H = 1;
  let raf = 0;
  let lastTs = 0;
  let lastCamSeq = -1;
  let lastPaintMode = false;
  let wasRunning = false;
  let drag = null;
  let hoverCell = null;
  let lastPaintK = -1;
  let disposed = false;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    if (w === W && h === H) return;
    W = w;
    H = h;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }

  // 解析式地形拾取：沿射线步进 + 二分，比逐三角形求交快一个量级，拖动时跟手。
  function pointerCell(e) {
    const terrain = layers.getTerrain();
    if (!terrain) return null;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const o = raycaster.ray.origin;
    const d = raycaster.ray.direction;
    let t0 = 0;
    let t1 = 60;
    for (const [p, v, lo, hi] of [[o.x, d.x, -1, 1], [o.y, d.y, 0, 4.5], [o.z, d.z, -1, 1]]) {
      if (Math.abs(v) < 1e-8) {
        if (p < lo || p > hi) return null;
        continue;
      }
      let a = (lo - p) / v;
      let b = (hi - p) / v;
      if (a > b) { const q = a; a = b; b = q; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
      if (t0 > t1) return null;
    }
    const hitAt = (t) => {
      const x = o.x + d.x * t;
      const y = o.y + d.y * t;
      const z = o.z + d.z * t;
      return { f: y - terrain.heightAtWorld(x, -z), pt: new Vector3(x, y, z) };
    };
    let prevT = t0;
    if (hitAt(t0).f <= 0) return { ...terrain.cellOfPoint(hitAt(t0).pt), point: hitAt(t0).pt };
    for (let s = 1; s <= 48; s++) {
      const t = t0 + ((t1 - t0) * s) / 48;
      const h = hitAt(t);
      if (h.f <= 0) {
        let lo = prevT;
        let hi = t;
        for (let q = 0; q < 14; q++) {
          const m = (lo + hi) / 2;
          if (hitAt(m).f > 0) lo = m; else hi = m;
        }
        const tt = (lo + hi) / 2;
        const res = hitAt(tt);
        return { ...terrain.cellOfPoint(res.pt), point: res.pt };
      }
      prevT = t;
    }
    return null;
  }

  function poleHit(sx, sy, pt, sim, terrain) {
    const y0 = terrain
      ? terrain.heightAtWorld(pt[0], pt[1])
      : heightToY(sim.grid.sample(pt[0], pt[1]), sim.datum, sim.ve);
    const out = { x: 0, y: 0, visible: false };
    for (const dy of [0, 0.13, 0.26]) {
      viewBridge.project(pt[0], y0 + dy, -pt[1], out);
      if (out.visible && Math.hypot(out.x - sx, out.y - sy) <= 28) return true;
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
      if (poleHit(sx, sy, state.profile.a, sim, terrain)) {
        e.stopPropagation();
        startABDrag('a', e, state.profile.a);
        return;
      }
      if (poleHit(sx, sy, state.profile.b, sim, terrain)) {
        e.stopPropagation();
        startABDrag('b', e, state.profile.b);
        return;
      }
    }
    const cell = pointerCell(e);
    if (!cell) return;
    if (state.profilePick) { act.pickProfileCell(cell.i, cell.j); return; }
    if (state.measureMode) { act.measurePick(cell.i, cell.j); return; }
    if (state.boreholePick) { act.setBorehole(cell.i, cell.j); return; }
    if (!state.brush || sim.running) return;
    if (state.brush === 'evacuate') {
      if (state.relocStage === 'pick') store.placeRelocation(cell.k);
      else store.paintCell(cell.k);
      return;
    }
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
    resize();
    if (state.camSeq !== lastCamSeq) {
      lastCamSeq = state.camSeq;
      rig.flyTo(state.camPreset, sim, state);
    }
    rig.setOrbit(!!state.autoOrbit);
    rig.update(sim);
    const { terrain } = layers.update(sim, state, dt, ts / 1000);
    viewBridge.heightAt = (x, y) => terrain.heightAtWorld(x, y);
    const sunDir = atm.update(dt, state, sim, hemi, sun);
    const u = material.uniforms;
    u.uSunDir.value.copy(sunDir);
    u.uFogColor.value.copy(scene.fog.color);
    u.uFogDensity.value = scene.fog.density;
    props.update(sim, state, ts / 1000, terrain);
    overlays.update(sim, state, dt, ts / 1000, terrain);
    hazard.update(sim, state, dt, ts / 1000, terrain);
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
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    downHost.removeEventListener('pointerdown', onDown, true);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
    controls.dispose();
    layers.dispose();
    props.dispose();
    overlays.dispose();
    hazard.dispose();
    atm.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { start, dispose, resize, controls, camera, renderer, scene };
}

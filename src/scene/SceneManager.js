// src/scene/SceneManager.js —— Three.js 场景、相机、轨道控制、光照、笔刷交互与主渲染循环。
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Raycaster,
  Vector2, Vector3, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, MOUSE, TOUCH,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createTerrainMaterial } from './terrainShader.js';
import { createTerrainMesh } from './TerrainMesh.js';
import { createPropsLayer } from './PropsLayer.js';
import { createBrushPreview } from './BrushPreview.js';
import { createHazardOverlay } from './HazardOverlay.js';
import { createAtmosphere, sunVector } from './Atmosphere.js';
import { createSceneLayers, houseAtCell } from './SceneLayers.js';
import { createGeoOverlays } from './GeoOverlays.js';

// 指北针与比例尺共享的相机读数（由渲染循环每帧写入）。
export const cartoState = { azimuth: 0, metersPerPx: 1 };

export function createSceneManager(canvas, store) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  const atm = createAtmosphere(scene);
  const camera = new PerspectiveCamera(45, 1, 0.05, 100);
  camera.position.set(2.7, 2.5, 3.1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0.25, 0);
  controls.minDistance = 1.3;
  controls.maxDistance = 9;
  controls.maxPolarAngle = 1.48;
  controls.addEventListener('start', atm.cancelFly);
  const hemi = new HemisphereLight(0xbfd8ff, 0x2a2118, 0.9);
  scene.add(hemi);
  const sun = new DirectionalLight(0xfff2dd, 1.4);
  sun.position.set(3, 5, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const shCam = sun.shadow.camera;
  shCam.left = -1.8; shCam.right = 1.8; shCam.top = 1.8;
  shCam.bottom = -1.8; shCam.near = 0.5; shCam.far = 14;
  shCam.updateProjectionMatrix();
  sun.shadow.bias = -0.0015;
  scene.add(sun);
  const material = createTerrainMaterial();
  const props = createPropsLayer();
  const brush = createBrushPreview();
  const hazard = createHazardOverlay();
  const overlays = createGeoOverlays(scene);
  scene.add(props.group);
  scene.add(brush.mesh);
  scene.add(hazard.group);
  let terrain = null;
  const layers = createSceneLayers({ getTerrain: () => terrain });
  let builtKey = '';
  let lastScenario = '';
  let hoverCell = -1;
  let dragging = false;
  let lastPainted = -1;
  let paintMode = null;
  let lastDamaged = 0;
  let lastWire = -1;
  let shakeStart = -1;
  const ray = new Raycaster();
  const ndc = new Vector2();
  const brushNormal = [0, 1, 0];
  const basePos = new Vector3();
  const sunVec = new Vector3();
  function buildForSim(sim, state, key) {
    if (terrain) {
      scene.remove(terrain.mesh);
      terrain.dispose();
    }
    terrain = createTerrainMesh(sim.grid, material, sim.ve);
    scene.add(terrain.mesh);
    builtKey = key;
    lastDamaged = 0;
    lastWire = -1;
    hoverCell = -1;
    layers.refresh(sim, state, true);
    if (sim.scenario.id !== lastScenario) {
      lastScenario = sim.scenario.id;
      atm.flyTo(camera, controls, lastScenario);
    }
  }

  function applyDisplay(state) {
    const wireMode = state.wireMode | 0;
    if (wireMode === lastWire || !terrain) return;
    lastWire = wireMode;
    terrain.setWireframe(wireMode > 0);
    const xray = wireMode === 2;
    material.transparent = xray;
    material.depthWrite = !xray;
    material.uniforms.uOpacity.value = xray ? 0.22 : 1.0;
    material.needsUpdate = true;
  }

  function applyPaintControls(on) {
    if (on === paintMode) return;
    paintMode = on;
    const mb = controls.mouseButtons;
    mb.LEFT = on ? null : MOUSE.PAN;
    mb.MIDDLE = MOUSE.DOLLY;
    mb.RIGHT = MOUSE.ROTATE;
    controls.touches.ONE = on ? null : TOUCH.PAN;
    controls.touches.TWO = TOUCH.DOLLY_ROTATE;
    controls.enableZoom = true;
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  function pointerCell(ev) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    if (!terrain) return null;
    const hit = ray.intersectObject(terrain.mesh, false)[0];
    if (!hit) return null;
    return terrain.cellOfPoint(hit.point);
  }

  function onPointerDown(ev) {
    const state = store.getState();
    const sim = store.getSim();
    if (!sim || sim.running) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (!state.brush && !state.profilePick) return;
    const cell = pointerCell(ev);
    if (!cell) return;
    if (state.profilePick) {
      store.pickProfileCell(cell.i, cell.j);
      return;
    }
    dragging = true;
    lastPainted = cell.k;
    store.beginStroke();
    store.paintCell(cell.k);
  }
  function onPointerMove(ev) {
    const state = store.getState();
    const sim = store.getSim();
    if (!sim) return;
    const cell = pointerCell(ev);
    hoverCell = cell ? cell.k : -1;
    if (dragging && state.brush && !sim.running && cell && cell.k !== lastPainted) {
      const from = lastPainted;
      lastPainted = cell.k;
      layers.paintLine(sim, state, from, cell.k, (k) => store.paintCell(k));
    }
  }
  function onPointerUp() {
    if (dragging) store.endStroke();
    dragging = false;
    lastPainted = -1;
  }
  function onPointerLeave() {
    onPointerUp();
    hoverCell = -1;
  }
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  let raf = 0;
  let disposed = false;
  let lastTime = 0;
  function frame(now) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    const state = store.getState();
    const sim = store.getSim();
    if (sim) {
      const key = `${sim.scenario.id}|${sim.landformId}|${sim.seed}|${sim.grid.N}`;
      if (key !== builtKey) buildForSim(sim, state, key);
    }
    const storm = atm.update(dt, !!(sim && sim.running), state.sunHour);
    const tSec = now / 1000;
    if (sim && terrain) {
      sunVector(state.sunHour, sunVec);
      sun.position.set(sunVec.x * 6, sunVec.y * 6, sunVec.z * 6);
      const low = Math.max(0, 1 - Math.max(0, sunVec.y) * 2.2);
      sun.color.setRGB(1, 0.96 - 0.28 * low, 0.88 - 0.45 * low);
      const elev = 0.3 + 0.7 * Math.max(0.15, sunVec.y);
      sun.intensity = (1.45 - 0.85 * storm) * elev;
      hemi.intensity = (0.95 - 0.35 * storm) * (0.55 + 0.45 * Math.max(0.15, sunVec.y));
      material.uniforms.uViewMode.value = state.viewMode;
      material.uniforms.uStorm.value = storm;
      material.uniforms.uTime.value = tSec;
      material.uniforms.uSunDir.value.copy(sunVec);
      material.uniforms.uFogColor.value.copy(atm.fog.color);
      material.uniforms.uFogDensity.value = atm.fog.density;
      applyDisplay(state);
      layers.refresh(sim, state, false);
      overlays.update(sim, state, tSec);
      props.update(sim, state, tSec, terrain);
      hazard.update(sim, state, dt, tSec, terrain);
      if (state.brush && hoverCell >= 0) terrain.normalAt(hoverCell, brushNormal);
      brush.setCell(sim, state.brush ? hoverCell : -1, state.brush, tSec, brushNormal, state.sculptRadius, terrain);
      applyPaintControls(!!((state.brush || state.profilePick) && !sim.running));
      store.setHoverHouse(hoverCell >= 0 && !dragging ? houseAtCell(sim, hoverCell) : null);
      let dmg = 0;
      for (const h of sim.houses) if (h.damaged) dmg++;
      if (dmg > lastDamaged) shakeStart = now;
      lastDamaged = dmg;
      const dist = camera.position.distanceTo(controls.target);
      const halfTan = Math.tan((camera.fov * Math.PI) / 360);
      const hpx = canvas.clientHeight || window.innerHeight;
      cartoState.metersPerPx = ((sim.grid.metersPerUnit || 2000) * 2 * dist * halfTan) / Math.max(1, hpx);
      cartoState.azimuth = Math.atan2(
        camera.position.x - controls.target.x,
        camera.position.z - controls.target.z,
      );
    }
    atm.stepFly(dt, camera, controls);
    controls.update();
    const shaking = shakeStart >= 0 && now - shakeStart < 250;
    if (shaking) {
      const amp = 0.018 * (1 - (now - shakeStart) / 250);
      basePos.copy(camera.position);
      camera.position.x += Math.sin(now * 0.09) * amp;
      camera.position.y += Math.cos(now * 0.11) * amp;
    } else if (shakeStart >= 0) shakeStart = -1;
    renderer.render(scene, camera);
    if (shaking) camera.position.copy(basePos);
  }
  raf = requestAnimationFrame(frame);

  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    controls.removeEventListener('start', atm.cancelFly);
    controls.dispose();
    atm.dispose();
    overlays.dispose();
    if (terrain) terrain.dispose();
    props.dispose();
    brush.dispose();
    hazard.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { renderer, scene, camera, controls, material, pointerCell, dispose };
}

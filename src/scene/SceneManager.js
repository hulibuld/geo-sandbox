// src/scene/SceneManager.js —— Three.js 场景、相机、轨道控制、光照、笔刷交互与主渲染循环。
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  HemisphereLight,
  DirectionalLight,
  Raycaster,
  Vector2,
  Vector3,
  SRGBColorSpace,

  ACESFilmicToneMapping,
  PCFSoftShadowMap,
  MOUSE,
  TOUCH,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { d8Flow } from '../core/physics/core.js';
import { createTerrainMaterial, VIEW_MODES } from './terrainShader.js';
import { createTerrainMesh } from './TerrainMesh.js';
import { createPropsLayer } from './PropsLayer.js';
import { createBrushPreview } from './BrushPreview.js';
import { createHazardOverlay } from './HazardOverlay.js';
import { createAtmosphere } from './Atmosphere.js';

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
  scene.add(props.group);
  scene.add(brush.mesh);
  scene.add(hazard.group);
  let terrain = null;
  let simRef = null;
  let lastScenario = '';
  let lastVersion = -1;
  let lastSteps = -1;
  let lastViewMode = -1;
  let accCache = null;
  let accGrid = null;
  let hoverCell = -1;
  let dragging = false;
  let lastPainted = -1;
  let paintMode = null;
  let lastDamaged = 0;
  let shakeStart = -1;
  const ray = new Raycaster();
  const ndc = new Vector2();
  const brushNormal = [0, 1, 0];
  const basePos = new Vector3();
  let heightBuf = new Float32Array(1);
  let moisture = new Float32Array(1);
  let hazardBuf = new Float32Array(1);
  let overlay = new Float32Array(1);

  function buildForSim(sim) {
    if (terrain) {
      scene.remove(terrain.mesh);
      terrain.dispose();
    }
    terrain = createTerrainMesh(sim.grid, material);
    scene.add(terrain.mesh);
    simRef = sim;
    lastVersion = -1;
    lastSteps = -1;
    lastViewMode = -1;
    lastDamaged = 0;
    accCache = null;
    accGrid = null;
    if (sim.scenario.id !== lastScenario) {
      lastScenario = sim.scenario.id;
      atm.flyTo(camera, controls, lastScenario);
    }
  }

  function combinedHeights(sim, out) {
    const dyn = sim.dyn;
    const flow = sim.flow;
    for (let k = 0; k < out.length; k++) {
      out[k] = dyn.h[k] + (flow ? flow.h[k] - flow.h0[k] : 0);
    }
  }

  function refreshTerrain(sim, state, force) {
    const total = sim.grid.N * sim.grid.N;
    if (heightBuf.length !== total) {
      heightBuf = new Float32Array(total);
      moisture = new Float32Array(total);
      hazardBuf = new Float32Array(total);
      overlay = new Float32Array(total);
    }
    const viewChanged = state.viewMode !== lastViewMode;
    const geomChanged = force || sim.version !== lastVersion || sim.steps !== lastSteps;
    if (!viewChanged && !geomChanged) return;
    lastViewMode = state.viewMode;
    if (geomChanged) {
      lastVersion = sim.version;
      lastSteps = sim.steps;
      const running = sim.running || sim.done;
      if (running) combinedHeights(sim, heightBuf);
      else heightBuf.set(sim.workGrid.data);
      terrain.updateHeights(heightBuf);
      for (let k = 0; k < total; k++) {
        const dynDep = sim.dyn.h[k] - sim.dyn.h0[k];
        const flowDep = sim.flow ? sim.flow.h[k] - sim.flow.h0[k] : 0;
        hazardBuf[k] = Math.min(1, (Math.max(0, dynDep) + Math.max(0, flowDep)) / 2);
        moisture[k] = running ? Math.min(1, sim.dyn.m[k] * 0.9 + (flowDep > 0.02 ? 0.5 : 0)) : 0;
      }
    }
    if (state.viewMode === VIEW_MODES.FLOW) {
      if (!accCache || accGrid !== sim.workGrid) {
        accCache = d8Flow(sim.workGrid).acc;
        accGrid = sim.workGrid;
      }
      let maxAcc = 1;
      for (let k = 0; k < accCache.length; k++) if (accCache[k] > maxAcc) maxAcc = accCache[k];
      const denom = Math.log1p(maxAcc);
      for (let k = 0; k < total; k++) overlay[k] = Math.log1p(accCache[k]) / denom;
    } else if (state.viewMode === VIEW_MODES.FOS) {
      for (let k = 0; k < total; k++) overlay[k] = Math.min(1, Math.max(0, sim.physics.fos[k] / 2));
    } else {
      overlay.fill(0);
    }
    if (geomChanged) terrain.updateAttributes({ moisture, hazard: hazardBuf, veg: sim.int.veg, overlay });
    else terrain.updateAttributes({ overlay });
  }

  function applyPaintControls(on) {
    if (on === paintMode) return;
    paintMode = on;
    const mb = controls.mouseButtons;
    if (on) {
      mb.LEFT = null; mb.MIDDLE = MOUSE.DOLLY; mb.RIGHT = MOUSE.ROTATE;
      controls.touches.ONE = null;
      controls.enableZoom = true;
    } else {
      mb.LEFT = MOUSE.ROTATE; mb.MIDDLE = MOUSE.DOLLY; mb.RIGHT = MOUSE.PAN;
      controls.touches.ONE = TOUCH.ROTATE;
    }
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
    if (!state.brush || !sim || sim.running) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    const cell = pointerCell(ev);
    if (!cell) return;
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
      lastPainted = cell.k;
      store.paintCell(cell.k);
    }
  }

  function onPointerUp() {
    if (dragging) store.endStroke();
    dragging = false;
    lastPainted = -1;
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);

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
    if (sim && (!simRef || sim.grid !== simRef.grid)) buildForSim(sim);
    const storm = atm.update(dt, !!(sim && sim.running));
    const tSec = now / 1000;
    if (sim && terrain) {
      material.uniforms.uViewMode.value = state.viewMode;
      material.uniforms.uStorm.value = storm;
      material.uniforms.uTime.value = tSec;
      material.uniforms.uFogColor.value.copy(atm.fog.color);
      material.uniforms.uFogDensity.value = atm.fog.density;
      sun.intensity = 1.45 - 0.85 * storm;
      hemi.intensity = 0.95 - 0.35 * storm;
      refreshTerrain(sim, state, false);
      props.update(sim, state, tSec);
      hazard.update(sim, state, dt, tSec);
      if (state.brush && hoverCell >= 0) {
        const na = terrain.geometry.attributes.normal.array;
        brushNormal[0] = na[hoverCell * 3];
        brushNormal[1] = na[hoverCell * 3 + 1];
        brushNormal[2] = na[hoverCell * 3 + 2];
      }
      brush.setCell(sim, state.brush ? hoverCell : -1, state.brush, tSec, brushNormal);
      applyPaintControls(!!(state.brush && !sim.running));
      let dmg = 0;
      for (const h of sim.houses) if (h.damaged) dmg++;
      if (dmg > lastDamaged) shakeStart = now;
      lastDamaged = dmg;
    }
    atm.stepFly(dt, camera, controls);
    controls.update();
    const shaking = shakeStart >= 0 && now - shakeStart < 250;
    if (shaking) {
      const amp = 0.018 * (1 - (now - shakeStart) / 250);
      basePos.copy(camera.position);
      camera.position.x += Math.sin(now * 0.09) * amp;
      camera.position.y += Math.cos(now * 0.11) * amp;
    } else if (shakeStart >= 0) {
      shakeStart = -1;
    }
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
    canvas.removeEventListener('pointerleave', onPointerUp);
    controls.removeEventListener('start', atm.cancelFly);
    controls.dispose();
    atm.dispose();
    if (terrain) terrain.dispose();
    props.dispose();
    brush.dispose();
    hazard.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { renderer, scene, camera, controls, material, pointerCell, dispose };
}

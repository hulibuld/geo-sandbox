// src/scene/SceneManager.js —— Three.js 场景、相机、轨道控制、光照、笔刷交互与主渲染循环。
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Color,
  HemisphereLight,
  DirectionalLight,
  Raycaster,
  Vector2,
  SRGBColorSpace,
  ACESFilmicToneMapping,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { d8Flow } from '../core/physics/core.js';
import { createTerrainMaterial, VIEW_MODES } from './terrainShader.js';
import { createTerrainMesh } from './TerrainMesh.js';
import { createPropsLayer } from './PropsLayer.js';
import { createBrushPreview } from './BrushPreview.js';
import { createHazardOverlay } from './HazardOverlay.js';

const BG_CALM = new Color(0x0d131a);
const BG_STORM = new Color(0x080d13);

export function createSceneManager(canvas, store) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  scene.background = BG_CALM.clone();

  const camera = new PerspectiveCamera(45, 1, 0.05, 100);
  camera.position.set(2.7, 2.5, 3.1);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0.25, 0);
  controls.minDistance = 1.3;
  controls.maxDistance = 9;
  controls.maxPolarAngle = 1.48;

  const hemi = new HemisphereLight(0xbfd8ff, 0x2a2118, 0.9);
  scene.add(hemi);
  const sun = new DirectionalLight(0xfff2dd, 1.4);
  sun.position.set(3, 5, 2);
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
  let lastVersion = -1;
  let lastSteps = -1;
  let lastPropsVersion = -1;
  let lastPropsSteps = -1;
  let accCache = null;
  let accGrid = null;
  let hoverCell = -1;
  let dragging = false;
  let lastPainted = -1;
  const ray = new Raycaster();
  const ndc = new Vector2();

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
    lastPropsVersion = -1;
    lastPropsSteps = -1;
    accCache = null;
    accGrid = null;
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
    const changed = force || sim.version !== lastVersion || sim.steps !== lastSteps;
    if (!changed) return;
    lastVersion = sim.version;
    lastSteps = sim.steps;
    const running = sim.running || sim.done;
    if (running) combinedHeights(sim, heightBuf);
    else heightBuf.set(sim.workGrid.data);
    terrain.updateHeights(heightBuf);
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
    for (let k = 0; k < total; k++) {
      const dynDep = sim.dyn.h[k] - sim.dyn.h0[k];
      const flowDep = sim.flow ? sim.flow.h[k] - sim.flow.h0[k] : 0;
      const dep = Math.max(0, dynDep) + Math.max(0, flowDep);
      hazardBuf[k] = Math.min(1, dep / 2);
      moisture[k] = running ? Math.min(1, sim.dyn.m[k] * 0.9 + (flowDep > 0.02 ? 0.5 : 0)) : 0;
    }
    terrain.updateAttributes({ moisture, hazard: hazardBuf, veg: sim.int.veg, overlay });
    if (sim.version !== lastPropsVersion || sim.steps !== lastPropsSteps) {
      lastPropsVersion = sim.version;
      lastPropsSteps = sim.steps;
      props.update(sim, state);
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
    const cell = pointerCell(ev);
    if (!cell) return;
    dragging = true;
    lastPainted = cell.k;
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
    if (sim && terrain) {
      material.uniforms.uViewMode.value = state.viewMode;
      refreshTerrain(sim, state, false);
      hazard.update(sim, state, dt);
      brush.setCell(sim, state.brush ? hoverCell : -1, state.brush);
      controls.enabled = !(state.brush && !sim.running);
      const storm = !!sim.running;
      scene.background.copy(storm ? BG_STORM : BG_CALM);
      sun.intensity = storm ? 0.65 : 1.4;
      hemi.intensity = storm ? 0.55 : 0.9;
    }
    controls.update();
    renderer.render(scene, camera);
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
    controls.dispose();
    if (terrain) terrain.dispose();
    props.dispose();
    brush.dispose();
    hazard.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { renderer, scene, camera, controls, material, pointerCell, dispose };
}

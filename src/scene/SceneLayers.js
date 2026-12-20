// src/scene/SceneLayers.js —— 地形网格生命周期、渲染高度同步与 8 专题图层覆盖纹理填充。
import { createTerrainMesh, heightToY } from './TerrainMesh.js';
import { resizeOverlayTexture } from './terrainShader.js';
import { layoutCells } from './houseLayout.js';
import { slopeAspect, catchmentAcc, contourStepM } from '../core/geoAnalysis.js';
import { weatherFields as simWeatherFields } from '../core/simulation.js';

export function createSceneLayers(scene, material) {
  let terrain = null;
  let key = '';
  let overlayN = 0;
  let lastVersion = -1;
  let lastView = -1;
  let lastVe = -1;
  let lastWeather = '';
  let overlayBuf = null;
  let attrSig = '';

  // 真实层材质基调：每种地貌一组土色 / 岩色（不是分层设色，只区分岩土材质）。
  const TONES = {
    terrace: ['#8a6a4a', '#8e7c67'], alpine: ['#7c6d5a', '#8b8781'],
    karst: ['#968f7e', '#aaa69a'], volcano: ['#5f574f', '#4f4a46'],
    coast: ['#b3a17d', '#968f84'], plain: ['#8f7b5c', '#928a7e'],
    dune: ['#c8b083', '#b49e79'],
  };
  // 丘陵梯田的物理地形含 20 m 等高台阶，渲染层用强低通把它抹成圆润缓丘。
  const SMOOTH_PASSES = { terrace: 80 };

  // 地表属性：植被覆盖、湿度、失稳红区与明渠着色（供着色器真实层使用）。
  const VEG_LANDFORM = { dune: 0.12, volcano: 0.34, alpine: 0.62, karst: 0.86, coast: 0.7, plain: 1, terrace: 1 };
  const MOIST_LANDFORM = { dune: 0.12, volcano: 0.4, alpine: 0.62, coast: 0.85, karst: 0.8, plain: 0.95, terrace: 0.9 };
  function fillAttrs(sim, terrain) {
    const N = sim.grid.N;
    const total = N * N;
    const sig = `${sim.version}|${sim.baseVeg}|${sim.rain}|${sim.soil}|${N}|${sim.landformId}`;
    if (sig === attrSig) return;
    attrSig = sig;
    const grid = sim.grid;
    const range = grid.max - grid.min || 1;
    const vf = VEG_LANDFORM[sim.landformId] == null ? 0.7 : VEG_LANDFORM[sim.landformId];
    const mf = MOIST_LANDFORM[sim.landformId] == null ? 0.75 : MOIST_LANDFORM[sim.landformId];
    const moisture = new Float32Array(total);
    const hazard = new Float32Array(total);
    const veg = new Float32Array(total);
    const ditch = new Float32Array(total);
    const rainF = Math.max(0, Math.min(1, sim.rain / 100));
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        const rel = (grid.data[k] - grid.min) / range;
        const slope = grid.slopeDeg(i, j);
        moisture[k] = Math.max(0, Math.min(1, mf * (0.35 + 0.35 * (1 - rel) + 0.3 * rainF)));
        const fos = sim.physics.fos[k] || 0;
        hazard[k] = Math.max(0, Math.min(1, (1.5 - fos) / 0.8));
        veg[k] = Math.max(0, Math.min(1, sim.baseVeg * vf * (1 - Math.min(0.85, slope / 55)) + (sim.int.treeCenter[k] ? 0.45 : 0)));
        ditch[k] = sim.int.ditch[k] ? 1 : 0;
      }
    }
    terrain.updateAttributes({ moisture, hazard, veg, ditch });
  }

  function disposeTerrain() {
    if (!terrain) return;
    scene.remove(terrain.mesh);
    terrain.dispose();
    terrain = null;
  }

  function fillOverlay(sim, view) {
    const N = sim.grid.N;
    const total = N * N;
    const tex = resizeOverlayTexture(material, N);
    if (!overlayBuf || overlayBuf.length !== total * 4) overlayBuf = new Uint8Array(total * 4);
    const grid = sim.grid;
    const wx = view === 6 || view === 7 ? simWeatherFields(sim) : null;
    let minT = 0;
    let maxT = 1;
    let minP = 0;
    let maxP = 1;
    if (wx) {
      minT = Infinity; maxT = -Infinity; minP = Infinity; maxP = -Infinity;
      for (let k = 0; k < total; k++) {
        const t = wx.temp[k];
        const p = wx.precip[k];
        if (t < minT) minT = t;
        if (t > maxT) maxT = t;
        if (p < minP) minP = p;
        if (p > maxP) maxP = p;
      }
      if (maxT - minT < 1e-6) maxT = minT + 1;
      if (maxP - minP < 1e-6) maxP = minP + 1;
    }
    const acc = view === 4 ? catchmentAcc(grid) : null;
    let maxAcc = 1;
    if (acc) for (let k = 0; k < total; k++) if (acc[k] > maxAcc) maxAcc = acc[k];
    const logMax = Math.log1p(maxAcc);
    const range = grid.max - grid.min || 1;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        let v = 0;
        if (view === 1) v = Math.min(1, (sim.physics.fos[k] || 0) / 3);
        else if (view === 2) v = Math.min(1, grid.slopeDeg(i, j) / 60);
        else if (view === 3) v = slopeAspect(grid, i, j).aspect / 360;
        else if (view === 4) v = logMax > 0 ? Math.log1p(acc[k]) / logMax : 0;
        else if (view === 5) v = (grid.data[k] - grid.min) / range;
        else if (view === 6) v = (wx.temp[k] - minT) / (maxT - minT);
        else if (view === 7) v = (wx.precip[k] - minP) / (maxP - minP);
        const o = k * 4;
        overlayBuf[o] = Math.max(0, Math.min(255, Math.round(v * 255)));
        overlayBuf[o + 1] = overlayBuf[o];
        overlayBuf[o + 2] = overlayBuf[o];
        overlayBuf[o + 3] = 255;
      }
    }
    if (tex.image.data.length !== overlayBuf.length) tex.image.data = new Uint8Array(overlayBuf.length);
    tex.image.data.set(overlayBuf);
    tex.needsUpdate = true;
    overlayN = N;
  }

  // update：每帧同步地形网格、高度、覆盖纹理与着色器 uniform；返回是否重建了地形。
  function update(sim, state, dt, nowSec) {
    const nextKey = `${sim.grid.N}|${sim.landformId}|${sim.seed}|${sim.duneKind}|${sim.forbidSidePeak}`;
    let rebuilt = false;
    if (nextKey !== key) {
      disposeTerrain();
      terrain = createTerrainMesh(sim.grid, material, sim.ve, { smoothPasses: SMOOTH_PASSES[sim.landformId] || 8 });
      scene.add(terrain.mesh);
      key = nextKey;
      lastVersion = -1;
      lastView = -1;
      attrSig = '';
      rebuilt = true;
    }
    const geomChanged = sim.version !== lastVersion || sim.ve !== lastVe;
    if (geomChanged || rebuilt) terrain.updateHeights(sim.grid.data, sim.ve, sim.int);
    fillAttrs(sim, terrain);
    const view = state.viewMode | 0;
    const wxKey = `${sim.weather.t0}|${sim.rain}|${sim.weather.windDirDeg}`;
    if (view !== lastView || geomChanged || (wxKey !== lastWeather && (view === 6 || view === 7))) {
      fillOverlay(sim, view);
      lastView = view;
      lastWeather = wxKey;
    }
    lastVersion = sim.version;
    lastVe = sim.ve;
    const u = material.uniforms;
    const tone = TONES[sim.landformId] || TONES.alpine;
    u.uSoil.value.set(tone[0]);
    u.uRock.value.set(tone[1]);
    u.uMinY.value = heightToY(sim.grid.min, sim.datum, sim.ve);
    u.uMaxY.value = heightToY(sim.grid.max, sim.datum, sim.ve);
    u.uLayer.value = view;
    u.uStorm.value = sim.running ? 1 : (sim.done ? 0.35 : 0);
    u.uTime.value = nowSec;
    u.uColorblind.value = state.colorblind ? 1 : 0;
    u.uContour.value = state.showContours ? 1 : 0;
    u.uContourSpacing.value = contourStepM(sim.grid) * 2.5 / 2000 * sim.ve;
    terrain.setWireframe(state.wireMode === 1 || state.wireMode === 2);
    terrain.setSkirtVisible(state.showBase !== false);
    const xray = state.wireMode === 2;
    if (material.transparent !== xray) {
      material.transparent = xray;
      material.depthWrite = !xray;
      material.needsUpdate = true;
    }
    u.uOpacity.value = xray ? 0.34 : 1;
    return { rebuilt, terrain };
  }

  function getTerrain() { return terrain; }
  function dispose() { disposeTerrain(); }

  return { update, getTerrain, dispose, overlayN: () => overlayN };
}

// houseNear：返回鼠标附近最近民居的 hover 信息（按视觉排布位置判定，供悬停标签与场景联动）。
export function houseNear(sim, cell, maxCells = 2.4) {
  if (!cell) return null;
  const N = sim.grid.N;
  const lay = layoutCells(sim.grid, sim.houses.map((h) => h.k));
  let best = -1;
  let bd = maxCells;
  for (let idx = 0; idx < sim.houses.length; idx++) {
    const h = sim.houses[idx];
    const p = lay[idx];
    const vi = p.vk % N;
    const vj = (p.vk / N) | 0;
    const d = Math.min(Math.hypot(h.i - cell.i, h.j - cell.j), Math.hypot(vi - cell.i, vj - cell.j));
    if (d < bd) { bd = d; best = idx; }
  }
  if (best < 0) return null;
  const h = sim.houses[best];
  const p = lay[best];
  return {
    n: best + 1, deposit: h.deposit || 0, damaged: !!h.damaged, relocated: !!h.relocated,
    cause: h.damageCause || 'none', metric: h.damageMetric || 0,
    x: p.vx, y: p.vy,
  };
}

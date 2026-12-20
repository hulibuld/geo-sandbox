// src/scene/SceneLayers.js —— 地形网格生命周期、渲染高度同步与 9 专题图层覆盖纹理填充。
import { createTerrainMesh, heightToY } from './TerrainMesh.js';
import { resizeOverlayTexture } from './terrainShader.js';
import { layoutCells } from './houseLayout.js';
import { slopeAspect, catchmentAcc, contourStepM } from '../core/geoAnalysis.js';
import { weatherFields as simWeatherFields } from '../core/simulation.js';
import { getQualitySpec } from '../core/qualityConfig.js';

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
  let lastWire = -1;
  let lastTheme = '';

  // 地貌生态基底编号（0 温带山地 / 1 喀斯特 / 2 火山 / 3 海岸平原 / 4 沙丘）。
  const BIOME = { hill: 0, alpine: 0, terrace: 0, karst: 1, volcano: 2, coast: 3, plain: 3, dune: 4 };
  const VEG_LANDFORM = { dune: 0.12, volcano: 0.34, alpine: 0.62, karst: 0.86, coast: 0.7, plain: 1, terrace: 1, hill: 0.95 };
  const MOIST_LANDFORM = { dune: 0.12, volcano: 0.4, alpine: 0.62, coast: 0.85, karst: 0.8, plain: 0.95, terrace: 0.9, hill: 0.88 };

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
    const erode = new Float32Array(total);
    const veg = new Float32Array(total);
    const ditch = new Float32Array(total);
    const slopeN = new Float32Array(total);
    const rainF = Math.max(0, Math.min(1, sim.rain / 100));
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        const rel = (grid.data[k] - grid.min) / range;
        const slope = grid.slopeDeg(i, j);
        slopeN[k] = Math.min(1, slope / 60);
        moisture[k] = Math.max(0, Math.min(1, mf * (0.35 + 0.35 * (1 - rel) + 0.3 * rainF)));
        veg[k] = Math.max(0, Math.min(1, sim.baseVeg * vf * (1 - Math.min(0.85, slope / 55)) + (sim.int.treeCenter[k] ? 0.45 : 0)));
        ditch[k] = sim.int.ditch[k] ? 1 : 0;
        erode[k] = Math.max(-1, Math.min(1, (sim.erosion.shown[k] || 0) / 8));
      }
    }
    terrain.updateAttributes({ moisture, veg, ditch, erode, slope: slopeN });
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
        else if (view === 8) v = 0.5 + Math.max(-0.5, Math.min(0.5, ((sim.erosion.shown[k] || 0) + (sim.sculptDelta[k] || 0)) / 16));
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
      terrain = createTerrainMesh(sim.grid, material, sim.ve);
      scene.add(terrain.mesh);
      key = nextKey;
      lastVersion = -1;
      lastView = -1;
      lastWire = -1;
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

    const q = getQualitySpec(state.quality);
    const sky = state._skyState || null;
    const u = material.uniforms;
    u.uMinY.value = heightToY(sim.grid.min, sim.datum, sim.ve);
    u.uMaxY.value = heightToY(sim.grid.max, sim.datum, sim.ve);
    u.uLayer.value = view;
    u.uBiome.value = BIOME[sim.landformId] == null ? 0 : BIOME[sim.landformId];
    u.uDetail.value = q.shaderDetail;
    u.uSeaTemp.value = sim.weather.t0;
    u.uSoilZ.value = sim.soilZ;
    u.uStorm.value = sim.running ? 1 : (sim.done ? 0.35 : 0);
    u.uColorblind.value = state.colorblind ? 1 : 0;
    u.uContour.value = state.showContours ? 1 : 0;
    u.uContourSpacing.value = contourStepM(sim.grid) * 2.5 / 2000 * sim.ve;
    u.uHeightFog.value = q.heightFog ? 1 : 0;
    if (sky) {
      u.uValleyFogColor.value.setRGB(sky.valleyFogRgb[0], sky.valleyFogRgb[1], sky.valleyFogRgb[2]);
      u.uValleyFogStrength.value = sky.valleyFogStrength;
      u.uGolden.value = sky.goldenHour;
    }
    if (lastTheme !== state.theme) {
      lastTheme = state.theme;
      terrain.setWireColor(state.theme === 'night' ? '#22d3ee' : '#2b4452');
    }
    const wm = state.wireMode | 0;
    const xray = wm === 2;
    terrain.setWireframe(wm === 1 || wm === 2);
    terrain.setSolidVisible(wm !== 1);
    terrain.setSkirtVisible(state.showBase !== false && wm !== 1);
    if (material.transparent !== xray) {
      material.transparent = xray;
      material.depthWrite = !xray;
      material.needsUpdate = true;
    }
    u.uOpacity.value = xray ? 0.34 : 1;
    if (lastWire !== wm) lastWire = wm;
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

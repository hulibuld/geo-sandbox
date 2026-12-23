// src/core/simulation.js —— 统一仿真调度：地形→工程→降雨→FoS 垮塌→泥石流→挡墙截留→逐户真实受损。
import { soilPhiDeg } from './physics/fos.core.js';
import { stepDynamics, dynamicsStats } from './physics/fos.dynamics.js';
import { flowStats } from './physics/debris.core.js';
import { computeFields } from './physics/weather.core.js';
import { buildScenarioGrid, defaultVEFor, villageWaterLevel } from './scenarios.js';
import { createSculpt, createErosion, applySculpt, sculptRadius, sculptGrid, erosionStep, erosionApproach } from './sculpt.js';
import { createHouses, snapshotHouses, restoreHouses } from './relocation.js';
import {
  BRUSHES, createIntervention, paintCell, buildWorkGrid, computeEffectiveFoS, createDyn,
  computeWallDown, applyWallInterception, stepFlowWithWalls, setupDebrisFlow,
} from './intervention.js';

export const TICKS_PER_SEC = 6;
export const FLOW_STEPS_PER_TICK = 2;
export const DAMAGE_DEPTH_M = 0.3;
export const DAMAGE_FLOOD_M = 0.4;
export const DAMAGE_DISP_M = 0.25;
export const SOIL_Z = 2;
export const REG_M = 20;
export const DEFAULT_WEATHER = { windDirDeg: 45, windSpeed: 6, t0: 20 };

export function createSimulation(scenario, opts = {}) {
  const landformId = opts.landformId || scenario.landformId;
  const built = buildScenarioGrid(scenario, landformId, opts.seed, {
    duneKind: opts.duneKind, forbidSidePeak: opts.forbidSidePeak,
  });
  const grid = built.grid;
  const sim = {
    scenario, landformId: built.landformId, seed: built.seed, built: built.built,
    duneKind: opts.duneKind || 'barchan', forbidSidePeak: opts.forbidSidePeak !== false,
    soil: opts.soil || 'loam',
    soilZ: opts.soilZ == null ? SOIL_Z : Number(opts.soilZ),
    baseVeg: opts.baseVeg == null ? 1 : Math.max(0, Math.min(1, Number(opts.baseVeg))),
    ve: opts.ve != null ? Number(opts.ve) : defaultVEFor(landformId),
    weather: {
      windDirDeg: opts.windDirDeg == null ? DEFAULT_WEATHER.windDirDeg : Number(opts.windDirDeg),
      windSpeed: opts.windSpeed == null ? DEFAULT_WEATHER.windSpeed : Number(opts.windSpeed),
      t0: opts.t0 == null ? DEFAULT_WEATHER.t0 : Number(opts.t0),
    },
    grid, baseGrid: grid, sculptDelta: createSculpt(grid.N), erosion: createErosion(grid.N),
    datum: grid.min, int: createIntervention(grid.N), workGrid: null, physics: null, dyn: null,
    flow: null, flowInfo: null, wallDown: null, prevH: new Float32Array(grid.N * grid.N),
    houses: landformId === 'dune' ? [] : createHouses(grid, scenario.village, villageWaterLevel(landformId, built.built)),
    rain: scenario.defaultRain, budget: scenario.budget,
    running: false, done: false, earlyRated: false, steps: 0,
    totalSteps: Math.round(scenario.stormDurationSec * TICKS_PER_SEC),
    peakRunoff: 0, lastResult: null, diagCache: null, diagKey: '', version: 0,
    _siteCache: null, _wxCache: null,
  };
  refresh(sim);
  return sim;
}

function resetHouseDamage(sim) {
  for (const h of sim.houses) {
    h.damaged = false; h.damageCause = 'none'; h.damageMetric = 0;
    h.deposit = 0; h.peakWaterDepth = 0; h.minFos = Infinity;
  }
}

export function refresh(sim) {
  sim.workGrid = buildWorkGrid(sim.grid, sim.int);
  sim.physics = computeEffectiveFoS(sim.workGrid, sim.int, {
    rain: sim.rain, z: sim.soilZ, phiDeg: soilPhiDeg(sim.soil), vegFactor: sim.baseVeg,
  });
  sim.wallDown = computeWallDown(sim.workGrid, sim.int);
  sim.dyn = createDyn(sim.workGrid, sim.int, sim.rain, REG_M);
  sim.flow = null; sim.flowInfo = null;
  sim.running = false; sim.done = false; sim.earlyRated = false; sim.steps = 0;
  sim.peakRunoff = 0; sim.lastResult = null;
  sim._siteCache = null; sim._wxCache = null;
  resetHouseDamage(sim);
  sim.version++;
}

export function resetSim(sim) {
  sim.grid = sim.baseGrid;
  sim.sculptDelta.fill(0);
  sim.erosion = createErosion(sim.grid.N);
  sim.datum = sim.baseGrid.min;
  sim.ve = defaultVEFor(sim.landformId);
  sim.int = createIntervention(sim.grid.N);
  sim.houses = sim.landformId === 'dune' ? [] : createHouses(sim.grid, sim.scenario.village, villageWaterLevel(sim.landformId, sim.built));
  sim.budget = sim.scenario.budget;
  sim.rain = sim.scenario.defaultRain;
  refresh(sim);
}

// switchLandform：切换 7 大地貌或 7 部位预设，重置地形/工程/村落/侵蚀层。
export function switchLandform(sim, landformId, seedOverride, opts = {}) {
  const same = sim.landformId === landformId;
  const built = buildScenarioGrid(sim.scenario, landformId, seedOverride, {
    duneKind: opts.duneKind || sim.duneKind, forbidSidePeak: opts.forbidSidePeak == null ? sim.forbidSidePeak : opts.forbidSidePeak,
  });
  sim.landformId = built.landformId;
  sim.seed = built.seed;
  sim.built = built.built;
  if (opts.duneKind) sim.duneKind = opts.duneKind;
  if (opts.forbidSidePeak != null) sim.forbidSidePeak = opts.forbidSidePeak;
  sim.grid = built.grid;
  sim.baseGrid = built.grid;
  sim.sculptDelta = createSculpt(built.grid.N);
  sim.erosion = createErosion(built.grid.N);
  sim.datum = built.grid.min;
  if (!same || opts.resetVE) sim.ve = defaultVEFor(landformId);
  sim.int = createIntervention(built.grid.N);
  sim.prevH = new Float32Array(built.grid.N * built.grid.N);
  sim.houses = built.landformId === 'dune' ? [] : createHouses(built.grid, sim.scenario.village, villageWaterLevel(built.landformId, built.built));
  sim.budget = sim.scenario.budget;
  sim.diagCache = null;
  sim.diagKey = '';
  refresh(sim);
}

export function setRain(sim, rain) {
  if (sim.running) return;
  sim.rain = Math.max(10, Math.min(100, Number(rain) || 10));
  refresh(sim);
}

export function setSoil(sim, soil, z) {
  if (sim.running) return;
  if (soil) sim.soil = soil;
  if (z != null) sim.soilZ = Math.max(0.2, Number(z) || SOIL_Z);
  refresh(sim);
}

export function setBaseVeg(sim, v) {
  if (sim.running) return;
  sim.baseVeg = Math.max(0, Math.min(1, Number(v)));
  refresh(sim);
}

// setVE：仅改变垂直夸大倍率（视觉），不动物理状态。
export function setVE(sim, ve) {
  sim.ve = Math.max(0.5, Math.min(6, Number(ve) || 1));
  sim.version++;
}

export function setWeather(sim, patch = {}) {
  const w = sim.weather;
  if (patch.windDirDeg != null) w.windDirDeg = ((Number(patch.windDirDeg) % 360) + 360) % 360;
  if (patch.windSpeed != null) w.windSpeed = Math.max(0, Math.min(20, Number(patch.windSpeed) || 0));
  if (patch.t0 != null) w.t0 = Math.max(-10, Math.min(45, Number(patch.t0)));
  sim._wxCache = null;
  sim.version++;
}

// weatherFields：气象场按 (t0, rain, windDir, grid) 缓存。
export function weatherFields(sim) {
  const grid = sim.workGrid || sim.grid;
  const w = sim.weather;
  const c = sim._wxCache;
  if (c && c.grid === grid && c.t0 === w.t0 && c.rain === sim.rain && c.dir === w.windDirDeg) return c.fields;
  const fields = computeFields(grid, { t0: w.t0, rain: sim.rain, windDirDeg: w.windDirDeg });
  sim._wxCache = { grid, t0: w.t0, rain: sim.rain, dir: w.windDirDeg, fields };
  return fields;
}

export function rebuildSculptGrid(sim) {
  sim.grid = sculptGrid(sim.baseGrid, sim.sculptDelta, sim.erosion.shown);
  refresh(sim);
}

export function applySculptAt(sim, brushId, k, tier) {
  if (sim.running) return { ok: false, reason: 'busy' };
  const R = sculptRadius(sim.grid.N, tier);
  const changed = applySculpt(sim.baseGrid.data, sim.sculptDelta, sim.grid.N, brushId, k, R);
  if (!changed) return { ok: false, reason: 'noop' };
  rebuildSculptGrid(sim);
  return { ok: true, cost: 0 };
}

// runErosionStep：调用冻结 streamPower / erodeStep 推进一步河谷下切。
export function runErosionStep(sim) {
  if (sim.running) return { ok: false, reason: 'busy' };
  const { stepMax } = erosionStep(sim.grid, sim.erosion);
  if (!(stepMax > 0.01)) return { ok: false, reason: 'noop' };
  sim.version++;
  return { ok: true, stepMax };
}

// advanceErosionAnim：侵蚀显示层向目标层逼近；有变化时重建工作栅格。
export function advanceErosionAnim(sim, dtMs) {
  if (!sim.erosion.animating) return false;
  const res = erosionApproach(sim.erosion, dtMs);
  rebuildSculptGrid(sim);
  return !res.done;
}

export function paint(sim, brushId, k) {
  if (sim.running) return { ok: false, reason: 'busy' };
  if (!BRUSHES[brushId] || brushId === 'evacuate') return { ok: false, reason: 'none' };
  const cost = BRUSHES[brushId].cost;
  if (sim.budget < cost) return { ok: false, reason: 'budget' };
  const used = paintCell(sim.int, brushId, k);
  if (used === 0) return { ok: false, reason: 'noop' };
  sim.budget -= used;
  refresh(sim);
  return { ok: true, cost: used };
}

export function snapshot(sim) {
  return {
    budget: sim.budget, rain: sim.rain,
    veg: sim.int.veg.slice(), treeCenter: sim.int.treeCenter.slice(),
    ditch: sim.int.ditch.slice(), ditchSide: sim.int.ditchSide.slice(),
    wall: sim.int.wall.slice(), drained: sim.int.drained.slice(), wallCap: sim.int.wallCap.slice(),
    houses: snapshotHouses(sim.houses), sculptDelta: sim.sculptDelta.slice(),
    erosionTarget: sim.erosion.target.slice(), erosionShown: sim.erosion.shown.slice(),
  };
}

export function restore(sim, snap) {
  sim.budget = snap.budget;
  sim.rain = snap.rain;
  sim.int.veg.set(snap.veg);
  if (snap.treeCenter) sim.int.treeCenter.set(snap.treeCenter);
  sim.int.ditch.set(snap.ditch);
  if (snap.ditchSide) sim.int.ditchSide.set(snap.ditchSide);
  sim.int.wall.set(snap.wall);
  sim.int.drained.set(snap.drained);
  sim.int.wallCap.set(snap.wallCap);
  if (snap.houses) restoreHouses(sim.houses, snap.houses);
  if (snap.sculptDelta) sim.sculptDelta.set(snap.sculptDelta);
  if (snap.erosionTarget && snap.erosionShown) {
    sim.erosion.target.set(snap.erosionTarget);
    sim.erosion.shown.set(snap.erosionShown);
  }
  if (snap.sculptDelta || snap.erosionShown) sim.grid = sculptGrid(sim.baseGrid, sim.sculptDelta, sim.erosion.shown);
  refresh(sim);
}

export function resumeStorm(sim) {
  if (sim.running || sim.done || sim.steps === 0) return false;
  sim.running = true;
  return true;
}

export function startStorm(sim) {
  if (sim.running) return false;
  if (!sim.done && sim.steps > 0) { sim.earlyRated = false; return resumeStorm(sim); }
  refresh(sim);
  sim.running = true;
  sim.done = false;
  sim.earlyRated = false;
  if (sim.scenario.debris) setupDebrisFlow(sim);
  return true;
}

export function pauseStorm(sim) { sim.running = false; }

// updateHouses：按当前坐标逐户判定死因（异地新址同样接受暴雨检验）；损毁状态不可逆。
export function updateHouses(sim) {
  for (const h of sim.houses) {
    const k = h.k;
    const dynDep = sim.dyn.h[k] - sim.dyn.h0[k];
    const flowDep = sim.flow ? sim.flow.h[k] - sim.flow.h0[k] : 0;
    const slideDep = Math.max(0, dynDep);
    const slideCut = Math.max(0, -dynDep);
    const slideMag = slideDep + slideCut;
    const flowDepth = Math.max(0, flowDep);
    const fos = sim.physics.fos[k];
    if (fos < h.minFos) h.minFos = fos;
    h.deposit = slideDep + flowDepth;
    h.peakWaterDepth = Math.max(h.peakWaterDepth, Math.max(0, dynDep) * (sim.physics.gate[k] ? 0 : 1));
    let cause = 'none';
    let metric = 0;
    if (flowDepth >= DAMAGE_DEPTH_M) { cause = 'debris'; metric = flowDepth; }
    else if (slideMag >= DAMAGE_DEPTH_M
      || (fos < 1.0 && slideMag > DAMAGE_DISP_M)
      || (fos < 0.85 && slideMag > 0.08)) { cause = 'slide'; metric = slideMag; }
    else if (h.peakWaterDepth >= DAMAGE_FLOOD_M) { cause = 'flood'; metric = h.peakWaterDepth; }
    if (cause !== 'none' && (!h.damaged || metric > (h.damageMetric || 0))) {
      h.damaged = true;
      h.damageCause = cause;
      h.damageMetric = metric;
    }
  }
}

export function step(sim) {
  if (!sim.running) return null;
  sim.prevH.set(sim.dyn.h);
  stepDynamics(sim.dyn, { cr: 0, phiDeg: soilPhiDeg(sim.soil), gate: sim.physics.gate });
  applyWallInterception(sim.dyn, sim.int, sim.wallDown, sim.prevH);
  if (sim.flow) {
    const params = { rain: sim.rain, C: 0.5, W: 31.25, dM: 0.05, dt: 60 };
    for (let q = 0; q < FLOW_STEPS_PER_TICK; q++) stepFlowWithWalls(sim.flow, sim.int, params);
  }
  updateHouses(sim);
  sim.steps++;
  if (sim.houses.length > 0 && !sim.earlyRated && sim.houses.every((h) => h.damaged)) {
    sim.earlyRated = true;
    sim.lastResult = finish(sim);
  }
  if (sim.steps >= sim.totalSteps) {
    sim.running = false;
    sim.done = true;
    sim.lastResult = finish(sim);
  }
  return sim.lastResult;
}

export function finish(sim) {
  updateHouses(sim);
  const total = sim.houses.length;
  const relocated = sim.houses.filter((h) => h.relocated).length;
  const damaged = sim.houses.filter((h) => h.damaged).length;
  const damagePct = total ? (damaged / total) * 100 : 0;
  const ds = dynamicsStats(sim.dyn);
  const fs = sim.flow ? flowStats(sim.flow) : null;
  const debrisM3 = fs ? fs.depositedM3 : 0;
  const goalPass = sim.scenario.goalDamageMaxPct == null ? null : damagePct <= sim.scenario.goalDamageMaxPct;
  const works = { forest: 0, ditch: 0, wall: 0 };
  for (let k = 0; k < sim.int.treeCenter.length; k++) {
    if (sim.int.treeCenter[k]) works.forest++;
    if (sim.int.ditch[k]) works.ditch++;
    if (sim.int.wall[k]) works.wall++;
  }
  return {
    works, total, safe: total - damaged, damaged, evacuated: relocated, relocated, damagePct, goalPass,
    slideVolumeM3: ds.depositVolumeM3, debrisM3, volumeM3: ds.depositVolumeM3 + debrisM3,
    meanFos: sim.physics.meanFos, steps: sim.steps, scenarioId: sim.scenario.id, landformId: sim.landformId,
    seed: sim.seed, rain: sim.rain, soil: sim.soil, soilZ: sim.soilZ, budgetLeft: sim.budget,
    budgetMax: sim.scenario.budget,
    houses: sim.houses.map((h, idx) => ({
      n: idx + 1, k: h.k, i: h.i, j: h.j, origI: h.origI, origJ: h.origJ, relocated: !!h.relocated,
      damaged: !!h.damaged, damageCause: h.damageCause, damageMetric: h.damageMetric || 0,
      deposit: h.deposit || 0, peakWaterDepth: h.peakWaterDepth || 0,
    })),
  };
}

export function readouts(sim) {
  const ds = dynamicsStats(sim.dyn);
  const fs = sim.flow ? flowStats(sim.flow) : null;
  const total = sim.houses.length;
  const damaged = sim.houses.filter((h) => h.damaged).length;
  const area = sim.grid.cellM * sim.grid.cellM * sim.grid.N * sim.grid.N;
  return {
    slideAreaPct: area > 0 ? (sim.physics.slideAreaM2 / area) * 100 : 0,
    slideVolumeM3: ds.depositVolumeM3, debrisStatus: fs ? (fs.arrived ? 'done' : 'flowing') : 'idle',
    meanFos: sim.physics.meanFos, peakRunoff: sim.peakRunoff,
    damagePct: total ? (damaged / total) * 100 : 0,
  };
}

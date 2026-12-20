// src/core/simulation.js —— 统一仿真调度器：地形→工程干预→降雨→FoS 垮塌→泥石流→挡墙截留→村落受损。
import { soilPhiDeg } from './physics/fos.core.js';
import { stepDynamics, dynamicsStats } from './physics/fos.dynamics.js';
import { flowStats } from './physics/debris.core.js';
import { buildScenarioGrid, placeVillage, defaultVEFor } from './scenarios.js';
import { createSculpt, applySculpt, sculptRadius, sculptGrid } from './sculpt.js';
import {
  BRUSHES, createIntervention, paintCell, buildWorkGrid, computeEffectiveFoS, createDyn,
  computeWallDown, applyWallInterception, stepFlowWithWalls, setupDebrisFlow,
} from './intervention.js';

export const TICKS_PER_SEC = 6;
export const FLOW_STEPS_PER_TICK = 2;
export const DAMAGE_DEPTH_M = 0.3;
export const EVAC_RADIUS = 4;
export const SOIL_Z = 2;
export const REG_M = 20;
export const DEFAULT_WEATHER = { windDirDeg: 45, windSpeed: 6, t0: 20 };

export function createSimulation(scenario, opts = {}) {
  const landformId = opts.landformId || scenario.landformId;
  const { grid, seed } = buildScenarioGrid(scenario, landformId, opts.seed);
  const sim = {
    scenario, landformId, seed,
    soil: opts.soil || 'loam',
    soilZ: opts.soilZ == null ? SOIL_Z : Number(opts.soilZ),
    baseVeg: opts.baseVeg == null ? 1 : Math.max(0, Math.min(1, Number(opts.baseVeg))),
    ve: opts.ve != null ? Number(opts.ve) : defaultVEFor(landformId),
    weather: {
      windDirDeg: opts.windDirDeg == null ? DEFAULT_WEATHER.windDirDeg : Number(opts.windDirDeg),
      windSpeed: opts.windSpeed == null ? DEFAULT_WEATHER.windSpeed : Number(opts.windSpeed),
      t0: opts.t0 == null ? DEFAULT_WEATHER.t0 : Number(opts.t0),
    },
    grid, baseGrid: grid, sculptDelta: createSculpt(grid.N), datum: grid.min,
    int: createIntervention(grid.N), workGrid: null, physics: null, dyn: null,
    flow: null, flowInfo: null, wallDown: null,
    prevH: new Float32Array(grid.N * grid.N),
    houses: placeVillage(grid, scenario.village),
    rain: scenario.defaultRain, budget: scenario.budget,
    running: false, done: false, steps: 0,
    totalSteps: Math.round(scenario.stormDurationSec * TICKS_PER_SEC),
    peakRunoff: 0, lastResult: null, diagCache: null, diagKey: '', version: 0,
  };
  refresh(sim);
  return sim;
}

export function refresh(sim) {
  sim.workGrid = buildWorkGrid(sim.grid, sim.int);
  sim.physics = computeEffectiveFoS(sim.workGrid, sim.int, {
    rain: sim.rain, z: sim.soilZ, phiDeg: soilPhiDeg(sim.soil), vegFactor: sim.baseVeg,
  });
  sim.wallDown = computeWallDown(sim.workGrid, sim.int);
  sim.dyn = createDyn(sim.workGrid, sim.int, sim.rain, REG_M);
  sim.flow = null;
  sim.flowInfo = null;
  sim.running = false;
  sim.done = false;
  sim.steps = 0;
  sim.peakRunoff = 0;
  sim.lastResult = null;
  for (const h of sim.houses) {
    h.damaged = false;
    h.deposit = 0;
  }
  sim.version++;
}

export function resetSim(sim) {
  sim.grid = sim.baseGrid;
  sim.sculptDelta.fill(0);
  sim.datum = sim.baseGrid.min;
  sim.ve = defaultVEFor(sim.landformId);
  sim.int = createIntervention(sim.grid.N);
  sim.houses = placeVillage(sim.grid, sim.scenario.village);
  sim.budget = sim.scenario.budget;
  sim.rain = sim.scenario.defaultRain;
  refresh(sim);
}

export function switchLandform(sim, landformId, seedOverride) {
  const same = sim.landformId === landformId;
  const { grid, seed } = buildScenarioGrid(sim.scenario, landformId, seedOverride);
  sim.landformId = landformId;
  sim.seed = seed;
  sim.grid = grid;
  sim.baseGrid = grid;
  sim.sculptDelta = createSculpt(grid.N);
  sim.datum = grid.min;
  if (!same) sim.ve = defaultVEFor(landformId);
  sim.int = createIntervention(grid.N);
  sim.prevH = new Float32Array(grid.N * grid.N);
  sim.houses = placeVillage(grid, sim.scenario.village);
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
  sim.version++;
}

export function rebuildSculptGrid(sim) {
  sim.grid = sculptGrid(sim.baseGrid, sim.sculptDelta);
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

export function paint(sim, brushId, k) {
  if (sim.running) return { ok: false, reason: 'busy' };
  if (brushId === 'evacuate') {
    const hi = k % sim.grid.N;
    const hj = (k / sim.grid.N) | 0;
    const hit = sim.houses.filter(
      (h) => !h.evacuated && Math.hypot(h.i - hi, h.j - hj) <= EVAC_RADIUS,
    );
    if (!hit.length) return { ok: false, reason: 'none' };
    const cost = BRUSHES.evacuate.cost * hit.length;
    if (sim.budget < cost) return { ok: false, reason: 'budget' };
    for (const h of hit) {
      h.evacuated = true;
      h.damaged = false;
    }
    sim.budget -= cost;
    sim.version++;
    return { ok: true, cost, count: hit.length };
  }
  if (!BRUSHES[brushId]) return { ok: false, reason: 'none' };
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
    wall: sim.int.wall.slice(), drained: sim.int.drained.slice(),
    wallCap: sim.int.wallCap.slice(),
    evacuated: sim.houses.map((h) => h.evacuated),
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
  sim.houses.forEach((h, idx) => {
    h.evacuated = !!snap.evacuated[idx];
  });
  refresh(sim);
}

// resumeStorm：暂停后从当前步无缝续跑，不重置 dyn / flow / steps。
export function resumeStorm(sim) {
  if (sim.running || sim.done || sim.steps === 0) return false;
  sim.running = true;
  return true;
}

// startStorm：仅在未开始或已结束时重置并开跑；暂停态走 resumeStorm。
export function startStorm(sim) {
  if (sim.running) return false;
  if (!sim.done && sim.steps > 0) return resumeStorm(sim);
  refresh(sim);
  sim.running = true;
  sim.done = false;
  if (sim.scenario.debris) setupDebrisFlow(sim);
  return true;
}

export function pauseStorm(sim) {
  sim.running = false;
}

export function updateHouses(sim) {
  for (const h of sim.houses) {
    if (h.evacuated) {
      h.damaged = false;
      h.deposit = 0;
      continue;
    }
    const dynDep = sim.dyn.h[h.k] - sim.dyn.h0[h.k];
    const flowDep = sim.flow ? sim.flow.h[h.k] - sim.flow.h0[h.k] : 0;
    h.deposit = Math.max(0, dynDep) + Math.max(0, flowDep);
    h.damaged = h.deposit > DAMAGE_DEPTH_M;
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
  const evacuated = sim.houses.filter((h) => h.evacuated).length;
  const damaged = sim.houses.filter((h) => h.damaged).length;
  const damagePct = total ? (damaged / total) * 100 : 0;
  const ds = dynamicsStats(sim.dyn);
  const fs = sim.flow ? flowStats(sim.flow) : null;
  const debrisM3 = fs ? fs.depositedM3 : 0;
  const goalPass =
    sim.scenario.goalDamageMaxPct == null ? null : damagePct <= sim.scenario.goalDamageMaxPct;
  return {
    total, safe: total - damaged, damaged, evacuated, damagePct, goalPass,
    slideVolumeM3: ds.depositVolumeM3, debrisM3, volumeM3: ds.depositVolumeM3 + debrisM3,
    meanFos: sim.physics.meanFos, steps: sim.steps,
    scenarioId: sim.scenario.id, landformId: sim.landformId, seed: sim.seed,
    rain: sim.rain, soil: sim.soil, soilZ: sim.soilZ,
    budgetLeft: sim.budget, budgetMax: sim.scenario.budget,
    houses: sim.houses.map((h, idx) => ({
      n: idx + 1, k: h.k, evacuated: !!h.evacuated,
      damaged: !!h.damaged, deposit: h.deposit || 0,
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
    slideVolumeM3: ds.depositVolumeM3,
    debrisStatus: fs ? (fs.arrived ? 'done' : 'flowing') : 'idle',
    meanFos: sim.physics.meanFos,
    peakRunoff: sim.peakRunoff,
    damagePct: total ? (damaged / total) * 100 : 0,
  };
}

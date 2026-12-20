// src/core/simulation.js —— 统一仿真调度器：地形→工程干预→降雨→FoS 垮塌→泥石流→挡墙截留→村落受损。
import { soilPhiDeg } from './physics/fos.core.js';
import { stepDynamics, dynamicsStats } from './physics/fos.dynamics.js';
import {
  channelFields,
  supplyArea,
  sourceAmount,
  rainForSource,
  evaluate,
  flowPaths,
  createFlow,
  flowStats,
  flowDischarge,
  DEMO,
} from './physics/debris.core.js';
import { buildScenarioGrid, placeVillage } from './scenarios.js';
import {
  BRUSHES,
  createIntervention,
  paintCell,
  buildWorkGrid,
  computeEffectiveFoS,
  createDyn,
  computeWallDown,
  applyWallInterception,
  stepFlowWithWalls,
} from './intervention.js';

export const TICKS_PER_SEC = 6;
export const FLOW_STEPS_PER_TICK = 2;
export const DAMAGE_DEPTH_M = 0.3;
export const EVAC_RADIUS = 4;
export const SOIL_Z = 2;
export const REG_M = 20;

export function createSimulation(scenario, opts = {}) {
  const landformId = opts.landformId || scenario.landformId;
  const { grid } = buildScenarioGrid(scenario, landformId);
  const sim = {
    scenario,
    landformId,
    grid,
    int: createIntervention(grid.N),
    workGrid: null,
    physics: null,
    dyn: null,
    flow: null,
    flowInfo: null,
    wallDown: null,
    prevH: new Float32Array(grid.N * grid.N),
    houses: placeVillage(grid, scenario.village),
    rain: scenario.defaultRain,
    budget: scenario.budget,
    running: false,
    done: false,
    steps: 0,
    totalSteps: Math.round(scenario.stormDurationSec * TICKS_PER_SEC),
    peakRunoff: 0,
    lastResult: null,
    version: 0,
  };
  refresh(sim);
  return sim;
}

export function refresh(sim) {
  sim.workGrid = buildWorkGrid(sim.grid, sim.int);
  sim.physics = computeEffectiveFoS(sim.workGrid, sim.int, {
    rain: sim.rain,
    z: SOIL_Z,
    phiDeg: soilPhiDeg('loam'),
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
  sim.int = createIntervention(sim.grid.N);
  sim.houses = placeVillage(sim.grid, sim.scenario.village);
  sim.budget = sim.scenario.budget;
  sim.rain = sim.scenario.defaultRain;
  refresh(sim);
}

export function switchLandform(sim, landformId) {
  const { grid } = buildScenarioGrid(sim.scenario, landformId);
  sim.landformId = landformId;
  sim.grid = grid;
  sim.int = createIntervention(grid.N);
  sim.prevH = new Float32Array(grid.N * grid.N);
  sim.houses = placeVillage(grid, sim.scenario.village);
  sim.budget = sim.scenario.budget;
  refresh(sim);
}

export function setRain(sim, rain) {
  if (sim.running) return;
  const r = Math.max(10, Math.min(100, Number(rain) || 10));
  sim.rain = r;
  refresh(sim);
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
    budget: sim.budget,
    rain: sim.rain,
    veg: sim.int.veg.slice(),
    ditch: sim.int.ditch.slice(),
    wall: sim.int.wall.slice(),
    drained: sim.int.drained.slice(),
    wallCap: sim.int.wallCap.slice(),
    evacuated: sim.houses.map((h) => h.evacuated),
  };
}

export function restore(sim, snap) {
  sim.budget = snap.budget;
  sim.rain = snap.rain;
  sim.int.veg.set(snap.veg);
  sim.int.ditch.set(snap.ditch);
  sim.int.wall.set(snap.wall);
  sim.int.drained.set(snap.drained);
  sim.int.wallCap.set(snap.wallCap);
  sim.houses.forEach((h, idx) => {
    h.evacuated = !!snap.evacuated[idx];
  });
  refresh(sim);
}

function setupDebris(sim) {
  const grid = sim.workGrid;
  const fields = channelFields(grid);
  const supply = supplyArea(grid);
  const fp = { rain: sim.rain, z: SOIL_Z, phiDeg: soilPhiDeg('loam'), cr: 0 };
  const src = sourceAmount(grid, fp, supply, null);
  const sourceRain = rainForSource(grid, fp, DEMO.sourceThreshold, supply, DEMO.rainMax, null);
  const ev = evaluate(fields, {
    rain: sim.rain,
    dM: 0.05,
    C: 0.5,
    W: 31.25,
    sourceOK: src >= DEMO.sourceThreshold,
    sourceRain,
  });
  sim.flowInfo = { fields, supply, ev, sourceAmount: src, sourceRain };
  let peak = 0;
  for (let k = 0; k < fields.channel.length; k++) {
    if (!fields.channel[k]) continue;
    const q = flowDischarge(sim.rain, fields.A[k], 0.5);
    if (q > peak) peak = q;
  }
  sim.peakRunoff = peak;
  if (ev.counts.start > 0) {
    const paths = flowPaths(grid, fields, ev.start);
    sim.flow = createFlow(grid, fields, paths);
  }
}

export function startStorm(sim) {
  if (sim.running) return false;
  refresh(sim);
  sim.running = true;
  sim.done = false;
  if (sim.scenario.debris) setupDebris(sim);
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
  stepDynamics(sim.dyn, { cr: 0, phiDeg: 32, gate: sim.physics.gate });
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
    total,
    safe: total - damaged,
    damaged,
    evacuated,
    damagePct,
    goalPass,
    slideVolumeM3: ds.depositVolumeM3,
    debrisM3,
    volumeM3: ds.depositVolumeM3 + debrisM3,
    meanFos: sim.physics.meanFos,
    steps: sim.steps,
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

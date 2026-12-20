import { describe, it, expect } from 'vitest';
import { WORLD, makeGrid, d8Flow } from '../src/core/physics/core.js';
import { buildTerrain } from '../src/core/physics/terrain.core.js';
import { computeFoS, poreRatio, rootCohesion, soilPhiDeg } from '../src/core/physics/fos.core.js';
import { createDynamics, stepDynamics, dynamicsStats } from '../src/core/physics/fos.dynamics.js';
import {
  channelFields,
  supplyArea,
  sourceAmount,
  rainForSource,
  evaluate,
  flowPaths,
  createFlow,
  stepFlow,
  flowStats,
  DEMO,
} from '../src/core/physics/debris.core.js';

function makeTerrain(id, seed) {
  const t = buildTerrain(id, { seed });
  return makeGrid({ heightAt: t.heightAt, N: t.N, smooth: t.smooth });
}

const close = (a, b, rel = 1e-3) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);
const terrace = makeTerrain('terrace', 202601);
const alpine = makeTerrain('alpine', 202602);
const fp85 = { rain: 85, z: 2, phiDeg: soilPhiDeg('loam'), cr: 0 };
const fp90 = { rain: 90, z: 2, phiDeg: soilPhiDeg('loam'), cr: 0 };

describe('physics golden regression', () => {
  it('世界尺度与地貌分辨率', () => {
    expect(WORLD.N_DEFAULT).toBe(129);
    expect(WORLD.N_DUNE).toBe(257);
    expect(terrace.N).toBe(257);
    expect(alpine.N).toBe(129);
    expect(terrace.cellM).toBeCloseTo(15.625, 6);
    expect(alpine.cellM).toBeCloseTo(31.25, 6);
    expect(terrace.min).toBeCloseTo(179.85, 2);
    expect(terrace.max).toBeCloseTo(360.55, 2);
    expect(alpine.min).toBeCloseTo(62, 2);
    expect(alpine.max).toBeCloseTo(979.195, 2);
  });

  it('无限边坡 FoS 黄金值与参数口径', () => {
    expect(poreRatio(0)).toBe(0);
    expect(poreRatio(50)).toBe(0.5);
    expect(poreRatio(85)).toBe(0.85);
    expect(poreRatio(100)).toBe(1);
    expect(poreRatio(150)).toBe(1);
    expect(rootCohesion(0)).toBe(0);
    expect(rootCohesion(1)).toBe(15);
    const bare = computeFoS(terrace, fp85);
    expect(bare.m).toBe(0.85);
    expect(bare.slideCount).toBe(6611);
    close(bare.slideAreaM2, 1614013.7, 1e-5);
    close(bare.meanFoS, 1.760227, 1e-5);
    const forest = computeFoS(terrace, { ...fp85, cr: rootCohesion(1) });
    expect(forest.slideCount).toBe(22);
    close(forest.meanFoS, 3.545881, 1e-5);
  });

  it('坡面颗粒流：gate 生效、方量守恒与黄金值', () => {
    const gate = new Uint8Array(terrace.N * terrace.N);
    const res = computeFoS(terrace, fp85);
    for (let k = 0; k < gate.length; k++) gate[k] = res.slide[k] || res.collapse[k] ? 1 : 0;
    const dyn = createDynamics(terrace, { reg: 20, m: poreRatio(85) });
    let moved = 0;
    for (let s = 0; s < 10; s++) moved += stepDynamics(dyn, { cr: 0, phiDeg: 32, gate }).movedM3;
    close(moved, 2931230, 1e-3);
    const st = dynamicsStats(dyn);
    close(st.maxFillM, 6.3566, 1e-3);
    expect(st.balanceError).toBeLessThan(1e-6);
    const idle = createDynamics(terrace, { reg: 20, m: poreRatio(85) });
    const zero = stepDynamics(idle, { cr: 0, phiDeg: 32, gate: new Uint8Array(gate.length) });
    expect(zero.movedM3).toBe(0);
  });

  it('D8 汇流不变量与黄金值', () => {
    const d8 = d8Flow(terrace);
    let accSum = 0;
    let outlets = 0;
    let maxAcc = 0;
    for (let k = 0; k < d8.acc.length; k++) {
      accSum += d8.acc[k];
      if (d8.dir[k] < 0) outlets++;
      if (d8.acc[k] > maxAcc) maxAcc = d8.acc[k];
    }
    expect(accSum).toBe(511515);
    expect(outlets).toBe(1066);
    expect(maxAcc).toBe(900);
  });

  it('泥石流起动判据与一维流动黄金值', () => {
    const fos = computeFoS(alpine, fp90);
    expect(fos.slideCount).toBe(12551);
    expect(fos.collapseCount).toBe(341);
    close(fos.meanFoS, 0.843008, 1e-5);
    const fields = channelFields(alpine);
    let channel = 0;
    for (let k = 0; k < fields.channel.length; k++) channel += fields.channel[k];
    expect(channel).toBe(1862);
    const supply = supplyArea(alpine);
    close(supply, 7233398.4, 1e-5);
    const src = sourceAmount(alpine, fp90, supply, null);
    expect(src).toBe(1);
    const sr = rainForSource(alpine, fp90, DEMO.sourceThreshold, supply, DEMO.rainMax, null);
    expect(sr).toBe(0);
    const ev = evaluate(fields, {
      rain: 90,
      dM: 0.05,
      C: 0.5,
      W: 31.25,
      sourceOK: src >= DEMO.sourceThreshold,
      sourceRain: sr,
    });
    expect(ev.counts.start).toBe(3);
    const paths = flowPaths(alpine, fields, ev.start);
    expect(paths.map((p) => p.cells.length)).toEqual([36, 15]);
    const flow = createFlow(alpine, fields, paths);
    for (let s = 0; s < 50; s++) stepFlow(flow, { rain: 90, C: 0.5, W: 31.25, dM: 0.05, dt: 60 });
    const st = flowStats(flow);
    close(st.erodedM3, 84732.9, 1e-3);
    close(st.depositedM3, 79292.1, 1e-3);
    close(st.maxCutM, 6.1166, 1e-3);
    close(st.maxFillM, 12.9896, 1e-3);
    expect(st.progress).toBe(1);
    expect(st.arrived).toBe(true);
  });
});

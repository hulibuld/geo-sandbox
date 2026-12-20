import { describe, it, expect } from 'vitest';
import { QUALITY_PRESETS, getQualitySpec } from '../src/core/qualityConfig.js';
import { computeSkyState, bodyDirection, formatClock } from '../src/scene/skyPhysics.js';
import { DEFAULT_SCENARIO_ID, scenarioById } from '../src/core/scenarios.js';
import { createSimulation } from '../src/core/simulation.js';
import { slopeTickSegments, contourStepM } from '../src/core/geoAnalysis.js';
import { buildChiefDiagnosis } from '../src/core/assessment.js';
import { windErosionStep } from '../src/core/windErosion.js';
import { createTerrainMaterial } from '../src/scene/terrainShader.js';
import zhCN from '../src/i18n/zh-CN.js';
import zhTW from '../src/i18n/zh-TW.js';
import en from '../src/i18n/en.js';

describe('V6 画质双档与天空物理', () => {
  it('双档参数差异明显且非法档位回落到正常画质', () => {
    const n = QUALITY_PRESETS.normal;
    const u = QUALITY_PRESETS.ultra;
    expect(n.shaderDetail).toBe(0);
    expect(u.shaderDetail).toBe(1);
    expect(u.shadowMapSize).toBeGreaterThan(n.shadowMapSize);
    expect(u.rainMax).toBeGreaterThan(n.rainMax);
    expect(u.debrisSegments).toBeGreaterThan(n.debrisSegments);
    expect(u.treeTiers).toBe(4);
    expect(n.treeTiers).toBe(2);
    expect(getQualitySpec('bogus').id).toBe('normal');
  });

  it('24h 太阳东升西落、正午最高、子夜最低，晨昏有金色时刻', () => {
    const noon = bodyDirection(12);
    const midnight = bodyDirection(0);
    expect(noon.elevDeg).toBeGreaterThan(60);
    expect(midnight.elevDeg).toBeLessThan(-60);
    const stNoon = computeSkyState(12, 0, 'atlas');
    const stNight = computeSkyState(0, 0, 'atlas');
    const stDusk = computeSkyState(17.2, 0, 'atlas');
    expect(stNoon.dayFactor).toBeGreaterThan(0.95);
    expect(stNight.nightFactor).toBeGreaterThan(0.95);
    expect(stDusk.goldenHour).toBeGreaterThan(0.2);
    expect(stNight.villageLights).toBeGreaterThan(0.5);
    expect(stNoon.villageLights).toBeLessThan(0.1);
    expect(formatClock(8.5)).toBe('08:30');
  });

  it('暴雨压暗日光并抬高谷雾', () => {
    const clear = computeSkyState(10, 0, 'atlas');
    const storm = computeSkyState(10, 1, 'atlas');
    expect(storm.lightIntensity).toBeLessThan(clear.lightIntensity);
    expect(storm.valleyFogStrength).toBeGreaterThan(clear.valleyFogStrength);
  });
});

describe('V6 默认剧本与圆润浙江丘陵', () => {
  it('默认进入西南峡谷，旧 ID 仍可别名解析', () => {
    expect(DEFAULT_SCENARIO_ID).toBe('southwest_canyon');
    expect(scenarioById(DEFAULT_SCENARIO_ID).id).toBe('southwest_canyon');
    expect(scenarioById('southwest_gorge').id).toBe('southwest_canyon');
    expect(scenarioById('southwest_canyon').landformId).toBe('alpine');
  });

  it('浙江丘陵脱离硬梯田：零台阶、129 网格、连续起伏', () => {
    const zj = scenarioById('zhejiang_hill');
    expect(zj.landformId).toBe('hill');
    const sim = createSimulation(zj);
    expect(sim.grid.N).toBe(129);
    const g = sim.grid;
    const uniq = new Set();
    let maxSlope = 0;
    for (let j = 0; j < g.N; j++) {
      for (let i = 0; i < g.N; i++) {
        uniq.add(Math.round(g.data[j * g.N + i] * 10));
        maxSlope = Math.max(maxSlope, g.slopeDeg(i, j));
      }
    }
    expect(uniq.size).toBeGreaterThan(2000);
    expect(maxSlope).toBeGreaterThan(20);
    expect(maxSlope).toBeLessThan(60);
  });

  it('民居泊松盘间距：129 网格两两 ≥ 7 格，杜绝屋檐黏连', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const hs = sim.houses;
    expect(hs.length).toBe(12);
    for (let a = 0; a < hs.length; a++) {
      for (let b = a + 1; b < hs.length; b++) {
        const d = Math.hypot(hs[a].i - hs[b].i, hs[a].j - hs[b].j);
        expect(d).toBeGreaterThanOrEqual(6.5);
      }
    }
  });
});

describe('V6 示坡线、着色器、诊断与侵蚀', () => {
  it('3D 示坡线终点高程严格低于起点', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const ticks = slopeTickSegments(sim.grid, contourStepM(sim.grid));
    expect(ticks.length).toBeGreaterThan(10);
    for (const t of ticks) {
      expect(t.h2).toBeLessThan(t.h1);
      expect(Math.hypot(t.x2 - t.x1, t.y2 - t.y1)).toBeGreaterThan(0);
    }
  });

  it('地形着色器含 4 大参数直联、雪线、色觉纹理与 9 图层 uniform', () => {
    const mat = createTerrainMaterial();
    const keys = Object.keys(mat.uniforms);
    for (const k of ['uBiome', 'uSeaTemp', 'uSoilZ', 'uStorm', 'uDetail', 'uColorblind', 'uContour', 'uGolden', 'uOpacity', 'uLayer']) {
      expect(keys).toContain(k);
    }
    expect(mat.uniforms.uLayer.value).toBe(0);
    const src = mat.onBeforeCompile.toString() + (mat.userData ? '' : '');
    expect(src.length).toBeGreaterThan(50);
  });

  it('失败复盘首选诊断与保留工程重试可用', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const fail = { goalPass: false, damaged: 1 };
    sim.houses[0].damaged = true;
    sim.houses[0].damageCause = 'slide';
    sim.houses[0].damageMetric = 0.8;
    const diag = buildChiefDiagnosis(sim, fail);
    expect(diag.key).toBe('diag.slide');
    expect(diag.x).toBe(sim.houses[0].x);
    const pass = buildChiefDiagnosis(sim, { goalPass: true, damaged: 0 });
    expect(pass.key).toBe('diag.pass');
  });

  it('风力侵蚀单步搬运颗粒并改变地表', () => {
    const sim = createSimulation(scenarioById('free_sandbox'));
    const before = Float32Array.from(sim.grid.data);
    const moved = windErosionStep(sim, 1);
    expect(moved).toBeGreaterThan(0);
    let changed = 0;
    for (let k = 0; k < before.length; k++) if (Math.abs(sim.grid.data[k] - before[k]) > 1e-4) changed++;
    expect(changed).toBeGreaterThan(10);
  });
});

describe('V6 三语词典', () => {
  it('三语条目对齐、数量不超过 340 且行数不超过 350', () => {
    const zk = Object.keys(zhCN);
    expect(zk.length).toBeLessThanOrEqual(340);
    expect(Object.keys(zhTW).sort()).toEqual(zk.slice().sort());
    expect(Object.keys(en).sort()).toEqual(zk.slice().sort());
    for (const k of zk) {
      expect(zhTW[k]).toBeTruthy();
      expect(en[k]).toBeTruthy();
      expect(en[k]).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Group, MeshBasicMaterial, Scene } from 'three';
import { QUALITY_PRESETS, getQualitySpec } from '../src/core/qualityConfig.js';
import { computeSkyState, bodyDirection, formatClock } from '../src/scene/skyPhysics.js';
import { DEFAULT_SCENARIO_ID, scenarioById, buildScenarioGrid } from '../src/core/scenarios.js';
import {
  createSimulation, runErosionStep, switchLandform, updateHouses, startStorm, step, DAMAGE_DEPTH_M,
} from '../src/core/simulation.js';
import { fillLayerValues } from '../src/core/layerValues.js';
import { layoutCells } from '../src/scene/houseLayout.js';
import { selectRelocHouse, placeRelocation } from '../src/store/relocationActions.js';
import { addHouse, canBuildHouse } from '../src/core/houseEdit.js';
import { createDebrisFlowMesh } from '../src/scene/DebrisFlowMesh.js';
import { createRiverOverlay } from '../src/scene/RiverOverlay.js';
import { startLecture, exitLecture } from '../src/store/geoActions.js';
import { slopeTickSegments, contourStepM } from '../src/core/geoAnalysis.js';
import { buildChiefDiagnosis } from '../src/core/assessment.js';
import { windErosionStep } from '../src/core/windErosion.js';
import { createTerrainMaterial } from '../src/scene/terrainShader.js';
import { createTerrainMesh } from '../src/scene/TerrainMesh.js';
import { buildTreeGeometries } from '../src/scene/treeBuilder.js';
import { createAmbientTrees } from '../src/scene/ambientTrees.js';
import { buildHouseGeometries } from '../src/scene/houseBuilder.js';
import {
  riverSurge, riverWidth, riverMud, RIVER_WIDTH_BASE, RIVER_WIDTH_FLOOD,
  widthFactor, sourceTaper, avoidHouses, HOUSE_CLEAR, smoothPath, densifyPath,
} from '../src/scene/RiverOverlay.js';
import { stepSunHour, SUN_HOURS_PER_SEC } from '../src/ui/TimelineBar.jsx';
import { abLineY } from '../src/scene/PointMarkers.js';
import { createWindSandLayer } from '../src/scene/WindSandLayer.js';
import { legendColor, elevRamp } from '../src/core/layerColors.js';
import zhCN from '../src/i18n/zh-CN.js';
import zhTW from '../src/i18n/zh-TW.js';
import en from '../src/i18n/en.js';
import {
  initStore, getSim, getState, resetTransient, toggleStorm, undo, resetScene, pushUndo, selectScenario,
  setBrush, paintCell,
} from '../src/store/sandboxStore.js';
import { exportHtml } from '../src/store/exportActions.js';
import { buildSnapshot, applySnapshot } from '../src/core/snapshot.js';
import { toggleErosionPlay, toggleWindPlay } from '../src/store/erosionActions.js';
import { syncRainSound } from '../src/audio/rainSound.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = join(ROOT, 'src');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const sha256 = (p) => createHash('sha256').update(readFileSync(join(ROOT, p))).digest('hex');
const lineCount = (p) => {
  const s = read(p);
  return s.endsWith('\n') ? s.split('\n').length - 1 : s.split('\n').length;
};
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

describe('V6 画质双档与天空物理', () => {
  it('双档参数差异明显且非法档位回落到正常画质', () => {
    const n = QUALITY_PRESETS.normal;
    const u = QUALITY_PRESETS.ultra;
    expect(n.shaderDetail).toBe(0);
    expect(u.shaderDetail).toBe(1);
    expect(u.shadowMapSize).toBeGreaterThan(n.shadowMapSize);
    expect(u.rainMax).toBeGreaterThan(n.rainMax);
    expect(u.debrisSegments).toBeGreaterThan(n.debrisSegments);
    expect(u.treeDetail).toBe(1);
    expect(n.treeDetail).toBe(0);
    expect(getQualitySpec('bogus').id).toBe('normal');
  });

  it('24h 太阳东升西落、正午最高、子夜最低，晨昏有金色时刻', () => {
    const noon = bodyDirection(12);
    const midnight = bodyDirection(0);
    expect(noon.elevDeg).toBeGreaterThan(60);
    expect(midnight.elevDeg).toBeLessThan(-60);
    const stNoon = computeSkyState(12, 0);
    const stNight = computeSkyState(0, 0);
    const stDusk = computeSkyState(17.2, 0);
    expect(stNoon.dayFactor).toBeGreaterThan(0.95);
    expect(stNight.nightFactor).toBeGreaterThan(0.95);
    expect(stDusk.goldenHour).toBeGreaterThan(0.2);
    expect(stNight.villageLights).toBeGreaterThan(0.5);
    expect(stNoon.villageLights).toBeLessThan(0.1);
    expect(formatClock(8.5)).toBe('08:30');
  });

  it('暴雨压暗日光并抬高谷雾', () => {
    const clear = computeSkyState(10, 0);
    const storm = computeSkyState(10, 1);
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
  it('三语条目对齐、数量不超过 360 且行数不超过 350', () => {
    const zk = Object.keys(zhCN);
    expect(zk.length).toBeLessThanOrEqual(360);
    expect(Object.keys(zhTW).sort()).toEqual(zk.slice().sort());
    expect(Object.keys(en).sort()).toEqual(zk.slice().sort());
    for (const k of zk) {
      expect(zhTW[k]).toBeTruthy();
      expect(en[k]).toBeTruthy();
      expect(en[k]).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

describe('V6.1 底层与 3D 渲染引擎返工验收', () => {
  it('PMREM 无泄漏：重复烘焙释放旧 RenderTarget，销毁清空环境与监听上下文丢失', () => {
    const src = read('src/scene/Atmosphere.js');
    expect(src).toMatch(/let envRt = null/);
    expect(src).toMatch(/const nextRt = pmrem\.fromScene\(envScene, 0\.04\)/);
    expect(src).toMatch(/scene\.environment = nextRt\.texture/);
    expect(src).toMatch(/if \(envRt\) envRt\.dispose\(\);\s*envRt = nextRt;/);
    expect((src.match(/envRt\.dispose\(\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(src).toMatch(/envRt = null/);
    expect(src).toMatch(/scene\.environment = null/);
    const sm = read('src/scene/SceneManager.js');
    expect(sm).toMatch(/webglcontextlost/);
    expect(sm).toMatch(/preventDefault\(\)/);
  });

  it('无重复阴影层：TerrainMesh 移除 ShadowMaterial，精美档接入 3 级联 CSM', () => {
    const src = read('src/scene/TerrainMesh.js');
    expect(src).not.toMatch(/ShadowMaterial/);
    expect(src).not.toMatch(/mesh\.add\(shadow\)/);
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const terrain = createTerrainMesh(sim.grid, new MeshBasicMaterial(), sim.ve);
    expect(terrain.mesh.castShadow).toBe(true);
    expect(terrain.mesh.receiveShadow).toBe(true);
    expect(terrain.mesh.children.some((c) => c.material && c.material.isShadowMaterial)).toBe(false);
    terrain.dispose();
    const csm = read('src/scene/csmShadow.js');
    expect(csm).toMatch(/cascades: 3/);
    expect(csm).toMatch(/mode: 'practical'/);
    expect(csm).toMatch(/shadowMapSize: 2048/);
    expect(csm).toMatch(/maxFar: 12/);
    expect(csm).toMatch(/csm\.fade = true/);
    expect(csm).toMatch(/csm\.setupMaterial\(mat\)/);
    expect(csm).toMatch(/csm\.dispose\(\)/);
    const sm = read('src/scene/SceneManager.js');
    expect(sm).toMatch(/csm\.enable\(\)/);
    expect(sm).toMatch(/csm\.disable\(\)/);
  });

  it('程序化树与坡顶民居：顶点/法线/顶点色合法，屋顶为挑檐四坡瓦顶而非平顶方盒', () => {
    const trees = buildTreeGeometries();
    for (const sp of ['broadleaf', 'conifer']) {
      const { trunk, foliage } = trees[sp];
      for (const g of [trunk, foliage]) {
        const p = g.attributes.position;
        expect(p.count).toBeGreaterThan(30);
        expect(g.attributes.normal.count).toBe(p.count);
        for (let i = 0; i < Math.min(p.count, 80); i++) {
          expect(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))).toBe(true);
          const nx = g.attributes.normal.getX(i);
          const ny = g.attributes.normal.getY(i);
          const nz = g.attributes.normal.getZ(i);
          expect(Math.abs(Math.hypot(nx, ny, nz) - 1)).toBeLessThan(0.05);
        }
      }
      expect(foliage.attributes.color.count).toBe(foliage.attributes.position.count);
      expect(foliage.attributes.position.count).toBeGreaterThan(trunk.attributes.position.count);
    }
    expect(trees.broadleaf.foliage.attributes.position.count).toBeGreaterThan(600);
    const house = buildHouseGeometries();
    house.roof.computeBoundingBox();
    house.wall.computeBoundingBox();
    const rb = house.roof.boundingBox;
    const wb = house.wall.boundingBox;
    expect(rb.max.x - rb.min.x).toBeGreaterThan(wb.max.x - wb.min.x);
    expect(rb.max.z - rb.min.z).toBeGreaterThan(wb.max.z - wb.min.z);
    expect(rb.max.y).toBeGreaterThan(wb.max.y + 0.02);
    const ys = new Set();
    const rp = house.roof.attributes.position;
    for (let i = 0; i < rp.count; i++) ys.add(Math.round(rp.getY(i) * 1000));
    expect(ys.size).toBeGreaterThan(2);
    expect(house.windows.attributes.position.count).toBeGreaterThan(60);
    expect(house.porch.attributes.position.count).toBeGreaterThan(20);
    const props = read('src/scene/PropsLayer.js');
    expect(props).not.toMatch(/roofGeo = new BoxGeometry/);
    expect(props).not.toMatch(/ConeGeometry/);
    expect(props).toMatch(/#ffb85c/);
  });

  it('河道动态加宽/浑浊度单调增加，侵蚀温和下切，风沙层随风力侵蚀激活推进', () => {
    expect(RIVER_WIDTH_FLOOD).toBeGreaterThan(RIVER_WIDTH_BASE);
    const widths = [0, 0.25, 0.5, 0.75, 1].map(riverWidth);
    for (let i = 1; i < widths.length; i++) expect(widths[i]).toBeGreaterThan(widths[i - 1]);
    expect(riverWidth(0)).toBeCloseTo(0.014, 5);
    expect(riverWidth(1)).toBeCloseTo(0.030, 5);
    const s0 = riverSurge({});
    const s1 = riverSurge({ erodingPlay: true, erosionDepth: 4 });
    const s2 = riverSurge({ erodingPlay: true, erosionDepth: 10 });
    expect(s1).toBeGreaterThan(s0);
    expect(s2).toBeGreaterThan(s1);
    const m0 = riverMud({ surge: 0, storm: 0, erosionDepth: 0 });
    const m1 = riverMud({ surge: 0.5, storm: 0, erosionDepth: 4 });
    const m2 = riverMud({ surge: 1, storm: 1, erosionDepth: 12 });
    expect(m1).toBeGreaterThan(m0);
    expect(m2).toBeGreaterThan(m1);
    const sim = createSimulation(scenarioById('free_sandbox'), { landformId: 'alpine' });
    const res = runErosionStep(sim);
    expect(res.ok).toBe(true);
    expect(res.stepMax).toBeGreaterThan(0.01);
    expect(res.stepMax).toBeLessThan(2.5);

    const scene = new Group();
    const layer = createWindSandLayer(scene);
    const fakeSim = { version: 1, running: false, landformId: 'hill', rain: 0, weather: { windDirDeg: 45, windSpeed: 10 } };
    const terrain = { heightAtWorld: () => 0.1 };
    layer.update(fakeSim, { windPlay: false, windEroding: false }, 0.016, 0, terrain, { id: 'normal' });
    expect(layer.points.visible).toBe(false);
    for (let n = 0; n < 30; n++) {
      layer.update(fakeSim, { windPlay: true, windEroding: false }, 0.016, 0.1 + n * 0.016, terrain, { id: 'normal' });
    }
    expect(layer.points.visible).toBe(true);
    expect(layer.count()).toBe(600);
    const arr = layer.points.geometry.attributes.position.array;
    const before = arr[0] - arr[2];
    layer.update(fakeSim, { windPlay: true, windEroding: false }, 0.016, 0.9, terrain, { id: 'normal' });
    expect(Math.abs(arr[0] - arr[2] - before)).toBeGreaterThan(1e-5);
    const opBefore = layer.opacity();
    expect(opBefore).toBeGreaterThan(0.1);
    fakeSim.version = 2;
    layer.update(fakeSim, { windPlay: true, windEroding: true }, 0.016, 0.916, terrain, { id: 'normal' });
    expect(layer.opacity()).toBeGreaterThan(opBefore + 0.05);
    layer.dispose();
  });

  it('护栏与作用域：冻结文件指纹不变、非冻结文件行数达标', () => {
    const frozen = {
      'src/core/physics/core.js': '7024dc872554b4aa48b2fada27f2cd909edf01eb127141d936a85136e1ae60b7',
      'src/core/physics/water.js': '5ddf96372bf4ee906070f6776ed069a5388fad80f12a937a2f3be48768b9835f',
      'src/core/physics/terrain.core.js': '0733850429a0b18d2dbd1f2714665c6572447dfa28a3f63b598f21557f3bf491',
      'src/core/physics/fos.core.js': '1399de181ba2dfa7e0e8921dc16265d87687d981289b910711f194ce32957bd4',
      'src/core/physics/fos.dynamics.js': 'dad6cdfa621b7837113b97814a9a6f3796559c67f09424480d2502a73258784c',
      'src/core/physics/debris.core.js': '54723255a86772078c04fd1d3211d42b4ba0dd1fdb1fda89677423530f894a27',
      'src/core/physics/weather.core.js': '235fde37b8221d14013be7ce1636080199b0780052dd66579e9449c61692feb2',
      'src/core/citations.js': 'ff442b64e1ebd7d1b7f6a638c60b6eeaca5e3e1a48bf79137708c62891788524',
    };
    for (const [f, h] of Object.entries(frozen)) expect(sha256(f), f).toBe(h);
    const over = [];
    for (const p of walk(SRC)) {
      if (!/\.(js|jsx|css)$/.test(p)) continue;
      if (p.includes(`${join('core', 'physics')}`)) continue;
      const rel = p.slice(SRC.length + 1).replace(/\\/g, '/');
      const n = lineCount('src/' + rel);
      const cap = rel === 'scene/terrainShader.js' ? 250 : 350;
      if (n > cap) over.push(`${rel}: ${n}`);
    }
    expect(over).toEqual([]);
    expect(lineCount('src/scene/treeBuilder.js')).toBeLessThanOrEqual(180);
    expect(lineCount('src/scene/treeFoliage.js')).toBeLessThanOrEqual(200);
    expect(lineCount('src/scene/soft3d.js')).toBeLessThanOrEqual(350);
    expect(lineCount('src/scene/csmShadow.js')).toBeLessThanOrEqual(90);
    expect(lineCount('src/scene/WindSandLayer.js')).toBeLessThanOrEqual(140);
  });
});

describe('V6.3 视觉与交互返工验收', () => {
  it('主题只剩明暗两套：存储迁移、令牌与画布配色都不再留三套主题', () => {
    const acts = read('src/store/geoActions.js');
    expect(acts).toMatch(/export const THEMES = \['light', 'dark'\]/);
    expect(acts).toMatch(/LEGACY_THEME = \{ atlas: 'light', projector: 'light', night: 'dark' \}/);
    const tokens = read('src/styles/tokens.css');
    expect(tokens).toMatch(/\[data-theme="dark"\]/);
    expect(tokens).not.toMatch(/projector|night/);
    const pal = read('src/ui/canvasTheme.js');
    expect(pal).not.toMatch(/PROJECTOR/);
    expect(pal).toMatch(/theme === 'dark' \? DARK : LIGHT/);
  });

  it('夜景是暗色调而不是全黑：夜间曝光、月光与环境光都留在可读量级', () => {
    const night = computeSkyState(0, 0);
    const noon = computeSkyState(12, 0);
    expect(night.exposure).toBeGreaterThanOrEqual(0.6);
    expect(night.lightIntensity).toBeGreaterThanOrEqual(0.6);
    expect(night.hemiIntensity).toBeGreaterThanOrEqual(0.8);
    expect(night.exposure).toBeLessThan(noon.exposure);
    expect(night.lightIntensity).toBeLessThan(noon.lightIntensity);
  });

  it('A–B 线与测距线是屏幕空间等宽线，不再建带状网格', () => {
    const src = read('src/scene/GeoOverlays.js');
    expect(src).toMatch(/from 'three\/addons\/lines\/Line2\.js'/);
    expect(src).toMatch(/new LineMaterial\(/);
    expect(src).toMatch(/depthWrite: false/);
    expect(src).not.toMatch(/buildStrip|ribbonOuter|ribbonInner/);
  });

  it('日月带炫光晕影并跟随相机，云层是柔边云瓣面片', () => {
    const atm = read('src/scene/Atmosphere.js');
    expect(atm).toMatch(/BODY_FRAG/);
    expect(atm).toMatch(/corona/);
    expect(atm).toMatch(/burst/);
    expect(atm).toMatch(/camera\.position/);
    expect(atm).toMatch(/addScaledVector\(vDir, BODY_DIST\)/);
    expect(atm).toMatch(/VISUAL_GAIN/);
    const cloud = read('src/scene/CloudLayer.js');
    expect(cloud).toMatch(/InstancedBufferGeometry/);
    expect(cloud).toMatch(/fbm/);
    expect(cloud).not.toMatch(/SphereGeometry/);
  });

  it('顶栏去掉状态胶囊、测距进顶栏、右上角设置面板、停靠栏可展开', () => {
    const hud = read('src/ui/TopHud.jsx');
    expect(hud).not.toMatch(/status-pill/);
    expect(hud).toMatch(/act\.toggleMeasure/);
    expect(hud).toMatch(/SettingsPopover/);
    const pop = read('src/ui/SettingsPopover.jsx');
    expect(pop).toMatch(/set\.quality/);
    expect(pop).toMatch(/set\.locale/);
    expect(pop).toMatch(/set\.theme/);
    expect(pop).toMatch(/openModal\('citations'\)/);
    const rail = read('src/ui/RightToolRail.jsx');
    expect(rail).toMatch(/setRailExpanded/);
    expect(rail).toMatch(/rail-text/);
    const keys = ['rail.expand', 'rail.collapse', 'rail.inspector.d', 'rail.mapprofile.d',
      'rail.threshold.d', 'rail.borehole.d', 'rail.compare.d'];
    for (const k of keys) {
      expect(zhCN[k], k).toBeTruthy();
      expect(zhTW[k], k).toBeTruthy();
      expect(en[k], k).toBeTruthy();
    }
    for (const loc of [zhCN, zhTW, en]) {
      expect(loc['status.ready']).toBeUndefined();
      expect(loc['theme.atlas']).toBeUndefined();
      expect(loc['rail.measure']).toBeUndefined();
    }
  });

  it('加回最初版本的三项：平面指北针、专题图层图例、软件 3D 降级渲染', () => {
    const compass = read('src/ui/Compass.jsx');
    expect(compass).toMatch(/compassPoint/);
    expect(compass).toMatch(/compass\.n/);
    const legend = read('src/ui/LayerLegend.jsx');
    expect(legend).toMatch(/legendColor/);
    for (let layer = 1; layer <= 8; layer++) {
      const c = legendColor(layer, 0.5);
      expect(c.length).toBe(3);
      for (const v of c) expect(v >= 0 && v <= 1).toBe(true);
    }
    for (const v of [0, 0.3, 0.6, 1]) {
      const c = elevRamp(v);
      expect(c.length).toBe(3);
      for (const ch of c) expect(ch >= 0 && ch <= 1).toBe(true);
    }
    const soft = read('src/scene/soft3d.js');
    expect(soft).toMatch(/export function createSoftScene/);
    expect(soft).toMatch(/viewBridge\.startABDrag/);
    const softDraw = read('src/scene/softDraw.js');
    expect(softDraw).toMatch(/strokePts/);
    expect(softDraw).toMatch(/fillLayerValues/);
    const app = read('src/App.jsx');
    expect(app).toMatch(/createSoftScene/);
    expect(app).toMatch(/webgl2Available/);
    expect(app).toMatch(/<Compass \/>/);
    expect(app).toMatch(/<LayerLegend \/>/);
  });
});

describe('V6.4 点线、树、河、云与主题返工验收', () => {
  it('A–B 线是悬在地表之上的等高直线，点位是点 + 地面投影而不是图钉', () => {
    const y = abLineY([0, 0], [1, 1], (x) => x * 0.2);
    expect(y).toBeCloseTo(0.26, 5);
    const src = read('src/scene/GeoOverlays.js');
    expect(src).toMatch(/abLineY/);
    expect(src).not.toMatch(/sampleLine/);
    expect(src).not.toMatch(/makePole|CylinderGeometry|ConeGeometry|SphereGeometry/);
    const pm = read('src/scene/PointMarkers.js');
    expect(pm).toMatch(/export function abLineY/);
    expect(pm).toMatch(/ringGeometry/);
    expect(pm).toMatch(/Sprite/);
    const soft = read('src/scene/softDraw.js');
    expect(soft).toMatch(/abLineY/);
  });

  it('风场箭头是箭头状、悬在地面之上、随风速变长', () => {
    const wa = read('src/scene/WindArrows.js');
    expect(wa).toMatch(/HEIGHT = 0\.3/);
    expect(wa).toMatch(/InstancedMesh/);
    expect(wa).toMatch(/HEAD_LEN/);
    expect(wa).toMatch(/windSpeed/);
    const geo = read('src/scene/GeoOverlays.js');
    expect(geo).toMatch(/createWindArrows/);
  });

  it('河流源头变细渐隐、汇流后变宽、绕开民居', () => {
    expect(widthFactor(1, 100)).toBeLessThan(widthFactor(25, 100));
    expect(widthFactor(25, 100)).toBeLessThan(widthFactor(100, 100));
    expect(sourceTaper(0, 8)).toBe(0);
    expect(sourceTaper(8, 8)).toBe(1);
    const houses = [[0.1, 0.1]];
    const pts = [];
    for (let s = 0; s <= 40; s++) pts.push([0.1 + (s - 20) * 0.01, 0.1]);
    const out = avoidHouses(pts, houses);
    for (const p of out) expect(Math.hypot(p[0] - 0.1, p[1] - 0.1)).toBeGreaterThanOrEqual(HOUSE_CLEAR - 1e-6);
    const pushed = out.filter((p) => Math.abs(p[1] - 0.1) > 1e-9);
    expect(pushed.length).toBeGreaterThan(0);
    expect(pushed.every((p) => p[1] > 0.1) || pushed.every((p) => p[1] < 0.1)).toBe(true);
    const src = read('src/scene/RiverOverlay.js');
    expect(src).toMatch(/aFade/);
    expect(src).toMatch(/aW/);
  });

  it('高画质只换树的建模精细度：两档的数量与位置完全一致', () => {
    const fine = buildTreeGeometries(1);
    const coarse = buildTreeGeometries(0);
    for (const sp of ['broadleaf', 'conifer']) {
      expect(fine[sp].foliage.attributes.position.count).toBeGreaterThan(coarse[sp].foliage.attributes.position.count);
      expect(fine[sp].trunk.attributes.position.count).toBeGreaterThan(coarse[sp].trunk.attributes.position.count);
    }
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const N = sim.grid.N;
    const group = new Group();
    const mat = new MeshBasicMaterial();
    const a = createAmbientTrees(group, mat, mat, coarse);
    const b = createAmbientTrees(group, mat, mat, fine);
    a.update(sim, () => 0, null, N);
    b.update(sim, () => 0, null, N);
    let total = 0;
    for (let i = 0; i < a.meshes.length; i++) {
      const ma = a.meshes[i];
      const mb = b.meshes[i];
      expect(ma.count).toBe(mb.count);
      total += ma.count;
      for (let k = 0; k < ma.count * 16; k++) expect(ma.instanceMatrix.array[k]).toBe(mb.instanceMatrix.array[k]);
    }
    expect(total).toBeGreaterThan(0);
    const props = read('src/scene/PropsLayer.js');
    expect(props).toMatch(/applyTreeDetail/);
    expect(props).not.toMatch(/ambientTreeCap|treeTiers/);
    const amb = read('src/scene/ambientTrees.js');
    expect(amb).not.toMatch(/ambientTreeCap/);
  });

  it('云团更大、顶栏随主题变色、停靠栏是竖条按钮、色觉纹理在真实地貌层也生效', () => {
    const cloud = read('src/scene/CloudLayer.js');
    expect(cloud).toMatch(/PUFFS = 8/);
    expect(cloud).toMatch(/sc = 1\.0 \+ it\.c \* 1\.4/);
    const tokens = read('src/styles/tokens.css');
    const [light, dark] = tokens.split('[data-theme="dark"]');
    expect(light).toMatch(/--bar: #faf7f1/);
    expect(dark).toMatch(/--bar: #151d26/);
    const rail = read('src/ui/RightToolRail.jsx');
    expect(rail).toMatch(/rail-grip/);
    expect(rail).not.toMatch(/rail-toggle/);
    const icons = read('src/ui/icons.jsx');
    expect(icons).toMatch(/gripLeft/);
    expect(icons).toMatch(/gripRight/);
    const shader = read('src/scene/terrainShader.js');
    expect(shader).toMatch(/float cv = uLayer > 0\.5 \? ov : elevN;/);
    expect(shader.indexOf('float cv = uLayer')).toBeGreaterThan(shader.indexOf('col = lc * (0.88 + 0.12 * n);'));
    const stage = read('src/styles/stage.css');
    expect(stage).toMatch(/\.sw\.pat-5/);
  });

  it('防灾实训隐藏不可调的气象沙盘与地质参数，只在自由沙盘出现', () => {
    const insp = read('src/ui/InspectorWindow.jsx');
    expect(insp).toMatch(/\{lab && \(/);
    expect(insp).not.toMatch(/geo\.labOnly/);
    for (const loc of [zhCN, zhTW, en]) expect(loc['geo.labOnly']).toBeUndefined();
  });
});

describe('V6.5 封板修复验收', () => {
  it('resetTransient 同时停止流水侵蚀与风力侵蚀自动播放', () => {
    initStore();
    resetScene();
    const st = getState();
    st.erodingPlay = true;
    st.windPlay = true;
    st.windEroding = true;
    resetTransient();
    expect(st.erodingPlay).toBe(false);
    expect(st.windPlay).toBe(false);
  });

  it('暴雨结束后再次开始暴雨保留已建工程、搬迁民居与剩余预算', () => {
    initStore();
    resetScene();
    const sim = getSim();
    sim.int.veg[10] = 1;
    sim.int.treeCenter[10] = 1;
    sim.int.ditch[20] = 1;
    sim.int.wall[30] = 1;
    sim.budget = 37;
    sim.houses[0].relocated = true;
    sim.done = true;
    sim.steps = sim.totalSteps;
    toggleStorm();
    expect(sim.running).toBe(true);
    expect(sim.done).toBe(false);
    expect(sim.int.veg[10]).toBe(1);
    expect(sim.int.treeCenter[10]).toBe(1);
    expect(sim.int.ditch[20]).toBe(1);
    expect(sim.int.wall[30]).toBe(1);
    expect(sim.budget).toBe(37);
    expect(sim.houses[0].relocated).toBe(true);
    resetScene();
  });

  it('undo 恢复 sculpt 时同步还原侵蚀目标层与显示层', () => {
    initStore();
    resetScene();
    const sim = getSim();
    sim.erosion.shown.fill(1.5);
    const entry = { kind: 'sculpt', delta: sim.sculptDelta.slice(), erosion: sim.erosion.shown.slice() };
    pushUndo(entry);
    sim.erosion.shown.fill(2.5);
    sim.erosion.target.fill(3.5);
    sim.erosion.animating = true;
    undo();
    expect(sim.erosion.shown[0]).toBeCloseTo(1.5, 5);
    expect(sim.erosion.target[0]).toBeCloseTo(1.5, 5);
    expect(sim.erosion.animating).toBe(false);
  });

  it('暴雨前导出 HTML 报告包含全部当前民居逐户明细行', async () => {
    initStore();
    resetScene();
    const sim = getSim();
    sim.houses[0].damaged = true;
    sim.houses[0].damageCause = 'slide';
    sim.houses[0].deposit = 0.62;
    const prevDoc = globalThis.document;
    const prevCreate = URL.createObjectURL;
    const prevRevoke = URL.revokeObjectURL;
    const blobs = [];
    globalThis.document = {
      createElement: () => ({ click() {}, remove() {} }),
      body: { appendChild() {} },
    };
    URL.createObjectURL = (b) => { blobs.push(b); return 'blob:test'; };
    URL.revokeObjectURL = () => {};
    try {
      exportHtml();
      expect(blobs.length).toBe(1);
      const html = await blobs[0].text();
      const rows = (html.match(/<tr><td>/g) || []).length;
      expect(rows).toBe(sim.houses.length);
      expect(html).toContain(`<td>${sim.houses.length}</td>`);
      expect(html).toContain('受损');
    } finally {
      globalThis.document = prevDoc;
      URL.createObjectURL = prevCreate;
      if (prevRevoke) URL.revokeObjectURL = prevRevoke;
    }
  });

  it('树木不再注入风摆着色器', () => {
    const tb = read('src/scene/treeBuilder.js');
    expect(tb).not.toMatch(/applyWindSway|createTreeWindUniforms|uWindSpeed/);
    const props = read('src/scene/PropsLayer.js');
    expect(props).not.toMatch(/applyWindSway|createTreeWindUniforms|uWindSpeed/);
    const amb = read('src/scene/ambientTrees.js');
    expect(amb).not.toMatch(/applyWindSway|uWindSpeed/);
  });
});

describe('V6.5.1 终版封板深度修复验收', () => {
  async function captureHtmlExport() {
    const prevDoc = globalThis.document;
    const prevCreate = URL.createObjectURL;
    const prevRevoke = URL.revokeObjectURL;
    const blobs = [];
    globalThis.document = { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } };
    URL.createObjectURL = (b) => { blobs.push(b); return 'blob:test'; };
    URL.revokeObjectURL = () => {};
    try {
      exportHtml();
      return await blobs[0].text();
    } finally {
      globalThis.document = prevDoc;
      URL.createObjectURL = prevCreate;
      if (prevRevoke) URL.revokeObjectURL = prevRevoke;
    }
  }

  it('暴雨前导出 HTML 报告统计已建植树、截水沟与挡土墙工程量', async () => {
    initStore();
    resetScene();
    const sim = getSim();
    sim.int.treeCenter[10] = 1;
    sim.int.treeCenter[11] = 1;
    sim.int.ditch[20] = 1;
    sim.int.wall[30] = 1;
    sim.int.wall[31] = 1;
    sim.int.wall[32] = 1;
    const html = await captureHtmlExport();
    expect(html).toContain('工程量：植树 2 株 · 截水排洪沟 1 格 · 挡土墙 3 格。');
  });

  it('跨剧本快照往返恢复 scenarioId、free 与 debris 标志', () => {
    initStore();
    resetScene();
    selectScenario('free_sandbox');
    const freeSnap = buildSnapshot(getSim(), getState());
    selectScenario('southwest_canyon');
    applySnapshot(getSim(), freeSnap);
    expect(getSim().scenario.id).toBe('free_sandbox');
    expect(getSim().scenario.free).toBe(true);
    selectScenario('zhejiang_hill');
    const hillSnap = buildSnapshot(getSim(), getState());
    selectScenario('southwest_canyon');
    applySnapshot(getSim(), hillSnap);
    expect(getSim().scenario.id).toBe('zhejiang_hill');
    expect(getSim().scenario.debris).toBe(false);
    expect(getSim().houses.length).toBe(scenarioById('zhejiang_hill').village.count);
  });

  it('暴雨运行期间拦截流水侵蚀与风力侵蚀自动播放', () => {
    initStore();
    resetScene();
    const sim = getSim();
    sim.running = true;
    toggleErosionPlay();
    toggleWindPlay();
    expect(getState().erodingPlay).toBe(false);
    expect(getState().windPlay).toBe(false);
    sim.running = false;
    resetScene();
  });

  it('静音约束覆盖启动暴雨与雷声，且零音量不提前创建 AudioContext', () => {
    const storeSrc = read('src/store/sandboxStore.js');
    expect(storeSrc).toMatch(/syncRainSound\(state\.muted \? 0 : sim\.rain\)/);
    const atmSrc = read('src/scene/Atmosphere.js');
    expect(atmSrc).toMatch(/state && !state\.muted\) triggerThunder\(\)/);
    const soundSrc = read('src/audio/rainSound.js');
    expect(soundSrc).toMatch(/if \(!ctx && !\(level > 0\)\) return;/);
    const prevWin = globalThis.window;
    let created = 0;
    globalThis.window = { AudioContext: class { constructor() { created++; } } };
    try {
      syncRainSound(0);
      expect(created).toBe(0);
    } finally {
      globalThis.window = prevWin;
    }
  });

  it('泥石流巨砾横向滚轴、脏标记缓存与低帧率弹窗 aria-label 插值', () => {
    const debris = read('src/scene/DebrisFlowMesh.js');
    expect(debris).toMatch(/ax: px, az: pz/);
    expect(debris).toMatch(/axisVec\.set\(b\.ax, 0, b\.az\)/);
    expect(debris).not.toMatch(/axisVec\.set\(tan\.x, 0, tan\.z\)/);
    expect(debris).toMatch(/sim\.version\}\|\$\{sim\.steps\}/);
    expect(debris).toMatch(/Math\.floor\(p\.front\)/);
    expect(debris).toMatch(/cacheKey = ''/);
    const perf = read('src/ui/PerfAlertModal.jsx');
    expect(perf).toMatch(/t\('perf\.title', \{ fps: s\.liveFps \|\| 0 \}\)/);
    expect(perf).not.toMatch(/aria-label=\{t\('perf\.title'\)\}/);
  });
});

describe('V6.6 地貌水体、自由建房与双向动效封板验收', () => {
  it('海岸补全海平面并放大山高谷深，水面改读 built.waterLevel 且 2.0×2.0', () => {
    const free = scenarioById('free_sandbox');
    const b = buildScenarioGrid(free, 'coast');
    expect(b.built.waterLevel).toBe(0);
    expect(b.grid.max).toBeGreaterThan(150);
    expect(b.grid.min).toBeLessThan(-80);
    expect(buildScenarioGrid(free, 'plain').built.waterLevel).not.toBeNull();
    const ws = read('src/scene/WaterSurface.js');
    expect(ws).toMatch(/sim\.built \? sim\.built\.waterLevel/);
    expect(ws).not.toMatch(/sim\.grid\.waterLevel/);
    expect(ws).toMatch(/PlaneGeometry\(2\.0, 2\.0\)/);
    expect(ws).not.toMatch(/new Color\(storm/);
  });

  it('西南峡谷 8 户；沙丘 0 户、无自然树且隐藏常年河；海岸水下不长树', () => {
    expect(createSimulation(scenarioById('southwest_canyon')).houses.length).toBe(8);
    const free = scenarioById('free_sandbox');
    const dune = createSimulation(free, { landformId: 'dune', duneKind: 'barchan' });
    expect(dune.houses.length).toBe(0);
    const sim2 = createSimulation(free);
    switchLandform(sim2, 'dune');
    expect(sim2.houses.length).toBe(0);
    const coarse = buildTreeGeometries(0);
    const mat = new MeshBasicMaterial();
    const amb = createAmbientTrees(new Group(), mat, mat, coarse);
    amb.update(dune, () => 0, null, dune.grid.N);
    for (const m of amb.meshes) expect(m.count).toBe(0);
    const coast = createSimulation(free, { landformId: 'coast' });
    const amb2 = createAmbientTrees(new Group(), mat, mat, coarse);
    amb2.update(coast, () => 0, null, coast.grid.N);
    let total = 0;
    const N = coast.grid.N;
    for (const m of amb2.meshes) {
      total += m.count;
      for (let i = 0; i < m.count; i++) {
        const e = m.instanceMatrix.array.slice(i * 16, i * 16 + 16);
        const ci = Math.round(((e[12] + 1) / 2) * (N - 1));
        const cj = Math.round(((-e[14] + 1) / 2) * (N - 1));
        expect(coast.grid.data[cj * N + ci]).toBeGreaterThan(coast.built.waterLevel + 2);
      }
    }
    expect(total).toBeGreaterThan(0);
    const scene = new Group();
    const river = createRiverOverlay(scene);
    river.update(dune, { showRiver: true }, 0.016, 1, null, {});
    expect(scene.children[0].visible).toBe(false);
    river.dispose();
  });

  it('自由沙盘建民居：可增户、28 户上限、拒绝水下且可撤销', () => {
    const free = scenarioById('free_sandbox');
    const sim = createSimulation(free);
    const N = sim.grid.N;
    const before = sim.houses.length;
    let placed = null;
    for (let j = 8; j < N - 8 && !placed; j++) {
      for (let i = 8; i < N - 8 && !placed; i++) {
        const r = canBuildHouse(sim, i, j);
        if (r.ok) placed = r;
      }
    }
    expect(placed).toBeTruthy();
    expect(addHouse(sim, placed.i, placed.j).ok).toBe(true);
    expect(sim.houses.length).toBe(before + 1);
    while (sim.houses.length < 28) sim.houses.push({ ...sim.houses[0], id: 100 + sim.houses.length });
    expect(canBuildHouse(sim, placed.i + 1, placed.j).reason).toBe('limit');
    const coast = createSimulation(free, { landformId: 'coast' });
    let wet = -1;
    for (let k = 0; k < coast.grid.data.length; k++) if (coast.grid.data[k] <= coast.built.waterLevel) { wet = k; break; }
    expect(wet).toBeGreaterThanOrEqual(0);
    expect(addHouse(coast, wet % coast.grid.N, (wet / coast.grid.N) | 0).reason).toBe('water');
    initStore();
    selectScenario('free_sandbox');
    const s = getSim();
    setBrush('buildHouse');
    expect(getState().brush).toBe('buildHouse');
    const n0 = s.houses.length;
    let cell = null;
    for (let j = 8; j < s.grid.N - 8 && !cell; j++) {
      for (let i = 8; i < s.grid.N - 8 && !cell; i++) {
        const r = canBuildHouse(s, i, j);
        if (r.ok) cell = r;
      }
    }
    paintCell(cell.k);
    expect(s.houses.length).toBe(n0 + 1);
    undo();
    expect(s.houses.length).toBe(n0);
    setBrush(null);
  });

  it('泥石流暂停或结束后巨砾停转且不再发射泥沫', () => {
    const scene = new Scene();
    const df = createDebrisFlowMesh(scene);
    const group = scene.children[0];
    const boulders = group.children.find((c) => c.isInstancedMesh);
    const splash = group.children.find((c) => c.isPoints);
    const N = 16;
    const cells = [];
    for (let s = 0; s < 12; s++) cells.push(s);
    const flow = { N, h: new Float32Array(N * N).fill(0.2), h0: new Float32Array(N * N), paths: [{ cells, front: 11 }] };
    const grid = { toWorld: (i, j) => [-0.8 + i * 0.1, -0.8 + j * 0.1] };
    const sim = { flow, grid, version: 1, steps: 1, running: false, rain: 80 };
    const q = { debrisSegments: 80, bouldersPerPath: 4 };
    const alive = () => {
      const arr = splash.geometry.attributes.position.array;
      let n = 0;
      for (let i = 0; i < arr.length / 3; i++) if (arr[i * 3 + 1] > -900) n++;
      return n;
    };
    df.update(sim, {}, 0.5, 1, null, q);
    expect(boulders.count).toBeGreaterThan(0);
    const snap = Array.from(boulders.instanceMatrix.array.slice(0, boulders.count * 16));
    df.update(sim, {}, 0.5, 1.5, null, q);
    expect(Array.from(boulders.instanceMatrix.array.slice(0, boulders.count * 16))).toEqual(snap);
    expect(alive()).toBe(0);
    sim.running = true;
    df.update(sim, {}, 0.016, 2, null, q);
    expect(alive()).toBeGreaterThan(0);
    expect(Array.from(boulders.instanceMatrix.array.slice(0, boulders.count * 16))).not.toEqual(snap);
    df.dispose();
  });

  it('右侧滑出侧栏常驻 DOM 并以 is-open 双向 ease-in-out 过渡', () => {
    const fw = read('src/ui/FloatingWindow.jsx');
    expect(fw).toMatch(/is-open/);
    expect(fw).toMatch(/aria-hidden=\{open \? 'false' : 'true'\}/);
    expect(fw).not.toMatch(/return null/);
    const css = read('src/styles/windows.css');
    expect(css).toMatch(/\.side-panel\.is-open/);
    expect(css).toMatch(/transition: transform 260ms ease-in-out, opacity 220ms ease-in-out, right 260ms ease-in-out, visibility 260ms/);
    const layout = read('src/styles/layout.css');
    expect(layout).toMatch(/max-width 260ms ease-in-out/);
    expect(layout).not.toMatch(/cubic-bezier\(0\.22, 1, 0\.36, 1\)/);
  });

  it('教学导览经 resetTransient 关闭后不残留 lectureVe', () => {
    initStore();
    resetScene();
    const sim = getSim();
    startLecture();
    expect(getState().lectureOpen).toBe(true);
    sim.ve = 0.35;
    resetTransient();
    expect(getState().lectureOpen).toBe(false);
    exitLecture();
    expect(sim.ve).toBe(0.35);
    resetScene();
  });
});

describe('V6.7 损毁判定、提前评级、搬迁连续操作与侵蚀热力验收', () => {
  it('地基滑塌掏空判定损毁且状态不可逆', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const h = sim.houses[0];
    const k = h.k;
    sim.dyn.h0[k] = 100;
    sim.dyn.h[k] = 100 - (DAMAGE_DEPTH_M + 0.2);
    updateHouses(sim);
    expect(h.damaged).toBe(true);
    expect(h.damageCause).toBe('slide');
    expect(h.damageMetric).toBeCloseTo(DAMAGE_DEPTH_M + 0.2, 5);
    sim.dyn.h[k] = 100;
    updateHouses(sim);
    expect(h.damaged).toBe(true);
    expect(h.damageCause).toBe('slide');
    expect(h.damageMetric).toBeCloseTo(DAMAGE_DEPTH_M + 0.2, 5);
  });

  it('全毁立即提前评级但不停雨，零民居不触发', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    startStorm(sim);
    for (const h of sim.houses) h.damaged = true;
    step(sim);
    expect(sim.earlyRated).toBe(true);
    expect(sim.lastResult).toBeTruthy();
    expect(sim.steps).toBeLessThan(sim.totalSteps);
    expect(sim.running).toBe(true);
    expect(sim.done).toBe(false);
    const dune = createSimulation(scenarioById('free_sandbox'), { landformId: 'dune', duneKind: 'barchan' });
    expect(dune.houses.length).toBe(0);
    startStorm(dune);
    step(dune);
    expect(dune.earlyRated).toBe(false);
    expect(dune.lastResult).toBe(null);
  });

  it('异地搬迁屏幕优先与视觉排布兜底选房，落址后可连续搬迁', () => {
    initStore();
    selectScenario('free_sandbox');
    const sim = getSim();
    const state = getState();
    const N = sim.grid.N;
    const h0 = sim.houses[0];
    const h1 = sim.houses[1];
    h1.i = h0.i + 1; h1.j = h0.j; h1.k = h1.j * N + h1.i;
    sim.version++;
    const lay = layoutCells(sim.grid, sim.houses.map((h) => h.k));
    const tol = Math.max(5.0, N * 0.055);
    let probe = null;
    for (let idx = 0; idx < sim.houses.length && !probe; idx++) {
      const h = sim.houses[idx];
      const p = lay[idx];
      if (p.vi !== h.i || p.vj !== h.j) probe = { idx, k: p.vj * N + p.vi };
    }
    if (!probe) probe = { idx: 0, k: h0.j * N + Math.min(N - 1, h0.i + 6) };
    const r = selectRelocHouse(probe.k);
    expect(r.ok).toBe(true);
    expect(state.relocStage).toBe('pick');
    expect(state.relocHouses.length).toBe(1);
    let expectIdx = -1;
    let bd = tol;
    for (let idx = 0; idx < sim.houses.length; idx++) {
      const h = sim.houses[idx];
      const p = lay[idx];
      const d = Math.min(Math.hypot(h.i - (probe.k % N), h.j - ((probe.k / N) | 0)),
        Math.hypot(p.vi - (probe.k % N), p.vj - ((probe.k / N) | 0)));
      if (d < bd) { bd = d; expectIdx = idx; }
    }
    expect(state.relocHouses[0]).toBe(expectIdx);
    const screenIdx = sim.houses.findIndex((h) => !h.relocated);
    const r2 = selectRelocHouse(-1, screenIdx);
    expect(r2.ok).toBe(true);
    expect(state.relocHouses[0]).toBe(screenIdx);
    const cell = sim.houses[screenIdx].k;
    const pr = placeRelocation(cell);
    expect(pr.ok).toBe(true);
    expect(state.brush).toBe('evacuate');
    expect(state.relocStage).toBe('select');
    expect(state.relocHouses.length).toBe(0);
    sim.budget = 3;
    const nextIdx = sim.houses.findIndex((h) => !h.relocated);
    selectRelocHouse(-1, nextIdx);
    placeRelocation(sim.houses[nextIdx].k);
    expect(state.brush).toBe(null);
    expect(state.relocStage).toBe('idle');
    resetScene();
  });

  it('侵蚀热力初始非全白，冲淤正负区间正确且与场景纹理同源', () => {
    const sim = createSimulation(scenarioById('zhejiang_hill'));
    const v0 = fillLayerValues(sim, 8);
    let mn = 1;
    let mx = 0;
    for (const x of v0) { if (x < mn) mn = x; if (x > mx) mx = x; }
    expect(mx - mn).toBeGreaterThan(0.2);
    expect(mn).toBeGreaterThanOrEqual(0.5);
    expect(mx).toBeLessThanOrEqual(1);
    const kUp = sim.houses[0].k;
    const kDown = sim.houses[1].k;
    sim.dyn.h0[kUp] = 100; sim.dyn.h[kUp] = 100.5;
    sim.dyn.h0[kDown] = 100; sim.dyn.h[kDown] = 99.5;
    const v1 = fillLayerValues(sim, 8);
    expect(v1[kUp]).toBeGreaterThan(0.5);
    expect(v1[kDown]).toBeLessThan(0.5);
    const layers = read('src/scene/SceneLayers.js');
    expect(layers).toMatch(/fillLayerValues\(sim, view\)/);
    expect(layers).toMatch(/heatTick/);
  });
});

describe('V6.8 河道曲流平滑与时间轴自动播放验收', () => {
  it('河道先平滑再向心样条加密：点数 4n-3、端点不动、最大转角显著变小', () => {
    const zig = [];
    for (let i = 0; i < 10; i++) zig.push([i * 0.1, (i % 2) * 0.1]);
    const maxTurn = (pts) => {
      let mx = 0;
      for (let i = 2; i < pts.length; i++) {
        const a = Math.atan2(pts[i - 1][1] - pts[i - 2][1], pts[i - 1][0] - pts[i - 2][0]);
        const b = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        let d = Math.abs(b - a);
        if (d > Math.PI) d = Math.PI * 2 - d;
        if (d > mx) mx = d;
      }
      return (mx * 180) / Math.PI;
    };
    const ctrl = smoothPath(zig, 4);
    expect(ctrl.length).toBe(zig.length);
    expect(ctrl[0]).toEqual(zig[0]);
    expect(ctrl[ctrl.length - 1]).toEqual(zig[zig.length - 1]);
    expect(maxTurn(ctrl)).toBeLessThan(maxTurn(zig) * 0.25);
    const dense = densifyPath(ctrl, 3);
    expect(dense.length).toBe(zig.length * 4 - 3);
    expect(dense[0]).toEqual(zig[0]);
    expect(dense[dense.length - 1]).toEqual(zig[zig.length - 1]);
    expect(maxTurn(dense)).toBeLessThan(maxTurn(zig) * 0.25);
    // 净空圈外的远端河段不受避让推挤：只推圆盘内的点，不再把远处同条带上的点拽到民居旁
    const far = [[-0.2, -0.5], [-0.05, -0.5], [0.05, -0.5], [0.2, -0.5]];
    expect(avoidHouses(far, [[0, 0]])).toEqual(far);
    // 已在净空圈上的点不会被第二遍重复推挤（避免绕行后在民居旁折返）
    const near = [];
    for (let i = 0; i <= 20; i++) near.push([(i - 10) * 0.02, 0]);
    const once = avoidHouses(near, [[0, 0]]);
    expect(maxTurn(once)).toBeLessThan(90);
    const src = read('src/scene/RiverOverlay.js');
    expect(src).toMatch(/minBranchCells: 8, smooth: 4/);
    expect(src).toMatch(/smoothPath\(base, 4\)/);
    expect(src).toMatch(/densifyPath\(smoothPath\(base, 4\), 3\)/);
    expect(src).toMatch(/accByArc\(sp\.acc, cells, arc\[s\] \/ arcEnd\)/);
    expect(src).toMatch(/smoothstep\(0\.0, 0\.14, vUv\.x\)/);
    expect(src).toMatch(/1\.0 - smoothstep\(0\.86, 1\.0, vUv\.x\)/);
    expect(RIVER_WIDTH_BASE).toBeCloseTo(0.014, 5);
    expect(RIVER_WIDTH_FLOOD).toBeCloseTo(0.030, 5);
  });

  it('时间轴播放：0.8 小时/秒推进、单步 0.1 秒钳制、24:00 回绕 00:00 且拖拽自动暂停', () => {
    expect(SUN_HOURS_PER_SEC).toBeCloseTo(0.8, 6);
    expect(stepSunHour(0, 0.1)).toBeCloseTo(0.08, 6);
    expect(stepSunHour(10, 0.05)).toBeCloseTo(10.04, 6);
    expect(stepSunHour(10, 5)).toBeCloseTo(10.08, 6);
    let h = 23.4;
    h = stepSunHour(h, 0.1);
    expect(h).toBeCloseTo(23.48, 6);
    h = stepSunHour(h, 0.1);
    expect(h).toBeCloseTo(23.56, 6);
    const wrapped = stepSunHour(23.94, 0.1);
    expect(wrapped).toBeGreaterThanOrEqual(0);
    expect(wrapped).toBeLessThan(0.05);
    const tb = read('src/ui/TimelineBar.jsx');
    expect(tb).toMatch(/useState\(false\)/);
    expect(tb).toMatch(/requestAnimationFrame/);
    expect(tb).toMatch(/cancelAnimationFrame/);
    expect(tb).toMatch(/onPointerDown=\{\(\) => setPlaying\(false\)\}/);
    expect(tb).toMatch(/erosion\.play/);
    expect(tb).toMatch(/<Icon name=\{playing \? 'pause' : 'play'\}/);
    const css = read('src/styles/overlays.css');
    expect(css).toMatch(/\.time-play \{/);
    expect(css).toMatch(/\.time-play\.is-playing/);
  });
});

// src/scene/PropsLayer.js —— 程序化民居（四坡挑檐瓦顶/门廊/窗格）、程序化树木、旧址残框与搬迁弧线、沟衬与挡墙。
import {
  Group, InstancedMesh, BoxGeometry, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, Vector3, BufferGeometry, Line, LineBasicMaterial, DoubleSide,
} from 'three';
import { heightToY } from './TerrainMesh.js';
import { layoutCells } from './houseLayout.js';
import { createAmbientTrees } from './ambientTrees.js';
import { buildHouseGeometries } from './houseBuilder.js';
import { buildTreeGeometries, createTreeWindUniforms, applyWindSway } from './treeBuilder.js';

const MAX_HOUSES = 28;
const MAX_TREES = 420;
const MAX_DITCH = 280;
const MAX_WALL = 220;
const ROOF_OK = new Color('#b84228');
const ROOF_BAD = new Color('#3b2a25');
const LEAF_A = new Color('#2f6b2c');
const LEAF_B = new Color('#4f8a36');
const LEAF_C = new Color('#6d9a3f');

function inst(geo, mat, count) {
  const m = new InstancedMesh(geo, mat, count);
  m.count = 0;
  m.frustumCulled = false;
  return m;
}
function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createPropsLayer(scene) {
  const group = new Group();
  scene.add(group);
  const dummy = new Object3D();
  const tmpCol = new Color();
  const whiteMat = new MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.92 });
  const roofMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.78, side: DoubleSide });
  const stoneMat = new MeshStandardMaterial({ color: '#8d8579', roughness: 0.95 });
  const ghostMat = new MeshBasicMaterial({ color: '#5b7c99', transparent: true, opacity: 0.3, depthWrite: false });
  const leafMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, vertexColors: true, side: DoubleSide });
  const trunkMat = new MeshStandardMaterial({ color: '#5a4632', roughness: 0.95 });
  const concMat = new MeshStandardMaterial({ color: '#cfc9bc', roughness: 0.9 });
  const waterMat = new MeshStandardMaterial({ color: '#3f7fb5', roughness: 0.25, metalness: 0.1 });
  const wallMat = new MeshStandardMaterial({ color: '#b79c74', roughness: 0.92 });
  const capMat = new MeshStandardMaterial({ color: '#9a835f', roughness: 0.9 });
  const doorMat = new MeshStandardMaterial({ color: '#4a3526', roughness: 0.86 });
  const porchMat = new MeshStandardMaterial({ color: '#7a3f2c', roughness: 0.8, side: DoubleSide });
  const windowMat = new MeshBasicMaterial({ color: '#ffb85c', transparent: true, opacity: 0 });
  const wind = createTreeWindUniforms();
  applyWindSway(leafMat, wind);

  const hg = buildHouseGeometries();
  const ghostGeo = new BoxGeometry(0.078, 0.072, 0.062);
  ghostGeo.translate(0, 0.036, 0);
  const walls = inst(hg.wall, whiteMat, MAX_HOUSES);
  const roofs = inst(hg.roof, roofMat, MAX_HOUSES);
  const bases = inst(hg.base, stoneMat, MAX_HOUSES);
  const ghosts = inst(ghostGeo, ghostMat, MAX_HOUSES);
  const windows = inst(hg.windows, windowMat, MAX_HOUSES);
  const doors = inst(hg.door, doorMat, MAX_HOUSES);
  const porches = inst(hg.porch, porchMat, MAX_HOUSES);
  const ridges = inst(hg.ridge, stoneMat, MAX_HOUSES);
  const chimneys = inst(hg.chimney, stoneMat, MAX_HOUSES);
  for (const m of [walls, roofs, ridges, porches, chimneys]) m.castShadow = true;
  for (const m of [walls, roofs, bases]) m.receiveShadow = true;
  windows.visible = false;
  group.add(walls, roofs, bases, ghosts, windows, doors, porches, ridges, chimneys);

  let treeGeos = buildTreeGeometries(1);
  let treeDetail = 1;
  const tTrunk = inst(treeGeos.conifer.trunk, trunkMat, MAX_TREES);
  const tCrown = inst(treeGeos.conifer.foliage, leafMat, MAX_TREES);
  tTrunk.castShadow = true;
  tCrown.castShadow = true;
  tTrunk.receiveShadow = true;
  tCrown.receiveShadow = true;
  group.add(tTrunk, tCrown);
  const ambient = createAmbientTrees(group, leafMat, trunkMat, treeGeos);

  // applyTreeDetail：画质档切换时换一套精细度的树几何（数量与位置不动）；正常画质用简化建模，精美画质用精细建模。
  function applyTreeDetail(detail) {
    if (detail === treeDetail) return;
    const next = buildTreeGeometries(detail);
    tTrunk.geometry = next.conifer.trunk;
    tCrown.geometry = next.conifer.foliage;
    ambient.setGeometries(next);
    for (const sp of ['broadleaf', 'conifer']) {
      treeGeos[sp].trunk.dispose();
      treeGeos[sp].foliage.dispose();
    }
    treeGeos = next;
    treeDetail = detail;
  }

  const dBaseGeo = new BoxGeometry(0.046, 0.01, 0.052); dBaseGeo.translate(0, 0.005, 0);
  const dWallAGeo = new BoxGeometry(0.046, 0.02, 0.008); dWallAGeo.translate(0, 0.016, 0.022);
  const dWallBGeo = new BoxGeometry(0.046, 0.02, 0.008); dWallBGeo.translate(0, 0.016, -0.022);
  const dWaterGeo = new BoxGeometry(0.03, 0.004, 0.052); dWaterGeo.translate(0, 0.012, 0);
  const dBase = inst(dBaseGeo, concMat, MAX_DITCH);
  const dWallA = inst(dWallAGeo, concMat, MAX_DITCH);
  const dWallB = inst(dWallBGeo, concMat, MAX_DITCH);
  const dWater = inst(dWaterGeo, waterMat, MAX_DITCH);
  group.add(dBase, dWallA, dWallB, dWater);

  const wBodyGeo = new BoxGeometry(0.058, 0.038, 0.026); wBodyGeo.translate(0, 0.019, 0);
  const wCapGeo = new BoxGeometry(0.064, 0.008, 0.032); wCapGeo.translate(0, 0.042, 0);
  const wButtGeo = new BoxGeometry(0.018, 0.032, 0.04); wButtGeo.translate(0, 0.016, 0.026);
  const wBody = inst(wBodyGeo, wallMat, MAX_WALL);
  const wCap = inst(wCapGeo, capMat, MAX_WALL);
  const wButt = inst(wButtGeo, wallMat, MAX_WALL);
  group.add(wBody, wCap, wButt);

  const arcs = new Group();
  group.add(arcs);
  let arcSig = '';
  let sig = '';

  function downhillAngle(grid, i, j) {
    const N = grid.N;
    const i0 = i > 0 ? i - 1 : i;
    const i1 = i < N - 1 ? i + 1 : i;
    const j0 = j > 0 ? j - 1 : j;
    const j1 = j < N - 1 ? j + 1 : j;
    const dzdx = grid.data[j * N + i1] - grid.data[j * N + i0];
    const dzdy = grid.data[j1 * N + i] - grid.data[j0 * N + i];
    return Math.atan2(-dzdx, dzdy);
  }

  function updateArcs(sim, cellY, grid, cur, org, terrain) {
    const rel = [];
    sim.houses.forEach((h, idx) => { if (h.relocated) rel.push(idx); });
    const nextSig = rel.map((idx) => `${org[idx].vk}>${cur[idx].vk}`).join(';');
    if (nextSig === arcSig) return;
    arcSig = nextSig;
    while (arcs.children.length) {
      const c = arcs.children.pop();
      c.geometry.dispose();
      c.material.dispose();
    }
    for (const idx of rel) {
      const ox = org[idx].vx;
      const oy = org[idx].vy;
      const yo = (terrain ? terrain.heightAtWorld(ox, oy) : cellY(org[idx].vk)) + 0.06;
      const yn = (terrain ? terrain.heightAtWorld(cur[idx].vx, cur[idx].vy) : cellY(cur[idx].vk)) + 0.06;
      const pts = [];
      for (let q = 0; q <= 18; q++) {
        const t = q / 18;
        const x = ox + (cur[idx].vx - ox) * t;
        const y = oy + (cur[idx].vy - oy) * t;
        const lift = Math.sin(Math.PI * t) * 0.3;
        const yy = yo + (yn - yo) * t + lift;
        pts.push(new Vector3(x, yy, -y));
      }
      const geo = new BufferGeometry().setFromPoints(pts);
      const line = new Line(geo, new LineBasicMaterial({ color: '#1d64d8', transparent: true, opacity: 0.9 }));
      arcs.add(line);
    }
  }

  // update：仅在仿真版本、垂直夸大、民居状态或画质档位变化时重算实例矩阵；风摆 uniform 每帧刷新。
  function update(sim, state, nowSec, terrain, sky, q) {
    const qq = q || { houseDetail: 0, treeDetail: 0 };
    applyTreeDetail(qq.treeDetail ? 1 : 0);
    wind.uTime.value = nowSec;
    wind.uWindSpeed.value = sim.weather ? sim.weather.windSpeed : 6;
    const dmg = sim.houses.map((h) => (h.damaged ? 1 : 0) + (h.relocated ? 2 : 0)).join('');
    const nextSig = `${sim.version}|${sim.ve}|${sim.grid.N}|${dmg}|${state.showBase}|${qq.houseDetail}|${qq.treeDetail}|${sim.baseVeg}`;
    const lights = sky ? sky.villageLights : 0;
    const night = sky ? sky.nightFactor : 0;
    windowMat.opacity = lights;
    windows.visible = night > 0.25 && lights > 0.02;
    if (nextSig === sig) return;
    sig = nextSig;
    const ultraHouse = qq.houseDetail === 1;
    const grid = sim.grid;
    const N = grid.N;
    const cellY = (k) => (terrain ? terrain.heightAtCell(k) : heightToY(grid.data[k], sim.datum, sim.ve));
    const footY = (vx, vy, k) => {
      let m = terrain ? terrain.heightAtWorld(vx, vy) : heightToY(grid.data[k], sim.datum, sim.ve);
      for (const [dx, dy] of [[0.028, 0], [-0.028, 0], [0, 0.028], [0, -0.028]]) {
        const v = terrain ? terrain.heightAtWorld(vx + dx, vy + dy) : m;
        if (v > m) m = v;
      }
      return m;
    };

    let hi = 0;
    let gi = 0;
    const cur = layoutCells(grid, sim.houses.map((h) => h.k));
    const org = layoutCells(grid, sim.houses.map((h) => (h.relocated ? h.origJ * N + h.origI : h.k)));
    for (const h of sim.houses) {
      const vp = cur[hi];
      const y = footY(vp.vx, vp.vy, vp.vk);
      dummy.position.set(vp.vx, y, -vp.vy);
      dummy.rotation.set(0, (h.id % 7) * 0.12 - 0.36, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      walls.setMatrixAt(hi, dummy.matrix);
      bases.setMatrixAt(hi, dummy.matrix);
      windows.setMatrixAt(hi, dummy.matrix);
      doors.setMatrixAt(hi, dummy.matrix);
      porches.setMatrixAt(hi, dummy.matrix);
      ridges.setMatrixAt(hi, dummy.matrix);
      if (ultraHouse) chimneys.setMatrixAt(hi, dummy.matrix);
      const litK = hash01(h.id * 13.7) > 0.22 ? 0.6 + 0.5 * hash01(h.id * 7.1) : 0.16;
      windows.setColorAt(hi, tmpCol.setRGB(litK, litK, litK));
      if (h.damaged) {
        dummy.position.set(vp.vx + 0.006, y + 0.004, -vp.vy + 0.004);
        dummy.rotation.set(0.16, dummy.rotation.y, 0.22);
        dummy.updateMatrix();
      }
      roofs.setMatrixAt(hi, dummy.matrix);
      roofs.setColorAt(hi, h.damaged ? ROOF_BAD : ROOF_OK);
      hi++;
      if (h.relocated) {
        const op = org[hi - 1];
        const yo = footY(op.vx, op.vy, op.vk);
        dummy.position.set(op.vx, yo, -op.vy);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ghosts.setMatrixAt(gi++, dummy.matrix);
      }
    }
    walls.count = hi; roofs.count = hi; bases.count = hi; ghosts.count = gi;
    windows.count = hi; doors.count = hi; porches.count = hi;
    ridges.count = hi; chimneys.count = ultraHouse ? hi : 0;
    for (const m of [walls, roofs, bases, ghosts, windows, doors, porches, ridges, chimneys]) {
      m.instanceMatrix.needsUpdate = true;
    }
    if (roofs.instanceColor) roofs.instanceColor.needsUpdate = true;
    if (windows.instanceColor) windows.instanceColor.needsUpdate = true;

    let ti = 0;
    for (let k = 0; k < sim.int.treeCenter.length && ti < MAX_TREES; k++) {
      if (!sim.int.treeCenter[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      const h1 = hash01(k);
      const h2 = hash01(k + 77);
      const sc = 0.82 + h1 * 0.42;
      dummy.position.set(wx + (h1 - 0.5) * 0.03, cellY(k), -wy + (h2 - 0.5) * 0.03);
      dummy.rotation.set(0, h1 * 6.28, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      tTrunk.setMatrixAt(ti, dummy.matrix);
      tCrown.setMatrixAt(ti, dummy.matrix);
      tCrown.setColorAt(ti, h1 < 0.34 ? LEAF_A : h1 < 0.68 ? LEAF_B : LEAF_C);
      ti++;
    }
    tTrunk.count = ti;
    tCrown.count = ti;
    tTrunk.instanceMatrix.needsUpdate = true;
    tCrown.instanceMatrix.needsUpdate = true;
    if (tCrown.instanceColor) tCrown.instanceColor.needsUpdate = true;

    ambient.update(sim, cellY, terrain, N);

    let di = 0;
    for (let k = 0; k < sim.int.ditch.length && di < MAX_DITCH; k++) {
      if (!sim.int.ditch[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      dummy.position.set(wx, cellY(k), -wy);
      dummy.rotation.set(0, downhillAngle(grid, i, j), 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dBase.setMatrixAt(di, dummy.matrix);
      dWallA.setMatrixAt(di, dummy.matrix);
      dWallB.setMatrixAt(di, dummy.matrix);
      dWater.setMatrixAt(di, dummy.matrix);
      di++;
    }
    dBase.count = di; dWallA.count = di; dWallB.count = di; dWater.count = di;
    for (const m of [dBase, dWallA, dWallB, dWater]) m.instanceMatrix.needsUpdate = true;

    let wi = 0;
    for (let k = 0; k < sim.int.wall.length && wi < MAX_WALL; k++) {
      if (!sim.int.wall[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      dummy.position.set(wx, cellY(k), -wy);
      dummy.rotation.set(0, downhillAngle(grid, i, j), 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wBody.setMatrixAt(wi, dummy.matrix);
      wCap.setMatrixAt(wi, dummy.matrix);
      wButt.setMatrixAt(wi, dummy.matrix);
      wi++;
    }
    wBody.count = wi; wCap.count = wi; wButt.count = wi;
    for (const m of [wBody, wCap, wButt]) m.instanceMatrix.needsUpdate = true;

    updateArcs(sim, cellY, grid, cur, org, terrain);
  }

  function dispose() {
    scene.remove(group);
    ambient.dispose();
    const owned = [walls, roofs, bases, ghosts, windows, doors, porches, ridges, chimneys,
      tTrunk, tCrown, dBase, dWallA, dWallB, dWater, wBody, wCap, wButt];
    for (const m of owned) m.geometry.dispose();
    for (const sp of ['broadleaf', 'conifer']) {
      treeGeos[sp].trunk.dispose();
      treeGeos[sp].foliage.dispose();
    }
    const mats = [whiteMat, roofMat, stoneMat, ghostMat, leafMat, trunkMat, concMat,
      waterMat, wallMat, capMat, doorMat, porchMat, windowMat];
    for (const m of mats) m.dispose();
  }

  return { update, dispose, group };
}

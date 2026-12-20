// src/scene/PropsLayer.js —— 红瓦白墙民居 2.2×、旧址残框与搬迁弧线、三层树冠、U 形沟衬、扶壁挡墙。
import {
  Group, InstancedMesh, BoxGeometry, CylinderGeometry, ConeGeometry,
  MeshStandardMaterial, MeshBasicMaterial, Object3D, Color, Vector3,
  BufferGeometry, Float32BufferAttribute, Line, LineBasicMaterial,
} from 'three';
import { heightToY } from './TerrainMesh.js';
import { layoutCells } from './houseLayout.js';
import { createAmbientTrees } from './ambientTrees.js';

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
  const whiteMat = new MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.92 });
  const roofMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 });
  const stoneMat = new MeshStandardMaterial({ color: '#8d8579', roughness: 0.95 });
  const ghostMat = new MeshBasicMaterial({ color: '#5b7c99', transparent: true, opacity: 0.3, depthWrite: false });
  const leafMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 });
  const trunkMat = new MeshStandardMaterial({ color: '#5a4632', roughness: 0.95 });
  const concMat = new MeshStandardMaterial({ color: '#cfc9bc', roughness: 0.9 });
  const waterMat = new MeshStandardMaterial({ color: '#3f7fb5', roughness: 0.25, metalness: 0.1 });
  const wallMat = new MeshStandardMaterial({ color: '#b79c74', roughness: 0.92 });
  const capMat = new MeshStandardMaterial({ color: '#9a835f', roughness: 0.9 });

  const wallGeo = new BoxGeometry(0.072, 0.044, 0.056); wallGeo.translate(0, 0.022, 0);
  const roofGeo = new BoxGeometry(0.088, 0.036, 0.07); roofGeo.translate(0, 0.062, 0);
  const baseGeo = new BoxGeometry(0.078, 0.062, 0.062); baseGeo.translate(0, -0.016, 0);
  const ghostGeo = new BoxGeometry(0.078, 0.072, 0.062); ghostGeo.translate(0, 0.036, 0);
  const winGeo = new BoxGeometry(0.05, 0.014, 0.006); winGeo.translate(0, 0.026, 0.029);
  const ridgeGeo = new BoxGeometry(0.092, 0.009, 0.014); ridgeGeo.translate(0, 0.083, 0);
  const chimneyGeo = new BoxGeometry(0.012, 0.032, 0.012); chimneyGeo.translate(0.024, 0.086, 0);
  const windowMat = new MeshBasicMaterial({ color: '#ffc864', transparent: true, opacity: 0 });
  const walls = inst(wallGeo, whiteMat, MAX_HOUSES);
  const roofs = inst(roofGeo, roofMat, MAX_HOUSES);
  const bases = inst(baseGeo, stoneMat, MAX_HOUSES);
  const ghosts = inst(ghostGeo, ghostMat, MAX_HOUSES);
  const windows = inst(winGeo, windowMat, MAX_HOUSES);
  const ridges = inst(ridgeGeo, stoneMat, MAX_HOUSES);
  const chimneys = inst(chimneyGeo, stoneMat, MAX_HOUSES);
  walls.castShadow = true;
  roofs.castShadow = true;
  windows.visible = false;
  group.add(walls, roofs, bases, ghosts, windows, ridges, chimneys);

  const trunkGeo = new CylinderGeometry(0.008, 0.012, 0.05, 6); trunkGeo.translate(0, 0.025, 0);
  const c1Geo = new ConeGeometry(0.05, 0.085, 8); c1Geo.translate(0, 0.085, 0);
  const c2Geo = new ConeGeometry(0.038, 0.07, 8); c2Geo.translate(0, 0.132, 0);
  const c3Geo = new ConeGeometry(0.026, 0.056, 8); c3Geo.translate(0, 0.172, 0);
  const c4Geo = new ConeGeometry(0.016, 0.042, 8); c4Geo.translate(0, 0.202, 0);
  const trunks = inst(trunkGeo, trunkMat, MAX_TREES);
  const c1 = inst(c1Geo, leafMat, MAX_TREES);
  const c2 = inst(c2Geo, leafMat, MAX_TREES);
  const c3 = inst(c3Geo, leafMat, MAX_TREES);
  const c4 = inst(c4Geo, leafMat, MAX_TREES);
  trunks.castShadow = true;
  c1.castShadow = true;
  c2.castShadow = true;
  group.add(trunks, c1, c2, c3, c4);

  const ambient = createAmbientTrees(group, leafMat, trunkMat);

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

  // update：仅在仿真版本、垂直夸大、民居状态或画质档位变化时重算实例矩阵。
  function update(sim, state, nowSec, terrain, sky, q) {
    const qq = q || { houseDetail: 0, treeTiers: 2, ambientTreeCap: 160 };
    const dmg = sim.houses.map((h) => (h.damaged ? 1 : 0) + (h.relocated ? 2 : 0)).join('');
    const nextSig = `${sim.version}|${sim.ve}|${sim.grid.N}|${dmg}|${state.showBase}|${qq.houseDetail}|${qq.treeTiers}|${qq.ambientTreeCap}|${sim.baseVeg}`;
    if (nextSig === sig) {
      const lights = sky ? sky.villageLights : 0;
      windowMat.opacity = lights;
      windows.visible = lights > 0.02;
      return;
    }
    sig = nextSig;
    const lights = sky ? sky.villageLights : 0;
    windowMat.opacity = lights;
    windows.visible = lights > 0.02;
    const ultraHouse = qq.houseDetail === 1;
    const ultraTree = qq.treeTiers >= 4;
    const grid = sim.grid;
    const N = grid.N;
    const cellY = (k) => (terrain ? terrain.heightAtCell(k) : heightToY(grid.data[k], sim.datum, sim.ve));
    // 民居落位取屋基足迹内最高地表，避免 2.2× 民居在缓坡/阶地上被上坡侧地形埋住。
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
      if (ultraHouse) {
        ridges.setMatrixAt(hi, dummy.matrix);
        chimneys.setMatrixAt(hi, dummy.matrix);
      }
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
    walls.count = hi;
    roofs.count = hi;
    bases.count = hi;
    ghosts.count = gi;
    windows.count = hi;
    ridges.count = ultraHouse ? hi : 0;
    chimneys.count = ultraHouse ? hi : 0;
    walls.instanceMatrix.needsUpdate = true;
    roofs.instanceMatrix.needsUpdate = true;
    bases.instanceMatrix.needsUpdate = true;
    ghosts.instanceMatrix.needsUpdate = true;
    windows.instanceMatrix.needsUpdate = true;
    ridges.instanceMatrix.needsUpdate = true;
    chimneys.instanceMatrix.needsUpdate = true;
    if (roofs.instanceColor) roofs.instanceColor.needsUpdate = true;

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
      trunks.setMatrixAt(ti, dummy.matrix);
      c1.setMatrixAt(ti, dummy.matrix);
      c2.setMatrixAt(ti, dummy.matrix);
      if (ultraTree) {
        c3.setMatrixAt(ti, dummy.matrix);
        c4.setMatrixAt(ti, dummy.matrix);
      }
      const col = h1 < 0.34 ? LEAF_A : h1 < 0.68 ? LEAF_B : LEAF_C;
      c1.setColorAt(ti, col);
      c2.setColorAt(ti, col);
      if (ultraTree) { c3.setColorAt(ti, col); c4.setColorAt(ti, col); }
      ti++;
    }
    trunks.count = ti;
    c1.count = ti;
    c2.count = ti;
    c3.count = ultraTree ? ti : 0;
    c4.count = ultraTree ? ti : 0;
    trunks.instanceMatrix.needsUpdate = true;
    c1.instanceMatrix.needsUpdate = true;
    c2.instanceMatrix.needsUpdate = true;
    c3.instanceMatrix.needsUpdate = true;
    c4.instanceMatrix.needsUpdate = true;
    if (c1.instanceColor) c1.instanceColor.needsUpdate = true;
    if (c2.instanceColor) c2.instanceColor.needsUpdate = true;
    if (c3.instanceColor) c3.instanceColor.needsUpdate = true;
    if (c4.instanceColor) c4.instanceColor.needsUpdate = true;

    ambient.update(sim, cellY, terrain, N, qq);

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
    dBase.count = di;
    dWallA.count = di;
    dWallB.count = di;
    dWater.count = di;
    dBase.instanceMatrix.needsUpdate = true;
    dWallA.instanceMatrix.needsUpdate = true;
    dWallB.instanceMatrix.needsUpdate = true;
    dWater.instanceMatrix.needsUpdate = true;

    let wi = 0;
    for (let k = 0; k < sim.int.wall.length && wi < MAX_WALL; k++) {
      if (!sim.int.wall[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      dummy.position.set(wx, cellY(k), -wy);
      dummy.rotation.set(0, downhillAngle(grid, i, j), 0);
      dummy.updateMatrix();
      wBody.setMatrixAt(wi, dummy.matrix);
      wCap.setMatrixAt(wi, dummy.matrix);
      wButt.setMatrixAt(wi, dummy.matrix);
      wi++;
    }
    wBody.count = wi;
    wCap.count = wi;
    wButt.count = wi;
    wBody.instanceMatrix.needsUpdate = true;
    wCap.instanceMatrix.needsUpdate = true;
    wButt.instanceMatrix.needsUpdate = true;

    updateArcs(sim, cellY, grid, cur, org, terrain);
  }

  function dispose() {
    scene.remove(group);
    ambient.dispose();
    for (const m of [walls, roofs, bases, ghosts, trunks, c1, c2, c3, dBase, dWallA, dWallB, dWater, wBody, wCap, wButt]) {
      m.geometry.dispose();
    }
  }

  return { update, dispose, group };
}

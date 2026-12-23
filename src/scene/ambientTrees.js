// src/scene/ambientTrees.js —— 自然背景林（程序化针叶松 + 阔叶林实例化，与玩家主动种的防灾树区分）。
// 树的数量与位置只由地形、植被覆盖度与民居排布决定，与画质档位无关；画质档只换树的几何精细度（见 setGeometries）。
import { InstancedMesh, Object3D, Color } from 'three';
import { layoutCells } from './houseLayout.js';

const MAX_AMBIENT = 540;
const LEAF_A = new Color('#3d6b3a');
const LEAF_B = new Color('#4d7d42');
const LEAF_C = new Color('#2f5a36');

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createAmbientTrees(group, leafMat, trunkMat, treeGeos) {
  const bTrunks = new InstancedMesh(treeGeos.broadleaf.trunk, trunkMat, MAX_AMBIENT);
  const bCrowns = new InstancedMesh(treeGeos.broadleaf.foliage, leafMat, MAX_AMBIENT);
  const cTrunks = new InstancedMesh(treeGeos.conifer.trunk, trunkMat, MAX_AMBIENT);
  const cCrowns = new InstancedMesh(treeGeos.conifer.foliage, leafMat, MAX_AMBIENT);
  const meshes = [bTrunks, bCrowns, cTrunks, cCrowns];
  for (const m of meshes) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.count = 0;
    m.frustumCulled = false;
  }
  group.add(...meshes);
  const dummy = new Object3D();
  let sig = '';

  // setGeometries：画质档切换时换成另一套精细度的树几何；实例矩阵（数量与位置）不动。
  function setGeometries(geos) {
    bTrunks.geometry = geos.broadleaf.trunk;
    bCrowns.geometry = geos.broadleaf.foliage;
    cTrunks.geometry = geos.conifer.trunk;
    cCrowns.geometry = geos.conifer.foliage;
  }

  function update(sim, cellY, terrain, N) {
    const wl = sim.built && sim.built.waterLevel != null ? sim.built.waterLevel : null;
    const key = `${sim.baseVeg}|${sim.version}|${sim.ve}|${N}|${sim.landformId}|${wl == null ? '' : wl}`;
    if (key === sig) return;
    sig = key;
    let bi = 0;
    let ci = 0;
    const houses = layoutCells(sim.grid, sim.houses.map((h) => h.k));
    const target = sim.landformId === 'dune'
      ? 0
      : Math.min(MAX_AMBIENT, Math.round((sim.baseVeg || 0) * MAX_AMBIENT * 0.28));
    for (let n = 0; n < target; n++) {
      const hx = hash01(n * 3 + 11);
      const hz = hash01(n * 3 + 29);
      const wx = (hx * 2 - 1) * 0.92;
      const wy = (hz * 2 - 1) * 0.92;
      const ci0 = Math.max(0, Math.min(N - 1, Math.round(((wx + 1) / 2) * (N - 1))));
      const cj = Math.max(0, Math.min(N - 1, Math.round(((wy + 1) / 2) * (N - 1))));
      if (sim.int.treeCenter[cj * N + ci0]) continue;
      if (wl != null && sim.grid.data[cj * N + ci0] <= wl + 2) continue;
      let nearHouse = false;
      for (const hp of houses) {
        if (Math.hypot(wx - hp.vx, wy - hp.vy) < 0.13) { nearHouse = true; break; }
      }
      if (nearHouse) continue;
      const gy = terrain ? terrain.heightAtWorld(wx, wy) : cellY(cj * N + ci0);
      const sc = 0.62 + hash01(n * 5 + 7) * 0.5;
      dummy.position.set(wx, gy, -wy);
      dummy.rotation.set(0, hx * 6.28, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      const col = hx < 0.34 ? LEAF_A : hx < 0.68 ? LEAF_B : LEAF_C;
      if (hash01(n * 7 + 3) < 0.55 && bi < MAX_AMBIENT) {
        bTrunks.setMatrixAt(bi, dummy.matrix);
        bCrowns.setMatrixAt(bi, dummy.matrix);
        bCrowns.setColorAt(bi, col);
        bi++;
      } else if (ci < MAX_AMBIENT) {
        cTrunks.setMatrixAt(ci, dummy.matrix);
        cCrowns.setMatrixAt(ci, dummy.matrix);
        cCrowns.setColorAt(ci, col);
        ci++;
      }
    }
    bTrunks.count = bi;
    bCrowns.count = bi;
    cTrunks.count = ci;
    cCrowns.count = ci;
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    if (bCrowns.instanceColor) bCrowns.instanceColor.needsUpdate = true;
    if (cCrowns.instanceColor) cCrowns.instanceColor.needsUpdate = true;
  }

  function dispose() {
    group.remove(...meshes);
    for (const m of meshes) m.dispose();
  }

  return { update, dispose, setGeometries, meshes };
}

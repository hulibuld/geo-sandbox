// src/scene/ambientTrees.js —— 自然背景林（按基底植被比例生成，与玩家主动种的防灾树区分）。
import { InstancedMesh, CylinderGeometry, ConeGeometry, Object3D, Color } from 'three';

const MAX_AMBIENT = 540;
const LEAF_A = new Color('#3d6b3a');
const LEAF_B = new Color('#4d7d42');
const LEAF_C = new Color('#2f5a36');

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createAmbientTrees(group, leafMat, trunkMat) {
  const trunkGeo = new CylinderGeometry(0.006, 0.009, 0.04, 5);
  trunkGeo.translate(0, 0.02, 0);
  const crownGeo = new ConeGeometry(0.044, 0.078, 7);
  crownGeo.translate(0, 0.074, 0);
  const trunks = new InstancedMesh(trunkGeo, trunkMat, MAX_AMBIENT);
  const crowns = new InstancedMesh(crownGeo, leafMat, MAX_AMBIENT);
  trunks.castShadow = true;
  crowns.castShadow = true;
  trunks.count = 0;
  crowns.count = 0;
  group.add(trunks, crowns);
  const dummy = new Object3D();
  let sig = '';

  function update(sim, cellY, terrain, N, qq) {
    const key = `${sim.baseVeg}|${sim.version}|${sim.ve}|${N}|${qq.ambientTreeCap}`;
    if (key === sig) return;
    sig = key;
    let ai = 0;
    const target = Math.min(MAX_AMBIENT, Math.round((sim.baseVeg || 0) * qq.ambientTreeCap));
    for (let n = 0; n < target; n++) {
      const hx = hash01(n * 3 + 11);
      const hz = hash01(n * 3 + 29);
      const wx = (hx * 2 - 1) * 0.92;
      const wy = (hz * 2 - 1) * 0.92;
      const ci = Math.max(0, Math.min(N - 1, Math.round(((wx + 1) / 2) * (N - 1))));
      const cj = Math.max(0, Math.min(N - 1, Math.round(((wy + 1) / 2) * (N - 1))));
      if (sim.int.treeCenter[cj * N + ci]) continue;
      const gy = terrain ? terrain.heightAtWorld(wx, wy) : cellY(cj * N + ci);
      const sc = 0.62 + hash01(n * 5 + 7) * 0.5;
      dummy.position.set(wx, gy, -wy);
      dummy.rotation.set(0, hx * 6.28, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(ai, dummy.matrix);
      crowns.setMatrixAt(ai, dummy.matrix);
      crowns.setColorAt(ai, hx < 0.34 ? LEAF_A : hx < 0.68 ? LEAF_B : LEAF_C);
      ai++;
    }
    trunks.count = ai;
    crowns.count = ai;
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  }

  function dispose() {
    group.remove(trunks, crowns);
    trunkGeo.dispose();
    crownGeo.dispose();
    trunks.dispose();
    crowns.dispose();
  }

  return { update, dispose };
}

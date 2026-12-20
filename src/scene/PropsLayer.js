// src/scene/PropsLayer.js —— InstancedMesh 参照物：松树、村落民居、挡土墙与受损反馈。
import {
  Group,
  InstancedMesh,
  MeshLambertMaterial,
  CylinderGeometry,
  ConeGeometry,
  BoxGeometry,
  DynamicDrawUsage,
  Object3D,
  Color,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { heightToY } from './TerrainMesh.js';

const TREE_MAX = 800;
const WALL_MAX = 900;

function makeTreeGeometry() {
  const trunk = new CylinderGeometry(0.010, 0.014, 0.075, 6);
  trunk.translate(0, 0.0375, 0);
  const crown = new ConeGeometry(0.052, 0.15, 7);
  crown.translate(0, 0.15, 0);
  return mergeGeometries([trunk, crown]);
}

function makeHouseGeometry() {
  const body = new BoxGeometry(0.052, 0.036, 0.042);
  body.translate(0, 0.018, 0);
  const roof = new ConeGeometry(0.042, 0.032, 4);
  roof.rotateY(Math.PI / 4);
  roof.translate(0, 0.052, 0);
  return mergeGeometries([body, roof]);
}

export function createPropsLayer() {
  const group = new Group();
  const treeGeo = makeTreeGeometry();
  const houseGeo = makeHouseGeometry();
  const wallGeo = new BoxGeometry(0.045, 0.05, 0.045);
  wallGeo.translate(0, 0.025, 0);

  const treeMat = new MeshLambertMaterial({ color: 0xffffff });
  const houseMat = new MeshLambertMaterial({ color: 0xffffff });
  const wallMat = new MeshLambertMaterial({ color: 0x9aa1a8 });

  const trees = new InstancedMesh(treeGeo, treeMat, TREE_MAX);
  const houses = new InstancedMesh(houseGeo, houseMat, 20);
  const walls = new InstancedMesh(wallGeo, wallMat, WALL_MAX);
  for (const m of [trees, houses, walls]) {
    m.instanceMatrix.setUsage(DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false;
    group.add(m);
  }

  const dummy = new Object3D();
  const cTree = new Color(0x2f6b3a);
  const cHouse = new Color(0xe8e4da);
  const cDamaged = new Color(0xd94040);
  const cEvac = new Color(0x9fd9b8);

  function update(sim, state) {
    const N = sim.grid.N;
    const datum = sim.grid.min;
    const data = sim.workGrid ? sim.workGrid.data : sim.grid.data;

    let ti = 0;
    const veg = sim.int.veg;
    for (let k = 0; k < veg.length && ti < TREE_MAX; k++) {
      if (!veg[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = sim.grid.toWorld(i, j);
      const sc = 0.85 + ((k * 37) % 31) / 100;
      dummy.position.set(wx, heightToY(data[k], datum), -wy);
      dummy.rotation.set(0, (k * 1.7) % 6.28, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trees.setMatrixAt(ti, dummy.matrix);
      trees.setColorAt(ti, cTree);
      ti++;
    }
    trees.count = ti;
    trees.instanceMatrix.needsUpdate = true;
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;

    const hs = sim.houses;
    for (let idx = 0; idx < hs.length && idx < 20; idx++) {
      const h = hs[idx];
      const y = heightToY(data[h.k], datum);
      dummy.position.set(h.x, y, -h.y);
      if (h.damaged) {
        dummy.rotation.set(0.32, 0, 0.4);
        dummy.scale.set(1, 1, 1);
        dummy.position.y = y - 0.008;
        houses.setColorAt(idx, cDamaged);
      } else if (h.evacuated) {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.82, 0.82, 0.82);
        houses.setColorAt(idx, cEvac);
      } else {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        houses.setColorAt(idx, cHouse);
      }
      dummy.updateMatrix();
      houses.setMatrixAt(idx, dummy.matrix);
    }
    houses.count = hs.length;
    houses.instanceMatrix.needsUpdate = true;
    if (houses.instanceColor) houses.instanceColor.needsUpdate = true;

    let wi = 0;
    const wall = sim.int.wall;
    for (let k = 0; k < wall.length && wi < WALL_MAX; k++) {
      if (!wall[k]) continue;
      const i = k % N;
      const j = (k / N) | 0;
      const [wx, wy] = sim.grid.toWorld(i, j);
      const y = heightToY(sim.grid.data[k], datum);
      dummy.position.set(wx, y, -wy);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      walls.setMatrixAt(wi, dummy.matrix);
      wi++;
    }
    walls.count = wi;
    walls.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    treeGeo.dispose();
    houseGeo.dispose();
    wallGeo.dispose();
    treeMat.dispose();
    houseMat.dispose();
    wallMat.dispose();
    trees.dispose();
    houses.dispose();
    walls.dispose();
  }

  return { group, update, dispose };
}

// src/scene/PropsLayer.js —— InstancedMesh 参照物：松树、村落民居、挡土墙与生长/受损动效。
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
const HOUSE_MAX = 20;
const TREE_HEX = [0x275b34, 0x32703d, 0x1f4c2c];
const HOUSE_HEX = [0xe8e4da, 0xd9d2c3, 0xd8c3a5];
const FLASH_HEX = [0xe84141, 0xff8a3d];
const FINAL_DMG = new Color(0x8f2a2a);
const EVAC = new Color(0x9fd9b8);
const TREE_COLORS = TREE_HEX.map((h) => new Color(h));
const HOUSE_COLORS = HOUSE_HEX.map((h) => new Color(h));
const FLASH_COLORS = FLASH_HEX.map((h) => new Color(h));

function hash01(k, salt) {
  let x = (Math.imul(k, 374761393) + Math.imul(salt, 668265263)) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function makeTreeGeometry() {
  const trunk = new CylinderGeometry(0.0045, 0.006, 0.032, 5);
  trunk.translate(0, 0.016, 0);
  const lower = new ConeGeometry(0.026, 0.062, 7);
  lower.translate(0, 0.063, 0);
  const upper = new ConeGeometry(0.017, 0.04, 6);
  upper.translate(0, 0.104, 0);
  return mergeGeometries([trunk, lower, upper]);
}

function makeHouseGeometry() {
  const body = new BoxGeometry(0.0354, 0.0245, 0.0286);
  body.translate(0, 0.0122, 0);
  const roof = new ConeGeometry(0.0286, 0.0218, 4);
  roof.rotateY(Math.PI / 4);
  roof.translate(0, 0.0354, 0);
  return mergeGeometries([body, roof]);
}

export function createPropsLayer() {
  const group = new Group();
  const treeGeo = makeTreeGeometry();
  const houseGeo = makeHouseGeometry();
  const wallGeo = new BoxGeometry(0.056, 0.034, 0.024);
  wallGeo.translate(0, 0.017, 0);

  const treeMat = new MeshLambertMaterial({ color: 0xffffff });
  const houseMat = new MeshLambertMaterial({ color: 0xffffff });
  const wallMat = new MeshLambertMaterial({ color: 0x9aa1a8 });

  const trees = new InstancedMesh(treeGeo, treeMat, TREE_MAX);
  const houses = new InstancedMesh(houseGeo, houseMat, HOUSE_MAX);
  const walls = new InstancedMesh(wallGeo, wallMat, WALL_MAX);
  for (const m of [trees, houses, walls]) {
    m.instanceMatrix.setUsage(DynamicDrawUsage);
    m.castShadow = true;
    m.receiveShadow = true;
    m.count = 0;
    m.frustumCulled = false;
    group.add(m);
  }

  const dummy = new Object3D();
  const bornT = new Map();
  const bornW = new Map();
  const dmgAt = new Map();
  let lastV = -1;
  let lastS = -1;
  let animSettled = true;

  function wallYaw(grid, k) {
    const N = grid.N;
    const i = k % N;
    const j = (k / N) | 0;
    const i0 = i > 0 ? k - 1 : k;
    const i1 = i < N - 1 ? k + 1 : k;
    const j0 = j > 0 ? k - N : k;
    const j1 = j < N - 1 ? k + N : k;
    const si = i1 - i0 || 1;
    const sj = j1 - j0 || 1;
    const data = grid.data;
    const gx = (data[i1] - data[i0]) / (si * grid.cellM);
    const gz = -(data[j1] - data[j0]) / (sj * grid.cellM);
    if (Math.abs(gx) + Math.abs(gz) < 1e-6) return 0;
    return Math.atan2(-gx, -gz);
  }

  function update(sim, state, nowSec) {
    const changed = sim.version !== lastV || sim.steps !== lastS;
    if (!changed && animSettled) return;
    lastV = sim.version;
    lastS = sim.steps;
    let maxEnd = 0;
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
      let born = bornT.get(k);
      if (born === undefined) {
        born = nowSec;
        bornT.set(k, born);
      }
      const age = nowSec - born;
      let sc = 0.75 + hash01(k, 5) * 0.5;
      if (age < 0.35) {
        sc *= easeOutBack(Math.max(0, age) / 0.35);
        maxEnd = Math.max(maxEnd, born + 0.35);
      }
      dummy.position.set(wx, heightToY(data[k], datum), -wy);
      dummy.rotation.set(0, hash01(k, 9) * 6.28, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trees.setMatrixAt(ti, dummy.matrix);
      trees.setColorAt(ti, TREE_COLORS[Math.floor(hash01(k, 3) * 3) % 3]);
      ti++;
    }
    trees.count = ti;
    trees.instanceMatrix.needsUpdate = true;
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;

    const hs = sim.houses;
    for (let idx = 0; idx < hs.length && idx < HOUSE_MAX; idx++) {
      const h = hs[idx];
      const y = heightToY(data[h.k], datum);
      const yaw = (hash01(h.k, 7) - 0.5) * 0.87;
      if (h.damaged) {
        let at = dmgAt.get(h.k);
        if (at === undefined) {
          at = nowSec;
          dmgAt.set(h.k, at);
        }
        const age = nowSec - at;
        const p = Math.min(1, Math.max(0, age) / 0.5);
        const e = p * p * (3 - 2 * p);
        const jit = age < 0.3 ? Math.sin(age * 80) * 0.06 * (1 - age / 0.3) : 0;
        dummy.position.set(h.x, y - 0.008 * e, -h.y);
        dummy.rotation.set(0.35 * e + jit, yaw, 0.42 * e + jit);
        dummy.scale.set(1, 1, 1);
        if (age < 0.5) {
          houses.setColorAt(idx, FLASH_COLORS[Math.floor(age / 0.125) % 2]);
          maxEnd = Math.max(maxEnd, at + 0.5);
        } else {
          houses.setColorAt(idx, FINAL_DMG);
        }
      } else {
        dmgAt.delete(h.k);
        if (h.evacuated) {
          dummy.position.set(h.x, y, -h.y);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.set(0.82, 0.82, 0.82);
          houses.setColorAt(idx, EVAC);
        } else {
          dummy.position.set(h.x, y, -h.y);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.set(1, 1, 1);
          houses.setColorAt(idx, HOUSE_COLORS[Math.floor(hash01(h.k, 11) * 3) % 3]);
        }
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
      let born = bornW.get(k);
      if (born === undefined) {
        born = nowSec;
        bornW.set(k, born);
      }
      const age = nowSec - born;
      let sc = 1;
      if (age < 0.35) {
        sc = easeOutBack(Math.max(0, age) / 0.35);
        maxEnd = Math.max(maxEnd, born + 0.35);
      }
      dummy.position.set(wx, heightToY(sim.grid.data[k], datum), -wy);
      dummy.rotation.set(0, wallYaw(sim.grid, k), 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      walls.setMatrixAt(wi, dummy.matrix);
      wi++;
    }
    walls.count = wi;
    walls.instanceMatrix.needsUpdate = true;

    animSettled = nowSec >= maxEnd;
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

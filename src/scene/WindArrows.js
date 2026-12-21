// src/scene/WindArrows.js —— 风场箭头：悬在地表之上的一层扁平箭头（箭杆 + 箭头 + 深色描边），
// 指向风吹去的方向，长度随风速变化；箭头整体离地一段高度，不贴在地表上。
import {
  Group, InstancedMesh, BufferGeometry, BufferAttribute, MeshBasicMaterial,
  Matrix4, Quaternion, Vector3, DoubleSide,
} from 'three';

const N = 6; // 每边箭头个数
const SPAN = 0.84; // 箭头阵列覆盖的半幅
const HEIGHT = 0.3; // 箭头离地高度（世界单位）
const SHAFT_W = 0.0055; // 箭杆半宽
const HEAD_W = 0.024; // 箭头半宽
const HEAD_LEN = 0.06; // 箭头长度
const CASE = 0.004; // 深色描边外扩量

// flat：XZ 平面上的多边形（顶点按 [x, z] 给出），沿 +X 方向伸展。
function flat(points) {
  const g = new BufferGeometry();
  const pos = [];
  for (const [x, z] of points) pos.push(x, 0, z);
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(points.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
  return g;
}
const quad = (x0, x1, hw) => flat([[x0, -hw], [x1, -hw], [x1, hw], [x0, hw]]);
const tri = (x0, x1, hw) => flat([[x0, -hw], [x1, 0], [x0, hw]]);

export function createWindArrows(scene) {
  const group = new Group();
  group.visible = false;
  scene.add(group);
  const count = N * N;
  const coreMat = new MeshBasicMaterial({
    color: '#fdf6d8', side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const caseMat = new MeshBasicMaterial({ color: '#141a20', side: DoubleSide });
  const meshes = [
    new InstancedMesh(quad(-CASE, 1 + CASE, SHAFT_W + CASE), caseMat, count),
    new InstancedMesh(tri(-CASE, HEAD_LEN + CASE, HEAD_W + CASE), caseMat, count),
    new InstancedMesh(quad(0, 1, SHAFT_W), coreMat, count),
    new InstancedMesh(tri(0, HEAD_LEN, HEAD_W), coreMat, count),
  ];
  const [shaftCase, headCase, shaftCore, headCore] = meshes;
  for (const m of meshes) {
    m.frustumCulled = false;
    group.add(m);
  }
  const m4 = new Matrix4();
  const q = new Quaternion();
  const p = new Vector3();
  const s = new Vector3();
  const dir = new Vector3();
  const X = new Vector3(1, 0, 0);
  let sig = '';

  function rebuild(sim, terrain) {
    const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
    dir.set(Math.sin(rad), 0, -Math.cos(rad));
    q.setFromUnitVectors(X, dir);
    const speed = Number(sim.weather.windSpeed) || 0;
    const total = Math.min(0.42, Math.max(0.12, 0.1 + 0.022 * speed));
    const shaft = Math.max(0.03, total - HEAD_LEN);
    const ground = (x, y) => (terrain ? terrain.heightAtWorld(x, y) : 0);
    let k = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = -SPAN + (2 * SPAN * i) / (N - 1);
        const y = -SPAN + (2 * SPAN * j) / (N - 1);
        const h = ground(x, y) + HEIGHT;
        // 箭头以格点为中心：起点往回退半个总长
        p.set(x - dir.x * total * 0.5, h, -y - dir.z * total * 0.5);
        m4.compose(p, q, s.set(shaft, 1, 1));
        shaftCase.setMatrixAt(k, m4);
        shaftCore.setMatrixAt(k, m4);
        p.x += dir.x * shaft;
        p.z += dir.z * shaft;
        m4.compose(p, q, s.set(1, 1, 1));
        headCase.setMatrixAt(k, m4);
        headCore.setMatrixAt(k, m4);
        k++;
      }
    }
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;
  }

  function update(sim, state, terrain) {
    const on = !!state.showWind;
    group.visible = on;
    if (!on) return;
    const key = `${sim.weather.windDirDeg}|${sim.weather.windSpeed}|${sim.version}|${sim.ve}|${sim.landformId}|${sim.seed}`;
    if (key === sig) return;
    sig = key;
    rebuild(sim, terrain);
  }

  function dispose() {
    scene.remove(group);
    for (const m of meshes) {
      m.geometry.dispose();
      m.dispose();
    }
    coreMat.dispose();
    caseMat.dispose();
  }

  return { update, dispose };
}

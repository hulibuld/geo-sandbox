// src/scene/DebrisFlowMesh.js —— 泥石流 3 列拱形贴地流道带 + 翻滚巨砾（替代旧圆球舌头）。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, DoubleSide,
  InstancedMesh, IcosahedronGeometry, MeshStandardMaterial, Object3D,
} from 'three';

const VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FRAG = `
uniform float uTime;
varying vec2 vUv;
void main(){
  float s = sin(vUv.y * 40.0 - uTime * 7.0 + vUv.x * 4.0) * 0.5 + 0.5;
  vec3 dark = vec3(0.28, 0.22, 0.17);
  vec3 light = vec3(0.56, 0.45, 0.33);
  vec3 col = mix(dark, light, s * 0.55 + vUv.x * 0.25);
  float edge = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
  gl_FragColor = vec4(col, 0.93 * edge);
}
`;

export function createDebrisFlowMesh(scene) {
  const group = new Group();
  scene.add(group);
  const maxVerts = 9000;
  const pos = new Float32Array(maxVerts * 3);
  const uv = new Float32Array(maxVerts * 2);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
  geo.setDrawRange(0, 0);
  const mat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
  });
  const ribbon = new Mesh(geo, mat);
  ribbon.frustumCulled = false;
  ribbon.renderOrder = 6;
  group.add(ribbon);

  const boulderGeo = new IcosahedronGeometry(0.015, 0);
  const boulderMat = new MeshStandardMaterial({ color: '#5a4a3a', roughness: 0.95 });
  const boulders = new InstancedMesh(boulderGeo, boulderMat, 36);
  boulders.count = 0;
  boulders.frustumCulled = false;
  group.add(boulders);
  const dummy = new Object3D();

  function update(sim, state, dt, timeSec, terrain, q) {
    mat.uniforms.uTime.value = timeSec;
    const flow = sim.flow;
    if (!flow || !flow.paths || !flow.paths.length) {
      ribbon.visible = false;
      boulders.count = 0;
      return;
    }
    ribbon.visible = true;
    const N = flow.N;
    const grid = sim.grid;
    const maxSegs = Math.max(12, (q && q.debrisSegments) || 52);
    const bPerPath = Math.max(1, (q && q.bouldersPerPath) || 4);
    let vc = 0;
    let bi = 0;
    let segsUsed = 0;
    for (const path of flow.paths) {
      if (segsUsed >= maxSegs) break;
      const front = Math.floor(path.front);
      if (front < 1) continue;
      const cells = path.cells;
      let prev = null;
      for (let s = 0; s <= Math.min(front, cells.length - 1); s++) {
        if (segsUsed >= maxSegs) break;
        const k = cells[s];
        const i = k % N;
        const j = (k / N) | 0;
        const [wx, wy] = grid.toWorld(i, j);
        const gy = terrain ? terrain.heightAtWorld(wx, wy) : 0;
        const depth = Math.max(0.02, Math.min(0.14, flow.h[k] - flow.h0[k]));
        const nx = s < cells.length - 1 ? ((cells[s + 1] % N) - i) : 0;
        const ny = s < cells.length - 1 ? (((cells[s + 1] / N) | 0) - j) : 1;
        const len = Math.hypot(nx, ny) || 1;
        const px = -ny / len;
        const py = nx / len;
        const w = 0.016 + depth * 0.22;
        const cur = {
          l: [wx - px * w, gy + 0.008, -wy + py * w],
          c: [wx, gy + 0.008 + w * 0.45, -wy],
          r: [wx + px * w, gy + 0.008, -wy - py * w],
          v: s / Math.max(1, front),
        };
        if (prev && vc + 12 <= maxVerts) {
          const tri = (a, b, c) => {
            for (const p of [a, b, c]) {
              pos[vc * 3] = p[0]; pos[vc * 3 + 1] = p[1]; pos[vc * 3 + 2] = p[2];
              uv[vc * 2] = p[3]; uv[vc * 2 + 1] = p[4];
              vc++;
            }
          };
          const A = [...prev.l, 0, prev.v];
          const B = [...prev.c, 0.5, prev.v];
          const C = [...prev.r, 1, prev.v];
          const D = [...cur.l, 0, cur.v];
          const E = [...cur.c, 0.5, cur.v];
          const F = [...cur.r, 1, cur.v];
          tri(A, B, D); tri(B, E, D); tri(B, C, E); tri(E, C, F);
          segsUsed++;
        }
        prev = cur;
        if (s === Math.min(front, cells.length - 1) || s % Math.max(1, Math.floor(front / bPerPath)) === 0) {
          if (bi < 36 && depth > 0.04) {
            dummy.position.set(wx + Math.sin(s * 2.1) * 0.012, gy + 0.018, -wy + Math.cos(s * 1.7) * 0.012);
            dummy.rotation.set(timeSec * 2 + s, timeSec * 1.4 + s * 0.7, 0);
            const sc = 0.7 + (depth * 4) % 0.8;
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            boulders.setMatrixAt(bi, dummy.matrix);
            bi++;
          }
        }
      }
    }
    geo.setDrawRange(0, vc);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    boulders.count = bi;
    boulders.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    scene.remove(group);
    geo.dispose();
    mat.dispose();
    boulderGeo.dispose();
    boulderMat.dispose();
    boulders.dispose();
  }

  return { update, dispose };
}

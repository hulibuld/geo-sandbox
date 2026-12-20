// src/scene/RiverOverlay.js —— 常态小河（贴地流动水带）与暴雨/侵蚀时的浑水加宽。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, DoubleSide, Color,
} from 'three';
import { streamPower, channelPaths } from '../core/physics/terrain.core.js';

const VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FRAG = `
uniform float uTime; uniform float uMud; uniform float uFlow; uniform vec3 uClear; uniform vec3 uMudCol;
varying vec2 vUv;
void main(){
  float s = sin((vUv.y * 26.0 - uTime * (2.4 + uFlow * 2.2)) + sin(vUv.x * 9.0) * 0.7);
  float glint = smoothstep(0.86, 1.0, s) * 0.35;
  float edge = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
  vec3 col = mix(uClear, uMudCol, clamp(uMud, 0.0, 1.0));
  col += vec3(0.75, 0.88, 0.98) * glint;
  gl_FragColor = vec4(col, 0.82 * edge);
}
`;

export function createRiverOverlay(scene) {
  const group = new Group();
  scene.add(group);
  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uMud: { value: 0 }, uFlow: { value: 0.3 },
      uClear: { value: new Color('#3f86c4') }, uMudCol: { value: new Color('#8a6a3a') },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  let sig = '';
  let meshes = [];
  let cachedPaths = [];

  function clearMeshes() {
    for (const m of meshes) {
      group.remove(m);
      m.geometry.dispose();
    }
    meshes = [];
  }

  function rebuild(sim, terrain) {
    clearMeshes();
    const grid = sim.grid;
    const sp = streamPower(grid, { threshold: 70 });
    const paths = channelPaths(grid, sp, { maxPaths: 6, minBranchCells: 4, smooth: 2 });
    cachedPaths = paths;
    for (const path of paths) {
      const pts = path.points;
      if (!pts || pts.length < 2) continue;
      const n = pts.length;
      const pos = new Float32Array(n * 2 * 3);
      const uv = new Float32Array(n * 2 * 2);
      const idx = [];
      const width = Math.max(0.006, Math.min(0.022, 0.011 * Math.sqrt(grid.N / 129)));
      for (let s = 0; s < n; s++) {
        const p = pts[s];
        const pn = pts[Math.min(n - 1, s + 1)];
        const pp = pts[Math.max(0, s - 1)];
        const tx = pn[0] - pp[0];
        const ty = pn[1] - pp[1];
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        for (let c = 0; c < 2; c++) {
          const side = c === 0 ? -1 : 1;
          const wx = p[0] + nx * width * side;
          const wy = p[1] + ny * width * side;
          const gy = terrain ? terrain.heightAtWorld(wx, wy) : 0;
          const o = (s * 2 + c) * 3;
          pos[o] = wx;
          pos[o + 1] = gy + 0.006;
          pos[o + 2] = -wy;
          const u = (s * 2 + c) * 2;
          uv[u] = c;
          uv[u + 1] = s / Math.max(1, n - 1);
        }
        if (s < n - 1) {
          const a = s * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(pos, 3));
      geo.setAttribute('uv', new BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const mesh = new Mesh(geo, material);
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      group.add(mesh);
      meshes.push(mesh);
    }
  }

  function update(sim, state, dt, timeSec, terrain, q) {
    material.uniforms.uTime.value = timeSec;
    const storm = sim.running ? 1 : 0;
    const mud = Math.max(storm * 0.85, sim.erosion && sim.erosion.shown ? 0.25 : 0);
    material.uniforms.uMud.value = mud;
    material.uniforms.uFlow.value = 0.25 + (sim.rain / 100) * 0.9 + storm * 0.6;
    const key = `${sim.grid.N}|${sim.seed}|${sim.landformId}|${sim.version}`;
    if (key !== sig) {
      sig = key;
      rebuild(sim, terrain);
    }
    group.visible = state.showRiver !== false && meshes.length > 0;
  }

  function dispose() {
    clearMeshes();
    scene.remove(group);
    material.dispose();
  }

  return { update, dispose, paths: () => cachedPaths };
}

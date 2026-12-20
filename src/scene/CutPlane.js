// src/scene/CutPlane.js —— A–B 半透明剖切玻璃面（仅在制图剖面侧栏打开时显示）。
import { Mesh, BufferGeometry, BufferAttribute, MeshBasicMaterial, DoubleSide } from 'three';
import { sampleLine } from '../core/physics/core.js';
import { heightToY } from './TerrainMesh.js';

export function createCutPlane(scene) {
  const material = new MeshBasicMaterial({
    color: '#5aa7c7', transparent: true, opacity: 0.24, depthWrite: false, side: DoubleSide,
  });
  const mesh = new Mesh(new BufferGeometry(), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.visible = false;
  scene.add(mesh);
  let sig = '';

  function update(sim, state, terrain) {
    const show = !!state.profilePanelOpen;
    mesh.visible = show;
    if (!show) return;
    const a = state.profile.a;
    const b = state.profile.b;
    const key = `${a[0].toFixed(4)},${a[1].toFixed(4)}|${b[0].toFixed(4)},${b[1].toFixed(4)}|${sim.version}|${sim.ve}`;
    if (key === sig) return;
    sig = key;
    const grid = sim.grid;
    const sl = sampleLine(grid, a, b, 80);
    const baseY = heightToY(grid.min, sim.datum, sim.ve) - 0.08;
    const pos = new Float32Array(sl.n * 2 * 3);
    const idx = new Uint16Array((sl.n - 1) * 6);
    for (let k = 0; k < sl.n; k++) {
      const [wx, wy] = grid.toWorld(sl.i[k], sl.j[k]);
      const gy = terrain ? terrain.heightAtWorld(wx, wy) : heightToY(grid.sample(wx, wy), sim.datum, sim.ve);
      const o = k * 6;
      pos[o] = wx; pos[o + 1] = gy + 0.006; pos[o + 2] = -wy;
      pos[o + 3] = wx; pos[o + 4] = baseY; pos[o + 5] = -wy;
      if (k < sl.n - 1) {
        const q = k * 6;
        const v = k * 2;
        idx[q] = v; idx[q + 1] = v + 1; idx[q + 2] = v + 2;
        idx[q + 3] = v + 1; idx[q + 4] = v + 3; idx[q + 5] = v + 2;
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setIndex(new BufferAttribute(idx, 1));
    mesh.geometry.dispose();
    mesh.geometry = geo;
  }

  function dispose() {
    scene.remove(mesh);
    mesh.geometry.dispose();
    material.dispose();
  }

  return { update, dispose };
}

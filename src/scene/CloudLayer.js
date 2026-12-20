// src/scene/CloudLayer.js —— 迎风坡体积云片（InstancedMesh，越过山脊进入背风坡自动缩小消散）。
import { InstancedMesh, SphereGeometry, MeshLambertMaterial, Object3D, Color } from 'three';
import { computeFields } from '../core/physics/weather.core.js';
import { heightToY } from './TerrainMesh.js';

const MAX_CLOUDS = 200;

export function createCloudLayer(scene) {
  const geo = new SphereGeometry(0.032, 8, 6);
  geo.scale(2.0, 0.42, 1.1);
  const mat = new MeshLambertMaterial({
    color: new Color('#f4f6f8'), emissive: new Color('#9aa6b0'), emissiveIntensity: 0.35,
    transparent: true, opacity: 0.24, depthWrite: false,
  });
  const mesh = new InstancedMesh(geo, mat, MAX_CLOUDS);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const dummy = new Object3D();
  const col = new Color();
  const white = new Color('#f4f6f8');
  const stormCol = new Color('#4f5761');
  let sig = '';
  let items = [];

  function rebuild(sim, state, quality) {
    const grid = sim.grid;
    const N = grid.N;
    const rainBucket = Math.round(sim.rain / 5) * 5;
    const key = `${sim.seed}|${sim.landformId}|${rainBucket}|${sim.weather.windDirDeg}|${N}|${quality.cloudCount}`;
    if (key === sig) return;
    sig = key;
    const fields = computeFields(grid, { t0: sim.weather.t0, rain: sim.rain, windDirDeg: sim.weather.windDirDeg });
    const stride = Math.max(2, Math.round(N / 42));
    const cands = [];
    for (let j = stride; j < N - stride; j += stride) {
      for (let i = stride; i < N - stride; i += stride) {
        const k = j * N + i;
        const c = fields.cloud[k];
        if (c > 0.10) cands.push({ k, i, j, c });
      }
    }
    cands.sort((a, b) => b.c - a.c || a.k - b.k);
    const cap = Math.min(MAX_CLOUDS, Math.max(6, Math.round(quality.cloudCount * 0.35)), cands.length);
    items = cands.slice(0, cap).map((o) => {
      const [wx, wy] = grid.toWorld(o.i, o.j);
      const gy = heightToY(grid.data[o.k], sim.datum, sim.ve);
      return { x: wx, y: gy + 0.42 + (o.c - 0.1) * 0.25, z: -wy, c: o.c, phase: (o.k % 17) / 17 };
    });
    mesh.count = items.length;
  }

  function update(dt, sim, state, quality, sky, timeSec) {
    if (!sim || !state || state.showClouds === false || quality.cloudCount <= 0) {
      mesh.visible = false;
      return;
    }
    rebuild(sim, state, quality);
    if (!items.length) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
    const sp = (0.4 + sim.weather.windSpeed * 0.14) * 0.012;
    const dx = Math.sin(rad) * sp;
    const dz = Math.cos(rad) * sp;
    for (let n = 0; n < items.length; n++) {
      const it = items[n];
      const drift = ((timeSec * 0.06 + it.phase) % 1) - 0.5;
      const px = it.x + dx * (drift * 2) + Math.sin(timeSec * 0.4 + it.phase * 6) * 0.01;
      const pz = it.z - dz * (drift * 2);
      const sc = 0.55 + it.c * 0.8;
      dummy.position.set(px, it.y, pz);
      dummy.rotation.set(0, it.phase * 6.28, 0);
      dummy.scale.set(sc * 1.5, sc * 0.7, sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    const storm = sim.running ? 0.85 : 0;
    col.copy(white).lerp(stormCol, storm);
    mat.color.copy(col);
    mat.opacity = 0.22 + Math.min(0.18, items[0].c * 0.2) + storm * 0.15;
  }

  function dispose() {
    scene.remove(mesh);
    geo.dispose();
    mat.dispose();
    mesh.dispose();
  }

  return { mesh, update, dispose, reset: () => { sig = ''; items = []; } };
}

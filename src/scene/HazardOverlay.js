// src/scene/HazardOverlay.js —— 降雨粒子与泥石流前缘可视化（缓冲区预分配复用）。
import {
  Group,
  Points,
  BufferGeometry,
  BufferAttribute,
  PointsMaterial,
  InstancedMesh,
  SphereGeometry,
  MeshBasicMaterial,
  Object3D,
  DynamicDrawUsage,
} from 'three';
import { heightToY } from './TerrainMesh.js';

const RAIN_COUNT = 1200;
const FRONT_MAX = 8;

export function createHazardOverlay() {
  const group = new Group();
  const pos = new Float32Array(RAIN_COUNT * 3);
  const seeds = new Float32Array(RAIN_COUNT);
  let s = 1234567;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < RAIN_COUNT; i++) {
    pos[i * 3] = (rnd() * 2 - 1) * 1.08;
    pos[i * 3 + 1] = rnd() * 1.8 + 0.05;
    pos[i * 3 + 2] = (rnd() * 2 - 1) * 1.08;
    seeds[i] = 0.7 + rnd() * 0.8;
  }
  const rainGeo = new BufferGeometry();
  rainGeo.setAttribute('position', new BufferAttribute(pos, 3));
  const rainMat = new PointsMaterial({
    color: 0xa9d3f0,
    size: 0.014,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const rain = new Points(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  group.add(rain);

  const frontGeo = new SphereGeometry(0.032, 8, 6);
  const frontMat = new MeshBasicMaterial({ color: 0x9a5b34 });
  const fronts = new InstancedMesh(frontGeo, frontMat, FRONT_MAX);
  fronts.instanceMatrix.setUsage(DynamicDrawUsage);
  fronts.count = 0;
  fronts.frustumCulled = false;
  group.add(fronts);
  const dummy = new Object3D();

  function update(sim, state, dt) {
    rain.visible = !!sim.running;
    if (sim.running) {
      const arr = rainGeo.attributes.position.array;
      for (let i = 0; i < RAIN_COUNT; i++) {
        let y = arr[i * 3 + 1] - (1.6 + seeds[i]) * dt;
        if (y < 0.02) y = 1.8 + (i % 17) * 0.01;
        arr[i * 3 + 1] = y;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    let n = 0;
    if (sim.flow && sim.flow.paths) {
      const N = sim.grid.N;
      for (const p of sim.flow.paths) {
        if (n >= FRONT_MAX) break;
        const idx = Math.max(0, Math.min(p.cells.length - 1, Math.floor(p.front)));
        const c = p.cells[idx];
        const i = c % N;
        const j = (c / N) | 0;
        const [wx, wy] = sim.grid.toWorld(i, j);
        const y = heightToY(sim.flow.h[c], sim.grid.min);
        dummy.position.set(wx, y + 0.04, -wy);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        fronts.setMatrixAt(n, dummy.matrix);
        n++;
      }
    }
    fronts.count = n;
    fronts.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    rainGeo.dispose();
    rainMat.dispose();
    frontGeo.dispose();
    frontMat.dispose();
    fronts.dispose();
  }

  return { group, update, dispose };
}

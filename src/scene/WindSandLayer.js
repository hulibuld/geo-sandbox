// src/scene/WindSandLayer.js —— 贴地风沙粒子：顺风跃移 saltation、迎风重生、扬尘透明度与侵蚀搬运联动。
import { Points, BufferGeometry, BufferAttribute, PointsMaterial, DynamicDrawUsage } from 'three';

const MAX_NORMAL = 600;
const MAX_ULTRA = 1800;

export function createWindSandLayer(scene) {
  const pos = new Float32Array(MAX_ULTRA * 3);
  const px = new Float32Array(MAX_ULTRA);
  const pz = new Float32Array(MAX_ULTRA);
  const ph = new Float32Array(MAX_ULTRA);
  const sp = new Float32Array(MAX_ULTRA);
  let seed = 987654321;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < MAX_ULTRA; i++) {
    px[i] = rnd() * 2 - 1;
    pz[i] = rnd() * 2 - 1;
    ph[i] = rnd() * 6.283;
    sp[i] = 0.6 + rnd() * 0.9;
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.attributes.position.setUsage(DynamicDrawUsage);
  const mat = new PointsMaterial({
    color: '#d9b574', size: 0.013, transparent: true, opacity: 0,
    depthWrite: false, sizeAttenuation: true,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 7;
  scene.add(points);
  let vis = 0;
  let boost = 0;
  let lastVer = -1;
  let activeCount = 0;

  function update(sim, state, dt, timeSec, terrain, q) {
    if (!sim || !state) { points.visible = false; return; }
    const w = sim.weather || {};
    const wind = w.windSpeed == null ? 6 : w.windSpeed;
    const barren = sim.landformId === 'dune' || sim.landformId === 'volcano';
    const target = (state.windPlay || state.windEroding || (barren && wind >= 12)) ? 1 : 0;
    if (sim.version !== lastVer) {
      if (lastVer >= 0 && target > 0) boost = 1;
      lastVer = sim.version;
    }
    boost = Math.max(0, boost - dt * 1.6);
    vis += (target - vis) * (1 - Math.exp(-Math.max(0.001, dt) * 4));
    const on = vis > 0.02 && target > 0;
    points.visible = on;
    if (!on) { mat.opacity = 0; activeCount = 0; return; }
    const ultra = !!(q && q.id === 'ultra');
    const cap = ultra ? MAX_ULTRA : MAX_NORMAL;
    activeCount = cap;
    const rad = ((w.windDirDeg || 0) * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dz = Math.cos(rad);
    const speed = 0.16 + wind * 0.035;
    for (let i = 0; i < cap; i++) {
      let x = px[i] + dx * speed * sp[i] * dt;
      let z = pz[i] + dz * speed * sp[i] * dt;
      if (x > 1) x -= 2; else if (x < -1) x += 2;
      if (z > 1) z -= 2; else if (z < -1) z += 2;
      px[i] = x;
      pz[i] = z;
      const gy = terrain ? terrain.heightAtWorld(x, z) : 0;
      const hop = Math.abs(Math.sin(timeSec * (3.0 + sp[i] * 3.0) + ph[i])) * (0.012 + wind * 0.0018);
      const o = i * 3;
      pos[o] = x;
      pos[o + 1] = gy + 0.012 + hop;
      pos[o + 2] = -z;
    }
    geo.setDrawRange(0, cap);
    geo.attributes.position.needsUpdate = true;
    mat.opacity = (0.34 + 0.26 * Math.min(1, wind / 12) + boost * 0.3) * vis;
  }

  function dispose() {
    scene.remove(points);
    geo.dispose();
    mat.dispose();
  }

  return { update, dispose, points, count: () => activeCount, opacity: () => mat.opacity };
}

// src/scene/HazardOverlay.js —— 倾斜雨丝、贴地泥石流流舌与飞溅泥点（缓冲区预分配复用）。
import {
  Group,
  LineSegments,
  Points,
  BufferGeometry,
  BufferAttribute,
  LineBasicMaterial,
  PointsMaterial,
  InstancedMesh,
  SphereGeometry,
  MeshLambertMaterial,
  Object3D,
  DynamicDrawUsage,
} from 'three';
import { heightToY } from './TerrainMesh.js';

const RAIN_MAX = 1800;
const PATH_MAX = 8;
const TONGUE_LEN = 7;
const SPLASH_MAX = 180;
const GRAVITY = 1.6;
const DROP_DX = 0.018;
const DROP_DY = 0.095;
const DROP_DZ = 0.012;

export function createHazardOverlay() {
  const group = new Group();
  let seed = 1234567;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const rainPos = new Float32Array(RAIN_MAX * 6);
  const rainX = new Float32Array(RAIN_MAX);
  const rainY = new Float32Array(RAIN_MAX);
  const rainZ = new Float32Array(RAIN_MAX);
  const rainS = new Float32Array(RAIN_MAX);
  for (let i = 0; i < RAIN_MAX; i++) {
    rainX[i] = (rnd() * 2 - 1) * 1.08;
    rainY[i] = rnd() * 1.8 + 0.05;
    rainZ[i] = (rnd() * 2 - 1) * 1.08;
    rainS[i] = 0.7 + rnd() * 0.8;
  }
  const rainGeo = new BufferGeometry();
  rainGeo.setAttribute('position', new BufferAttribute(rainPos, 3));
  const rainMat = new LineBasicMaterial({
    color: 0xb9ddf8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const rain = new LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  group.add(rain);

  const tongueGeo = new SphereGeometry(0.036, 10, 8);
  const tongueMat = new MeshLambertMaterial({ color: 0x5c3822 });
  const tongues = new InstancedMesh(tongueGeo, tongueMat, PATH_MAX * TONGUE_LEN);
  tongues.instanceMatrix.setUsage(DynamicDrawUsage);
  tongues.count = 0;
  tongues.frustumCulled = false;
  group.add(tongues);

  const splashPos = new Float32Array(SPLASH_MAX * 3);
  const splashVel = new Float32Array(SPLASH_MAX * 3);
  const splashLife = new Float32Array(SPLASH_MAX);
  const splashGeo = new BufferGeometry();
  splashGeo.setAttribute('position', new BufferAttribute(splashPos, 3));
  const splashMat = new PointsMaterial({
    color: 0x6b452a,
    size: 0.018,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const splash = new Points(splashGeo, splashMat);
  splash.frustumCulled = false;
  splash.visible = false;
  group.add(splash);

  const dummy = new Object3D();
  let splashCursor = 0;

  // 风沙流线：风力侵蚀开启时的金黄色贴地飘移粒子。
  const DUST_MAX = 320;
  const dustPos = new Float32Array(DUST_MAX * 6);
  const dustX = new Float32Array(DUST_MAX);
  const dustY = new Float32Array(DUST_MAX);
  const dustZ = new Float32Array(DUST_MAX);
  for (let i = 0; i < DUST_MAX; i++) {
    dustX[i] = (rnd() * 2 - 1) * 0.95;
    dustY[i] = rnd() * 0.6;
    dustZ[i] = (rnd() * 2 - 1) * 0.95;
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new BufferAttribute(dustPos, 3));
  const dustMat = new LineBasicMaterial({ color: 0xd8b25c, transparent: true, opacity: 0.55, depthWrite: false });
  const dust = new LineSegments(dustGeo, dustMat);
  dust.frustumCulled = false;
  dust.visible = false;
  group.add(dust);

  function updateDust(sim, state, dt, terrain, q) {
    const on = !!state.windEroding || !!state.windPlay;
    dust.visible = on;
    if (!on) return;
    const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const sp = (0.4 + (sim.weather.windSpeed || 6) * 0.16) * dt;
    const active = Math.min(DUST_MAX, Math.round(((q && q.dustMax) || 320) / 4));
    for (let i = 0; i < active; i++) {
      dustX[i] += dx * sp;
      dustZ[i] += dy * sp;
      if (dustX[i] > 1 || dustX[i] < -1) dustX[i] = -dustX[i];
      if (dustZ[i] > 1 || dustZ[i] < -1) dustZ[i] = -dustZ[i];
      const gy = terrain ? terrain.heightAtWorld(dustX[i], dustZ[i]) : 0;
      const y = gy + 0.02 + dustY[i] * 0.12;
      const o = i * 6;
      dustPos[o] = dustX[i];
      dustPos[o + 1] = y;
      dustPos[o + 2] = -dustZ[i];
      dustPos[o + 3] = dustX[i] + dx * 0.045;
      dustPos[o + 4] = y + 0.006;
      dustPos[o + 5] = -(dustZ[i] + dy * 0.045);
    }
    dustGeo.setDrawRange(0, active * 2);
    dustGeo.attributes.position.needsUpdate = true;
  }

  function updateRain(sim, dt, q) {
    const running = !!sim.running;
    rain.visible = running;
    if (!running) return;
    const ratio = Math.max(0, Math.min(1, sim.rain / 100));
    const cap = Math.min(RAIN_MAX, (q && q.rainMax) || RAIN_MAX);
    const active = Math.min(cap, Math.floor(cap * (0.25 + 0.75 * ratio)));
    const speed = 2.4 + 1.8 * ratio;
    for (let i = 0; i < active; i++) {
      let y = rainY[i] - speed * rainS[i] * dt;
      if (y < 0.02) y = 1.8 + rainS[i] * 0.3;
      rainY[i] = y;
      const o = i * 6;
      rainPos[o] = rainX[i];
      rainPos[o + 1] = y;
      rainPos[o + 2] = rainZ[i];
      rainPos[o + 3] = rainX[i] + DROP_DX;
      rainPos[o + 4] = y + DROP_DY;
      rainPos[o + 5] = rainZ[i] + DROP_DZ;
    }
    rainGeo.setDrawRange(0, active * 2);
    rainGeo.attributes.position.needsUpdate = true;
  }

  function updateTongues(sim, timeSec, terrain) {
    let n = 0;
    if (sim.flow && sim.flow.paths) {
      const N = sim.grid.N;
      const h = sim.flow.h;
      const min = sim.datum != null ? sim.datum : sim.grid.min;
      const ve = sim.ve || 1;
      for (const p of sim.flow.paths) {
        if (n >= PATH_MAX * TONGUE_LEN) break;
        const frontIdx = Math.min(p.cells.length - 1, Math.floor(p.front));
        const start = Math.max(0, frontIdx - (TONGUE_LEN - 1));
        for (let idx = start; idx <= frontIdx; idx++) {
          if (n >= PATH_MAX * TONGUE_LEN) break;
          const c = p.cells[idx];
          const i = c % N;
          const j = (c / N) | 0;
          const [wx, wy] = sim.grid.toWorld(i, j);
          const prev = p.cells[Math.max(0, idx - 1)];
          const pi = prev % N;
          const pj = (prev / N) | 0;
          const [pwx, pwy] = sim.grid.toWorld(pi, pj);
          const dx = wx - pwx;
          const dz = -(wy - pwy);
          const yaw = Math.abs(dx) + Math.abs(dz) > 1e-6 ? Math.atan2(dx, dz) : 0;
          const front = idx === frontIdx;
          const pulse = front ? 1 + Math.sin(timeSec * 9 + idx) * 0.12 : 1;
          const ty = heightToY(h[c], min, ve);
          dummy.position.set(wx, (terrain ? Math.max(ty, terrain.heightAtCell(c)) : ty) + 0.012, -wy);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.set(1.25 * pulse, 0.28 * pulse, 1.55 * pulse);
          dummy.updateMatrix();
          tongues.setMatrixAt(n, dummy.matrix);
          n++;
        }
      }
    }
    tongues.count = n;
    tongues.instanceMatrix.needsUpdate = true;
  }

  function updateSplash(sim, dt, terrain, q) {
    let alive = 0;
    const cap = Math.min(SPLASH_MAX, (q && q.splashMax) || SPLASH_MAX);
    for (let i = 0; i < cap; i++) {
      if (splashLife[i] <= 0) continue;
      splashLife[i] -= dt;
      const o = i * 3;
      splashVel[o + 1] -= GRAVITY * dt;
      splashPos[o] += splashVel[o] * dt;
      splashPos[o + 1] += splashVel[o + 1] * dt;
      splashPos[o + 2] += splashVel[o + 2] * dt;
      if (splashLife[i] > 0) alive++;
    }
    if (sim.running && sim.flow && sim.flow.paths) {
      const N = sim.grid.N;
      const min = sim.datum != null ? sim.datum : sim.grid.min;
      const ve = sim.ve || 1;
      for (const p of sim.flow.paths) {
        const idx = Math.min(p.cells.length - 1, Math.floor(p.front));
        const c = p.cells[idx];
        const i = c % N;
        const j = (c / N) | 0;
        const [wx, wy] = sim.grid.toWorld(i, j);
        const rawY = heightToY(sim.flow.h[c], min, ve);
        const y = (terrain ? Math.max(rawY, terrain.heightAtCell(c)) : rawY) + 0.03;
        for (let q = 0; q < 3; q++) {
          const s = splashCursor;
          splashCursor = (splashCursor + 1) % SPLASH_MAX;
          const o = s * 3;
          splashPos[o] = wx;
          splashPos[o + 1] = y;
          splashPos[o + 2] = -wy;
          splashVel[o] = (rnd() - 0.5) * 0.36;
          splashVel[o + 1] = 0.22 + rnd() * 0.22;
          splashVel[o + 2] = (rnd() - 0.5) * 0.36;
          splashLife[s] = 0.45;
          alive++;
        }
      }
    }
    splash.visible = alive > 0;
    splashGeo.attributes.position.needsUpdate = true;
  }

  function update(sim, state, dt, timeSec, terrain, q) {
    updateRain(sim, dt, q);
    // 旧圆球流舌已由 DebrisFlowMesh 的 3 列拱形贴地流道带取代。
    tongues.visible = false;
    tongues.count = 0;
    updateSplash(sim, dt, terrain, q);
    updateDust(sim, state, dt, terrain, q);
  }

  function dispose() {
    rainGeo.dispose();
    rainMat.dispose();
    tongueGeo.dispose();
    tongueMat.dispose();
    tongues.dispose();
    splashGeo.dispose();
    splashMat.dispose();
    dustGeo.dispose();
    dustMat.dispose();
  }

  return { group, update, dispose };
}

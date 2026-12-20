// src/scene/CameraRig.js —— 5 组测绘机位（35°–45° 低斜角全景/俯视/侧视/村落/剖面）、650ms 缓动飞行与 5 点防穿模。
import { Vector3 } from 'three';
import { heightToY } from './TerrainMesh.js';

const POLAR = (52 * Math.PI) / 180; // 极角 52° → 仰角 38°，落在 35°–45° 低斜角区间
const DIST = 2.65;

function easeInOutCubic(k) {
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}
function groundY(sim, x, y) {
  return heightToY(sim.grid.sample(x, y), sim.datum, sim.ve);
}
// 5 点地形净空：中心 + 半径 0.16 的四个采样点取最高地表。
function maxGround(sim, pos, radius = 0.16) {
  let m = groundY(sim, pos.x, -pos.z);
  for (const [dx, dz] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
    const g = groundY(sim, pos.x + dx, -(pos.z + dz));
    if (g > m) m = g;
  }
  return m;
}
function keepAbove(sim, pos, target, minCam = 0.45) {
  const g = maxGround(sim, pos);
  if (pos.y < g + minCam) pos.y = g + minCam;
  for (const t of [0.15, 0.35, 0.55, 0.75]) {
    const x = pos.x + (target.x - pos.x) * t;
    const z = pos.z + (target.z - pos.z) * t;
    const y = pos.y + (target.y - pos.y) * t;
    const gy = groundY(sim, x, -z) + 0.12;
    if (y < gy) pos.y += (gy - y) / (1 - t) + 0.05;
  }
  return pos;
}

export function createCameraRig(camera, controls) {
  let anim = null;

  function resolve(preset, sim, state) {
    let pos;
    let target;
    if (sim && sim.houses.length && (preset === 'persp' || preset === 'village')) {
      let sx = 0;
      let sy = 0;
      for (const h of sim.houses) { sx += h.x; sy += h.y; }
      const cx = sx / sim.houses.length;
      const cy = sy / sim.houses.length;
      const gh = groundY(sim, cx, cy);
      if (preset === 'persp') {
        const az = 0.86;
        const r = Math.sin(POLAR) * DIST;
        pos = new Vector3(cx + Math.sin(az) * r, gh + 0.12 + Math.cos(POLAR) * DIST, -cy + Math.cos(az) * r);
        target = new Vector3(cx, gh + 0.12, -cy);
      } else {
        pos = new Vector3(cx + 0.92, gh + 0.7, -cy + 1.02);
        target = new Vector3(cx, gh + 0.08, -cy);
      }
    } else if (preset === 'profile' && sim && state && state.profile) {
      const a = state.profile.a;
      const b = state.profile.b;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const gh = groundY(sim, mx, my);
      pos = new Vector3(mx + nx * 2.75, gh + 0.8, -(my + ny * 2.75));
      target = new Vector3(mx, gh + 0.12, -my);
    } else if (preset === 'focus' && sim && state && state.focus) {
      const fx = state.focus[0];
      const fy = state.focus[1];
      const gh = groundY(sim, fx, fy);
      pos = new Vector3(fx + 0.75, gh + 1.05, -fy + 0.85);
      target = new Vector3(fx, gh + 0.1, -fy);
    } else if (preset === 'low' && sim) {
      const gh = groundY(sim, 0, 0);
      pos = new Vector3(3.0, gh + 0.9, 1.5);
      target = new Vector3(0, gh + 0.12, 0);
    } else if (preset === 'top' && sim) {
      const topY = Math.max(4.3, heightToY(sim.grid.max, sim.datum, sim.ve) + 1.4);
      pos = new Vector3(0, topY, 0.02);
      target = new Vector3(0, 0, 0);
    } else {
      pos = new Vector3(2.7, 2.5, 3.1);
      target = new Vector3(0, 0.25, 0);
    }
    if (sim) {
      keepAbove(sim, pos, target, preset === 'top' ? 1.0 : 0.5);
      if (pos.y < target.y + 0.25) pos.y = target.y + 0.25;
    }
    return { pos, target };
  }

  function flyTo(preset, sim, state) {
    const r = resolve(preset, sim, state);
    anim = { fromPos: camera.position.clone(), toPos: r.pos, fromTgt: controls.target.clone(), toTgt: r.target, t0: performance.now(), dur: 650 };
  }

  function cancel() {
    anim = null;
  }

  function setOrbit(on) {
    controls.autoRotate = !!on;
    controls.autoRotateSpeed = 0.9;
  }

  function update(sim) {
    if (!anim) return false;
    const k = Math.min(1, (performance.now() - anim.t0) / anim.dur);
    const e = easeInOutCubic(k);
    camera.position.lerpVectors(anim.fromPos, anim.toPos, e);
    controls.target.lerpVectors(anim.fromTgt, anim.toTgt, e);
    if (sim) {
      const g = maxGround(sim, camera.position);
      if (camera.position.y < g + 0.45) camera.position.y = g + 0.45;
    }
    if (k >= 1) anim = null;
    return true;
  }

  return { flyTo, cancel, setOrbit, update, isAnimating: () => !!anim };
}

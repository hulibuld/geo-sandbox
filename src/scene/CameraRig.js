// src/scene/CameraRig.js —— 5 个测绘机位（斜视/正射/低角/村落/剖面）650ms 缓动飞行、地形防穿模与自动环绕。
import { Vector3 } from 'three';
import { heightToY } from './TerrainMesh.js';

const PRESETS = {
  persp: { pos: [2.7, 2.5, 3.1], target: [0, 0.25, 0] },
  top: { pos: [0, 4.3, 0.02], target: [0, 0, 0] },
  low: { pos: [3.0, 0.85, 1.5], target: [0, 0.3, 0] },
};

function easeInOutCubic(k) {
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}
function groundY(sim, x, y) {
  return heightToY(sim.grid.sample(x, y), sim.datum, sim.ve);
}
// 抬高相机并检查视线沿途，保证机位与飞行路径不钻进地形模型。
function keepAbove(sim, pos, target, minCam = 0.6) {
  const g = groundY(sim, pos.x, -pos.z);
  if (pos.y < g + minCam) pos.y = g + minCam;
  for (const t of [0.25, 0.5, 0.75]) {
    const x = pos.x + (target.x - pos.x) * t;
    const z = pos.z + (target.z - pos.z) * t;
    const y = pos.y + (target.y - pos.y) * t;
    const gy = groundY(sim, x, -z) + 0.1;
    if (y < gy) pos.y += (gy - y) / (1 - t) + 0.04;
  }
  return pos;
}

export function createCameraRig(camera, controls) {
  let anim = null;

  function resolve(preset, sim, state) {
    let pos;
    let target;
    if (preset === 'persp' && sim && sim.houses.length) {
      // 斜视全景以村落为构图锚点：进场即见红瓦村落，且不落在底栏遮挡区。
      let sx = 0;
      let sy = 0;
      for (const h of sim.houses) { sx += h.x; sy += h.y; }
      const vx = sx / sim.houses.length;
      const vy = sy / sim.houses.length;
      const vz = -vy;
      const vh = heightToY(sim.grid.sample(vx, vy), sim.datum, sim.ve);
      const ty = Math.min(1.3, Math.max(0.1, vh * 0.85));
      pos = new Vector3(vx * 2.2 - 0.9, ty + 2.9, vz * 2.2 + 3.0);
      target = new Vector3(vx * 0.28, ty, vz * 0.22);
    } else if (preset === 'village' && sim && sim.houses.length) {
      let sx = 0;
      let sy = 0;
      for (const h of sim.houses) { sx += h.x; sy += h.y; }
      const cx = sx / sim.houses.length;
      const cy = sy / sim.houses.length;
      const gh = groundY(sim, cx, cy);
      pos = new Vector3(cx + 0.92, gh + 0.7, -cy + 1.02);
      target = new Vector3(cx, gh + 0.08, -cy);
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
    } else if (preset === 'low' && sim) {
      const gh = groundY(sim, 0, 0);
      pos = new Vector3(3.0, gh + 0.9, 1.5);
      target = new Vector3(0, gh + 0.12, 0);
    } else if (preset === 'top' && sim) {
      const topY = Math.max(4.3, heightToY(sim.grid.max, sim.datum, sim.ve) + 1.4);
      pos = new Vector3(0, topY, 0.02);
      target = new Vector3(0, 0, 0);
    } else {
      const p = PRESETS[preset] || PRESETS.persp;
      pos = new Vector3(...p.pos);
      target = new Vector3(...p.target);
    }
    if (sim) {
      keepAbove(sim, pos, target, preset === 'top' ? 1.0 : 0.55);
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
      const g = groundY(sim, camera.position.x, -camera.position.z) + 0.22;
      if (camera.position.y < g) camera.position.y = g;
    }
    if (k >= 1) anim = null;
    return true;
  }

  return { flyTo, cancel, setOrbit, update, isAnimating: () => !!anim };
}

// src/scene/CameraRig.js —— 5 个测绘机位（斜视/正射/低角/村落/剖面）650ms 缓动飞行 + 自动环绕。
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

export function createCameraRig(camera, controls) {
  let anim = null;

  function resolve(preset, sim, state) {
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
      return {
        pos: new Vector3(vx * 2.2 - 0.9, ty + 2.9, vz * 2.2 + 3.0),
        target: new Vector3(vx * 0.28, ty, vz * 0.22),
      };
    }
    if (preset === 'village' && sim && sim.houses.length) {
      let sx = 0;
      let sy = 0;
      for (const h of sim.houses) { sx += h.x; sy += h.y; }
      const cx = sx / sim.houses.length;
      const cy = sy / sim.houses.length;
      return {
        pos: new Vector3(cx + 0.92, 0.68, -cy + 1.02),
        target: new Vector3(cx, 0.1, -cy),
      };
    }
    if (preset === 'profile' && sim && state && state.profile) {
      const a = state.profile.a;
      const b = state.profile.b;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      return {
        pos: new Vector3(mx + nx * 2.75, 0.72, -(my + ny * 2.75)),
        target: new Vector3(mx, 0.14, -my),
      };
    }
    const p = PRESETS[preset] || PRESETS.persp;
    return { pos: new Vector3(...p.pos), target: new Vector3(...p.target) };
  }

  function flyTo(preset, sim, state) {
    const r = resolve(preset, sim, state);
    anim = {
      fromPos: camera.position.clone(),
      toPos: r.pos,
      fromTgt: controls.target.clone(),
      toTgt: r.target,
      t0: performance.now(),
      dur: 650,
    };
  }

  function cancel() {
    anim = null;
  }

  function setOrbit(on) {
    controls.autoRotate = !!on;
    controls.autoRotateSpeed = 0.9;
  }

  function update() {
    if (!anim) return false;
    const k = Math.min(1, (performance.now() - anim.t0) / anim.dur);
    const e = easeInOutCubic(k);
    camera.position.lerpVectors(anim.fromPos, anim.toPos, e);
    controls.target.lerpVectors(anim.fromTgt, anim.toTgt, e);
    if (k >= 1) anim = null;
    return true;
  }

  return { flyTo, cancel, setOrbit, update, isAnimating: () => !!anim };
}

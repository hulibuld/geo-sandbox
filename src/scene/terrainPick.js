// src/scene/terrainPick.js —— 解析式地形拾取：沿射线步进 + 二分，比逐三角形求交快一个量级。
import { Raycaster, Vector2, Vector3 } from 'three';

export function createTerrainPicker(camera, canvas, getTerrain) {
  const raycaster = new Raycaster();
  const ndc = new Vector2();

  function pick(e) {
    const terrain = getTerrain();
    if (!terrain) return null;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const o = raycaster.ray.origin;
    const d = raycaster.ray.direction;
    let t0 = 0;
    let t1 = 60;
    for (const [p, v, lo, hi] of [[o.x, d.x, -1, 1], [o.y, d.y, 0, 4.5], [o.z, d.z, -1, 1]]) {
      if (Math.abs(v) < 1e-8) {
        if (p < lo || p > hi) return null;
        continue;
      }
      let a = (lo - p) / v;
      let b = (hi - p) / v;
      if (a > b) { const q = a; a = b; b = q; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
      if (t0 > t1) return null;
    }
    const hitAt = (t) => {
      const x = o.x + d.x * t;
      const y = o.y + d.y * t;
      const z = o.z + d.z * t;
      return { f: y - terrain.heightAtWorld(x, -z), pt: new Vector3(x, y, z) };
    };
    let prevT = t0;
    if (hitAt(t0).f <= 0) return { ...terrain.cellOfPoint(hitAt(t0).pt), point: hitAt(t0).pt };
    for (let s = 1; s <= 48; s++) {
      const t = t0 + ((t1 - t0) * s) / 48;
      const h = hitAt(t);
      if (h.f <= 0) {
        let lo = prevT;
        let hi = t;
        for (let q = 0; q < 14; q++) {
          const m = (lo + hi) / 2;
          if (hitAt(m).f > 0) lo = m; else hi = m;
        }
        const tt = (lo + hi) / 2;
        const res = hitAt(tt);
        return { ...terrain.cellOfPoint(res.pt), point: res.pt };
      }
      prevT = t;
    }
    return null;
  }

  return { pick };
}

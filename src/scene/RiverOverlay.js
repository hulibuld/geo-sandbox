// src/scene/RiverOverlay.js —— 河道水流：沿程变宽（源头细、汇流后宽）、源头渐隐、绕开民居、
// 侵蚀/暴雨动态加宽、双层水波法线、菲涅尔反射、岸边泡沫与浑浊度联动。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, DoubleSide, Color, Vector3,
} from 'three';
import { streamPower, channelPaths } from '../core/physics/terrain.core.js';
import { layoutCells } from './houseLayout.js';

export const RIVER_WIDTH_BASE = 0.014;
export const RIVER_WIDTH_FLOOD = 0.030;
export const HOUSE_CLEAR = 0.075; // 河道中线离民居的最小距离（世界单位）

export function riverSurge({ running = false, erodingPlay = false, erosionDepth = 0 } = {}) {
  const e = Math.max(0, Math.min(1, (Number(erosionDepth) || 0) / 10));
  return Math.max(0, Math.min(1, (running ? 0.72 : 0) + (erodingPlay ? 0.36 : 0) + e * 0.42));
}
export function riverWidth(surge) {
  const s = Math.max(0, Math.min(1, Number(surge) || 0));
  return RIVER_WIDTH_BASE + (RIVER_WIDTH_FLOOD - RIVER_WIDTH_BASE) * s;
}
export function riverMud({ surge = 0, storm = 0, erosionDepth = 0 } = {}) {
  const e = Math.max(0, Math.min(1, (Number(erosionDepth) || 0) / 12));
  return Math.max(0, Math.min(1, (Number(storm) || 0) * 0.85 + (Number(surge) || 0) * 0.35 + e * 0.55));
}

// widthFactor：按汇水格数给沿程宽度系数——上游细、汇流后变宽（宽度 ∝ 汇水面积^0.5）。
export function widthFactor(acc, maxAcc) {
  const m = maxAcc > 0 ? maxAcc : 1;
  return 0.35 + 0.65 * Math.sqrt(Math.max(1, acc) / m);
}
// sourceTaper：源头按点数渐入——0 处既细又透明，往下游渐粗渐显。
export function sourceTaper(s, taperN) {
  const k = Math.max(0, Math.min(1, s / Math.max(1, taperN)));
  return k * k * (3 - 2 * k);
}

// avoidHouses：把落在民居净空范围内的河道点推到净空圈上，整条河从房子同一侧绕过去。
// 推的方向取「离房子最近的点」处的法线，全路径共用这一个方向：沿程分量不变，点的先后顺序不会乱。
export function avoidHouses(points, houses) {
  const out = points.map((p) => [p[0], p[1]]);
  const n = out.length;
  const tangent = (s) => {
    const a = out[Math.max(0, s - 1)];
    const b = out[Math.min(n - 1, s + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    return [tx / l, ty / l];
  };
  for (let pass = 0; pass < 2; pass++) {
    for (const [hx, hy] of houses) {
      let best = -1;
      let bd = Infinity;
      for (let s = 0; s < n; s++) {
        const d = Math.hypot(out[s][0] - hx, out[s][1] - hy);
        if (d < bd) { bd = d; best = s; }
      }
      if (best < 0 || bd >= HOUSE_CLEAR - 1e-6) continue;
      const [tx, ty] = tangent(best);
      const side = (out[best][0] - hx) * -ty + (out[best][1] - hy) * tx;
      const sgn = side >= 0 ? 1 : -1;
      const nx = -ty * sgn;
      const ny = tx * sgn;
      for (let s = 0; s < n; s++) {
        const dx = out[s][0] - hx;
        const dy = out[s][1] - hy;
        const u = dx * tx + dy * ty;
        if (Math.abs(u) >= HOUSE_CLEAR) continue;
        const need = Math.sqrt(HOUSE_CLEAR * HOUSE_CLEAR - u * u);
        const v = dx * nx + dy * ny;
        if (v >= need || v <= -need) continue;
        out[s][0] += nx * (need - v);
        out[s][1] += ny * (need - v);
      }
    }
  }
  return out;
}

// smoothPath：端点不动、中间点按 0.25 / 0.5 / 0.25 加权平均反复迭代，消掉 D8 折角与避让民居留下的硬拐点。
export function smoothPath(points, passes = 4) {
  let prev = points.map((p) => [p[0], p[1]]);
  if (!(passes > 0) || prev.length < 3) return prev;
  for (let it = 0; it < passes; it++) {
    const next = prev.map((p) => [p[0], p[1]]);
    for (let i = 1; i < prev.length - 1; i++) {
      next[i][0] = 0.25 * prev[i - 1][0] + 0.5 * prev[i][0] + 0.25 * prev[i + 1][0];
      next[i][1] = 0.25 * prev[i - 1][1] + 0.5 * prev[i][1] + 0.25 * prev[i + 1][1];
    }
    prev = next;
  }
  return prev;
}
// densifyPath：向心 Catmull-Rom 样条在每对控制点之间插入 sub 个子点（首尾端点原样保留）。
export function densifyPath(points, sub = 3) {
  const n = points.length;
  if (n < 2) return points.map((p) => [p[0], p[1]]);
  const at = (i) => (i < 0 ? [2 * points[0][0] - points[1][0], 2 * points[0][1] - points[1][1]]
    : i >= n ? [2 * points[n - 1][0] - points[n - 2][0], 2 * points[n - 1][1] - points[n - 2][1]]
      : points[i]);
  const mix = (a, b, ta, tb, t) => {
    const k = (t - ta) / ((tb - ta) || 1e-6);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const out = [[points[0][0], points[0][1]]];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4;
    const t0 = 0, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 1; k <= sub; k++) {
      const t = t1 + ((t2 - t1) * k) / (sub + 1);
      const a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t);
      const b1 = mix(a1, a2, t0, t2, t), b2 = mix(a2, a3, t1, t3, t);
      out.push(mix(b1, b2, t1, t2, t));
    }
    out.push([points[i + 1][0], points[i + 1][1]]);
  }
  return out;
}
// 归一化弧长 → 汇水格数：加密后点数变多，按弧长比例在原 cells 之间线性插值取值。
function arcOf(pts) {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return out;
}
function accByArc(acc, cells, f) {
  const m = cells.length;
  if (!m) return 1;
  const x = Math.max(0, Math.min(1, f)) * (m - 1);
  const i0 = Math.floor(x), i1 = Math.min(m - 1, i0 + 1);
  return acc[cells[i0]] + (acc[cells[i1]] - acc[cells[i0]]) * (x - i0);
}

const VERT = `
attribute vec3 aPerp;
attribute float aSide;
attribute float aRise;
attribute float aW;
attribute float aFade;
uniform float uWidthBase;
uniform float uWidthFlood;
uniform float uSurge;
varying vec2 vUv;
varying vec3 vWorld;
varying float vFade;
void main(){
  vUv = uv;
  vFade = aFade;
  float w = mix(uWidthBase, uWidthFlood, clamp(uSurge, 0.0, 1.0)) * aW;
  vec3 p = position + aPerp * (aSide * w);
  p.y += aRise * w;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = `
uniform float uTime;
uniform float uMud;
uniform float uFlow;
uniform float uSurge;
uniform vec3 uClear;
uniform vec3 uMudCol;
uniform vec3 uSunDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
varying vec2 vUv;
varying vec3 vWorld;
varying float vFade;
void main(){
  float t = uTime * (0.8 + uFlow * 1.8);
  vec2 q = vec2(vUv.x, vUv.y * 18.0);
  vec2 w1 = vec2(sin(q.y * 6.0 - t * 2.4 + sin(q.x * 7.0)), cos(q.x * 5.0 + q.y * 2.0 + t * 1.1));
  vec2 w2 = vec2(sin(q.y * 13.0 + t * 3.6 + q.x * 9.0), cos(q.y * 9.0 - t * 2.8 + q.x * 4.0));
  vec2 bump = (w1 * 0.55 + w2 * 0.45) * (0.18 + uSurge * 0.22);
  vec3 n = normalize(vec3(bump.x, 1.0, bump.y));
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - clamp(dot(n, viewDir), 0.0, 1.0), 3.0);
  vec3 refl = reflect(-viewDir, n);
  float sunSpec = pow(max(dot(refl, normalize(uSunDir)), 0.0), 64.0);
  vec3 col = mix(uClear, uMudCol, clamp(uMud, 0.0, 1.0));
  col = mix(col * (0.55 + 0.45 * n.y), uSkyColor, fres * 0.55);
  col += uLightColor * sunSpec * 0.9;
  float edgeDist = min(vUv.x, 1.0 - vUv.x);
  float foamNoise = sin(vUv.y * 90.0 - uTime * (2.0 + uFlow * 2.5) + sin(vUv.x * 24.0)) * 0.5 + 0.5;
  float foam = (1.0 - smoothstep(0.02, 0.16, edgeDist)) * smoothstep(0.35, 0.85, foamNoise) * (0.35 + uFlow * 0.5 + uSurge * 0.35);
  col = mix(col, vec3(0.90, 0.94, 0.96), clamp(foam, 0.0, 0.85));
  float edge = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
  gl_FragColor = vec4(col, (0.80 + uSurge * 0.12) * edge * vFade);
}
`;

export function createRiverOverlay(scene) {
  const group = new Group();
  scene.add(group);
  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uMud: { value: 0 }, uFlow: { value: 0.3 }, uSurge: { value: 0 },
      uClear: { value: new Color('#2d89b5') }, uMudCol: { value: new Color('#856339') },
      uSunDir: { value: new Vector3(0.4, 0.8, 0.3).normalize() },
      uLightColor: { value: new Color('#fff4dc') },
      uSkyColor: { value: new Color('#bcd6e6') },
      uWidthBase: { value: RIVER_WIDTH_BASE }, uWidthFlood: { value: RIVER_WIDTH_FLOOD },
    },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
  });
  let sig = '';
  let meshes = [];
  let cachedPaths = [];
  let eroVer = -1;
  let eroDepth = 0;

  function erosionDepthOf(sim) {
    if (sim.version === eroVer) return eroDepth;
    eroVer = sim.version;
    const shown = sim.erosion && sim.erosion.shown;
    if (!shown) { eroDepth = 0; return 0; }
    let mx = 0;
    for (let k = 0; k < shown.length; k++) if (shown[k] > mx) mx = shown[k];
    eroDepth = mx;
    return eroDepth;
  }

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
    const paths = channelPaths(grid, sp, { maxPaths: 6, minBranchCells: 8, smooth: 4 });
    cachedPaths = paths;
    let maxAcc = 1;
    for (const path of paths) for (const c of path.cells) if (sp.acc[c] > maxAcc) maxAcc = sp.acc[c];
    const houses = layoutCells(grid, sim.houses.map((h) => h.k)).map((p) => [p.vx, p.vy]);
    for (const path of paths) {
      if (!path.points || path.points.length < 2) continue;
      const base = avoidHouses(path.points, houses);
      const pts = densifyPath(smoothPath(base, 4), 3);
      const cells = path.cells;
      const arc = arcOf(pts);
      const arcEnd = arc[arc.length - 1] || 1;
      const n = pts.length;
      const taperN = Math.max(3, Math.min(40, Math.round(n * 0.22)));
      const pos = new Float32Array(n * 2 * 3);
      const uv = new Float32Array(n * 2 * 2);
      const perp = new Float32Array(n * 2 * 3);
      const side = new Float32Array(n * 2);
      const rise = new Float32Array(n * 2);
      const aw = new Float32Array(n * 2);
      const fade = new Float32Array(n * 2);
      const idx = [];
      for (let s = 0; s < n; s++) {
        const p = pts[s];
        const pn = pts[Math.min(n - 1, s + 1)];
        const pp = pts[Math.max(0, s - 1)];
        const tx = pn[0] - pp[0];
        const ty = pn[1] - pp[1];
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const gy = terrain ? terrain.heightAtWorld(p[0], p[1]) : 0;
        const acc = accByArc(sp.acc, cells, arc[s] / arcEnd);
        const tp = sourceTaper(s, taperN);
        const wf = widthFactor(acc, maxAcc) * (0.15 + 0.85 * tp);
        for (let c = 0; c < 2; c++) {
          const sgn = c === 0 ? -1 : 1;
          const o = (s * 2 + c) * 3;
          pos[o] = p[0];
          pos[o + 1] = gy + 0.005;
          pos[o + 2] = -p[1];
          perp[o] = nx;
          perp[o + 1] = 0;
          perp[o + 2] = -ny;
          side[s * 2 + c] = sgn;
          const hEdge = terrain
            ? terrain.heightAtWorld(p[0] + nx * RIVER_WIDTH_FLOOD * sgn, p[1] + ny * RIVER_WIDTH_FLOOD * sgn)
            : gy;
          rise[s * 2 + c] = Math.max(-0.3, Math.min(0.3, (hEdge - gy) / RIVER_WIDTH_FLOOD));
          aw[s * 2 + c] = wf;
          fade[s * 2 + c] = tp;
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
      geo.setAttribute('aPerp', new BufferAttribute(perp, 3));
      geo.setAttribute('aSide', new BufferAttribute(side, 1));
      geo.setAttribute('aRise', new BufferAttribute(rise, 1));
      geo.setAttribute('aW', new BufferAttribute(aw, 1));
      geo.setAttribute('aFade', new BufferAttribute(fade, 1));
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
    if (sim.landformId === 'dune') {
      if (sig !== 'dune') { sig = 'dune'; clearMeshes(); cachedPaths = []; }
      group.visible = false;
      return;
    }
    const depth = erosionDepthOf(sim);
    const surge = riverSurge({ running: !!sim.running, erodingPlay: !!state.erodingPlay, erosionDepth: depth });
    const storm = sim.running ? 1 : 0;
    material.uniforms.uSurge.value = surge;
    material.uniforms.uMud.value = riverMud({ surge, storm, erosionDepth: depth });
    material.uniforms.uFlow.value = 0.25 + (sim.rain / 100) * 0.9 + storm * 0.6 + surge * 0.3;
    const sky = state._skyState;
    if (sky) {
      material.uniforms.uSunDir.value.set(sky.lightDir[0], sky.lightDir[1], sky.lightDir[2]);
      material.uniforms.uLightColor.value.setRGB(sky.lightRgb[0], sky.lightRgb[1], sky.lightRgb[2]);
      material.uniforms.uSkyColor.value.setRGB(sky.hemiSky[0], sky.hemiSky[1], sky.hemiSky[2]);
    }
    const houses = sim.houses.map((h) => h.k).join(',');
    const key = `${sim.grid.N}|${sim.seed}|${sim.landformId}|${sim.version}|${sim.ve}|${houses}`;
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

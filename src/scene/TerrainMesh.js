// src/scene/TerrainMesh.js —— 动态按 grid.N 构建地形网格、双三次细分平滑、高度更新、线框与射线笔刷拾取。
import {
  BufferGeometry,
  BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  ShadowMaterial,
  DoubleSide,
} from 'three';

export const HEIGHT_SCALE = 2.5 / 2000;
const XZ_HALF = 1;
const SKIRT_BOTTOM = -0.14;

// 高度换算唯一公式：固定 2.5 / 2000 只乘垂直夸大 ve，严禁再除以 metersPerUnit。
export function heightToY(h, datum, ve = 1.0) {
  return Math.max(0, (h - datum) * HEIGHT_SCALE * ve);
}
function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Catmull-Rom 一维插值并限制在邻域极值内，避免陡坎处过冲振铃。
function catmull(p0, p1, p2, p3, t) {
  const v = 0.5 * ((2 * p1) + (-p0 + p2) * t
    + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
    + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const lo = Math.min(p0, p1, p2, p3);
  const hi = Math.max(p0, p1, p2, p3);
  return v < lo ? lo : v > hi ? hi : v;
}
// 在逻辑栅格上双三次采样（格坐标为浮点）；整数格点直接返回原值。
function sampleGrid(data, N, fi, fj) {
  const i1 = Math.floor(fi);
  const j1 = Math.floor(fj);
  const ti = fi - i1;
  const tj = fj - j1;
  if (ti < 1e-6 && tj < 1e-6) return data[j1 * N + i1];
  const i0 = clampInt(i1 - 1, 0, N - 1);
  const ia = clampInt(i1, 0, N - 1);
  const ib = clampInt(i1 + 1, 0, N - 1);
  const i3 = clampInt(i1 + 2, 0, N - 1);
  const j0 = clampInt(j1 - 1, 0, N - 1);
  const ja = clampInt(j1, 0, N - 1);
  const jb = clampInt(j1 + 1, 0, N - 1);
  const j3 = clampInt(j1 + 2, 0, N - 1);
  const r0 = catmull(data[j0 * N + i0], data[j0 * N + ia], data[j0 * N + ib], data[j0 * N + i3], ti);
  const r1 = catmull(data[ja * N + i0], data[ja * N + ia], data[ja * N + ib], data[ja * N + i3], ti);
  const r2 = catmull(data[jb * N + i0], data[jb * N + ia], data[jb * N + ib], data[jb * N + i3], ti);
  const r3 = catmull(data[j3 * N + i0], data[j3 * N + ia], data[j3 * N + ib], data[j3 * N + i3], ti);
  return catmull(r0, r1, r2, r3, tj);
}
export function createTerrainMesh(grid, material, initVE = 1.0) {
  const N = grid.N;
  // 粗栅格（129）渲染时做 2 倍双三次细分，消除折线感；257 栅格保持原分辨率。
  const R = N <= 129 ? 2 * N - 1 : N;
  const topCount = R * R;
  const skirtCount = 8 * R;
  const total = topCount + skirtCount;
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const aMoisture = new Float32Array(total);
  const aHazard = new Float32Array(total);
  const aVeg = new Float32Array(total);
  const aOverlay = new Float32Array(total);
  const aDitch = new Float32Array(total);
  aVeg.fill(-1, topCount);
  const topIndexCount = 6 * (R - 1) * (R - 1);
  const indices = new Uint32Array(topIndexCount + 24 * (R - 1));
  const datum = grid.min;
  let ve = initVE;
  const skirtMap = new Int32Array(skirtCount).fill(-1);
  let idx = 0;
  const stepR = 2 / (R - 1);
  const scaleR = (N - 1) / (R - 1);
  const smoothBuf = new Float32Array(N * N);
  const tmpBuf = new Float32Array(N * N);

  // 仅用于渲染的高度平滑：8 遍可分离二项滤波，抹平台阶与尖峰；明渠格保持物理下切值。
  function buildRenderHeights(data, protect) {
    let src = data;
    for (let p = 0; p < 8; p++) {
      for (let j = 0; j < N; j++) {
        const row = j * N;
        for (let i = 0; i < N; i++) {
          const i0 = i > 0 ? i - 1 : 0;
          const i1 = i < N - 1 ? i + 1 : N - 1;
          tmpBuf[row + i] = (src[row + i0] + 2 * src[row + i] + src[row + i1]) * 0.25;
        }
      }
      for (let j = 0; j < N; j++) {
        const j0 = j > 0 ? j - 1 : 0;
        const j1 = j < N - 1 ? j + 1 : N - 1;
        for (let i = 0; i < N; i++) {
          smoothBuf[j * N + i] = (tmpBuf[j0 * N + i] + 2 * tmpBuf[j * N + i] + tmpBuf[j1 * N + i]) * 0.25;
        }
      }
      src = smoothBuf;
    }
    if (protect && protect.ditch && protect.ditchSide) {
      for (let k = 0; k < N * N; k++) {
        if (protect.ditch[k] || protect.ditchSide[k]) smoothBuf[k] = data[k];
      }
    }
  }
  buildRenderHeights(grid.data);
  for (let rj = 0; rj < R; rj++) {
    const fj = rj * scaleR;
    const z = -(-XZ_HALF + rj * stepR);
    for (let ri = 0; ri < R; ri++) {
      const k = rj * R + ri;
      const h = R === N ? smoothBuf[rj * N + ri] : sampleGrid(smoothBuf, N, ri * scaleR, fj);
      positions[k * 3] = -XZ_HALF + ri * stepR;
      positions[k * 3 + 1] = heightToY(h, datum, ve);
      positions[k * 3 + 2] = z;
    }
  }
  for (let j = 0; j < R - 1; j++) {
    for (let i = 0; i < R - 1; i++) {
      const a = j * R + i;
      const b = a + 1;
      const c = a + R;
      const d = c + 1;
      indices[idx++] = a; indices[idx++] = b; indices[idx++] = c;
      indices[idx++] = b; indices[idx++] = d; indices[idx++] = c;
    }
  }
  const sides = [
    { edge: (t) => t, n: [0, 0, 1] },
    { edge: (t) => (R - 1) * R + t, n: [0, 0, -1] },
    { edge: (t) => t * R, n: [-1, 0, 0] },
    { edge: (t) => t * R + R - 1, n: [1, 0, 0] },
  ];
  let sv = topCount;
  for (const side of sides) {
    const base = sv;
    for (let t = 0; t < R; t++) {
      const k = side.edge(t);
      const x = positions[k * 3];
      const y = positions[k * 3 + 1];
      const z = positions[k * 3 + 2];
      for (let b = 0; b < 2; b++) {
        const v = base + t * 2 + b;
        positions[v * 3] = x;
        positions[v * 3 + 1] = b === 0 ? y : SKIRT_BOTTOM;
        positions[v * 3 + 2] = z;
        normals[v * 3] = side.n[0];
        normals[v * 3 + 1] = side.n[1];
        normals[v * 3 + 2] = side.n[2];
        skirtMap[v - topCount] = b === 0 ? k : -1;
      }
    }
    for (let t = 0; t < R - 1; t++) {
      const t0 = base + t * 2;
      const b0 = t0 + 1;
      const t1 = t0 + 2;
      const b1 = t0 + 3;
      indices[idx++] = t0; indices[idx++] = b0; indices[idx++] = t1;
      indices[idx++] = t1; indices[idx++] = b0; indices[idx++] = b1;
    }
    sv += R * 2;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('aMoisture', new BufferAttribute(aMoisture, 1));
  geometry.setAttribute('aHazard', new BufferAttribute(aHazard, 1));
  geometry.setAttribute('aVeg', new BufferAttribute(aVeg, 1));
  geometry.setAttribute('aOverlay', new BufferAttribute(aOverlay, 1));
  geometry.setAttribute('aDitch', new BufferAttribute(aDitch, 1));
  geometry.setIndex(new BufferAttribute(indices, 1));
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const shadowMat = new ShadowMaterial({ opacity: 0.26, side: DoubleSide });
  shadowMat.polygonOffset = true;
  shadowMat.polygonOffsetFactor = -1;
  const shadow = new Mesh(geometry, shadowMat);
  shadow.receiveShadow = true;
  shadow.renderOrder = 1;
  shadow.frustumCulled = false;
  mesh.add(shadow);

  // 线框：按逻辑栅格 N 单独建线，避免细分后网格线过密。
  const wirePositions = new Float32Array(N * N * 3);
  const wireIndices = new Uint32Array(6 * (N - 1) * (N - 1));
  let widx = 0;
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      const b = a + 1;
      const c = a + N;
      const d = c + 1;
      wireIndices[widx++] = a; wireIndices[widx++] = c; wireIndices[widx++] = b;
      wireIndices[widx++] = b; wireIndices[widx++] = c; wireIndices[widx++] = d;
    }
  }
  const wireGeo = new BufferGeometry();
  wireGeo.setAttribute('position', new BufferAttribute(wirePositions, 3));
  wireGeo.setIndex(new BufferAttribute(wireIndices, 1));
  const wireMat = new MeshBasicMaterial({
    color: 0x1b232b, wireframe: true, transparent: true, opacity: 0.32, depthWrite: false,
  });
  const wire = new Mesh(wireGeo, wireMat);
  wire.frustumCulled = false;
  wire.visible = false;
  wire.renderOrder = 2;
  mesh.add(wire);

  function fillWire() {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        const w = k * 3;
        wirePositions[w] = -XZ_HALF + i * (2 / (N - 1));
        wirePositions[w + 1] = heightToY(smoothBuf[k], datum, ve);
        wirePositions[w + 2] = -(-XZ_HALF + j * (2 / (N - 1)));
      }
    }
    wireGeo.attributes.position.needsUpdate = true;
  }

  function refreshNormals() {
    for (let rj = 0; rj < R; rj++) {
      const j0 = rj > 0 ? rj - 1 : 0;
      const j1 = rj < R - 1 ? rj + 1 : R - 1;
      for (let ri = 0; ri < R; ri++) {
        const i0 = ri > 0 ? ri - 1 : 0;
        const i1 = ri < R - 1 ? ri + 1 : R - 1;
        const k = rj * R + ri;
        const dzdx = (positions[(rj * R + i1) * 3 + 1] - positions[(rj * R + i0) * 3 + 1])
          / ((i1 - i0) * stepR);
        const dzdy = (positions[(j1 * R + ri) * 3 + 1] - positions[(j0 * R + ri) * 3 + 1])
          / ((j1 - j0) * stepR);
        const len = Math.hypot(dzdx, 1, dzdy) || 1;
        normals[k * 3] = -dzdx / len;
        normals[k * 3 + 1] = 1 / len;
        normals[k * 3 + 2] = dzdy / len;
      }
    }
    geometry.attributes.normal.needsUpdate = true;
  }
  function refreshTopHeights() {
    for (let rj = 0; rj < R; rj++) {
      if (R === N) {
        for (let ri = 0; ri < R; ri++) {
          positions[(rj * R + ri) * 3 + 1] = heightToY(smoothBuf[rj * N + ri], datum, ve);
        }
      } else {
        const fj = rj * scaleR;
        for (let ri = 0; ri < R; ri++) {
          const h = sampleGrid(smoothBuf, N, ri * scaleR, fj);
          positions[(rj * R + ri) * 3 + 1] = heightToY(h, datum, ve);
        }
      }
    }
  }
  function refreshSkirtHeights() {
    for (let s = 0; s < skirtCount; s++) {
      const k = skirtMap[s];
      if (k >= 0) positions[(topCount + s) * 3 + 1] = positions[k * 3 + 1];
    }
  }
  function refreshGridHeights(data, nextVE, protect) {
    if (nextVE != null) ve = nextVE;
    buildRenderHeights(data, protect);
    refreshTopHeights();
    refreshSkirtHeights();
    geometry.attributes.position.needsUpdate = true;
    refreshNormals();
    fillWire();
  }
  function resampleTo(src, dst) {
    if (R === N) {
      dst.set(src.subarray ? src.subarray(0, topCount) : src);
      return;
    }
    for (let rj = 0; rj < R; rj++) {
      const fj = rj * scaleR;
      const j0 = Math.min(N - 2, Math.floor(fj));
      const wy = fj - j0;
      const row0 = j0 * N;
      const row1 = row0 + N;
      const out = rj * R;
      for (let ri = 0; ri < R; ri++) {
        const fi = ri * scaleR;
        const i0 = Math.min(N - 2, Math.floor(fi));
        const wx = fi - i0;
        const a = src[row0 + i0] + (src[row0 + i0 + 1] - src[row0 + i0]) * wx;
        const b = src[row1 + i0] + (src[row1 + i0 + 1] - src[row1 + i0]) * wx;
        dst[out + ri] = a + (b - a) * wy;
      }
    }
  }
  function updateHeights(data, nextVE, protect) { refreshGridHeights(data, nextVE, protect); }
  function updateAttributes(attrs) {
    const { moisture, hazard, veg, overlay, ditch } = attrs;
    if (moisture) resampleTo(moisture, aMoisture);
    if (hazard) resampleTo(hazard, aHazard);
    if (veg) resampleTo(veg, aVeg);
    if (overlay) resampleTo(overlay, aOverlay);
    if (ditch) resampleTo(ditch, aDitch);
    for (const key of ['aMoisture', 'aHazard', 'aVeg', 'aOverlay', 'aDitch']) {
      geometry.attributes[key].needsUpdate = true;
    }
  }
  function setWireframe(on) { wire.visible = !!on; }
  function setSkirtVisible(on) {
    geometry.setDrawRange(0, on ? Infinity : topIndexCount);
  }

  function normalAt(k, out) {
    const ri = Math.min(R - 1, Math.round((k % N) / scaleR));
    const rj = Math.min(R - 1, Math.round(((k / N) | 0) / scaleR));
    const p = (rj * R + ri) * 3;
    out[0] = normals[p];
    out[1] = normals[p + 1];
    out[2] = normals[p + 2];
  }

  function heightAtCell(k) {
    // 渲染高度：双三次细分后的顶点高度（R 顶点 = 逻辑格 / scaleR）
    const ri = Math.min(R - 1, Math.round((k % N) / scaleR));
    const rj = Math.min(R - 1, Math.round(((k / N) | 0) / scaleR));
    return positions[(rj * R + ri) * 3 + 1];
  }

  function cellOfPoint(point) {
    const i = Math.round(((point.x + XZ_HALF) / (2 * XZ_HALF)) * (N - 1));
    const wy = -point.z;
    const j = Math.round(((wy + XZ_HALF) / (2 * XZ_HALF)) * (N - 1));
    const ci = Math.max(0, Math.min(N - 1, i));
    const cj = Math.max(0, Math.min(N - 1, j));
    return { k: cj * N + ci, i: ci, j: cj };
  }

  function dispose() {
    shadowMat.dispose();
    wireGeo.dispose();
    wireMat.dispose();
    geometry.dispose();
  }

  refreshGridHeights(grid.data, ve);
  return {
    mesh, geometry, N, R, datum, updateHeights, updateAttributes,
    setWireframe, setSkirtVisible, normalAt, heightAtCell, cellOfPoint, dispose,
  };
}

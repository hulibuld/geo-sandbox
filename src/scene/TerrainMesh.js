// src/scene/TerrainMesh.js —— 动态按 grid.N 构建地形网格、双三次细分平滑、高度更新、线框与射线笔刷拾取。
import {
  BufferGeometry,
  BufferAttribute,
  Mesh,
  LineSegments,
  LineBasicMaterial,
  ShadowMaterial,
  DoubleSide,
} from 'three';
import { sampleGrid, smoothHeights } from './terrainSmooth.js';

export const HEIGHT_SCALE = 2.5 / 2000;
const XZ_HALF = 1;
const SKIRT_BOTTOM = -0.14;

// 高度换算唯一公式：固定 2.5 / 2000 只乘垂直夸大 ve，严禁再除以 metersPerUnit。
export function heightToY(h, datum, ve = 1.0) {
  return Math.max(0, (h - datum) * HEIGHT_SCALE * ve);
}
export function createTerrainMesh(grid, material, initVE = 1.0, opts = {}) {
  const N = grid.N;
  const passes = opts.smoothPasses || 8;
  // 粗栅格（129）渲染时做 2 倍双三次细分，消除折线感；257 栅格保持原分辨率。
  const R = N <= 129 ? 2 * N - 1 : N;
  const topCount = R * R;
  const skirtCount = 8 * R;
  const total = topCount + skirtCount;
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const aMoisture = new Float32Array(total);
  const aErode = new Float32Array(total);
  const aRealH = new Float32Array(total);
  const aVeg = new Float32Array(total);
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

  // 仅用于渲染的高度平滑：可分离二项滤波，抹平台阶与尖峰；明渠格保持物理下切值。
  function buildRenderHeights(data, protect) {
    smoothHeights(data, N, passes, protect, smoothBuf, tmpBuf);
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
  geometry.setAttribute('aErode', new BufferAttribute(aErode, 1));
  geometry.setAttribute('aRealH', new BufferAttribute(aRealH, 1));
  geometry.setAttribute('aVeg', new BufferAttribute(aVeg, 1));
  geometry.setAttribute('aDitch', new BufferAttribute(aDitch, 1));
  geometry.setIndex(new BufferAttribute(indices, 1));
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const shadowMat = new ShadowMaterial({ opacity: 0.26, side: DoubleSide });
  shadowMat.polygonOffset = true;
  shadowMat.polygonOffsetFactor = -1;
  const shadow = new Mesh(geometry, shadowMat);
  shadow.receiveShadow = true;
  shadow.renderOrder = 1;
  shadow.frustumCulled = false;
  mesh.add(shadow);

  // 稀疏清晰经纬线框：步长 4 格，只建网格线，不糊成黑团。
  const W_STEP = 4;
  const wireSegs = [];
  for (let j = 0; j < N; j += W_STEP) {
    for (let i = 0; i < N - 1; i++) wireSegs.push(j * N + i, j * N + i + 1);
  }
  for (let i = 0; i < N; i += W_STEP) {
    for (let j = 0; j < N - 1; j++) wireSegs.push(j * N + i, (j + 1) * N + i);
  }
  const wirePositions = new Float32Array(wireSegs.length * 3);
  const wireGeo = new BufferGeometry();
  wireGeo.setAttribute('position', new BufferAttribute(wirePositions, 3));
  const wireMat = new LineBasicMaterial({
    color: 0x2b4452, transparent: true, opacity: 0.55, depthWrite: false,
  });
  const wire = new LineSegments(wireGeo, wireMat);
  wire.frustumCulled = false;
  wire.visible = false;
  wire.renderOrder = 2;
  mesh.add(wire);

  function fillWire() {
    const stepW = 2 / (N - 1);
    for (let s = 0; s < wireSegs.length; s++) {
      const k = wireSegs[s];
      const i = k % N;
      const j = (k / N) | 0;
      const w = s * 3;
      wirePositions[w] = -XZ_HALF + i * stepW;
      wirePositions[w + 1] = heightToY(smoothBuf[k], datum, ve);
      wirePositions[w + 2] = -(-XZ_HALF + j * stepW);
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
    resampleTo(data, aRealH);
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aRealH.needsUpdate = true;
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
    const { moisture, veg, erode, ditch } = attrs;
    if (moisture) resampleTo(moisture, aMoisture);
    if (veg) resampleTo(veg, aVeg);
    if (erode) resampleTo(erode, aErode);
    if (ditch) resampleTo(ditch, aDitch);
    for (const key of ['aMoisture', 'aVeg', 'aErode', 'aDitch']) {
      geometry.attributes[key].needsUpdate = true;
    }
  }
  function setWireframe(on) { wire.visible = !!on; }
  function setWireColor(hex) { wireMat.color.set(hex); }
  function setSolidVisible(on) {
    material.visible = !!on;
    shadow.visible = !!on;
  }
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

  // heightAtWorld：世界坐标 (x, y_world) 处的渲染高度，供贴地线、杆件与拾取统一使用。
  function heightAtWorld(x, y) {
    const fi = Math.max(0, Math.min(N - 1, ((x + XZ_HALF) / (2 * XZ_HALF)) * (N - 1)));
    const fj = Math.max(0, Math.min(N - 1, ((y + XZ_HALF) / (2 * XZ_HALF)) * (N - 1)));
    return heightToY(sampleGrid(smoothBuf, N, fi, fj), datum, ve);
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
    setWireframe, setWireColor, setSolidVisible, setSkirtVisible,
    normalAt, heightAtCell, heightAtWorld, cellOfPoint, dispose,
  };
}

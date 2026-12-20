// src/scene/TerrainMesh.js —— 动态按 grid.N 构建地形网格、高度更新与射线笔刷拾取。
import { BufferGeometry, BufferAttribute, Mesh, ShadowMaterial, DoubleSide } from 'three';

export const HEIGHT_SCALE = 2.5 / 2000;
const XZ_HALF = 1;

export function heightToY(h, datum) {
  return Math.max(0, (h - datum) * HEIGHT_SCALE);
}

function cellXZ(grid, i, j) {
  const [wx, wy] = grid.toWorld(i, j);
  return [wx, -wy];
}

function computeNormal(grid, data, i, j, out) {
  const N = grid.N;
  const i0 = i > 0 ? i - 1 : 0;
  const i1 = i < N - 1 ? i + 1 : N - 1;
  const j0 = j > 0 ? j - 1 : 0;
  const j1 = j < N - 1 ? j + 1 : N - 1;
  const dzdx = (data[j * N + i1] - data[j * N + i0]) / ((i1 - i0) * grid.cellM);
  const dzdy = (data[j1 * N + i] - data[j0 * N + i]) / ((j1 - j0) * grid.cellM);
  const nx = -dzdx;
  const ny = 1;
  const nz = dzdy;
  const len = Math.hypot(nx, ny, nz) || 1;
  out[0] = nx / len;
  out[1] = ny / len;
  out[2] = nz / len;
}

export function createTerrainMesh(grid, material) {
  const N = grid.N;
  const topCount = N * N;
  const skirtCount = 8 * N;
  const total = topCount + skirtCount;
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const aMoisture = new Float32Array(total);
  const aHazard = new Float32Array(total);
  const aVeg = new Float32Array(total);
  const aOverlay = new Float32Array(total);
  aVeg.fill(-1, topCount);
  const indices = new Uint32Array(6 * (N - 1) * (N - 1) + 24 * (N - 1));
  const datum = grid.min;
  const skirtMap = new Int32Array(skirtCount).fill(-1);
  let idx = 0;

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      const [x, z] = cellXZ(grid, i, j);
      positions[k * 3] = x;
      positions[k * 3 + 1] = heightToY(grid.data[k], datum);
      positions[k * 3 + 2] = z;
    }
  }
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      const b = a + 1;
      const c = a + N;
      const d = c + 1;
      indices[idx++] = a;
      indices[idx++] = c;
      indices[idx++] = b;
      indices[idx++] = b;
      indices[idx++] = c;
      indices[idx++] = d;
    }
  }

  const sides = [
    { edge: (t) => [t, 0], n: [0, 0, 1] },
    { edge: (t) => [t, N - 1], n: [0, 0, -1] },
    { edge: (t) => [0, t], n: [-1, 0, 0] },
    { edge: (t) => [N - 1, t], n: [1, 0, 0] },
  ];
  let sv = topCount;
  for (const side of sides) {
    const base = sv;
    for (let t = 0; t < N; t++) {
      const [i, j] = side.edge(t);
      const k = j * N + i;
      const [x, z] = cellXZ(grid, i, j);
      for (let b = 0; b < 2; b++) {
        const v = base + t * 2 + b;
        positions[v * 3] = x;
        positions[v * 3 + 1] = b === 0 ? heightToY(grid.data[k], datum) : 0;
        positions[v * 3 + 2] = z;
        normals[v * 3] = side.n[0];
        normals[v * 3 + 1] = side.n[1];
        normals[v * 3 + 2] = side.n[2];
        skirtMap[v - topCount] = b === 0 ? k : -1;
      }
    }
    for (let t = 0; t < N - 1; t++) {
      const t0 = base + t * 2;
      const b0 = t0 + 1;
      const t1 = t0 + 2;
      const b1 = t0 + 3;
      indices[idx++] = t0;
      indices[idx++] = b0;
      indices[idx++] = t1;
      indices[idx++] = t1;
      indices[idx++] = b0;
      indices[idx++] = b1;
    }
    sv += N * 2;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('aMoisture', new BufferAttribute(aMoisture, 1));
  geometry.setAttribute('aHazard', new BufferAttribute(aHazard, 1));
  geometry.setAttribute('aVeg', new BufferAttribute(aVeg, 1));
  geometry.setAttribute('aOverlay', new BufferAttribute(aOverlay, 1));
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

  function refreshNormals(data) {
    const out = [0, 0, 0];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        computeNormal(grid, data, i, j, out);
        normals[k * 3] = out[0];
        normals[k * 3 + 1] = out[1];
        normals[k * 3 + 2] = out[2];
      }
    }
    geometry.attributes.normal.needsUpdate = true;
  }
  refreshNormals(grid.data);

  function updateHeights(data) {
    for (let k = 0; k < topCount; k++) positions[k * 3 + 1] = heightToY(data[k], datum);
    for (let s = 0; s < skirtCount; s++) {
      const k = skirtMap[s];
      if (k < 0) continue;
      positions[(topCount + s) * 3 + 1] = heightToY(data[k], datum);
    }
    geometry.attributes.position.needsUpdate = true;
    refreshNormals(data);
  }

  function updateAttributes(attrs) {
    const { moisture, hazard, veg, overlay } = attrs;
    if (moisture) aMoisture.set(moisture.subarray ? moisture.subarray(0, topCount) : moisture);
    if (hazard) aHazard.set(hazard.subarray ? hazard.subarray(0, topCount) : hazard);
    if (veg) aVeg.set(veg.subarray ? veg.subarray(0, topCount) : veg);
    if (overlay) aOverlay.set(overlay.subarray ? overlay.subarray(0, topCount) : overlay);
    geometry.attributes.aMoisture.needsUpdate = true;
    geometry.attributes.aHazard.needsUpdate = true;
    geometry.attributes.aVeg.needsUpdate = true;
    geometry.attributes.aOverlay.needsUpdate = true;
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
    geometry.dispose();
  }

  return { mesh, geometry, N, datum, updateHeights, updateAttributes, cellOfPoint, dispose };
}

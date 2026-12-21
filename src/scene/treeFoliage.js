// src/scene/treeFoliage.js —— 树冠几何：分层针叶（每层带随机缺口与下垂枝尖）与球簇阔叶（平滑法线 + 明暗顶点色）。
import { BufferGeometry, BufferAttribute, IcosahedronGeometry } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const hash01 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function merge(list) {
  const merged = mergeGeometries(list, false);
  for (const g of list) g.dispose();
  merged.computeBoundingSphere();
  return merged;
}

// blob：焊接顶点后的二十面体球，沿径向加噪位移再算平滑法线——远看是圆润树冠而不是折面。
function blob(radius, detail, seed, sx = 1, sy = 1, sz = 1) {
  let g = new IcosahedronGeometry(radius, detail);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 1 + (hash01(x * 37 + y * 53 + z * 29 + seed) - 0.5) * 0.3;
    pos.setXYZ(i, x * k * sx, y * k * sy, z * k * sz);
  }
  g.computeVertexNormals();
  return g;
}

// tier：针叶树的一层枝叶——顶点 + 内圈 + 外圈裙边；外圈每隔一点伸出一个下垂的枝尖，轮廓不再是规则圆锥。
function tier(radius, height, y0, segs, droop, phase) {
  const ax = Math.sin(phase) * radius * 0.1;
  const az = Math.cos(phase * 1.3) * radius * 0.1;
  const pos = [ax, y0 + height, az];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = radius * 0.42 * (0.9 + 0.2 * hash01(i * 3.3 + phase));
    pos.push(ax + Math.cos(a) * r, y0 + height * 0.42, az + Math.sin(a) * r);
  }
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const tip = i % 2 === 0;
    const r = radius * (tip ? 1.08 : 0.74) * (0.86 + 0.28 * hash01(i * 5.1 + phase * 2));
    pos.push(ax + Math.cos(a) * r, y0 - droop * height * (tip ? 1 : 0.25), az + Math.sin(a) * r);
  }
  const idx = [];
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % segs;
    const o0 = 1 + segs + i;
    const o1 = 1 + segs + j;
    idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, o1, 1 + i, o1, o0);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// shade：自下而上由暗到亮的顶点色，叠加逐顶点噪声；越靠近树干越暗，模拟树冠内部的遮蔽。
function shade(geo, dark, light, noiseAmp, coreR) {
  const pos = geo.attributes.position;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const span = Math.max(1e-4, maxY - minY);
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, (y - minY) / span));
    const n = (hash01(x * 37 + y * 53 + z * 29) - 0.5) * noiseAmp;
    const core = 0.8 + 0.2 * Math.min(1, Math.hypot(x, z) / coreR);
    const v = (dark + (light - dark) * t + n) * core;
    col[i * 3] = v * (0.92 + 0.1 * t);
    col[i * 3 + 1] = v;
    col[i * 3 + 2] = v * (1.04 - 0.1 * t);
  }
  geo.setAttribute('color', new BufferAttribute(col, 3));
  return geo;
}

// 树冠几何带精细度参数：detail = 1 是精细建模，detail = 0 是简化建模。
// 两档的树冠轮廓、层数、球簇位置完全一样，只改分段数与球体细分——画质档只影响建模精细度。
export function buildConiferFoliage(detail = 1) {
  const list = [];
  const tiers = [
    [0.082, 0.060, 0.046, 14, 0.30, 0.3],
    [0.074, 0.058, 0.078, 14, 0.32, 1.4],
    [0.064, 0.056, 0.110, 13, 0.34, 2.5],
    [0.053, 0.052, 0.141, 12, 0.36, 3.6],
    [0.042, 0.048, 0.170, 11, 0.38, 4.7],
    [0.030, 0.044, 0.197, 10, 0.40, 5.8],
    [0.019, 0.040, 0.222, 8, 0.42, 0.9],
  ];
  for (const [r, h, y, segs, droop, ph] of tiers) {
    list.push(tier(r, h, y, detail > 0 ? segs : Math.max(6, Math.round(segs * 0.6)), droop, ph));
  }
  for (let n = 0; n < 10; n++) {
    const a = n * 2.39996;
    const f = n / 10;
    const rr = 0.066 * (1 - f * 0.7) * (0.8 + 0.3 * hash01(n * 5 + 3));
    const g = blob(0.011 + 0.005 * hash01(n * 3), detail > 0 ? 1 : 0, n * 7.7, 1.0, 0.8, 1.0);
    g.translate(Math.cos(a) * rr, 0.06 + f * 0.15, Math.sin(a) * rr);
    list.push(g);
  }
  return shade(merge(list), 0.5, 1.12, 0.07, 0.05);
}

export function buildBroadleafFoliage(detail = 1) {
  const list = [];
  const cy = 0.14;
  const parts = [[0, 0, 0, 0.056, 2]];
  for (let n = 0; n < 8; n++) {
    const a = n * 2.39996 + 0.4;
    const ring = 0.036 + 0.012 * hash01(n * 7);
    parts.push([
      Math.cos(a) * ring, -0.014 + 0.04 * hash01(n * 11 + 5), Math.sin(a) * ring,
      0.034 + 0.012 * hash01(n * 13 + 2), n < 3 ? 2 : 1,
    ]);
  }
  for (let n = 0; n < 4; n++) {
    const a = n * 1.7 + 1.1;
    parts.push([
      Math.cos(a) * 0.022, 0.036 + 0.014 * hash01(n * 17), Math.sin(a) * 0.022,
      0.028 + 0.008 * hash01(n * 19), 1,
    ]);
  }
  parts.forEach(([x, y, z, rad, sub], n) => {
    const g = blob(
      rad, detail > 0 ? sub : Math.max(0, sub - 1), n * 13.3,
      1.0 + 0.2 * hash01(n * 3), 0.84 + 0.16 * hash01(n * 5), 1.0 + 0.2 * hash01(n * 9),
    );
    g.rotateY(n * 1.7);
    g.translate(x, cy + y, z);
    list.push(g);
  });
  return shade(merge(list), 0.48, 1.1, 0.06, 0.05);
}

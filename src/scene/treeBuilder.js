// src/scene/treeBuilder.js —— 程序化树木：分段弯曲分叉枝干 + 针叶松锯齿枝层 + 阔叶林球簇树冠 + 风摆着色器。
import { BufferGeometry, BufferAttribute, CylinderGeometry, IcosahedronGeometry, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const hash01 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function clean(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function mergeList(list) {
  const cleaned = list.map(clean);
  const merged = mergeGeometries(cleaned, false);
  for (const c of cleaned) c.dispose();
  merged.computeBoundingSphere();
  return merged;
}

function applyGradient(geo, dark, light, noiseAmp) {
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
    const v = dark + (light - dark) * t + n;
    col[i * 3] = v * (0.94 + 0.08 * t);
    col[i * 3 + 1] = v;
    col[i * 3 + 2] = v * (1.06 - 0.08 * t);
  }
  geo.setAttribute('color', new BufferAttribute(col, 3));
  return geo;
}

function buildTrunk({ height, baseR, topR, bend, branches, seed }) {
  const list = [];
  const segs = 5; const segH = height / segs;
  for (let s = 0; s < segs; s++) {
    const r0 = baseR + (topR - baseR) * (s / segs);
    const r1 = baseR + (topR - baseR) * ((s + 1) / segs);
    const g = new CylinderGeometry(r1, r0, segH, 5, 1);
    g.translate(0, segH * 0.5, 0);
    const t = (s + 0.5) / segs;
    g.applyMatrix4(new Matrix4().makeTranslation(bend * t * t, s * segH, 0));
    list.push(g);
  }
  for (let b = 0; b < branches; b++) {
    const t = 0.26 + 0.58 * (b / Math.max(1, branches - 1));
    const len = height * (0.34 - 0.16 * t) * (0.85 + 0.3 * hash01(seed + b * 7));
    const tilt = 0.62 + 0.26 * hash01(seed + b * 13);
    const az = b * 2.39996 + seed * 0.7;
    const g = new CylinderGeometry(topR * 0.45, baseR * 0.62, len, 4, 1);
    g.translate(0, len * 0.5, 0);
    const m = new Matrix4().makeRotationY(az).multiply(new Matrix4().makeRotationX(tilt));
    m.setPosition(bend * t * t, height * t, 0);
    g.applyMatrix4(m);
    list.push(g);
  }
  return mergeList(list);
}

function jaggedLayer(radius, height, y0, segs, droop, phase) {
  const ax = Math.sin(phase) * radius * 0.12;
  const az = Math.cos(phase * 1.3) * radius * 0.12;
  const apex = [ax, y0 + height, az];
  const pos = [];
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const r0 = radius * (i % 2 === 0 ? 1.0 : 0.68) * (0.9 + 0.2 * Math.sin(i * 1.7 + phase));
    const r1 = radius * ((i + 1) % 2 === 0 ? 1.0 : 0.68) * (0.9 + 0.2 * Math.sin((i + 1) * 1.7 + phase));
    const d0 = i % 2 === 0 ? 0 : droop * height;
    const d1 = (i + 1) % 2 === 0 ? 0 : droop * height;
    const p0 = [ax + Math.cos(a0) * r0, y0 - d0, az + Math.sin(a0) * r0];
    const p1 = [ax + Math.cos(a1) * r1, y0 - d1, az + Math.sin(a1) * r1];
    pos.push(...apex, ...p1, ...p0);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

function buildConiferFoliage() {
  const list = [];
  const layers = [
    [0.078, 0.062, 0.052, 11, 0.34, 0.3],
    [0.068, 0.060, 0.088, 10, 0.36, 1.4],
    [0.055, 0.056, 0.122, 9, 0.38, 2.5],
    [0.041, 0.050, 0.154, 8, 0.40, 3.6],
    [0.028, 0.046, 0.186, 7, 0.42, 4.7],
  ];
  for (const [r, h, y, segs, droop, ph] of layers) list.push(jaggedLayer(r, h, y, segs, droop, ph));
  for (let n = 0; n < 14; n++) {
    const a = n * 2.39996;
    const y = 0.07 + (n / 14) * 0.135;
    const rr = 0.062 * (1 - (n / 14) * 0.72) * (0.8 + 0.3 * hash01(n * 5 + 3));
    const g = new IcosahedronGeometry(0.01 + 0.004 * hash01(n * 3), 0);
    g.scale(1.0, 1.25, 1.0);
    g.translate(Math.cos(a) * rr, y + 0.012, Math.sin(a) * rr);
    list.push(g);
  }
  return applyGradient(mergeList(list), 0.52, 1.1, 0.06);
}

function buildBroadleafFoliage() {
  const list = [];
  const cy = 0.138;
  for (let n = 0; n < 9; n++) {
    const a = n * 2.39996 + 0.4;
    const ring = n === 0 ? 0 : 0.038 + 0.012 * hash01(n * 7);
    const yy = cy + (n === 0 ? 0.034 : -0.012 + 0.05 * hash01(n * 11 + 5));
    const rad = n === 0 ? 0.052 : 0.032 + 0.016 * hash01(n * 13 + 2);
    const g = new IcosahedronGeometry(rad, 1);
    g.scale(1.0 + 0.25 * hash01(n * 3), 0.82 + 0.2 * hash01(n * 5), 1.0 + 0.2 * hash01(n * 9));
    g.rotateY(a * 1.7);
    g.rotateZ((hash01(n * 17) - 0.5) * 0.7);
    g.translate(Math.cos(a) * ring, yy, Math.sin(a) * ring);
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i);
      const y = pa.getY(i);
      const z = pa.getZ(i);
      const j = 1 + (hash01(x * 41 + y * 23 + z * 17 + n * 19) - 0.5) * 0.16;
      pa.setXYZ(i, x * j, y * j, z * j);
    }
    list.push(g);
  }
  return applyGradient(mergeList(list), 0.5, 1.08, 0.05);
}

export function buildTreeGeometries() {
  return {
    broadleaf: {
      trunk: buildTrunk({ height: 0.15, baseR: 0.012, topR: 0.006, bend: 0.016, branches: 4, seed: 2.1 }).scale(0.72, 0.72, 0.72),
      foliage: buildBroadleafFoliage().scale(0.72, 0.72, 0.72),
    },
    conifer: {
      trunk: buildTrunk({ height: 0.2, baseR: 0.011, topR: 0.0045, bend: 0.01, branches: 5, seed: 5.3 }).scale(0.72, 0.72, 0.72),
      foliage: buildConiferFoliage().scale(0.72, 0.72, 0.72),
    },
  };
}

export function createTreeWindUniforms() {
  return { uTime: { value: 0 }, uWindSpeed: { value: 6 } };
}

// applyWindSway：叶簇顶点随 uTime 与 uWindSpeed 横向摆动，树根不动、树冠顶部幅度最大。
export function applyWindSway(material, wind) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = wind.uTime;
    shader.uniforms.uWindSpeed = wind.uWindSpeed;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWindSpeed;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{
  float swayK = smoothstep(0.025, 0.17, position.y);
  float phase = position.x * 16.0 + position.z * 13.0;
  float amp = (0.0025 + uWindSpeed * 0.0009) * swayK;
  transformed.x += sin(uTime * 2.4 + phase) * amp;
  transformed.z += cos(uTime * 1.9 + phase * 1.25) * amp * 0.75;
}`);
  };
  material.needsUpdate = true;
  return material;
}

// src/scene/treeBuilder.js —— 程序化树木装配：弯曲主干（根部外扩 + 侧枝）与树冠几何 + 风摆着色器。
import { CylinderGeometry, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildBroadleafFoliage, buildConiferFoliage, hash01 } from './treeFoliage.js';

function mergeList(list) {
  const merged = mergeGeometries(list, false);
  for (const g of list) g.dispose();
  merged.deleteAttribute('uv');
  merged.computeBoundingSphere();
  return merged;
}

// place：把沿 Y 轴建好的圆柱段摆到 p0 → p1 这条线上——主干按曲线走向逐段倾斜，段与段首尾相接，不再是错位的台阶。
function place(g, p0, p1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const m = new Matrix4().makeRotationZ(-Math.atan2(dx, dy));
  m.setPosition((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0);
  g.applyMatrix4(m);
}

function buildTrunk({ height, baseR, topR, bend, branches, seed, detail = 1 }) {
  const list = [];
  const segs = detail > 0 ? 6 : 4;
  const radial = detail > 0 ? 6 : 4;
  const segH = height / segs;
  const curve = (t) => [bend * t * t, height * t];
  for (let s = 0; s < segs; s++) {
    const r0 = baseR + (topR - baseR) * (s / segs);
    const r1 = baseR + (topR - baseR) * ((s + 1) / segs);
    const g = new CylinderGeometry(r1, r0, segH, radial, 1, true);
    place(g, curve(s / segs), curve((s + 1) / segs));
    list.push(g);
  }
  const flare = new CylinderGeometry(baseR * 1.1, baseR * 2.1, height * 0.1, radial, 1, true);
  flare.translate(0, height * 0.05, 0);
  list.push(flare);
  for (let b = 0; b < branches; b++) {
    const t = 0.26 + 0.58 * (b / Math.max(1, branches - 1));
    const len = height * (0.34 - 0.16 * t) * (0.85 + 0.3 * hash01(seed + b * 7));
    const tilt = 0.62 + 0.26 * hash01(seed + b * 13);
    const az = b * 2.39996 + seed * 0.7;
    const g = new CylinderGeometry(topR * 0.45, baseR * 0.62, len, detail > 0 ? 4 : 3, 1, true);
    g.translate(0, len * 0.5, 0);
    const m = new Matrix4().makeRotationY(az).multiply(new Matrix4().makeRotationX(tilt));
    const [cx, cy] = curve(t);
    m.setPosition(cx, cy, 0);
    g.applyMatrix4(m);
    list.push(g);
  }
  return mergeList(list);
}

// buildTreeGeometries(detail)：detail = 1 精细建模，detail = 0 简化建模；两档的树形、枝干走向完全一样，只改分段数。
export function buildTreeGeometries(detail = 1) {
  const S = 0.72;
  return {
    broadleaf: {
      trunk: buildTrunk({ height: 0.15, baseR: 0.012, topR: 0.006, bend: 0.016, branches: 4, seed: 2.1, detail }).scale(S, S, S),
      foliage: buildBroadleafFoliage(detail).scale(S, S, S),
    },
    conifer: {
      trunk: buildTrunk({ height: 0.2, baseR: 0.011, topR: 0.0045, bend: 0.01, branches: 5, seed: 5.3, detail }).scale(S, S, S),
      foliage: buildConiferFoliage(detail).scale(S, S, S),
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

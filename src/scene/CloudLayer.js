// src/scene/CloudLayer.js —— 迎风坡云团：每朵云由若干柔边噪声云瓣叠成（云瓣是始终朝向相机的面片），
// 体积感来自「球面法线 + 日照方向」的明暗与云底压暗；越过山脊进入背风坡自动消散。
import {
  Mesh, InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, ShaderMaterial,
  Color, Vector2, Vector3,
} from 'three';
import { computeFields } from '../core/physics/weather.core.js';
import { heightToY } from './TerrainMesh.js';

const MAX_CLOUDS = 200;
const PUFFS = 6;
const MAX_PUFFS = MAX_CLOUDS * PUFFS;

const VERT = `
attribute vec3 aBase;
attribute vec3 aOff;
attribute vec2 aSize;
attribute vec3 aInfo;
uniform float uTime;
uniform vec2 uWind;
varying vec2 vUv;
varying vec3 vInfo;
void main() {
  vUv = position.xy;
  float d01 = fract(uTime * 0.05 + aInfo.x);
  float fade = smoothstep(0.0, 0.12, d01) * (1.0 - smoothstep(0.88, 1.0, d01));
  vInfo = vec3(aInfo.y, aInfo.z * fade, 0.0);
  vec3 c = aBase + aOff + vec3(uWind.x, 0.0, uWind.y) * (d01 - 0.5) * 2.0;
  c.x += sin(uTime * 0.35 + aInfo.y * 6.2831) * 0.012;
  vec4 mv = modelViewMatrix * vec4(c, 1.0);
  mv.xy += position.xy * aSize;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = `
uniform vec3 uLit;
uniform vec3 uShade;
uniform vec3 uSunView;
uniform float uOpacity;
uniform float uTime;
varying vec2 vUv;
varying vec3 vInfo;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.3 + noise(p * 4.3 + 9.1) * 0.15; }
void main() {
  vec2 p = vUv;
  float r = length(p);
  float base = 1.0 - smoothstep(0.2, 1.0, r);
  float n = fbm(p * 2.3 + vInfo.x * 17.0 + vec2(uTime * 0.02, 0.0));
  float a = smoothstep(0.16, 0.6, base * (0.5 + 0.95 * n));
  if (a < 0.004) discard;
  vec3 nrm = normalize(vec3(p, sqrt(max(0.0, 1.0 - min(1.0, r * r)))));
  float lit = clamp(dot(nrm, uSunView) * 0.5 + 0.5, 0.0, 1.0);
  float under = smoothstep(-0.85, 0.45, p.y);
  vec3 col = mix(uShade, uLit, clamp(lit * 0.62 + under * 0.38, 0.0, 1.0));
  gl_FragColor = vec4(col, a * uOpacity * vInfo.y);
}`;

const DAY_LIT = new Color('#ffffff');
const DAY_SHADE = new Color('#93a2b6');
const DUSK_LIT = new Color('#ffe0bd');
const DUSK_SHADE = new Color('#ad8780');
const NIGHT_LIT = new Color('#93a3c0');
const NIGHT_SHADE = new Color('#47536d');
const STORM_LIT = new Color('#9da5b0');
const STORM_SHADE = new Color('#4b525c');

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createCloudLayer(scene, camera) {
  const quad = new PlaneGeometry(2, 2);
  const geo = new InstancedBufferGeometry();
  geo.setIndex(quad.index);
  geo.setAttribute('position', quad.attributes.position);
  const aBase = new InstancedBufferAttribute(new Float32Array(MAX_PUFFS * 3), 3);
  const aOff = new InstancedBufferAttribute(new Float32Array(MAX_PUFFS * 3), 3);
  const aSize = new InstancedBufferAttribute(new Float32Array(MAX_PUFFS * 2), 2);
  const aInfo = new InstancedBufferAttribute(new Float32Array(MAX_PUFFS * 3), 3);
  geo.setAttribute('aBase', aBase);
  geo.setAttribute('aOff', aOff);
  geo.setAttribute('aSize', aSize);
  geo.setAttribute('aInfo', aInfo);
  geo.instanceCount = 0;
  const mat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWind: { value: new Vector2(0, 0) },
      uLit: { value: new Color('#ffffff') },
      uShade: { value: new Color('#a9b5c4') },
      uSunView: { value: new Vector3(0, 1, 0) },
      uOpacity: { value: 0.8 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.visible = false;
  scene.add(mesh);
  let sig = '';
  let items = [];
  const sunView = new Vector3();

  function rebuild(sim, quality) {
    const grid = sim.grid;
    const N = grid.N;
    const rainBucket = Math.round(sim.rain / 5) * 5;
    const key = `${sim.seed}|${sim.landformId}|${rainBucket}|${sim.weather.windDirDeg}|${N}|${quality.cloudCount}`;
    if (key === sig) return;
    sig = key;
    const fields = computeFields(grid, { t0: sim.weather.t0, rain: sim.rain, windDirDeg: sim.weather.windDirDeg });
    const stride = Math.max(2, Math.round(N / 42));
    const cands = [];
    for (let j = stride; j < N - stride; j += stride) {
      for (let i = stride; i < N - stride; i += stride) {
        const k = j * N + i;
        const c = fields.cloud[k];
        if (c > 0.10) cands.push({ k, i, j, c });
      }
    }
    cands.sort((a, b) => b.c - a.c || a.k - b.k);
    const cap = Math.min(MAX_CLOUDS, Math.max(6, Math.round(quality.cloudCount * 0.35)), cands.length);
    items = cands.slice(0, cap).map((o) => {
      const [wx, wy] = grid.toWorld(o.i, o.j);
      const gy = heightToY(grid.data[o.k], sim.datum, sim.ve);
      return { x: wx, y: gy + 0.42 + (o.c - 0.1) * 0.25, z: -wy, c: o.c, phase: (o.k % 17) / 17 };
    });
    let n = 0;
    for (const it of items) {
      const sc = 0.62 + it.c * 0.9;
      for (let p = 0; p < PUFFS; p++) {
        const h1 = hash01(it.phase * 97 + p * 3.1);
        const h2 = hash01(it.phase * 53 + p * 7.7);
        const h3 = hash01(it.phase * 31 + p * 11.3);
        const ang = h1 * 6.2831;
        const rad = p === 0 ? 0 : (0.03 + h2 * 0.05) * sc;
        const w = (p === 0 ? 0.085 : 0.05 + h3 * 0.04) * sc;
        aBase.setXYZ(n, it.x, it.y, it.z);
        aOff.setXYZ(n, Math.cos(ang) * rad, (h3 - 0.35) * 0.022 * sc, Math.sin(ang) * rad * 0.7);
        aSize.setXY(n, w, w * 0.56);
        aInfo.setXYZ(n, it.phase, h2, 0.72 + 0.28 * it.c);
        n++;
      }
    }
    geo.instanceCount = n;
    aBase.needsUpdate = true;
    aOff.needsUpdate = true;
    aSize.needsUpdate = true;
    aInfo.needsUpdate = true;
  }

  function update(dt, sim, state, quality, sky, timeSec) {
    if (!sim || !state || state.showClouds === false || quality.cloudCount <= 0) {
      mesh.visible = false;
      return;
    }
    rebuild(sim, quality);
    if (!items.length) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
    const sp = (0.4 + sim.weather.windSpeed * 0.14) * 0.012;
    const u = mat.uniforms;
    u.uTime.value = timeSec;
    u.uWind.value.x = Math.sin(rad) * sp;
    u.uWind.value.y = Math.cos(rad) * sp;
    const day = sky ? sky.dayFactor : 1;
    const dusk = sky ? sky.goldenHour : 0;
    const storm = sim.running ? 0.85 : 0;
    u.uLit.value.copy(NIGHT_LIT).lerp(DAY_LIT, day).lerp(DUSK_LIT, dusk * 0.8).lerp(STORM_LIT, storm * 0.85);
    u.uShade.value.copy(NIGHT_SHADE).lerp(DAY_SHADE, day).lerp(DUSK_SHADE, dusk * 0.8).lerp(STORM_SHADE, storm * 0.85);
    if (sky && camera) {
      sunView.set(sky.lightDir[0], sky.lightDir[1], sky.lightDir[2]).transformDirection(camera.matrixWorldInverse);
      u.uSunView.value.copy(sunView);
    }
    u.uOpacity.value = 0.82 + storm * 0.1;
  }

  function dispose() {
    scene.remove(mesh);
    quad.dispose();
    geo.dispose();
    mat.dispose();
  }

  return { mesh, update, dispose, reset: () => { sig = ''; items = []; } };
}

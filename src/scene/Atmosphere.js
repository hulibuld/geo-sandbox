// src/scene/Atmosphere.js —— Three.js 官方 Sky + PMREM 环境反射 + 相机跟随的日月（带炫光晕影）/星空/闪电 + 迎风坡云团。
import {
  Scene, PMREMGenerator, Mesh, PlaneGeometry, ShaderMaterial, Points, BufferGeometry,
  Float32BufferAttribute, PointsMaterial, Vector3, Color, FogExp2,
  CustomBlending, OneFactor, OneMinusSrcAlphaFactor,
} from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { computeSkyState } from './skyPhysics.js';
import { createCloudLayer } from './CloudLayer.js';
import { triggerThunder } from '../audio/rainSound.js';

const THEME_DENSITY = { light: 0.055, dark: 0.062 };
// 日月离相机的距离与视半径（世界单位）：按 10 个单位处的视角换算，太阳视直径约 5°、月亮约 4°，看起来贴近沙盘。
const BODY_DIST = 10;
const SUN_RADIUS = 0.46;
const MOON_RADIUS = 0.36;
const QUAD_GAIN = 7;
// 画面上的天体仰角按这个系数压低：方位不变、仰角压缩，让日月贴着山体走、看得见；光照仍按真实仰角算。
const VISUAL_GAIN = 0.45;

const BODY_VERT = `
uniform float uSize;
varying vec2 vUv;
void main() {
  vUv = position.xy;
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
}`;

// 天体 = 实心圆盘（按 alpha 盖住背景）+ 叠加在其上的三层炫光：贴盘内晕、铺开的辉光、六道主芒加交错小芒。
// 预乘混合：圆盘处 alpha=1 替换背景，圆盘外 alpha=0 只做加色，边缘用 edge 收到零，不留方框。
const BODY_FRAG = `
uniform vec3 uDisc;
uniform vec3 uGlow;
uniform float uAlpha;
uniform float uDiscR;
uniform float uRays;
uniform float uGlowK;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  float rs = r / uDiscR;
  float disc = (1.0 - smoothstep(0.9, 1.0, rs)) * uAlpha;
  float limb = sqrt(max(0.0, 1.0 - rs * rs));
  float d = max(r - uDiscR, 0.0);
  float corona = exp(-d / (uDiscR * 0.6));
  float glow = exp(-r / (uDiscR * 3.0));
  float ang = atan(vUv.y, vUv.x);
  float rays = pow(abs(cos(ang * 3.0)), 40.0) * 0.5 + pow(abs(cos(ang * 3.0 + 0.7853982)), 120.0) * 0.28;
  float burst = rays * exp(-r / (uDiscR * 4.2)) * smoothstep(uDiscR * 0.9, uDiscR * 2.2, r);
  float edge = 1.0 - smoothstep(0.62, 1.0, r);
  float g = (corona * 0.9 + glow * 0.5 + burst * uRays) * uGlowK * uAlpha * edge;
  vec3 col = uDisc * (1.0 + 0.6 * limb) * disc + uGlow * g * (1.0 - disc);
  gl_FragColor = vec4(col, disc);
}`;

function createBody(quadGeo, { disc, glow, radius, rays, glowK }) {
  const mat = new ShaderMaterial({
    uniforms: {
      uSize: { value: radius * QUAD_GAIN },
      uDisc: { value: new Color(disc) },
      uGlow: { value: new Color(glow) },
      uAlpha: { value: 0 },
      uDiscR: { value: 1 / QUAD_GAIN },
      uRays: { value: rays },
      uGlowK: { value: glowK },
    },
    vertexShader: BODY_VERT,
    fragmentShader: BODY_FRAG,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const mesh = new Mesh(quadGeo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  mesh.visible = false;
  return mesh;
}

export function createAtmosphere(scene, renderer, camera) {
  const sky = new Sky();
  sky.scale.setScalar(45);
  sky.frustumCulled = false;
  scene.add(sky);
  const envScene = new Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(45);
  envScene.add(envSky);
  let pmrem = null;
  let envRt = null;
  if (renderer) {
    try { pmrem = new PMREMGenerator(renderer); } catch (e) { pmrem = null; }
  }
  scene.fog = new FogExp2('#dfe8ee', 0.055);
  scene.environmentIntensity = 0.22;

  const quadGeo = new PlaneGeometry(2, 2);
  const sunDisc = createBody(quadGeo, { disc: '#fff6dc', glow: '#ffe2a8', radius: SUN_RADIUS, rays: 1, glowK: 1 });
  const moonDisc = createBody(quadGeo, { disc: '#e8efff', glow: '#9fb8ff', radius: MOON_RADIUS, rays: 0, glowK: 0.62 });
  scene.add(sunDisc, moonDisc);

  const starPos = new Float32Array(480 * 3);
  for (let i = 0; i < 480; i++) {
    const a = (i * 2.399963) % (Math.PI * 2);
    const y = 0.18 + ((i * 0.6180339) % 1) * 0.8;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    starPos[i * 3] = Math.cos(a) * r * 22;
    starPos[i * 3 + 1] = y * 22;
    starPos[i * 3 + 2] = Math.sin(a) * r * 22;
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute('position', new Float32BufferAttribute(starPos, 3));
  const starMat = new PointsMaterial({ color: '#eaf2ff', size: 0.09, transparent: true, opacity: 0, depthWrite: false });
  const stars = new Points(starGeo, starMat);
  stars.frustumCulled = false;
  stars.renderOrder = -2;
  scene.add(stars);

  const clouds = createCloudLayer(scene, camera);
  const sunDir = new Vector3(0.4, 0.8, 0.3).normalize();
  const tmpColor = new Color();
  const tmpRgb = (arr) => tmpColor.setRGB(arr[0], arr[1], arr[2]);
  const sunLow = new Color('#ffb46a');
  const sunHigh = new Color('#fff0cf');
  let storm = 0;
  let lastHour = -999;
  let lastStorm = -1;
  let flash = 0;
  let flashTimer = 0;
  let nextBolt = 4;
  let skyState = computeSkyState(8, 0);

  function applySkyUniforms(target, st) {
    const u = target.material.uniforms;
    u.turbidity.value = st.skyUniforms.turbidity;
    u.rayleigh.value = st.skyUniforms.rayleigh;
    u.mieCoefficient.value = st.skyUniforms.mieCoefficient;
    u.mieDirectionalG.value = st.skyUniforms.mieDirectionalG;
    u.sunPosition.value.set(st.sun.x, Math.max(-0.08, st.sun.y), st.sun.z);
  }

  function bakeEnv(st, hour, stormNow) {
    if (!pmrem || !renderer) return;
    const need = Math.abs(hour - lastHour) > 0.25 || Math.abs(stormNow - lastStorm) > 0.2;
    if (!need) return;
    lastHour = hour;
    lastStorm = stormNow;
    applySkyUniforms(envSky, st);
    try {
      const nextRt = pmrem.fromScene(envScene, 0.04);
      scene.environment = nextRt.texture;
      if (envRt) envRt.dispose();
      envRt = nextRt;
    } catch (e) { /* 环境反射不可用时忽略 */ }
  }

  // placeBody：把天体放到相机正前方 BODY_DIST 处的视线方向上——只跟相机朝向走，平移缩放不产生视差。
  // 方位取真实方位，仰角按 VISUAL_GAIN 压低，天体因此贴着山体而不是挂在看不见的高空。
  const vDir = new Vector3();
  function placeBody(mesh, dir, vis, glowK) {
    if (vis <= 0.02) { mesh.visible = false; return; }
    mesh.visible = true;
    const hl = Math.hypot(dir.x, dir.z) || 1;
    const el = Math.asin(Math.max(-1, Math.min(1, dir.y))) * VISUAL_GAIN;
    const c = Math.cos(el);
    vDir.set((dir.x / hl) * c, Math.sin(el), (dir.z / hl) * c);
    mesh.position.copy(camera.position).addScaledVector(vDir, BODY_DIST);
    mesh.material.uniforms.uAlpha.value = vis;
    mesh.material.uniforms.uGlowK.value = glowK;
  }

  function update(dt, state, sim, hemi, sun) {
    const k = 1 - Math.exp(-Math.max(0.001, dt) * 5);
    const stormTarget = sim && sim.running ? 1 : (sim && sim.done ? 0.35 : 0);
    storm += (stormTarget - storm) * k;
    const hour = state.sunHour == null ? 8 : state.sunHour;
    const theme = state.theme === 'dark' ? 'dark' : 'light';
    skyState = computeSkyState(hour, storm);
    const st = skyState;
    applySkyUniforms(sky, st);
    if (renderer) renderer.toneMappingExposure = st.exposure;

    sunDir.set(st.sun.x, Math.max(0.05, st.sun.y), st.sun.z).normalize();
    const warm = Math.min(1, Math.max(0, st.sun.elevDeg / 28));
    const su = sunDisc.material.uniforms;
    su.uDisc.value.copy(sunLow).lerp(sunHigh, warm);
    su.uGlow.value.copy(sunLow).lerp(sunHigh, warm * 0.6);
    placeBody(sunDisc, st.sun, st.sunVis, 1 - storm * 0.55);
    placeBody(moonDisc, st.moon, st.moonVis, 0.62);
    starMat.opacity = st.starVis;
    stars.visible = st.starVis > 0.02;
    if (stars.visible) stars.position.copy(camera.position);

    tmpRgb(st.valleyFogRgb);
    scene.fog.color.copy(tmpColor);
    const base = THEME_DENSITY[theme];
    scene.fog.density = base + storm * 0.07;

    // 闪电：暴雨期间每 4–9 秒一次 140ms 双脉冲，配合远雷音效。
    if (sim && sim.running && sim.rain >= 60) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        nextBolt = 4 + Math.random() * 5;
        flash = 1;
        flashTimer = 0.14;
        if (state && !state.muted) triggerThunder();
      }
    }
    if (flashTimer > 0) {
      flashTimer -= dt;
      if (flashTimer <= 0) flash = 0;
    }

    if (hemi) {
      tmpRgb(st.hemiSky);
      hemi.color.copy(tmpColor);
      tmpRgb(st.hemiGround);
      hemi.groundColor.copy(tmpColor);
      hemi.intensity = st.hemiIntensity + flash * 1.35;
    }
    if (sun) {
      tmpRgb(st.lightRgb);
      sun.color.copy(tmpColor);
      sun.intensity = st.lightIntensity;
      sun.position.set(st.lightDir[0], st.lightDir[1], st.lightDir[2]).multiplyScalar(6);
    }
    bakeEnv(st, hour, storm);
    clouds.update(dt, sim, state, state._qualitySpec || { cloudCount: 64 }, st, state._timeSec || 0);
    return sunDir;
  }

  function getSkyState() { return skyState; }

  function dispose() {
    scene.remove(sky, sunDisc, moonDisc, stars);
    sky.geometry.dispose();
    sky.material.dispose();
    envSky.geometry.dispose();
    envSky.material.dispose();
    quadGeo.dispose();
    sunDisc.material.dispose();
    moonDisc.material.dispose();
    starGeo.dispose();
    starMat.dispose();
    clouds.dispose();
    if (envRt) { envRt.dispose(); envRt = null; }
    scene.environment = null;
    if (pmrem) pmrem.dispose();
  }

  return { update, dispose, sunDir, getSkyState };
}

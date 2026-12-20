// src/scene/Atmosphere.js —— Three.js 官方 Sky + PMREM 环境反射 + 日月天体/星空/闪电 + 迎风坡云片。
import {
  Scene, PMREMGenerator, Mesh, SphereGeometry, MeshBasicMaterial, Points, BufferGeometry,
  Float32BufferAttribute, PointsMaterial, Vector3, Color, FogExp2,
} from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { computeSkyState } from './skyPhysics.js';
import { createCloudLayer } from './CloudLayer.js';
import { triggerThunder } from '../audio/rainSound.js';

const THEME_DENSITY = { atlas: 0.055, night: 0.065, projector: 0.02 };

export function createAtmosphere(scene, renderer) {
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

  const sunDisc = new Mesh(new SphereGeometry(0.45, 16, 12), new MeshBasicMaterial({ color: '#fff4d6' }));
  const moonDisc = new Mesh(new SphereGeometry(0.32, 16, 12), new MeshBasicMaterial({ color: '#dbe7ff' }));
  sunDisc.frustumCulled = false;
  moonDisc.frustumCulled = false;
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
  scene.add(stars);

  const clouds = createCloudLayer(scene);
  const sunDir = new Vector3(0.4, 0.8, 0.3).normalize();
  const tmpColor = new Color();
  const tmpRgb = (arr) => tmpColor.setRGB(arr[0], arr[1], arr[2]);
  let storm = 0;
  let lastHour = -999;
  let lastStorm = -1;
  let flash = 0;
  let flashTimer = 0;
  let nextBolt = 4;
  let skyState = computeSkyState(8, 0, 'atlas');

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

  function update(dt, state, sim, hemi, sun) {
    const k = 1 - Math.exp(-Math.max(0.001, dt) * 5);
    const stormTarget = sim && sim.running ? 1 : (sim && sim.done ? 0.35 : 0);
    storm += (stormTarget - storm) * k;
    const hour = state.sunHour == null ? 8 : state.sunHour;
    const theme = state.theme || 'atlas';
    skyState = computeSkyState(hour, storm, theme);
    const st = skyState;
    applySkyUniforms(sky, st);
    if (renderer) renderer.toneMappingExposure = st.exposure;

    sunDir.set(st.sun.x, Math.max(0.05, st.sun.y), st.sun.z).normalize();
    const mDir = new Vector3(st.moon.x, Math.max(0.05, st.moon.y), st.moon.z).normalize();
    sunDisc.position.set(st.sun.x, st.sun.y, st.sun.z).multiplyScalar(16);
    sunDisc.visible = st.sunVis > 0.02;
    sunDisc.material.opacity = st.sunVis;
    sunDisc.material.transparent = true;
    moonDisc.position.set(mDir.x, mDir.y, mDir.z).multiplyScalar(16);
    moonDisc.visible = st.moonVis > 0.02;
    starMat.opacity = st.starVis;
    stars.visible = st.starVis > 0.02;

    tmpRgb(st.valleyFogRgb);
    scene.fog.color.copy(tmpColor);
    const base = THEME_DENSITY[theme] == null ? 0.055 : THEME_DENSITY[theme];
    scene.fog.density = base + storm * 0.07;

    // 闪电：暴雨期间每 4–9 秒一次 140ms 双脉冲，配合远雷音效。
    if (sim && sim.running && sim.rain >= 60) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        nextBolt = 4 + Math.random() * 5;
        flash = 1;
        flashTimer = 0.14;
        triggerThunder();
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
    sunDisc.geometry.dispose();
    sunDisc.material.dispose();
    moonDisc.geometry.dispose();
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

// src/scene/Atmosphere.js —— 三套主题天光（图册 / 夜间 / 投影）、渐变天空、指数雾与太阳轨迹。
import { SphereGeometry, ShaderMaterial, BackSide, Mesh, FogExp2, Color, Vector3 } from 'three';

const SKY_VERT = `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SKY_FRAG = `
uniform float uStorm;
uniform vec3 uSunDir;
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uTop;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, h));
  col = mix(col, uTop, smoothstep(0.5, 1.0, h));
  float glow = pow(max(dot(d, uSunDir), 0.0), 14.0) * (1.0 - uStorm) * 0.2;
  col += vec3(1.0, 0.88, 0.7) * glow;
  col = mix(col, col * 0.62 + vec3(0.05, 0.06, 0.08), uStorm * 0.65);
  gl_FragColor = vec4(col, 1.0);
}`;

export const THEME_PALETTES = {
  atlas: {
    fog: new Color('#dfe8ee'), stormFog: new Color('#9aa6ae'), density: 0.065, stormDensity: 0.12,
    hemiSky: new Color('#ffffff'), hemiGround: new Color('#b8ae98'), hemiInt: 0.9,
    sun: new Color('#fff2d8'), sunInt: 1.55,
    low: [0.88, 0.91, 0.92], mid: [0.80, 0.86, 0.89], top: [0.62, 0.74, 0.84],
  },
  night: {
    fog: new Color('#1b2634'), stormFog: new Color('#0e141c'), density: 0.07, stormDensity: 0.13,
    hemiSky: new Color('#8fa6c4'), hemiGround: new Color('#2a3039'), hemiInt: 0.55,
    sun: new Color('#cfe0ff'), sunInt: 0.95,
    low: [0.12, 0.17, 0.24], mid: [0.07, 0.11, 0.18], top: [0.03, 0.05, 0.10],
  },
  projector: {
    fog: new Color('#f4f4f1'), stormFog: new Color('#c9cdd0'), density: 0.02, stormDensity: 0.06,
    hemiSky: new Color('#ffffff'), hemiGround: new Color('#d8d6d0'), hemiInt: 1.15,
    sun: new Color('#ffffff'), sunInt: 1.9,
    low: [0.97, 0.97, 0.96], mid: [0.95, 0.96, 0.96], top: [0.86, 0.90, 0.93],
  },
};

export function createAtmosphere(scene, renderer) {
  const skyMat = new ShaderMaterial({
    uniforms: {
      uStorm: { value: 0 }, uSunDir: { value: new Vector3(0.4, 0.8, 0.3) },
      uLow: { value: new Vector3(0.88, 0.91, 0.92) },
      uMid: { value: new Vector3(0.80, 0.86, 0.89) },
      uTop: { value: new Vector3(0.62, 0.74, 0.84) },
    },
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: BackSide,
    depthWrite: false,
  });
  const sky = new Mesh(new SphereGeometry(40, 24, 16), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);
  scene.fog = new FogExp2('#dfe8ee', 0.065);
  const fogCol = new Color('#dfe8ee');
  const targetFog = new Color('#dfe8ee');
  const targetLow = new Vector3(0.88, 0.91, 0.92);
  const targetMid = new Vector3(0.80, 0.86, 0.89);
  const targetTop = new Vector3(0.62, 0.74, 0.84);
  const sunDir = new Vector3(0.4, 0.8, 0.3);
  const tmp = new Color();
  let storm = 0;
  let density = 0.065;

  // update：按 state.theme 平滑逼近目标天光，按 sunHour 计算太阳方位，暴雨时压暗加雾。
  function update(dt, state, sim, hemi, sun) {
    const pal = THEME_PALETTES[state.theme] || THEME_PALETTES.atlas;
    const k = 1 - Math.exp(-Math.max(0.001, dt) * 5);
    const stormTarget = sim && sim.running ? 1 : (sim && sim.done ? 0.35 : 0);
    storm += (stormTarget - storm) * k;
    targetFog.copy(pal.fog).lerp(pal.stormFog, storm);
    fogCol.lerp(targetFog, k);
    scene.fog.color.copy(fogCol);
    const td = pal.density + (pal.stormDensity - pal.density) * storm;
    density += (td - density) * k;
    scene.fog.density = density;
    targetLow.set(pal.low[0], pal.low[1], pal.low[2]);
    targetMid.set(pal.mid[0], pal.mid[1], pal.mid[2]);
    targetTop.set(pal.top[0], pal.top[1], pal.top[2]);
    skyMat.uniforms.uLow.value.lerp(targetLow, k);
    skyMat.uniforms.uMid.value.lerp(targetMid, k);
    skyMat.uniforms.uTop.value.lerp(targetTop, k);
    skyMat.uniforms.uStorm.value = storm;
    const hour = state.sunHour == null ? 12 : state.sunHour;
    const a = ((hour - 6) / 12) * Math.PI;
    sunDir.set(Math.cos(a) * 0.85, Math.max(0.18, Math.sin(a)), 0.42).normalize();
    skyMat.uniforms.uSunDir.value.copy(sunDir);
    if (hemi) {
      hemi.color.lerp(pal.hemiSky, k);
      hemi.groundColor.lerp(pal.hemiGround, k);
      hemi.intensity += (pal.hemiInt * (1 - storm * 0.25) - hemi.intensity) * k;
    }
    if (sun) {
      sun.color.lerp(pal.sun, k);
      sun.intensity += (pal.sunInt * (1 - storm * 0.45) - sun.intensity) * k;
      sun.position.copy(sunDir).multiplyScalar(6);
    }
    if (renderer) {
      tmp.copy(fogCol);
      renderer.setClearColor(tmp, 1);
    }
    return sunDir;
  }

  function dispose() {
    scene.remove(sky);
    sky.geometry.dispose();
    skyMat.dispose();
  }

  return { update, dispose, sunDir };
}

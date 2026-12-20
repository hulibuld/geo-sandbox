// src/scene/Atmosphere.js —— 渐变天空球、指数雾、暴雨过渡、黑白主题天光、太阳轨迹与镜头飞越。
import {
  SphereGeometry,
  ShaderMaterial,
  BackSide,
  Mesh,
  FogExp2,
  Color,
  Vector3,
} from 'three';

const SKY_VERT = `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAG = `
uniform float uStorm;
uniform vec3 uSunDir;
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uTop;
uniform float uWarm;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, h));
  col = mix(col, uTop, smoothstep(0.5, 1.0, h));
  col = mix(col, col * vec3(1.12, 0.92, 0.78), uWarm * (1.0 - smoothstep(0.15, 0.55, h)));
  float glow = pow(max(dot(d, uSunDir), 0.0), 16.0) * (1.0 - uStorm) * 0.22;
  col += vec3(1.0, 0.86, 0.68) * glow;
  gl_FragColor = vec4(col, 1.0);
}
`;

// 深色：野外勘探石板夜幕；浅色：国家测绘纸暖灰天光。
const DARK = {
  calmFog: new Color(0x1c2b3a),
  stormFog: new Color(0x0e151d),
  calmD: 0.055,
  stormD: 0.115,
  low: [0.24, 0.34, 0.44],
  mid: [0.11, 0.19, 0.30],
  top: [0.05, 0.09, 0.16],
};
const LIGHT = {
  calmFog: new Color(0xdcd9cf),
  stormFog: new Color(0x8f969a),
  calmD: 0.035,
  stormD: 0.085,
  low: [0.88, 0.85, 0.78],
  mid: [0.8, 0.8, 0.76],
  top: [0.68, 0.72, 0.75],
};

const PRESETS = {
  zhejiang_hill: { pos: [2.4, 2.0, 2.7], target: [0, 0.2, 0.15] },
  southwest_gorge: { pos: [-2.3, 2.2, 2.8], target: [0, 0.28, 0] },
  free_sandbox: { pos: [2.7, 2.5, 3.0], target: [0, 0.25, 0] },
};

function isLightTheme() {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'light'
  );
}

function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// sunVector：太阳时刻 5.0–20.0 → 单位方向向量（东升西落，正午最高约 62°）。
export function sunVector(hour, out = new Vector3()) {
  const t = Math.max(0, Math.min(1, ((Number(hour) || 12) - 5) / 15));
  const az = Math.PI * (0.15 + 0.7 * t);
  const el = Math.sin(Math.PI * t) * (Math.PI / 180) * 62;
  const cosE = Math.cos(el);
  out.set(Math.cos(az) * cosE, Math.sin(el), Math.sin(az) * cosE);
  return out;
}

export function createAtmosphere(scene) {
  const skyMat = new ShaderMaterial({
    uniforms: {
      uStorm: { value: 0 },
      uSunDir: { value: new Vector3(0.45, 0.75, 0.35).normalize() },
      uLow: { value: new Vector3(...DARK.low) },
      uMid: { value: new Vector3(...DARK.mid) },
      uTop: { value: new Vector3(...DARK.top) },
      uWarm: { value: 0 },
    },
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: BackSide,
    depthWrite: false,
  });
  const skyGeo = new SphereGeometry(28, 24, 16);
  const sky = new Mesh(skyGeo, skyMat);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);
  const fog = new FogExp2(DARK.calmFog.getHex(), DARK.calmD);
  scene.fog = fog;
  const calmFog = new Color();
  const stormFog = new Color();
  const sunVec = new Vector3();
  let stormFactor = 0;
  let lightFactor = isLightTheme() ? 1 : 0;
  let fly = null;

  function update(dt, running, sunHour = 12) {
    const target = running ? 1 : 0;
    stormFactor += (target - stormFactor) * Math.min(1, dt * 2.2);
    if (Math.abs(target - stormFactor) < 0.001) stormFactor = target;
    const lt = isLightTheme() ? 1 : 0;
    lightFactor += (lt - lightFactor) * Math.min(1, dt * 2.6);
    if (Math.abs(lt - lightFactor) < 0.001) lightFactor = lt;
    sunVector(sunHour, sunVec);
    const warm = Math.max(0, 1 - Math.max(0, sunVec.y) * 2.2);

    skyMat.uniforms.uStorm.value = stormFactor;
    skyMat.uniforms.uSunDir.value.copy(sunVec);
    skyMat.uniforms.uWarm.value = warm;
    const lo = mix3(DARK.low, LIGHT.low, lightFactor);
    const mi = mix3(DARK.mid, LIGHT.mid, lightFactor);
    const tp = mix3(DARK.top, LIGHT.top, lightFactor);
    const dim = 1 - 0.55 * stormFactor;
    skyMat.uniforms.uLow.value.set(lo[0] * dim, lo[1] * dim, lo[2] * dim);
    skyMat.uniforms.uMid.value.set(mi[0] * dim, mi[1] * dim, mi[2] * dim);
    skyMat.uniforms.uTop.value.set(tp[0] * dim, tp[1] * dim, tp[2] * dim);

    calmFog.copy(DARK.calmFog).lerp(LIGHT.calmFog, lightFactor);
    stormFog.copy(DARK.stormFog).lerp(LIGHT.stormFog, lightFactor);
    fog.color.copy(calmFog).lerp(stormFog, stormFactor);
    const calmD = DARK.calmD + (LIGHT.calmD - DARK.calmD) * lightFactor;
    const stormD = DARK.stormD + (LIGHT.stormD - DARK.stormD) * lightFactor;
    fog.density = calmD + (stormD - calmD) * stormFactor;
    return stormFactor;
  }

  function flyTo(camera, controls, scenarioId) {
    const p = PRESETS[scenarioId] || PRESETS.free_sandbox;
    fly = {
      t: 0,
      fromPos: camera.position.clone(),
      toPos: new Vector3(p.pos[0], p.pos[1], p.pos[2]),
      fromTarget: controls.target.clone(),
      toTarget: new Vector3(p.target[0], p.target[1], p.target[2]),
    };
  }

  function cancelFly() {
    fly = null;
  }

  function stepFly(dt, camera, controls) {
    if (!fly) return;
    fly.t = Math.min(1, fly.t + dt / 0.75);
    const k = 1 - Math.pow(1 - fly.t, 3);
    camera.position.lerpVectors(fly.fromPos, fly.toPos, k);
    controls.target.lerpVectors(fly.fromTarget, fly.toTarget, k);
    if (fly.t >= 1) fly = null;
  }

  function dispose() {
    scene.remove(sky);
    skyGeo.dispose();
    skyMat.dispose();
    scene.fog = null;
  }

  return { fog, update, flyTo, cancelFly, stepFly, dispose };
}

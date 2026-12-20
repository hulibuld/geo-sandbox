// src/scene/Atmosphere.js —— 渐变天空球、指数雾、暴雨情绪平滑过渡与镜头飞越。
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
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 cLow = mix(vec3(0.24, 0.34, 0.44), vec3(0.11, 0.14, 0.18), uStorm);
  vec3 cMid = mix(vec3(0.11, 0.19, 0.30), vec3(0.06, 0.09, 0.13), uStorm);
  vec3 cTop = mix(vec3(0.05, 0.09, 0.16), vec3(0.03, 0.05, 0.08), uStorm);
  vec3 col = mix(cLow, cMid, smoothstep(0.0, 0.5, h));
  col = mix(col, cTop, smoothstep(0.5, 1.0, h));
  float glow = pow(max(dot(d, uSunDir), 0.0), 16.0) * (1.0 - uStorm) * 0.22;
  col += vec3(1.0, 0.86, 0.68) * glow;
  gl_FragColor = vec4(col, 1.0);
}
`;

const CALM_FOG = new Color(0x1c2b3a);
const STORM_FOG = new Color(0x0e151d);
const CALM_DENSITY = 0.055;
const STORM_DENSITY = 0.115;

const PRESETS = {
  zhejiang_hill: { pos: [2.4, 2.0, 2.7], target: [0, 0.2, 0.15] },
  southwest_gorge: { pos: [-2.3, 2.2, 2.8], target: [0, 0.28, 0] },
  free_sandbox: { pos: [2.7, 2.5, 3.0], target: [0, 0.25, 0] },
};

export function createAtmosphere(scene) {
  const skyMat = new ShaderMaterial({
    uniforms: {
      uStorm: { value: 0 },
      uSunDir: { value: new Vector3(0.45, 0.75, 0.35).normalize() },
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
  const fog = new FogExp2(CALM_FOG.getHex(), CALM_DENSITY);
  scene.fog = fog;
  let stormFactor = 0;
  let fly = null;

  function update(dt, running) {
    const target = running ? 1 : 0;
    stormFactor += (target - stormFactor) * Math.min(1, dt * 2.2);
    if (Math.abs(target - stormFactor) < 0.001) stormFactor = target;
    skyMat.uniforms.uStorm.value = stormFactor;
    fog.color.copy(CALM_FOG).lerp(STORM_FOG, stormFactor);
    fog.density = CALM_DENSITY + (STORM_DENSITY - CALM_DENSITY) * stormFactor;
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

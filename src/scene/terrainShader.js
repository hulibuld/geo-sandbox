// src/scene/terrainShader.js —— 程序化 GLSL 地形着色器（真实质感 / FoS 热力 / 汇流积水）。
import { ShaderMaterial, Vector3, DoubleSide } from 'three';

const VERT = `
attribute float aMoisture;
attribute float aHazard;
attribute float aVeg;
attribute float aOverlay;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vMoisture;
varying float vHazard;
varying float vVeg;
varying float vOverlay;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vMoisture = aMoisture;
  vHazard = aHazard;
  vVeg = aVeg;
  vOverlay = aOverlay;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = `
uniform int uViewMode;
uniform vec3 uSunDir;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vMoisture;
varying float vHazard;
varying float vVeg;
varying float vOverlay;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec3 N = normalize(vNormal);
  float slope = 1.0 - clamp(N.y, 0.0, 1.0);
  float n = noise(vWorld.xz * 18.0) * 0.6 + noise(vWorld.xz * 47.0) * 0.4;
  vec3 soil = mix(vec3(0.52, 0.42, 0.27), vec3(0.64, 0.52, 0.33), n);
  vec3 rock = mix(vec3(0.33, 0.34, 0.36), vec3(0.44, 0.42, 0.40), n);
  vec3 col = mix(soil, rock, smoothstep(0.22, 0.42, slope));
  vec3 forest = mix(vec3(0.12, 0.30, 0.15), vec3(0.22, 0.46, 0.22), n);
  float vegW = clamp(vVeg, 0.0, 1.0) * (1.0 - smoothstep(0.45, 0.75, slope));
  col = mix(col, forest, vegW * 0.85);
  float wet = smoothstep(0.08, 0.55, vMoisture);
  col *= mix(1.0, 0.62, wet);
  col = mix(col, vec3(0.10, 0.28, 0.38), wet * 0.35);
  float hz = smoothstep(0.04, 0.6, vHazard);
  col = mix(col, vec3(0.36, 0.20, 0.12), hz * 0.8);
  col *= 0.92 + n * 0.16;
  float diff = max(dot(N, uSunDir), 0.0);
  float hemi = 0.45 + 0.25 * N.y;
  vec3 lit = col * (hemi + diff * 0.8);
  lit *= 0.92 + n * 0.16;
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 H = normalize(uSunDir + V);
  float spec = pow(max(dot(N, H), 0.0), 24.0) * (0.15 + wet * 0.55);
  lit += vec3(spec);
  if (uViewMode == 1) {
    float f = clamp(vOverlay, 0.0, 1.0);
    vec3 heat = mix(vec3(0.75, 0.12, 0.10), vec3(0.95, 0.82, 0.20), smoothstep(0.0, 0.55, f));
    heat = mix(heat, vec3(0.15, 0.62, 0.35), smoothstep(0.45, 1.0, f));
    lit = heat * (0.55 + 0.55 * diff);
  } else if (uViewMode == 2) {
    float w = clamp(vOverlay, 0.0, 1.0);
    vec3 water = mix(vec3(0.16, 0.42, 0.62), vec3(0.08, 0.20, 0.42), w);
    vec3 base = mix(col * 0.7, water, 0.35 + w * 0.55);
    lit = base * (0.65 + 0.35 * diff);
  }
  gl_FragColor = vec4(lit, 1.0);
}
`;

export const VIEW_MODES = { REAL: 0, FOS: 1, FLOW: 2 };

export function createTerrainMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uViewMode: { value: 0 },
      uSunDir: { value: new Vector3(0.45, 0.75, 0.35).normalize() },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: DoubleSide,
  });
}

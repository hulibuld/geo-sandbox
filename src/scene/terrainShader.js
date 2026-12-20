// src/scene/terrainShader.js —— 6 视图程序化 GLSL 地形着色器（凹凸法线 / 明渠 / FoS 等值线 / 风场）。
import { ShaderMaterial, Vector3, Color, DoubleSide } from 'three';

const VERT = `
attribute float aMoisture;
attribute float aHazard;
attribute float aVeg;
attribute float aOverlay;
attribute float aDitch;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vMoisture;
varying float vHazard;
varying float vVeg;
varying float vOverlay;
varying float vDitch;
varying float vIsSkirt;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vMoisture = aMoisture;
  vHazard = aHazard;
  vVeg = aVeg;
  vOverlay = aOverlay;
  vDitch = aDitch;
  vIsSkirt = aVeg < -0.5 ? 1.0 : 0.0;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = `
uniform int uViewMode;
uniform vec3 uSunDir;
uniform float uStorm;
uniform float uTime;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vMoisture;
varying float vHazard;
varying float vVeg;
varying float vOverlay;
varying float vDitch;
varying float vIsSkirt;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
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
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.3 + 17.0) * 0.3 + noise(p * 5.1 + 41.0) * 0.15;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunDir);
  vec3 dPdx = dFdx(vWorld);
  vec3 dPdy = dFdy(vWorld);
  float n0 = fbm(vWorld.xz * 34.0);
  float ndx = dFdx(n0);
  float ndy = dFdy(n0);
  vec3 dn = dFdx(N) + dFdy(N);
  vec3 N_detail = normalize(N + cross(dPdx, N) * ndx * 5.0 + cross(N, dPdy) * ndy * 5.0 + dn * 0.16);
  float diff = max(dot(N_detail, L), 0.0);
  float hill = clamp(0.5 + 0.5 * dot(N_detail, L), 0.0, 1.0);

  float slope = 1.0 - clamp(N.y, 0.0, 1.0);
  float n = fbm(vWorld.xz * 18.0);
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
  float mudFlow = noise(vWorld.xz * 26.0 - vec2(0.0, uTime * 0.8));
  vec3 mud = mix(vec3(0.30, 0.16, 0.09), vec3(0.46, 0.26, 0.14), mudFlow);
  col = mix(col, mud, hz * 0.82);

  if (vDitch > 0.5) {
    float flowN = noise(vWorld.xz * 30.0 - vec2(uTime * 0.4, 0.0));
    col = mix(vec3(0.16, 0.22, 0.26), vec3(0.09, 0.14, 0.18), flowN);
  } else if (vDitch > 0.25) {
    col = mix(col, vec3(0.72, 0.74, 0.74), 0.68);
  }

  float strata = sin(vWorld.y * 55.0 + n * 2.0);
  vec3 skirtCol = mix(vec3(0.16, 0.12, 0.09), vec3(0.31, 0.25, 0.19), strata * 0.5 + 0.5);
  col = mix(col, skirtCol, vIsSkirt);

  float ao = mix(0.84, 1.0, smoothstep(0.0, 0.45, vWorld.y));
  ao = mix(ao, 1.0, vIsSkirt);
  float d = vIsSkirt > 0.5 ? 0.45 : diff;
  float sunPower = mix(0.88, 0.34, uStorm);
  float hemiPower = mix(0.46, 0.28, uStorm);
  vec3 sunTint = mix(vec3(1.0, 0.96, 0.88), vec3(0.72, 0.80, 0.90), uStorm);
  vec3 lit = col * ao * (hemiPower + 0.22 * N_detail.y + d * sunPower * sunTint);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N_detail, H), 0.0), 42.0) * (0.08 + wet * 0.65) * (1.0 - uStorm * 0.4);
  lit += vec3(spec);

  if (uViewMode == 1) {
    float fos = clamp(vOverlay * 3.0, 0.0, 3.0);
    vec3 fc = mix(vec3(0.78, 0.16, 0.13), vec3(0.93, 0.68, 0.20), smoothstep(0.85, 1.0, fos));
    fc = mix(fc, vec3(0.56, 0.78, 0.42), smoothstep(1.0, 1.3, fos));
    fc = mix(fc, vec3(0.20, 0.52, 0.30), smoothstep(1.5, 2.2, fos));
    float fw = fwidth(fos) * 1.6 + 0.004;
    float l10 = 1.0 - smoothstep(0.0, fw, abs(fos - 1.0));
    float l13 = 1.0 - smoothstep(0.0, fw, abs(fos - 1.3));
    fc = mix(fc, vec3(0.06, 0.07, 0.08), max(l10, l13) * 0.9);
    lit = mix(fc * (0.55 + 0.6 * hill), lit, vIsSkirt);
  } else if (uViewMode == 2) {
    float w = clamp(vOverlay, 0.0, 1.0);
    vec3 water = mix(vec3(0.16, 0.42, 0.62), vec3(0.32, 0.86, 0.94), smoothstep(0.25, 0.95, w));
    vec3 base = mix(vec3(0.60, 0.62, 0.62), vec3(0.88, 0.89, 0.88), hill);
    vec3 fc = mix(base, water, smoothstep(0.04, 0.75, w));
    lit = mix(fc * (0.78 + 0.3 * hill), lit, vIsSkirt);
  } else if (uViewMode == 3) {
    float e = clamp(vOverlay, 0.0, 1.0);
    vec3 fc = mix(vec3(0.27, 0.48, 0.32), vec3(0.62, 0.68, 0.40), smoothstep(0.0, 0.35, e));
    fc = mix(fc, vec3(0.72, 0.58, 0.36), smoothstep(0.35, 0.7, e));
    fc = mix(fc, vec3(0.88, 0.86, 0.82), smoothstep(0.7, 1.0, e));
    float cl = 1.0 - smoothstep(0.0, 0.06, abs(fract(e * 32.0) - 0.5));
    fc *= 1.0 - cl * 0.12;
    lit = mix(fc * (0.5 + 0.62 * hill), lit, vIsSkirt);
  } else if (uViewMode == 4) {
    float sdeg = clamp(vOverlay, 0.0, 1.0) * 60.0;
    vec3 fc = mix(vec3(0.26, 0.56, 0.34), vec3(0.82, 0.78, 0.34), smoothstep(8.0, 12.0, sdeg));
    fc = mix(fc, vec3(0.88, 0.52, 0.20), smoothstep(23.0, 27.0, sdeg));
    fc = mix(fc, vec3(0.72, 0.18, 0.15), smoothstep(38.0, 42.0, sdeg));
    lit = mix(fc * (0.5 + 0.62 * hill), lit, vIsSkirt);
  } else if (uViewMode == 5) {
    float w = clamp(vOverlay, 0.0, 1.0);
    vec3 fc = mix(vec3(0.80, 0.30, 0.16), vec3(0.80, 0.76, 0.58), smoothstep(0.0, 0.5, w));
    fc = mix(fc, vec3(0.18, 0.28, 0.64), smoothstep(0.5, 1.0, w));
    lit = mix(fc * (0.5 + 0.62 * hill), lit, vIsSkirt);
  } else {
    float contour = smoothstep(0.06, 0.0, abs(fract(vWorld.y * 46.0) - 0.5));
    lit *= 1.0 - contour * 0.07 * (1.0 - vIsSkirt);
  }

  float dist = length(cameraPosition - vWorld);
  float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
  lit = mix(lit, uFogColor, clamp(fogF, 0.0, 0.85));
  gl_FragColor = vec4(lit, uOpacity);
}
`;

export const VIEW_MODES = { REAL: 0, FOS: 1, FLOW: 2, ELEV: 3, SLOPE: 4, WIND: 5 };

export function createTerrainMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uViewMode: { value: 0 },
      uSunDir: { value: new Vector3(0.45, 0.75, 0.35).normalize() },
      uStorm: { value: 0 },
      uTime: { value: 0 },
      uFogColor: { value: new Color(0x1c2b3a) },
      uFogDensity: { value: 0.055 },
      uOpacity: { value: 1.0 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: DoubleSide,
  });
}

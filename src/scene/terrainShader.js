// src/scene/terrainShader.js —— 8 图层地貌着色器：真实地层、FoS、坡度、坡向、汇流、高程、气温、降水。
import {
  ShaderMaterial,
  DataTexture,
  RGBAFormat,
  UnsignedByteType,
  LinearFilter,
  ClampToEdgeWrapping,
  Vector3,
  Color,
  DoubleSide,
} from 'three';

const VERT = `
attribute float aVeg;
attribute float aMoist;
attribute float aHazard;
attribute float aInt;
attribute float aDitch;
attribute float aAccum;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vVeg;
varying float vMoist;
varying float vHazard;
varying float vInt;
varying float vDitch;
varying float vAccum;
varying float vIsSkirt;
void main() {
  vUv = uv;
  vVeg = aVeg; vMoist = aMoist; vHazard = aHazard;
  vInt = aInt; vDitch = aDitch; vAccum = aAccum;
  vIsSkirt = step(aVeg, -0.5);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = `
uniform sampler2D uOverlay;
uniform float uLayer;
uniform float uStorm;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uOpacity;
uniform float uColorblind;
uniform float uContour;
uniform float uContourSpacing;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vVeg;
varying float vMoist;
varying float vHazard;
varying float vInt;
varying float vDitch;
varying float vAccum;
varying float vIsSkirt;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float slope = 1.0 - clamp(vNormal.y, 0.0, 1.0);
  float n = vnoise(vWorld.xz * 26.0) * 0.6 + vnoise(vWorld.xz * 90.0) * 0.4;
  vec3 col;
  if (vIsSkirt > 0.5) {
    float d = -vWorld.y;
    float lam = vnoise(vec2(vWorld.x + vWorld.z, d * 180.0));
    vec3 soil = vec3(0.44, 0.34, 0.23);
    vec3 sed = mix(vec3(0.58, 0.49, 0.36), vec3(0.45, 0.38, 0.28), lam);
    vec3 rock = mix(vec3(0.36, 0.37, 0.39), vec3(0.27, 0.28, 0.31), lam);
    col = d < 0.026 ? soil : (d < 0.082 ? sed : rock);
    float joint = smoothstep(0.46, 0.5, abs(fract(d * 60.0 + n * 0.4) - 0.5));
    col *= 1.0 - joint * 0.18;
  } else {
    vec3 soilC = mix(vec3(0.57, 0.48, 0.35), vec3(0.43, 0.36, 0.26), vMoist);
    vec3 rockC = mix(vec3(0.60, 0.57, 0.52), vec3(0.41, 0.40, 0.39), n);
    float rockMask = smoothstep(0.16, 0.40, slope);
    col = mix(soilC, rockC, rockMask);
    vec3 grass = mix(vec3(0.44, 0.53, 0.31), vec3(0.21, 0.39, 0.20), vVeg);
    col = mix(col, grass, smoothstep(0.10, 0.55, vVeg) * (1.0 - rockMask * 0.55));
    col *= mix(1.0, 0.84, vMoist);
    col *= 0.94 + n * 0.12;
    col = mix(col, vec3(0.80, 0.78, 0.72), step(0.5, vDitch));
    col = mix(col, vec3(0.33, 0.42, 0.24), smoothstep(0.3, 0.7, vInt) * 0.55);
    col = mix(col, vec3(0.45, 0.33, 0.22), smoothstep(0.04, 0.5, vHazard));
    col *= mix(1.0, 0.80, uStorm);
  }
  if (uLayer > 0.5 && vIsSkirt < 0.5) {
    float ov = texture2D(uOverlay, vUv).r;
    vec3 lc;
    if (uLayer < 1.5) {
      lc = mix(vec3(0.78, 0.15, 0.12), vec3(0.94, 0.79, 0.26), smoothstep(0.30, 0.36, ov));
      lc = mix(lc, vec3(0.20, 0.61, 0.36), smoothstep(0.40, 0.46, ov));
    } else if (uLayer < 2.5) {
      lc = mix(vec3(0.30, 0.62, 0.36), vec3(0.94, 0.85, 0.30), smoothstep(0.15, 0.5, ov));
      lc = mix(lc, vec3(0.80, 0.18, 0.12), smoothstep(0.5, 0.9, ov));
    } else if (uLayer < 3.5) {
      float a = ov * 6.2831853;
      lc = vec3(0.5 + 0.45 * cos(a), 0.5 + 0.45 * cos(a - 2.094), 0.5 + 0.45 * cos(a + 2.094));
    } else if (uLayer < 4.5) {
      lc = mix(vec3(0.55, 0.60, 0.55), vec3(0.16, 0.46, 0.73), smoothstep(0.05, 0.72, ov));
      lc = mix(lc, vec3(0.05, 0.20, 0.55), smoothstep(0.74, 0.98, ov));
    } else if (uLayer < 5.5) {
      lc = mix(vec3(0.28, 0.55, 0.36), vec3(0.79, 0.71, 0.43), smoothstep(0.0, 0.45, ov));
      lc = mix(lc, vec3(0.56, 0.43, 0.34), smoothstep(0.45, 0.8, ov));
      lc = mix(lc, vec3(0.93, 0.93, 0.91), smoothstep(0.85, 1.0, ov));
    } else if (uLayer < 6.5) {
      lc = mix(vec3(0.17, 0.37, 0.78), vec3(0.90, 0.90, 0.82), smoothstep(0.0, 0.5, ov));
      lc = mix(lc, vec3(0.82, 0.22, 0.14), smoothstep(0.5, 1.0, ov));
    } else {
      lc = mix(vec3(0.78, 0.86, 0.78), vec3(0.12, 0.42, 0.62), smoothstep(0.0, 0.7, ov));
      lc = mix(lc, vec3(0.05, 0.18, 0.45), smoothstep(0.7, 1.0, ov));
    }
    if (uColorblind > 0.5) {
      float h1 = step(0.5, fract((vWorld.x + vWorld.z) * 90.0));
      float h2 = step(0.5, fract((vWorld.x - vWorld.z) * 90.0));
      float pat = uLayer < 1.5 ? mix(h1, h2, step(0.44, ov)) : h1;
      lc *= mix(1.0, 0.72 + 0.28 * pat, 0.8);
    }
    col = lc * (0.82 + 0.18 * n);
  }
  if (uContour > 0.5 && vIsSkirt < 0.5 && uContourSpacing > 0.00002) {
    float f = vWorld.y / uContourSpacing;
    float w = max(fwidth(f), 0.001);
    float dMinor = abs(fract(f + 0.5) - 0.5);
    float minor = 1.0 - smoothstep(0.0, w * 1.1 + 0.01, dMinor);
    float fm = f / 5.0;
    float wm = max(fwidth(fm), 0.0002);
    float major = 1.0 - smoothstep(0.0, wm * 1.1 + 0.004, abs(fract(fm + 0.5) - 0.5));
    col = mix(col, vec3(0.24, 0.16, 0.09), max(minor * 0.42, major * 0.88));
  }
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunDir);
  float ndl = max(dot(N, L), 0.0);
  float hemi = 0.55 + 0.25 * clamp(N.y, 0.0, 1.0);
  vec3 lit = col * (hemi + ndl * 0.62);
  float dist = length(vWorld - cameraPosition);
  float fog = 1.0 - exp(-uFogDensity * dist);
  lit = mix(lit, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(lit, uOpacity);
}`;

export function createTerrainMaterial(initialOverlay) {
  const size = initialOverlay ? initialOverlay.size : 2;
  const data = new Uint8Array(size * size * 4);
  const tex = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  const material = new ShaderMaterial({
    uniforms: {
      uOverlay: { value: tex },
      uLayer: { value: 0 },
      uStorm: { value: 0 },
      uTime: { value: 0 },
      uSunDir: { value: new Vector3(0.45, 0.8, 0.35).normalize() },
      uFogColor: { value: new Color('#dfe8ee') },
      uFogDensity: { value: 0.07 },
      uOpacity: { value: 1 },
      uColorblind: { value: 0 },
      uContour: { value: 0 },
      uContourSpacing: { value: 0.05 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: false,
    depthWrite: true,
    side: DoubleSide,
  });
  material.userData.overlayTexture = tex;
  return material;
}

export function resizeOverlayTexture(material, size) {
  const tex = material.userData.overlayTexture;
  if (!tex || tex.image.width === size) return tex;
  const data = new Uint8Array(size * size * 4);
  tex.image.data = data;
  tex.image.width = size;
  tex.image.height = size;
  tex.needsUpdate = true;
  return tex;
}

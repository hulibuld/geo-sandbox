// src/scene/terrainShader.js —— PBR 地形着色器：原生接收软阴影、9 图层（含侵蚀热力）、双档微法线与 4 大参数实时直联。
import {
  MeshStandardMaterial, DataTexture, RGBAFormat, UnsignedByteType,
  LinearFilter, ClampToEdgeWrapping, Color, DoubleSide,
} from 'three';

const VERT_PARS = `
attribute float aVeg;
attribute float aMoisture;
attribute float aDitch;
attribute float aErode;
attribute float aRealH;
attribute float aSlope;
varying float vSlope;
varying vec2 vGeoUv;
varying vec3 vGeoWorld;
varying vec3 vGeoNormal;
varying float vVeg;
varying float vMoist;
varying float vDitch;
varying float vErode;
varying float vRealH;
varying float vIsSkirt;
`;

const VERT_BODY = `
vGeoUv = vec2((position.x + 1.0) * 0.5, (-position.z + 1.0) * 0.5);
vVeg = aVeg; vMoist = aMoisture; vDitch = aDitch; vErode = aErode; vRealH = aRealH; vSlope = aSlope;
vIsSkirt = step(aVeg, -0.5);
vGeoWorld = (modelMatrix * vec4(position, 1.0)).xyz;
vGeoNormal = normalize(mat3(modelMatrix) * normal);
`;

const FRAG_PARS = `
uniform sampler2D uOverlay;
uniform float uMinY;
uniform float uMaxY;
uniform float uLayer;
uniform float uBiome;
uniform float uDetail;
uniform float uSeaTemp;
uniform float uSoilZ;
uniform float uStorm;
uniform float uColorblind;
uniform float uContour;
uniform float uContourSpacing;
uniform float uHeightFog;
uniform vec3 uValleyFogColor;
uniform float uValleyFogStrength;
uniform float uGolden;
uniform float uOpacity;
varying vec2 vGeoUv;
varying vec3 vGeoWorld;
varying vec3 vGeoNormal;
varying float vVeg;
varying float vMoist;
varying float vDitch;
varying float vErode;
varying float vRealH;
varying float vSlope;
varying float vIsSkirt;
float gHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gNoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i+vec2(1,0)), f.x), mix(gHash(i+vec2(0,1)), gHash(i+vec2(1,1)), f.x), f.y);
}
float gFbm(vec2 p, float d){
  float v = gNoise(p)*0.55 + gNoise(p*2.6)*0.30;
  if (d > 0.5) v += gNoise(p*6.8)*0.10 + gNoise(p*16.4)*0.05;
  return v;
}
`;

const FRAG_COLOR = `
vec3 geoN = normalize(vGeoNormal);
float slopeRad = clamp(vSlope, 0.0, 1.0) * 1.047;
float n = gFbm(vGeoWorld.xz * 22.0, uDetail);
float elevN = clamp((vGeoWorld.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0);
vec3 col;
if (vIsSkirt > 0.5) {
  float d = clamp((uMinY - vGeoWorld.y) / 0.16, 0.0, 1.0);
  float soilBand = clamp(uSoilZ / 6.0, 0.08, 0.64);
  float lam = gNoise(vec2((vGeoWorld.x + vGeoWorld.z) * 6.0, vGeoWorld.y * 120.0));
  vec3 topSoil = vec3(0.49, 0.36, 0.23) * (0.88 + 0.22 * lam);
  vec3 subRock = mix(vec3(0.37, 0.36, 0.35), vec3(0.24, 0.24, 0.26), lam);
  col = mix(topSoil, subRock, smoothstep(soilBand - 0.04, soilBand + 0.06, d));
  float crack = smoothstep(0.45, 0.5, abs(fract(vGeoWorld.y * 56.0 + n * 0.45) - 0.5));
  col *= 1.06 - crack * 0.15;
} else {
  float rockMask = smoothstep(0.40, 0.72, slopeRad);
  float strata = sin(vGeoWorld.y * 56.0 + n * 2.6) * 0.5 + 0.5;
  float joint = uDetail > 0.5 ? smoothstep(0.83, 0.96, abs(sin((vGeoWorld.x - vGeoWorld.z) * 44.0 + n * 4.8))) : 0.0;
  float gravel = uDetail > 0.5 ? (gNoise(vGeoWorld.xz * 120.0) - 0.5) * 0.10 : 0.0;
  vec3 bareSoil, lushGrass, cliffCol;
  if (uBiome > 3.5 && uBiome < 4.5) {
    bareSoil = mix(vec3(0.84, 0.72, 0.48), vec3(0.73, 0.58, 0.36), smoothstep(0.14, 0.52, slopeRad));
    lushGrass = mix(bareSoil, vec3(0.55, 0.57, 0.35), 0.45);
    cliffCol = vec3(0.66, 0.52, 0.31);
  } else if (uBiome > 1.5 && uBiome < 2.5) {
    bareSoil = mix(vec3(0.36, 0.33, 0.31), vec3(0.26, 0.24, 0.23), elevN);
    lushGrass = vec3(0.31, 0.42, 0.28);
    cliffCol = vec3(0.20, 0.19, 0.20);
  } else if (uBiome > 0.5 && uBiome < 1.5) {
    bareSoil = vec3(0.56, 0.48, 0.36);
    lushGrass = vec3(0.35, 0.52, 0.30);
    cliffCol = mix(vec3(0.67, 0.66, 0.62), vec3(0.52, 0.51, 0.48), strata);
  } else if (uBiome > 2.5 && uBiome < 3.5) {
    bareSoil = mix(vec3(0.82, 0.76, 0.59), vec3(0.58, 0.52, 0.40), smoothstep(0.04, 0.22, elevN));
    lushGrass = mix(vec3(0.82, 0.76, 0.59), vec3(0.37, 0.54, 0.32), smoothstep(0.06, 0.25, elevN));
    cliffCol = vec3(0.51, 0.49, 0.45);
  } else {
    bareSoil = mix(vec3(0.62, 0.53, 0.39), vec3(0.54, 0.45, 0.35), elevN);
    lushGrass = mix(vec3(0.34, 0.53, 0.31), vec3(0.44, 0.55, 0.33), elevN);
    cliffCol = mix(vec3(0.47, 0.45, 0.42), vec3(0.33, 0.32, 0.31), strata);
  }
  cliffCol *= 1.0 - joint * 0.24;
  vec3 baseCol = mix(bareSoil, lushGrass, clamp(vVeg, 0.0, 1.0));
  col = mix(baseCol, cliffCol, rockMask);
  float snowLineM = max(0.0, uSeaTemp / 0.0065);
  float snowMask = smoothstep(snowLineM - 35.0, snowLineM + 65.0, vRealH) * (1.0 - rockMask * 0.65);
  col = mix(col, vec3(0.91, 0.93, 0.96), clamp(snowMask, 0.0, 0.92));
  col = mix(col, vec3(0.26, 0.28, 0.31), clamp(vErode, 0.0, 1.0) * 0.68);
  col = mix(col, vec3(0.76, 0.65, 0.46), clamp(-vErode, 0.0, 1.0) * 0.58);
  col = mix(col, vec3(0.19, 0.35, 0.48), clamp(vDitch, 0.0, 1.0) * 0.65);
  col *= mix(1.0, 0.72, clamp(vMoist * 0.75 + uStorm * 0.24, 0.0, 0.84));
  col *= 0.92 + n * 0.14 + gravel;
  col += vec3(0.24, 0.10, 0.02) * uGolden * smoothstep(0.42, 1.0, elevN);
}
float ov = 0.0;
if (uLayer > 0.5 && vIsSkirt < 0.5) {
  ov = texture2D(uOverlay, vGeoUv).r;
  vec3 lc;
  if (uLayer < 1.5) {
    lc = mix(vec3(0.78, 0.15, 0.12), vec3(0.94, 0.79, 0.26), smoothstep(0.28, 0.35, ov));
    lc = mix(lc, vec3(0.20, 0.61, 0.36), smoothstep(0.40, 0.47, ov));
  } else if (uLayer < 2.5) {
    lc = mix(vec3(0.28, 0.62, 0.36), vec3(0.94, 0.84, 0.28), smoothstep(0.15, 0.5, ov));
    lc = mix(lc, vec3(0.82, 0.18, 0.12), smoothstep(0.5, 0.88, ov));
  } else if (uLayer < 3.5) {
    float a = ov * 6.2831853;
    lc = vec3(0.5+0.44*cos(a), 0.5+0.44*cos(a-2.094), 0.5+0.44*cos(a+2.094));
  } else if (uLayer < 4.5) {
    lc = mix(vec3(0.68, 0.72, 0.66), vec3(0.16, 0.48, 0.76), smoothstep(0.04, 0.70, ov));
    lc = mix(lc, vec3(0.05, 0.20, 0.56), smoothstep(0.72, 0.98, ov));
  } else if (uLayer < 5.5) {
    float stepE = floor(clamp(ov, 0.0, 0.999) * 6.0) / 5.0;
    lc = mix(vec3(0.26, 0.56, 0.36), vec3(0.84, 0.78, 0.44), smoothstep(0.0, 0.42, stepE));
    lc = mix(lc, vec3(0.62, 0.42, 0.28), smoothstep(0.42, 0.78, stepE));
    lc = mix(lc, vec3(0.92, 0.91, 0.89), smoothstep(0.78, 1.0, stepE));
  } else if (uLayer < 6.5) {
    lc = mix(vec3(0.15, 0.36, 0.78), vec3(0.92, 0.91, 0.82), smoothstep(0.0, 0.5, ov));
    lc = mix(lc, vec3(0.84, 0.20, 0.14), smoothstep(0.5, 1.0, ov));
  } else if (uLayer < 7.5) {
    lc = mix(vec3(0.84, 0.88, 0.80), vec3(0.12, 0.45, 0.68), smoothstep(0.0, 0.65, ov));
    lc = mix(lc, vec3(0.05, 0.18, 0.48), smoothstep(0.65, 1.0, ov));
  } else {
    lc = mix(vec3(0.12, 0.42, 0.84), vec3(0.90, 0.90, 0.88), smoothstep(0.14, 0.49, ov));
    lc = mix(lc, vec3(0.86, 0.16, 0.12), smoothstep(0.51, 0.86, ov));
  }
  col = lc * (0.88 + 0.12 * n);
}
// 色觉辅助：每一档叠一种纹理（斜纹 / 反斜纹 / 网格 / 横纹 / 圆点 / 竖纹），档与档之间再压一条分界线——
// 黑白或灰度下靠纹理与分界线就能读出档位，不依赖颜色。真实地貌层按高程分档，其余图层按图层取值分档。
if (uColorblind > 0.5 && vIsSkirt < 0.5) {
  float cv = uLayer > 0.5 ? ov : elevN;
  vec2 p = vGeoWorld.xz * 16.0;
  float b = floor(clamp(cv, 0.0, 0.999) * 6.0);
  float pat = b < 0.5 ? step(0.62, fract(p.x+p.y)) : b < 1.5 ? step(0.62, fract(p.x-p.y))
    : b < 2.5 ? max(step(0.72, fract(p.x+p.y)), step(0.72, fract(p.x-p.y)))
    : b < 3.5 ? step(0.66, fract(p.y)) : b < 4.5 ? (1.0 - step(0.28, length(fract(p)-0.5))) : step(0.62, fract(p.x));
  float ink = dot(col, vec3(0.3, 0.59, 0.11)) < 0.5 ? 1.0 : 0.0;
  col = mix(col, mix(vec3(0.97), vec3(0.06), ink), pat * 0.58);
  float f6 = fract(cv * 6.0);
  float edge = 1.0 - smoothstep(0.0, 0.045, min(f6, 1.0 - f6));
  col = mix(col, vec3(0.05), edge * 0.6);
}
if (uContour > 0.5 && vIsSkirt < 0.5 && uContourSpacing > 0.00002) {
  float f = vGeoWorld.y / uContourSpacing;
  float w = max(fwidth(f), 0.001);
  float minor = 1.0 - smoothstep(0.0, w * 1.15 + 0.01, abs(fract(f + 0.5) - 0.5));
  float fm = f * 0.2;
  float wm = max(fwidth(fm), 0.0002);
  float major = 1.0 - smoothstep(0.0, wm * 1.15 + 0.004, abs(fract(fm + 0.5) - 0.5));
  col = mix(col, vec3(0.22, 0.14, 0.08), max(minor * 0.45, major * 0.90));
}
if (uHeightFog > 0.5 && vIsSkirt < 0.5) {
  float hf = (1.0 - smoothstep(0.0, 0.42, elevN)) * uValleyFogStrength * 0.58;
  col = mix(col, uValleyFogColor, hf);
}
diffuseColor.rgb = col;
diffuseColor.a = uOpacity;
`;

export function createTerrainMaterial(initialOverlay) {
  const size = initialOverlay ? initialOverlay.size : 2;
  const tex = new DataTexture(new Uint8Array(size * size * 4), size, size, RGBAFormat, UnsignedByteType);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  const uniforms = {
    uOverlay: { value: tex }, uMinY: { value: 0 }, uMaxY: { value: 1 },
    uLayer: { value: 0 }, uBiome: { value: 0 }, uDetail: { value: 0 },
    uSeaTemp: { value: 20 }, uSoilZ: { value: 2.0 }, uStorm: { value: 0 },
    uColorblind: { value: 0 }, uContour: { value: 0 }, uContourSpacing: { value: 0.05 },
    uHeightFog: { value: 0 }, uValleyFogColor: { value: new Color('#e8d5c0') },
    uValleyFogStrength: { value: 0 }, uGolden: { value: 0 }, uOpacity: { value: 1 },
  };
  const mat = new MeshStandardMaterial({ roughness: 0.90, metalness: 0.02, side: DoubleSide });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAG_PARS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${FRAG_COLOR}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(0.92, 0.30, clamp(vMoist * 0.78 + uStorm * 0.48, 0.0, 0.88));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nif (uDetail > 0.5 && vIsSkirt < 0.5) { float b = gNoise(vGeoWorld.xz * 72.0); vec3 dB = vec3(dFdx(b), 0.0, dFdy(b)); normal = normalize(normal - dB * 0.48); }`);
  };
  mat.uniforms = uniforms;
  mat.userData.overlayTexture = tex;
  return mat;
}

export function resizeOverlayTexture(material, size) {
  const tex = material.userData.overlayTexture;
  if (!tex || tex.image.width === size) return tex;
  tex.image.data = new Uint8Array(size * size * 4);
  tex.image.width = size;
  tex.image.height = size;
  tex.needsUpdate = true;
  return tex;
}

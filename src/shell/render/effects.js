// shell/render/effects.js —— 天空背景、水面、尘埃粒子、降水云团四个绘制对象（依赖 three 与 WebGL）。
// 所有纹理都是程序化的：水面波纹与云噪声在片元着色器里算，尘埃贴地高度来自当前高程栅格打包的数据纹理。
// 四个对象与视口内置材质的雾化都用同一段公式，按共享 uniform 算，不依赖场景雾。
import {
  BufferGeometry,
  BufferAttribute,
  Mesh,
  Points,
  ShaderMaterial,
  Color,
  Vector2,
  Vector3,
  DataTexture,
  RedFormat,
  FloatType,
  NearestFilter,
  DoubleSide,
  SRGBColorSpace,
} from 'three';
import { makeRng, WORLD } from '../../core.js';
import { buildGridIndices, nodeX, nodeZ } from './block.js';
import {
  DUST_WOBBLE,
  DUST_SIZE_MIN,
  DUST_SIZE_MAX,
  DUST_STRETCH,
  DUST_BAND_ALONG,
  DUST_BAND_ACROSS,
  DUST_BAND_LO,
  DUST_BAND_HI,
  DUST_BAND_SHIFT,
  DUST_LAYER_MAX_M,
  DUST_LAYER_POWER,
  DUST_BOB_M,
  DUST_BOB_RATE_MIN,
  DUST_BOB_RATE_MAX,
  DUST_BOB_PHASE,
  DUST_BOB_FLOOR,
  CLOUD_LIFT_M,
  FOG_REF_DEPTH,
  SKY,
  skyBodyNdc,
  skyBodyRadius,
} from './atmosphere.js';

// 雾：所有绘制对象共用这一段公式，与 atmosphere.js 里的 fogDepth / fogFactor 一一对应。
// 透视相机下 uFogRange 为 0，按片元到相机的距离算；
// 正交相机下片元到相机的距离几乎不随远近变化，改为把沿视图方向的深度在场景深度范围内归一化成 0–1，
// 再乘参考距离，于是近端完全清晰、远端被雾盖住。
const FOG_PARS = /* glsl */ `
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uFogNear;
uniform float uFogRange;
vec3 applyFog(vec3 col, float viewDepth) {
  float d = uFogRange > 0.0 ? clamp((viewDepth - uFogNear) / uFogRange, 0.0, 1.0) * ${FOG_REF_DEPTH.toFixed(2)} : viewDepth;
  float x = uFogDensity * d;
  return mix(col, uFogColor, 1.0 - exp(-x * x));
}
`;

// applyFogToMaterial(material, shared)：给 three 内置材质换上同一段雾公式。
// 内置材质默认吃场景雾；这里关掉它自带的雾片段，改成在色调映射与色彩空间转换之前按共享 uniform 混入雾色，
// 所以雾色始终是线性空间的视口底色，画布透明时背景不会被雾色盖住。
export function applyFogToMaterial(material, shared) {
  material.fog = false;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFogColor = shared.fogColor;
    shader.uniforms.uFogDensity = shared.fogDensity;
    shader.uniforms.uFogNear = shared.fogNear;
    shader.uniforms.uFogRange = shared.fogRange;
    shader.vertexShader = shader.vertexShader
      .replace('#include <fog_pars_vertex>', 'varying float vFogDepth;')
      .replace('#include <fog_vertex>', 'vFogDepth = - mvPosition.z;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <fog_pars_fragment>', `varying float vFogDepth;\n${FOG_PARS}`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.rgb = applyFog( gl_FragColor.rgb, vFogDepth );');
  };
  return material;
}

// ---------------------------------------------------------------- 天空背景
// 一张铺满视口的四边形，画在最底层（不测深度、不写深度）：渐变天空 + 星空 + 日月。
// 日月按方向摆放（skyBodyNdc / skyBodyRadius）：屏幕上的位置只由相机朝向决定，相机平移、缩放都不动它们，
// 视直径按角度给定——远距离的天体没有视差，在画面上只是一个小亮盘，外面罩着眩光与大气散射。
// 正交相机下没有「无穷远的天空」：星空按片元视线与半径 STAR_R 的天球求交，用交点的世界坐标取格点哈希，
// 于是相机转动时星空跟着世界走。
const STAR_R = 6.0;
const STAR_CELLS = 26.0;
const SKY_VERT = /* glsl */ `
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;
const SKY_FRAG = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec2 uSunNdc;
uniform float uSunR;
uniform float uSunA;
uniform vec3 uSunCol;
uniform vec2 uMoonNdc;
uniform float uMoonR;
uniform float uMoonA;
uniform float uAspect;
uniform float uStars;
uniform float uPaper;
uniform vec3 uScatCol;
uniform float uScatR;
uniform float uScatK;
uniform float uTime;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamFwd;
uniform vec2 uRayScale;
uniform vec2 uHalf;
uniform vec3 uCenter;
varying vec2 vNdc;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

void main() {
  float t = clamp(vNdc.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uBottom, uTop, t * t * (3.0 - 2.0 * t));

  // 星空：只在天黑后出现，随时间微微闪烁
  if (uStars > 0.002) {
    vec3 dir = normalize(uCamFwd + uCamRight * (vNdc.x * uRayScale.x) + uCamUp * (vNdc.y * uRayScale.y));
    vec3 oc = uCamPos + uCamRight * (vNdc.x * uHalf.x) + uCamUp * (vNdc.y * uHalf.y) - uCenter;
    float b = dot(oc, dir);
    float disc = b * b - (dot(oc, oc) - ${STAR_R.toFixed(1)} * ${STAR_R.toFixed(1)});
    if (disc > 0.0) {
      vec3 p = (oc + dir * (-b + sqrt(disc))) * ${STAR_CELLS.toFixed(1)};
      float h = hash13(floor(p));
      float d = length(fract(p) - 0.5);
      float tw = 0.75 + 0.25 * sin(uTime * 1.7 + h * 80.0);
      col += vec3(0.86, 0.9, 1.0) * step(0.988, h) * (1.0 - smoothstep(0.05, 0.17, d)) * tw * uStars;
    }
  }

  // 月亮：边缘略暗的浅色圆盘加一圈淡晕；自带纸底的纸面上不画光晕，圆盘换成在纸色上看得见的灰蓝
  vec2 dm = (vNdc - uMoonNdc) * vec2(uAspect, 1.0);
  float dMoon = length(dm);
  float rm = dMoon / max(uMoonR, 1e-5);
  float moon = (1.0 - smoothstep(0.9, 1.0, rm)) * uMoonA;
  float limb = sqrt(max(0.0, 1.0 - rm * rm));
  vec3 moonCol = mix(vec3(0.93, 0.95, 1.0), vec3(0.56, 0.65, 0.84), uPaper);
  col += vec3(0.5, 0.62, 0.9) * exp(-dMoon / (uMoonR * 2.6)) * 0.22 * uMoonA * (1.0 - moon) * (1.0 - uPaper);
  col = mix(col, moonCol * (0.72 + 0.28 * limb), moon);

  // 太阳：远距离的小亮盘 + 眩光（贴着日轮的内晕、铺开的辉光与六道星芒）+ 大气散射；
  // 太阳越低，散射圈越宽、越暖、越浓；自带纸底的纸面上只留日轮、淡晕与琥珀色的盘
  vec2 ds = (vNdc - uSunNdc) * vec2(uAspect, 1.0);
  float dSun = length(ds);
  float rs = dSun / max(uSunR, 1e-5);
  float sun = (1.0 - smoothstep(0.8, 1.0, rs)) * uSunA;
  // 眩光的三层：贴着日轮向外指数衰减的内晕、铺开到十几个日轮半径的辉光、六道主芒加交错的小芒
  // 尺寸按视口半高给定（不跟日轮半径走）：日轮缩得再小，眩光照样铺得开
  float corona = exp(-max(dSun - uSunR, 0.0) / 0.03);
  float glow = exp(-dSun / 0.16);
  float ang = dSun > 1e-5 ? atan(ds.y, ds.x) : 0.0;
  float rays = pow(abs(cos(ang * 3.0)), 48.0) * 0.55 + pow(abs(cos(ang * 3.0 + 0.7853982)), 160.0) * 0.3;
  float burst = rays * exp(-dSun / 0.3) * smoothstep(uSunR * 0.9, uSunR * 2.4, dSun);
  float glare = (corona * 0.8 + glow * 0.3 + burst) * (1.0 - 0.6 * uPaper);
  col += uSunCol * glare * uSunA * (1.0 - sun);
  col += uScatCol * (exp(-dSun / uScatR) * uScatK) * (1.0 - uPaper);
  vec3 sunDisc = mix(uSunCol * (1.6 + 0.6 * sqrt(max(0.0, 1.0 - rs * rs))), vec3(0.617, 0.262, 0.021), uPaper);
  col = mix(col, sunDisc, sun);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

const SUN_DISC_LOW = [255, 170, 96];
const SUN_DISC_HIGH = [255, 238, 196];

// createSkyLayer(shared)：铺满视口的背景四边形。shared 只取 uTime（星光闪烁）。
export function createSkyLayer(shared) {
  const geom = new BufferGeometry();
  geom.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geom.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1));
  const uniforms = {
    uTime: shared.time,
    uTop: { value: new Color(0x86bae8) },
    uBottom: { value: new Color(0xe2f0f9) },
    uSunNdc: { value: new Vector2(0, 0) },
    uSunR: { value: 0.05 },
    uSunA: { value: 0 },
    uSunCol: { value: new Color(0xffeec4) },
    uMoonNdc: { value: new Vector2(0, 0) },
    uMoonR: { value: 0.04 },
    uMoonA: { value: 0 },
    uAspect: { value: 1 },
    uStars: { value: 0 },
    uPaper: { value: 0 },
    uScatCol: { value: new Color(0xfff8ec) },
    uScatR: { value: 0.2 },
    uScatK: { value: 0.2 },
    uCamPos: { value: new Vector3() },
    uCamRight: { value: new Vector3(1, 0, 0) },
    uCamUp: { value: new Vector3(0, 1, 0) },
    uCamFwd: { value: new Vector3(0, 0, -1) },
    uRayScale: { value: new Vector2(0, 0) },
    uHalf: { value: new Vector2(1, 1) },
    uCenter: { value: new Vector3() },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
  });
  const mesh = new Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000; // 不透明对象里排最前：先铺背景，后面的地形与叠加层盖在它上面
  const fwd = new Vector3();
  const basis = { right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1] };
  const horizon = new Color(); // 当前的地平线色（线性），视口拿它当雾色
  const setRgb = (c, rgb) => c.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, SRGBColorSpace);

  return {
    mesh,
    horizon,
    // setSky(s, paint, paperBg)：按时刻状态写天空颜色、日月显隐与太阳周围的散射。
    // paint 为 false（自带纸底的纸面）时背景留成纸面底色，不画渐变、星空与散射，日月照常画。
    setSky(s, paint, paperBg) {
      if (paint) {
        setRgb(uniforms.uTop.value, s.sky.top);
        setRgb(uniforms.uBottom.value, s.sky.bottom);
      } else {
        uniforms.uTop.value.copy(paperBg);
        uniforms.uBottom.value.copy(paperBg);
      }
      horizon.copy(uniforms.uBottom.value);
      uniforms.uStars.value = paint ? s.night : 0;
      uniforms.uPaper.value = paint ? 0 : 1;
      setRgb(uniforms.uScatCol.value, s.scatter.color);
      uniforms.uScatR.value = s.scatter.radius;
      uniforms.uScatK.value = s.scatter.strength;
      const k = Math.min(1, Math.max(0, s.sun.elevDeg / 25));
      setRgb(uniforms.uSunCol.value, [
        SUN_DISC_LOW[0] + (SUN_DISC_HIGH[0] - SUN_DISC_LOW[0]) * k,
        SUN_DISC_LOW[1] + (SUN_DISC_HIGH[1] - SUN_DISC_LOW[1]) * k,
        SUN_DISC_LOW[2] + (SUN_DISC_HIGH[2] - SUN_DISC_LOW[2]) * k,
      ]);
      uniforms.uSunA.value = s.sun.vis;
      uniforms.uMoonA.value = s.moon.vis;
    },
    // setView(camera, aspect, dome, centerY, s)：按当前相机朝向把日月放到屏幕上，并给出星空用的相机基。
    // dome 是 skyScreenDome 的标定结果（轨迹半径与中心的屏幕位置）；centerY 是星空所在天球的球心高度。
    setView(camera, aspect, dome, centerY, s) {
      camera.updateMatrixWorld();
      uniforms.uAspect.value = aspect > 0 ? aspect : 1;
      const ortho = !!camera.isOrthographicCamera;
      const tanY = ortho ? 0 : Math.tan((camera.fov * Math.PI) / 360);
      const tanX = ortho ? 0 : tanY * camera.aspect;
      uniforms.uRayScale.value.set(tanX, tanY);
      uniforms.uHalf.value.set(ortho ? (camera.right - camera.left) / 2 / camera.zoom : 0, ortho ? (camera.top - camera.bottom) / 2 / camera.zoom : 0);
      uniforms.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
      uniforms.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
      uniforms.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1);
      camera.getWorldDirection(fwd);
      uniforms.uCamFwd.value.copy(fwd);
      uniforms.uCenter.value.set(0, centerY, 0);
      const right = uniforms.uCamRight.value;
      const up = uniforms.uCamUp.value;
      basis.right[0] = right.x;
      basis.right[1] = right.y;
      basis.right[2] = right.z;
      basis.up[0] = up.x;
      basis.up[1] = up.y;
      basis.up[2] = up.z;
      basis.fwd[0] = fwd.x;
      basis.fwd[1] = fwd.y;
      basis.fwd[2] = fwd.z;
      const place = (body, ndc, angDeg) => {
        const p = skyBodyNdc(body.dir, basis, dome, uniforms.uAspect.value, tanX, tanY);
        if (!p) {
          ndc.value.set(9, 9); // 透视下天体在相机背后时挪到屏幕外
          return 1e-4;
        }
        ndc.value.set(p[0], p[1]);
        return skyBodyRadius(angDeg, tanY);
      };
      uniforms.uSunR.value = place(s.sun, uniforms.uSunNdc, SKY.SUN_ANG_DEG);
      uniforms.uMoonR.value = place(s.moon, uniforms.uMoonNdc, SKY.MOON_ANG_DEG);
    },
  };
}

// ---------------------------------------------------------------- 水面
const WATER_VERT = /* glsl */ `
attribute float aTerrainH;
attribute float aSurfaceH;
#ifdef WALL
attribute float aIsTop;
#endif
uniform float uK;
varying float vTerrainH;
varying float vSurfaceH;
varying vec3 vWorldPos;
varying float vViewDepth;
void main() {
  vTerrainH = aTerrainH;
  vSurfaceH = aSurfaceH;
#ifdef WALL
  // 四壁截面：上沿取水面、下沿取地表
  float h = mix(aTerrainH, aSurfaceH, aIsTop);
#else
  float h = aSurfaceH;
#endif
  vec4 wp = modelMatrix * vec4(position.x, h * uK, position.z, 1.0);
  vWorldPos = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vViewDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform float uDepthMax;
uniform float uShore;
uniform vec3 uShallow;
uniform vec3 uDeep;
uniform vec3 uSky;
uniform vec3 uSunDir;
uniform float uSunInt;
varying float vTerrainH;
varying float vSurfaceH;
varying vec3 vWorldPos;
varying float vViewDepth;
${FOG_PARS}
void main() {
  float depth = vSurfaceH - vTerrainH;
  // 岸线软边：深度从 0 到 uShore 逐渐显形，不做硬剔除
  float shore = smoothstep(0.0, uShore, depth);
  if (shore <= 0.002) discard;
  float t = smoothstep(0.0, uDepthMax, depth);
  vec3 col = mix(uShallow, uDeep, t);
#ifdef WALL
  // 四壁水体截面：按水深上浅下深
  float alpha = mix(0.7, 0.95, t) * shore;
#else
  // 程序化波纹法线：三组方向不同的正弦叠加
  vec2 p = vWorldPos.xz * 9.0;
  vec2 g = vec2(0.0);
  g += vec2(1.0, 0.6) * cos(dot(p, vec2(1.0, 0.6)) * 1.3 + uTime * 1.3) * 0.10;
  g += vec2(-0.5, 1.0) * cos(dot(p, vec2(-0.5, 1.0)) * 2.1 - uTime * 1.7) * 0.07;
  g += vec2(0.8, -0.9) * cos(dot(p, vec2(0.8, -0.9)) * 3.7 + uTime * 2.3) * 0.05;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 v = normalize(cameraPosition - vWorldPos);
  float cosT = max(dot(v, n), 0.0);
  // 菲涅耳提亮
  float fres = 0.02 + 0.98 * pow(1.0 - cosT, 5.0);
  col = mix(col, uSky, fres * 0.55);
  // 高光
  vec3 r = reflect(-uSunDir, n);
  float spec = pow(max(dot(r, v), 0.0), 120.0);
  col += vec3(1.0, 0.97, 0.9) * spec * uSunInt * 0.5;
  float alpha = mix(0.5, 0.92, t) * shore;
#endif
  col = applyFog(col, vViewDepth);
  gl_FragColor = vec4(col, alpha);
}
`;

const WATER_RENDER_ORDER = 2;

// createWaterLayer(shared)：shared 是视口共享的 uniform（uK / uTime / 雾 / 太阳）。
// 水面网格与四壁截面共用同一套着色器，WALL 宏区分两者。
export function createWaterLayer(shared) {
  const uniforms = {
    uK: shared.k,
    uTime: shared.time,
    uFogColor: shared.fogColor,
    uFogDensity: shared.fogDensity,
    uFogNear: shared.fogNear,
    uFogRange: shared.fogRange,
    uSunDir: shared.sunDir,
    uSunInt: shared.sunInt,
    uDepthMax: { value: 30 },
    uShore: { value: 1.5 },
    uShallow: { value: new Color(0x5fb7d6) },
    uDeep: { value: new Color(0x0f4c7a) },
    uSky: { value: new Color(0xcfe6f5) },
  };
  const makeMaterial = (wall) =>
    new ShaderMaterial({
      uniforms,
      defines: wall ? { WALL: 1 } : {},
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
  const surface = new Mesh(new BufferGeometry(), makeMaterial(0));
  const walls = new Mesh(new BufferGeometry(), makeMaterial(1));
  for (const o of [surface, walls]) {
    o.frustumCulled = false;
    o.renderOrder = WATER_RENDER_ORDER;
    o.visible = false;
  }
  let curN = 0;

  function rebuild(N) {
    for (const o of [surface, walls]) {
      o.geometry.dispose();
      o.geometry = new BufferGeometry();
    }
    // 水面网格：与地形同分辨率，x / z 与地形一致，y 由着色器按水面高度算
    const pos = new Float32Array(N * N * 3);
    for (let j = 0; j < N; j++) {
      const z = nodeZ(j, N);
      for (let i = 0; i < N; i++) {
        const p = (j * N + i) * 3;
        pos[p] = nodeX(i, N);
        pos[p + 2] = z;
      }
    }
    const sg = surface.geometry;
    sg.setIndex(new BufferAttribute(buildGridIndices(N), 1));
    sg.setAttribute('position', new BufferAttribute(pos, 3));
    sg.setAttribute('aTerrainH', new BufferAttribute(new Float32Array(N * N), 1));
    sg.setAttribute('aSurfaceH', new BufferAttribute(new Float32Array(N * N), 1));
    const wg = walls.geometry;
    wg.setIndex(new BufferAttribute(new Uint32Array(24 * (N - 1)), 1));
    wg.setAttribute('position', new BufferAttribute(new Float32Array(8 * N * 3), 3));
    wg.setAttribute('aTerrainH', new BufferAttribute(new Float32Array(8 * N), 1));
    wg.setAttribute('aSurfaceH', new BufferAttribute(new Float32Array(8 * N), 1));
    wg.setAttribute('aIsTop', new BufferAttribute(new Float32Array(8 * N), 1));
    curN = N;
  }

  return {
    surface,
    walls,
    // setData(N, terrainH, surfaceH, wall, range)：重传顶点属性；range.wetCells 为 0 时整体不画
    setData(N, terrainH, surfaceH, wall, range) {
      if (!range || range.wetCells === 0) {
        surface.visible = false;
        walls.visible = false;
        return;
      }
      if (N !== curN) rebuild(N);
      uniforms.uDepthMax.value = Math.min(150, Math.max(8, range.maxDepth));
      const sa = surface.geometry.attributes;
      sa.aTerrainH.array.set(terrainH);
      sa.aTerrainH.needsUpdate = true;
      sa.aSurfaceH.array.set(surfaceH);
      sa.aSurfaceH.needsUpdate = true;
      const wa = walls.geometry.attributes;
      wa.position.array.set(wall.positions);
      wa.position.needsUpdate = true;
      wa.aTerrainH.array.set(wall.terrainH);
      wa.aTerrainH.needsUpdate = true;
      wa.aSurfaceH.array.set(wall.surfaceH);
      wa.aSurfaceH.needsUpdate = true;
      wa.aIsTop.array.set(wall.isTop);
      wa.aIsTop.needsUpdate = true;
      walls.geometry.index.array.set(wall.indices);
      walls.geometry.index.needsUpdate = true;
      surface.visible = true;
      walls.visible = true;
    },
    hide() {
      surface.visible = false;
      walls.visible = false;
    },
  };
}

// ---------------------------------------------------------------- 尘埃粒子
const DUST_VERT = /* glsl */ `
attribute vec2 aLife;
attribute float aLift;
uniform float uTime;
uniform vec2 uDir;
uniform float uSpeedU;
uniform float uK;
uniform float uSize;
uniform float uStretch;
uniform float uPixelRatio;
uniform float uOrtho;
uniform sampler2D uHeightTex;
uniform float uN;
varying float vAlpha;
varying float vViewDepth;
varying vec2 vAxis;

// 贴地高度：按当前栅格双线性取高程（米）
float groundH(vec2 p) {
  vec2 f = clamp((p + 1.0) * 0.5 * (uN - 1.0), 0.0, uN - 1.0);
  vec2 i0 = floor(f);
  vec2 t = f - i0;
  int n = int(uN) - 1;
  ivec2 a = ivec2(i0);
  ivec2 b = min(a + ivec2(1), ivec2(n));
  float h00 = texelFetch(uHeightTex, ivec2(a.x, a.y), 0).r;
  float h10 = texelFetch(uHeightTex, ivec2(b.x, a.y), 0).r;
  float h01 = texelFetch(uHeightTex, ivec2(a.x, b.y), 0).r;
  float h11 = texelFetch(uHeightTex, ivec2(b.x, b.y), 0).r;
  return mix(mix(h00, h10, t.x), mix(h01, h11, t.x), t.y);
}

// 格点哈希与低频噪声：与 Node 自测里的 hash2 / valueNoise 是同一套整数运算
float cellHash(ivec2 c) {
  uint h = uint(c.x) * 374761393u + uint(c.y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= h >> 16u;
  return float(h) / 4294967296.0;
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * (3.0 - 2.0 * f);
  ivec2 c = ivec2(i);
  float a = cellHash(c);
  float b = cellHash(c + ivec2(1, 0));
  float cc = cellHash(c + ivec2(0, 1));
  float d = cellHash(c + ivec2(1, 1));
  return a + (b - a) * u.x + (cc - a) * u.y + (a - b - cc + d) * u.x * u.y;
}
// 密度权重：噪声坐标按风向展开，顺风方向频率低、横风方向频率高，密度沿风向拉长成带、成团
float dustDensity(vec2 p) {
  float u = dot(p, uDir);
  float v = dot(p, vec2(-uDir.y, uDir.x));
  float n = valueNoise(vec2(u * ${DUST_BAND_ALONG.toFixed(4)} + ${DUST_BAND_SHIFT.toFixed(4)} + 11.3, v * ${DUST_BAND_ACROSS.toFixed(4)} + ${DUST_BAND_SHIFT.toFixed(4)} + 4.7));
  return smoothstep(${DUST_BAND_LO.toFixed(4)}, ${DUST_BAND_HI.toFixed(4)}, n);
}

void main() {
  // position.xy 是出生点（域坐标），position.z 是随机数；位置按时间解析计算，CPU 端不逐粒子更新
  float seed = position.z;
  float life = aLife.x;
  float u = uTime / life + aLife.y;
  float age = fract(u);
  float s = uSpeedU * age * life;
  float wob = sin(uTime * (0.7 + seed * 0.9) + seed * 40.0) * ${DUST_WOBBLE.toFixed(4)};
  vec2 p = vec2(position.x + uDir.x * s - uDir.y * wob, position.y + uDir.y * s + uDir.x * wob);
  p = p - 2.0 * floor((p + 1.0) * 0.5);
  float h = groundH(p);
  // 离地高度（米）：基础高度按幂分布（贴地最密、往上渐稀），再叠一个随时间的小幅起伏；与 dustLiftM 是同一套写法
  float liftM = ${DUST_LAYER_MAX_M.toFixed(1)} * pow(aLift, ${DUST_LAYER_POWER.toFixed(4)});
  liftM += sin(uTime * (${DUST_BOB_RATE_MIN.toFixed(4)} + ${(DUST_BOB_RATE_MAX - DUST_BOB_RATE_MIN).toFixed(4)} * aLift) + aLift * ${DUST_BOB_PHASE.toFixed(4)}) * ${DUST_BOB_M.toFixed(4)} * (${DUST_BOB_FLOOR.toFixed(4)} + ${(1 - DUST_BOB_FLOOR).toFixed(4)} * aLift);
  liftM = clamp(liftM, 0.0, ${DUST_LAYER_MAX_M.toFixed(1)});
  // 视觉高度 =（地表高程 + 离地高度）× k，与地形用同一套垂直夸张换算
  vec4 mv = viewMatrix * modelMatrix * vec4(p.x, (h + liftM) * uK, -p.y, 1.0);
  vViewDepth = -mv.z;
  vec4 clipA = projectionMatrix * mv;
  gl_Position = clipA;
  // 沿风向再取一点投影到屏幕，算出风向在屏幕上的方向：粒子按它画成顺风短条
  vec2 p2 = p + uDir * 0.04;
  vec4 clipB = projectionMatrix * viewMatrix * modelMatrix * vec4(p2.x, (groundH(p2) + liftM) * uK, -p2.y, 1.0);
  vec2 axis = (clipB.xy / max(1e-4, clipB.w) - clipA.xy / max(1e-4, clipA.w)) * vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.0);
  float axisLen = length(axis);
  vAxis = axisLen > 1e-5 ? axis / axisLen : vec2(1.0, 0.0);
  // 寿命淡入淡出 × 成带密度：带外的粒子不显形
  vAlpha = smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(0.75, 1.0, age)) * dustDensity(p);
  float size = uSize * (0.6 + 0.8 * seed);
  float att = uOrtho > 0.5 ? 1.0 : 2.6 / max(0.3, -mv.z);
  // 短轴屏幕直径夹在 2–5 像素之间，点精灵边长取长轴（短轴 × 拉伸倍数），再乘像素比换算成设备像素
  gl_PointSize = clamp(size * att, ${DUST_SIZE_MIN.toFixed(1)}, ${DUST_SIZE_MAX.toFixed(1)}) * uStretch * uPixelRatio;
}
`;

const DUST_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uStretch;
varying float vAlpha;
varying float vViewDepth;
varying vec2 vAxis;
${FOG_PARS}
void main() {
  vec2 c = gl_PointCoord - 0.5;
  // gl_PointCoord 的 y 向下，风向的 y 向上：沿风向的分量按 (x, -y) 投影；椭圆关于两轴对称，方向正负不影响形状
  vec2 q = vec2(dot(c, vec2(vAxis.x, -vAxis.y)), dot(c, vec2(vAxis.y, vAxis.x)));
  // 长轴占满点精灵，短轴按拉伸倍数收窄；边缘做软衰减，不画硬边
  float d = length(vec2(q.x, q.y * uStretch)) * 2.0;
  float a = (1.0 - smoothstep(0.35, 1.0, d)) * vAlpha * uOpacity;
  if (a <= 0.002) discard;
  gl_FragColor = vec4(applyFog(uColor, vViewDepth), a);
}
`;

const DUST_RENDER_ORDER = 5;
const DUST_LIFE_MIN = 4;
const DUST_LIFE_MAX = 9;
const DUST_SEED = 20240611;

// createDustLayer(shared, maxCount)：粒子属性只在创建时生成一次，之后只改 uniform 与绘制数量。
export function createDustLayer(shared, maxCount) {
  const rng = makeRng(DUST_SEED);
  const pos = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount * 2);
  const lift = new Float32Array(maxCount);
  for (let i = 0; i < maxCount; i++) {
    pos[i * 3] = rng.uniform(-1, 1);
    pos[i * 3 + 1] = rng.uniform(-1, 1);
    pos[i * 3 + 2] = rng.next();
    life[i * 2] = rng.uniform(DUST_LIFE_MIN, DUST_LIFE_MAX);
    life[i * 2 + 1] = rng.next();
    lift[i] = rng.next(); // 离地高度的随机数：0 贴地，越接近 1 越高
  }
  const geom = new BufferGeometry();
  geom.setAttribute('position', new BufferAttribute(pos, 3));
  geom.setAttribute('aLife', new BufferAttribute(life, 2));
  geom.setAttribute('aLift', new BufferAttribute(lift, 1));
  geom.setDrawRange(0, 0);
  const uniforms = {
    uTime: shared.time,
    uK: shared.k,
    uFogColor: shared.fogColor,
    uFogDensity: shared.fogDensity,
    uFogNear: shared.fogNear,
    uFogRange: shared.fogRange,
    uDir: { value: new Vector2(1, 0) },
    uSpeedU: { value: 0 },
    uSize: { value: 2.2 },
    uStretch: { value: DUST_STRETCH },
    uPixelRatio: { value: 1 },
    uOrtho: { value: 0 },
    uHeightTex: { value: null },
    uN: { value: 1 },
    uColor: { value: new Color(0xd8c49a) },
    uOpacity: { value: 0 },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthWrite: false,
  });
  const points = new Points(geom, mat);
  points.frustumCulled = false;
  points.renderOrder = DUST_RENDER_ORDER;
  points.visible = false;
  let tex = null;

  return {
    points,
    // setHeight(data, N)：把当前高程栅格打包成数据纹理，粒子在顶点着色器里按它贴地
    setHeight(data, N) {
      if (!tex || tex.image.width !== N) {
        if (tex) tex.dispose();
        tex = new DataTexture(new Float32Array(data), N, N, RedFormat, FloatType);
        tex.minFilter = NearestFilter;
        tex.magFilter = NearestFilter;
        tex.generateMipmaps = false;
        uniforms.uHeightTex.value = tex;
      } else {
        tex.image.data.set(data);
      }
      tex.needsUpdate = true;
      uniforms.uN.value = N;
    },
    // set({ count, opacity, size, dirDeg, speed })：浓度映射出来的绘制数量、不透明度、粒径，以及风向风速
    set({ count, opacity, size, dirDeg, speed }) {
      const n = Math.max(0, Math.min(maxCount, Math.floor(count) || 0));
      geom.setDrawRange(0, n);
      uniforms.uOpacity.value = opacity;
      uniforms.uSize.value = size;
      const th = (dirDeg * Math.PI) / 180;
      uniforms.uDir.value.set(Math.cos(th), Math.sin(th));
      uniforms.uSpeedU.value = speed / WORLD.METERS_PER_UNIT;
      points.visible = n > 0 && opacity > 0;
    },
    setColor(hex) {
      uniforms.uColor.value.setHex(hex);
    },
    setPixelRatio(pr) {
      uniforms.uPixelRatio.value = pr;
    },
    setOrtho(on) {
      uniforms.uOrtho.value = on ? 1 : 0;
    },
  };
}

// ---------------------------------------------------------------- 降水云团
const CLOUD_VERT = /* glsl */ `
attribute vec3 aCenter;
attribute vec2 aCorner;
attribute vec2 aInfo;
uniform float uK;
uniform float uLiftM;
uniform float uSize;
varying vec2 vUv;
varying vec2 vInfo;
varying vec3 vWorldPos;
varying float vViewDepth;
void main() {
  vUv = aCorner;
  vInfo = aInfo;
  vec3 pos = vec3(aCenter.x + aCorner.x * uSize, (aCenter.y + uLiftM) * uK, aCenter.z + aCorner.y * uSize);
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vWorldPos = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vViewDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const CLOUD_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uLight;
uniform vec3 uDark;
uniform float uOpacity;
varying vec2 vUv;
varying vec2 vInfo;
varying vec3 vWorldPos;
varying float vViewDepth;
${FOG_PARS}
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s;
}
void main() {
  float r = length(vUv);
  float fall = 1.0 - smoothstep(0.25, 1.0, r);
  // 解析噪声：随时间缓慢平移，每个云片有自己的偏移
  vec2 q = vWorldPos.xz * 5.0 + vec2(uTime * 0.03, uTime * 0.017) + vInfo.y * 13.0;
  float n = fbm(q);
  float a = fall * smoothstep(0.28, 0.72, n + fall * 0.25) * (0.35 + 0.65 * vInfo.x) * uOpacity;
  if (a <= 0.003) discard;
  vec3 col = mix(uLight, uDark, clamp(vInfo.x * 0.8 + (1.0 - n) * 0.3, 0.0, 1.0));
  gl_FragColor = vec4(applyFog(col, vViewDepth), a);
}
`;

const CLOUD_RENDER_ORDER = 4;

// createCloudLayer(shared)：云片几何按降水强度场重建；不下雨处不产生云片。
export function createCloudLayer(shared) {
  const uniforms = {
    uTime: shared.time,
    uK: shared.k,
    uFogColor: shared.fogColor,
    uFogDensity: shared.fogDensity,
    uFogNear: shared.fogNear,
    uFogRange: shared.fogRange,
    uLiftM: { value: CLOUD_LIFT_M },
    uSize: { value: 0.1 },
    uLight: { value: new Color(0xf2f4f7) },
    uDark: { value: new Color(0x8a94a3) },
    uOpacity: { value: 0.85 },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader: CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  const mesh = new Mesh(new BufferGeometry(), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = CLOUD_RENDER_ORDER;
  mesh.visible = false;
  return {
    mesh,
    // setQuads(quads)：quads 为 buildCloudQuads 的输出；传 null 表示不画
    setQuads(quads) {
      if (!quads || quads.count === 0) {
        mesh.visible = false;
        return;
      }
      mesh.geometry.dispose();
      const geom = new BufferGeometry();
      geom.setIndex(new BufferAttribute(quads.indices, 1));
      geom.setAttribute('aCenter', new BufferAttribute(quads.centers, 3));
      geom.setAttribute('aCorner', new BufferAttribute(quads.corners, 2));
      geom.setAttribute('aInfo', new BufferAttribute(quads.info, 2));
      // 顶点着色器不读 position，但半透明对象排序要靠它算包围球，这里填云片中心
      geom.setAttribute('position', new BufferAttribute(quads.centers, 3));
      mesh.geometry = geom;
      uniforms.uSize.value = quads.size;
      mesh.visible = true;
    },
  };
}

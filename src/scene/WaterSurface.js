// src/scene/WaterSurface.js —— 海岸/平原剧本的海洋与湖泊（官方 Water + 程序化法线贴图，无外部资源）。
import {
  PlaneGeometry, DataTexture, RGBAFormat, LinearFilter, RepeatWrapping, UnsignedByteType,
  Vector3, Color,
} from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { heightToY } from './TerrainMesh.js';

function makeNormalTexture(size) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const nx = Math.sin(u * 3 + Math.sin(v * 2) * 1.4) * 0.5;
      const nz = Math.sin(v * 4 + Math.cos(u * 3) * 1.2) * 0.5;
      const ny = Math.sqrt(Math.max(0.05, 1 - nx * nx - nz * nz));
      const o = (y * size + x) * 4;
      data[o] = Math.round((nx * 0.5 + 0.5) * 255);
      data[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[o + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[o + 3] = 255;
    }
  }
  const tex = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const WATER_CLEAR = new Color('#1f6a94');
const WATER_STORM = new Color('#3a5f6e');
const COAST_CLEAR = new Color('#0c3f66');
const COAST_STORM = new Color('#244a5c');

export function createWaterSurface(scene) {
  const geo = new PlaneGeometry(2.0, 2.0);
  geo.rotateX(-Math.PI / 2);
  const normals = makeNormalTexture(256);
  const sunDir = new Vector3(0.4, 0.8, 0.3).normalize();
  const water = new Water(geo, {
    textureWidth: 512, textureHeight: 512, waterNormals: normals,
    sunDirection: sunDir, sunColor: 0xfff4dc, waterColor: 0x1f6a94,
    distortionScale: 1.4, fog: true,
  });
  // 深海蓝青：压低漫射与天空反射占比并保留高光，避免海面被亮天空洗成灰白。
  const wmat = water.material;
  wmat.fragmentShader = wmat.fragmentShader.replace(
    '( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )',
    '( sunColor * diffuseLight * 0.08 + scatter * 1.8 ) * getShadowMask(), ( waterColor + reflectionSample * 0.09 + reflectionSample * specularLight * 0.7 )',
  );
  water.visible = false;
  scene.add(water);

  function update(dt, sim, state, terrain, q) {
    const level = sim && sim.built ? sim.built.waterLevel : null;
    const show = level != null && (sim.landformId === 'coast' || sim.landformId === 'plain');
    water.visible = !!show;
    if (!show) return;
    const coast = sim.landformId === 'coast';
    const y = heightToY(level, sim.datum, sim.ve);
    water.position.set(0, y, 0);
    const u = water.material.uniforms;
    u.time.value += dt * 0.55;
    const sky = state._skyState;
    if (sky) {
      sunDir.set(sky.lightDir[0], sky.lightDir[1], sky.lightDir[2]);
      u.sunDirection.value.copy(sunDir);
    }
    if (u.distortionScale) u.distortionScale.value = coast ? 1.9 : 1.4;
    const storm = sim.running;
    const wc = u.waterColor ? u.waterColor.value : null;
    if (wc) wc.copy(coast ? (storm ? COAST_STORM : COAST_CLEAR) : (storm ? WATER_STORM : WATER_CLEAR));
  }

  function dispose() {
    scene.remove(water);
    geo.dispose();
    normals.dispose();
    water.material.dispose();
  }

  return { update, dispose };
}

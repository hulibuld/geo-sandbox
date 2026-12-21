// src/scene/csmShadow.js —— 「精美」档级联阴影封装：3 级联、全场景受光材质接管、昼夜同步与资源释放。
import { ShaderChunk, Vector3, Color } from 'three';
import { CSM } from 'three/addons/csm/CSM.js';

const BASE_BEGIN = ShaderChunk.lights_fragment_begin;
const BASE_PARS = ShaderChunk.lights_pars_begin;
const LIT_KEYS = [
  'isMeshStandardMaterial', 'isMeshPhysicalMaterial', 'isMeshLambertMaterial',
  'isMeshPhongMaterial', 'isMeshToonMaterial',
];

function isLit(mat) { return !!mat && LIT_KEYS.some((k) => mat[k]); }

export function createCsmShadow(scene, camera) {
  let csm = null;
  const saved = new Map();
  const dir = new Vector3(-0.5, -1, -0.4).normalize();
  const tmpColor = new Color();

  function enable() {
    if (csm) return;
    csm = new CSM({
      camera, parent: scene, cascades: 3, mode: 'practical',
      shadowMapSize: 2048, maxFar: 12, lightDirection: dir,
      lightIntensity: 1.4, lightNear: 0.5, lightFar: 40, lightMargin: 8, shadowBias: -0.0004,
    });
    csm.fade = true;
    csm.updateFrustums();
    for (const l of csm.lights) l.shadow.normalBias = 0.02;
    attachNewMaterials();
  }

  function attachNewMaterials() {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const mat of mats) {
        if (!isLit(mat) || saved.has(mat)) continue;
        const prev = mat.onBeforeCompile;
        csm.setupMaterial(mat);
        const csmHook = mat.onBeforeCompile;
        saved.set(mat, prev);
        mat.onBeforeCompile = function (shader, renderer) {
          csmHook.call(this, shader, renderer);
          if (prev) prev.call(this, shader, renderer);
        };
        mat.needsUpdate = true;
      }
    });
  }

  function update(sky) {
    if (!csm || !sky) return;
    dir.set(-sky.lightDir[0], -sky.lightDir[1], -sky.lightDir[2]).normalize();
    csm.lightDirection.copy(dir);
    csm.lightIntensity = sky.lightIntensity;
    tmpColor.setRGB(sky.lightRgb[0], sky.lightRgb[1], sky.lightRgb[2]);
    for (const l of csm.lights) {
      l.color.copy(tmpColor);
      l.intensity = sky.lightIntensity;
    }
    csm.update();
  }

  function disable() {
    if (!csm) return;
    for (const l of csm.lights) {
      if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; }
    }
    csm.remove();
    csm.dispose();
    csm = null;
    ShaderChunk.lights_fragment_begin = BASE_BEGIN;
    ShaderChunk.lights_pars_begin = BASE_PARS;
    for (const [mat, prev] of saved) {
      if (prev) mat.onBeforeCompile = prev;
      else delete mat.onBeforeCompile;
      mat.needsUpdate = true;
    }
    saved.clear();
  }

  function refresh() {
    if (!csm) return;
    attachNewMaterials();
    csm.updateFrustums();
  }

  return { enable, update, disable, refresh, isOn: () => !!csm };
}

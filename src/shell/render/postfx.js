// shell/render/postfx.js —— 后处理合成器（依赖 three 与 WebGL）。
// 画面始终走同一条渲染路径：场景 → 泛光通道（可关）→ 输出通道（色调映射与 sRGB 转换）。
// 开关泛光只切通道的 enabled，不在两条渲染路径之间切换，所以亮度不会随开关变化。
import { WebGLRenderTarget, HalfFloatType, UnsignedByteType, Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const BLOOM_STRENGTH = 0.5;
const BLOOM_RADIUS = 0.45;
const BLOOM_THRESHOLD = 0.82;

// createPostFX(renderer, scene, camera, initialSamples)：合成器的渲染目标带多重采样，否则线条出锯齿。
// 检测不到浮点渲染目标扩展时改用无符号字节目标，并关掉泛光通道，避免黑屏。
export function createPostFX(renderer, scene, camera, initialSamples = 4) {
  const gl = renderer.getContext();
  const floatTarget = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const type = floatTarget ? HalfFloatType : UnsignedByteType;
  const size = renderer.getSize(new Vector2());
  let pixelRatio = renderer.getPixelRatio();
  let samples = initialSamples;
  let composer = null;
  let renderPass = null;
  let bloomPass = null;

  function makeTarget() {
    const rt = new WebGLRenderTarget(
      Math.max(1, Math.round(size.x * pixelRatio)),
      Math.max(1, Math.round(size.y * pixelRatio)),
      { type, samples }
    );
    rt.texture.name = 'viewport3d.composer';
    return rt;
  }

  composer = new EffectComposer(renderer, makeTarget());
  renderPass = new RenderPass(scene, camera);
  bloomPass = new UnrealBloomPass(new Vector2(size.x, size.y), BLOOM_STRENGTH, BLOOM_RADIUS, BLOOM_THRESHOLD);
  bloomPass.enabled = false;
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(pixelRatio);
  composer.setSize(size.x, size.y);

  return {
    floatTarget,
    // setSamples(n)：改多重采样级数要重建渲染目标
    setSamples(n) {
      if (n === samples) return;
      samples = n;
      composer.reset(makeTarget());
    },
    setCamera(cam) {
      renderPass.camera = cam;
    },
    // setBloom(on)：没有浮点渲染目标时忽略打开请求
    setBloom(on) {
      bloomPass.enabled = !!on && floatTarget;
    },
    setSize(w, h) {
      size.set(w, h);
      composer.setSize(w, h);
    },
    setPixelRatio(pr) {
      pixelRatio = pr;
      composer.setPixelRatio(pr);
    },
    render() {
      composer.render();
    },
  };
}

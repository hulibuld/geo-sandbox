// shell/viewport3d.js —— three.js 三维视口。
// 坐标映射：世界 x -> three.x，世界 y -> three.z 的反向（three.z = -y），高度（米）× VE / 2000 -> three.y。
// 这样从上方俯视时与 2D 俯视图方向一致（x 向右、y 向上）。
// VE 只乘在视觉高度上，不改栅格数据。
// 建模：立方体空心块体——顶面是地形表面，四壁从地表边缘垂直下落到基底，底面封闭，内部不建模。
// 渲染：始终走「场景 → 泛光通道（可关）→ 输出通道」的后处理链；水面、尘埃、云团都是独立对象，不改高程栅格。
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  OrthographicCamera,
  Mesh,
  BufferGeometry,
  BufferAttribute,
  MeshLambertMaterial,
  MeshBasicMaterial,
  HemisphereLight,
  DirectionalLight,
  Group,
  Sprite,
  SpriteMaterial,
  CanvasTexture,
  DoubleSide,
  SRGBColorSpace,
  MOUSE,
  Color,
  Vector2,
  Vector3,
  Raycaster,
  PCFShadowMap,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { WORLD, makeGrid } from '../core.js';
import { water } from '../water.js';
import {
  baseElevation,
  buildGridIndices,
  blockCounts,
  buildBlockIndices,
  buildBlock,
  buildEdgeSegments,
  buildGridLines,
  buildGridLineColors,
  gridLineStride,
  gridStrideForSpacing,
  sideCell,
} from './render/block.js';
import { buildWaterAttributes, buildWaterWallAttributes, waterDepthRange } from './render/waterSurface.js';
import {
  lightDirection,
  clampLightIntensity,
  LIGHT_AZ_DEFAULT,
  LIGHT_ELEV_DEG,
  fogDensity,
  fogDepthRange,
  sheetSpec,
  orthoFrustum,
  SHEET_DEFAULT,
  dustBudget,
  buildCloudQuads,
  qualityPreset,
  QUALITY_DEFAULT,
  isSoftwareRenderer,
  defaultViewPosition,
  defaultOrthoViewPosition,
  blockScreenSpan,
  orthoZoomForSpan,
  viewDistanceForSpan,
  ORTHO_ELEV_DEG,
  VIEW_AZ_DEG,
  VIEW_FILL,
  VIEW_DIST,
  VIEW_TARGET_Y,
  SKY,
  wrapHour,
  skyState,
  skyDomeCenterY,
  skyScreenDome,
} from './render/atmosphere.js';
import { paperStyle, surfaceColor, hexToCss, hexToLinear, gridStyle, wireNodeColors, wireEdgeStyle, PAPER_DEFAULT } from './render/paper.js';
import { createPostFX } from './render/postfx.js';
import { createWaterLayer, createDustLayer, createCloudLayer, createSkyLayer, applyFogToMaterial } from './render/effects.js';

const LIFT = 0.004; // 贴地线（等高线、剖面线、路径）抬离地表的量，避免与地形深度冲突
const AB_SEGMENTS = 64;
const HL_MIX = 0.6; // 高亮掩膜与底色的混合比例
const SUN_BASE = 1.8; // 太阳光基准强度，setLight 的强度 1 对应它
const HEMI_BASE = 1.5; // 半球光基准强度
const WATER_WALL_EPS = 0.0015; // 四壁水体截面离块体侧壁的距离（世界单位），避免共面闪烁
const VIEWPORT_BG_FALLBACK = 0xdfe9f3;
const AUTO_ROTATE_SPEED = 0.7; // 自动环绕角速度（OrbitControls 单位，约 86 秒一圈）
const ORTHO_MIN_ZOOM = 0.4;
const ORTHO_MAX_ZOOM = 6;
const GRID_MIN_PX = 6; // 相邻网格线的最小屏幕间距（像素），再密就糊成一片
const FINE_N = 257; // 精致档的渲染网格边长：不足 257 的栅格上采样到 257（沙丘本身就是 257）
const LIGHT_DIST = 4.5; // 平行光离块体中心的距离（世界单位）
const SHADOW_HALF = 1.62; // 阴影相机的半宽：盖住块体对角线（1.414）再留一圈余量
const SHADOW_NEAR = 2.4;
const SHADOW_FAR = 6.6;
const SHADOW_BIAS = -0.0006;
const SHADOW_NORMAL_BIAS = 0.012;
const SHADOW_STEP_DEG = 0.35; // 光照方向每转过这么多度才重画一次阴影贴图（按 0.2 时/秒的流转速度约每 7 帧一次）

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

// 0–255 的 sRGB 值 → 线性值查表：着色缓冲是整数的 Uint8ClampedArray，逐格换算时直接查表，不用再算幂
const SRGB_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) SRGB_LUT[i] = srgbToLinear(i / 255);

// 探测能否拿到 webgl2 上下文，并读出渲染器名：识别出软件渲染时外壳把画质降到默认档。
function probeWebGL2() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return { ok: false, software: false, renderer: '' };
    let name = '';
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const raw = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      name = String(raw || '');
    } catch (e) {
      name = '';
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return { ok: true, software: isSoftwareRenderer(name), renderer: name };
  } catch (e) {
    return { ok: false, software: false, renderer: '' };
  }
}

function readCssVar(name) {
  try {
    return window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  } catch (e) {
    return '';
  }
}

function makeLabel(letter, cssColor) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = cssColor;
  g.beginPath();
  g.arc(32, 32, 28, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = '#ffffff';
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = 'bold 36px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(letter, 32, 34);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  // 端点标记同样参与深度测试：被地形挡在后面时不再透视可见
  const sp = new Sprite(new SpriteMaterial({ map: tex, depthTest: true, depthWrite: false, transparent: true }));
  sp.scale.set(0.09, 0.09, 1);
  sp.renderOrder = 10;
  return sp;
}

export function createViewport3D(canvas, { onAB, onInteract } = {}) {
  canvas.addEventListener('contextmenu', (e) => e.preventDefault()); // 右键用于旋转，不弹菜单

  // ------------------------------------------------------------ 视角交互期间收起图上文字
  // 拖动 / 旋转 / 滚轮缩放 / 键盘转相机时，A/B 字母与叠加层文字（部位标注、等高线数字）都不画；
  // 停手 500 ms 后恢复（滚轮的 start / end 是同一帧里连着发的，延时让整段缩放期间文字都收着）。
  const INTERACT_IDLE_MS = 500;
  let interactTimer = 0;
  let moving = false;
  let abLabelsOn = true; // 顶上「图上文字」总开关的镜像
  const abSprites = []; // A/B 字母精灵（建好后放进来）
  const interactCb = typeof onInteract === 'function' ? onInteract : null;

  function applyABLabels() {
    const on = abLabelsOn && !moving;
    for (const sp of abSprites) sp.visible = on;
  }

  function setMoving(on) {
    if (interactTimer) {
      clearTimeout(interactTimer);
      interactTimer = 0;
    }
    if (on) {
      if (moving) return;
      moving = true;
    } else {
      if (!moving) return;
      interactTimer = setTimeout(() => {
        interactTimer = 0;
        moving = false;
        applyABLabels();
        if (interactCb) interactCb(false);
      }, INTERACT_IDLE_MS);
      return;
    }
    applyABLabels();
    if (interactCb) interactCb(true);
  }

  // ------------------------------------------------------------ A / B 端点拾取与拖动
  // 命中端点时接管指针（相机不再响应），拖到哪剖面线跟到哪；回调 onAB(a, b) 交给外壳写状态。
  // 这几个监听必须在 OrbitControls 之前注册：按下端点时先把 controls 关掉，相机才不会同时平移。
  const AB_HIT_MIN_PX = 12; // 拾取半径下限（像素）
  const AB_SPRITE_HALF = 0.045; // 端点标记的半径（世界单位，标记直径 0.09）
  const AB_SPRITE_LIFT = 0.075; // 端点标记离地高度（世界单位，与 refreshAB 一致）
  let abDrag = null; // 'a' | 'b' | null
  const pickRay = new Raycaster();
  const pickNdc = new Vector2();
  const pickVec = new Vector3();

  function pointerLocal(e) {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  // 端点在屏幕上的位置（CSS 像素）
  function projectAB(p) {
    const v = pickVec.set(p[0], groundY(p[0], p[1]) + AB_SPRITE_LIFT, -p[1]).project(camera);
    return [(v.x * 0.5 + 0.5) * canvas.clientWidth, (-v.y * 0.5 + 0.5) * canvas.clientHeight];
  }

  function pickAB(px, py) {
    if (!ok || !grid) return null;
    const r = Math.max(AB_HIT_MIN_PX, AB_SPRITE_HALF * viewPxPerUnit() + 6);
    const a = projectAB(abA);
    const b = projectAB(abB);
    const da = Math.hypot(px - a[0], py - a[1]);
    const db = Math.hypot(px - b[0], py - b[1]);
    if (da > r && db > r) return null;
    return da <= db ? 'a' : 'b';
  }

  // 屏幕位置 → 地形上的点（域坐标）。射线与地形包围盒求交后步进，找到第一次落到地表以下的位置再二分收敛。
  function pointOnTerrain(px, py) {
    if (!ok || !grid) return null;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!(w > 0 && h > 0)) return null;
    pickNdc.set((px / w) * 2 - 1, -(py / h) * 2 + 1);
    pickRay.setFromCamera(pickNdc, camera);
    const o = pickRay.ray.origin;
    const d = pickRay.ray.direction;
    let t0 = 0;
    let t1 = Infinity;
    const axes = [
      [o.x, d.x, -WORLD.HALF, WORLD.HALF],
      [o.y, d.y, sceneMinY - 0.02, sceneMaxY + 0.02],
      [o.z, d.z, -WORLD.HALF, WORLD.HALF],
    ];
    for (const [oo, dd, mn, mx] of axes) {
      if (Math.abs(dd) < 1e-9) {
        if (oo < mn || oo > mx) return null;
        continue;
      }
      let ta = (mn - oo) / dd;
      let tb = (mx - oo) / dd;
      if (ta > tb) {
        const s = ta;
        ta = tb;
        tb = s;
      }
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
      if (t0 > t1) return null;
    }
    const above = (t) => {
      const x = Math.min(WORLD.HALF, Math.max(-WORLD.HALF, o.x + d.x * t));
      const y = o.y + d.y * t;
      const z = Math.min(WORLD.HALF, Math.max(-WORLD.HALF, o.z + d.z * t));
      return y - groundY(x, -z);
    };
    const STEPS = 160;
    let prevT = t0;
    let hitT = above(t0) <= 0 ? t0 : -1;
    if (hitT < 0) {
      for (let s = 1; s <= STEPS; s++) {
        const t = t0 + ((t1 - t0) * s) / STEPS;
        if (above(t) <= 0) {
          hitT = t;
          break;
        }
        prevT = t;
      }
    }
    if (hitT < 0) return null;
    for (let i = 0; i < 12; i++) {
      const mid = (prevT + hitT) / 2;
      if (above(mid) > 0) prevT = mid;
      else hitT = mid;
    }
    const x = o.x + d.x * hitT;
    const z = o.z + d.z * hitT;
    return [Math.min(WORLD.HALF, Math.max(-WORLD.HALF, x)), Math.min(WORLD.HALF, Math.max(-WORLD.HALF, -z))];
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const [px, py] = pointerLocal(e);
    const hit = pickAB(px, py);
    if (!hit) return;
    abDrag = hit;
    if (controls) controls.enabled = false; // 拖端点期间相机不响应
    setMoving(true); // 拖端点同样收起文字
    canvas.style.cursor = 'grabbing';
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ok) return;
    const [px, py] = pointerLocal(e);
    if (!abDrag) {
      canvas.style.cursor = pickAB(px, py) ? 'grab' : '';
      return;
    }
    const p = pointOnTerrain(px, py);
    if (!p || !onAB) return;
    onAB(abDrag === 'a' ? p : abA, abDrag === 'b' ? p : abB);
  });
  const endABDrag = (e) => {
    if (!abDrag) return;
    abDrag = null;
    if (controls) controls.enabled = true;
    setMoving(false);
    canvas.style.cursor = '';
    if (canvas.releasePointerCapture && canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };
  canvas.addEventListener('pointerup', endABDrag);
  canvas.addEventListener('pointercancel', endABDrag);

  // ------------------------------------------------------------ 键盘操控相机
  // 画布可聚焦：聚焦后方向键平移、Shift 加方向键旋转、加减键缩放、数字 0（或 Home）复位。
  // 不依赖 OrbitControls 的内部方法：直接改相机位置与 controls.target，再让 controls.update() 收敛。
  canvas.tabIndex = 0;
  const KEY_PAN_PX = 40; // 一次平移的屏幕像素
  const KEY_ROT_DEG = 5; // 一次旋转的角度
  const KEY_ZOOM = 1.15; // 一次缩放的倍率
  const keyRight = new Vector3();
  const keyUp = new Vector3();
  const keyOffset = new Vector3();

  // 屏幕像素 → 世界单位：把场景朝反方向挪，视觉上就是画面跟着按键走
  function panByPixels(dx, dy) {
    const ppu = viewPxPerUnit();
    if (!(ppu > 0)) return false;
    camera.updateMatrixWorld();
    keyRight.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(-dx / ppu);
    keyUp.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(dy / ppu);
    camera.position.add(keyRight).add(keyUp);
    controls.target.add(keyRight).add(keyUp);
    return true;
  }

  // 绕目标点转：dAz 为方位角增量（度，正值 = 画面顺时针转），dPol 为俯仰增量（度，正值 = 相机抬高）
  function rotateByDegrees(dAz, dPol) {
    keyOffset.copy(camera.position).sub(controls.target);
    const r = keyOffset.length();
    if (!(r > 0)) return false;
    const phi = Math.acos(Math.min(1, Math.max(-1, keyOffset.y / r))); // 与竖轴的夹角
    const theta = Math.atan2(keyOffset.x, keyOffset.z);
    const nextPhi = Math.min(controls.maxPolarAngle, Math.max(0.05, phi - (dPol * Math.PI) / 180));
    const nextTheta = theta - (dAz * Math.PI) / 180;
    keyOffset.set(r * Math.sin(nextPhi) * Math.sin(nextTheta), r * Math.cos(nextPhi), r * Math.sin(nextPhi) * Math.cos(nextTheta));
    camera.position.copy(controls.target).add(keyOffset);
    camera.lookAt(controls.target);
    return true;
  }

  // 缩放：正交相机改 zoom，透视相机改到目标的距离，都夹在 OrbitControls 给的范围内
  function zoomBy(k) {
    if (orthoOn) {
      orthoCam.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, orthoCam.zoom * k));
      orthoCam.updateProjectionMatrix();
      return true;
    }
    keyOffset.copy(camera.position).sub(controls.target);
    const dist = keyOffset.length();
    if (!(dist > 0)) return false;
    const next = Math.min(controls.maxDistance, Math.max(controls.minDistance, dist / k));
    keyOffset.multiplyScalar(next / dist);
    camera.position.copy(controls.target).add(keyOffset);
    return true;
  }

  function onKeyDown(e) {
    if (!ok || !controls || !grid) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return; // 浏览器快捷键照常
    const key = e.key;
    let moved = true;
    if (key === 'ArrowLeft') moved = e.shiftKey ? rotateByDegrees(-KEY_ROT_DEG, 0) : panByPixels(-KEY_PAN_PX, 0);
    else if (key === 'ArrowRight') moved = e.shiftKey ? rotateByDegrees(KEY_ROT_DEG, 0) : panByPixels(KEY_PAN_PX, 0);
    else if (key === 'ArrowUp') moved = e.shiftKey ? rotateByDegrees(0, KEY_ROT_DEG) : panByPixels(0, -KEY_PAN_PX);
    else if (key === 'ArrowDown') moved = e.shiftKey ? rotateByDegrees(0, -KEY_ROT_DEG) : panByPixels(0, KEY_PAN_PX);
    else if (key === '+' || key === '=') moved = zoomBy(KEY_ZOOM);
    else if (key === '-' || key === '_') moved = zoomBy(1 / KEY_ZOOM);
    else if (key === '0' || key === 'Home') {
      applyDefaultView();
      e.preventDefault();
      return;
    } else moved = false;
    if (!moved) return;
    defaultViewOn = false; // 用户自己动过相机：之后不再自动套用默认视角
    viewApplied = true;
    controls.update();
    setMoving(true); // 键盘转相机同样先收起文字，停手后恢复
    setMoving(false);
    e.preventDefault();
  }
  canvas.addEventListener('keydown', onKeyDown);

  const scene = new Scene();
  const perspCam = new PerspectiveCamera(42, 1, 0.01, 60);
  perspCam.position.set(...defaultViewPosition(VIEW_DIST, ORTHO_ELEV_DEG, VIEW_TARGET_Y, VIEW_AZ_DEG));
  const orthoCam = new OrthographicCamera(-1, 1, 1, -1, 0.01, 60);
  // 默认相机是正交相机；透视相机的默认视角与它一致（45° 俯角、对角线方位），两者只在投影方式上不同
  let camera = orthoCam;
  let orthoOn = true;
  orthoCam.position.set(...defaultOrthoViewPosition());
  orthoCam.lookAt(0, VIEW_TARGET_Y, 0);
  // 视角是否还停在默认上：首屏与「复位视角」之后为 true，用户动过相机就置 false
  let defaultViewOn = true;
  let viewApplied = false; // 默认视角已经按真实块体标定过（栅格到位之前只能先给个占位）
  const group = new Group(); // 叠加层对象挂在这里
  scene.add(group);

  // 显示状态（对外接口写入）
  let wireOn = false;
  let xrayOn = false;
  let coloring = 'elevation';
  let paperId = PAPER_DEFAULT;
  let sheetId = SHEET_DEFAULT;
  let lightAz = LIGHT_AZ_DEFAULT;
  let lightInt = 1;
  let bloomOn = false;
  let fogV = 0;
  const dust = { amount: 0, dirDeg: 0, speed: 5 };
  let qualityId = QUALITY_DEFAULT;
  // 天空：hour 是时刻（0–24 时）；on 为真时光照跟着日月走，否则用手动方位（天空与日月照常按时刻画）
  const sky = { hour: SKY.START_HOUR, on: true };
  let skyCenterY = VIEW_TARGET_Y; // 星空所在天球的球心高度，按默认视角标定（见 calibrateSkyCenter）
  let skyDome = { k: 1, oy: 0 }; // 日月轨迹在屏幕上的标定：半径与中心的竖向位置（以视口半高为 1）
  let skyNow = skyState(sky.hour);
  let shadowDirty = true; // 阴影贴图要重画（地形、光照方向或阴影贴图尺寸变了）
  const shadowDir = new Vector3(); // 上一次画阴影贴图时的光照方向
  const basisRight = new Vector3(); // viewBasis() 用的临时向量
  const basisUp = new Vector3();
  const basisFwd = new Vector3();

  let ok = false;
  let renderer = null;
  let controls = null;
  let postfx = null;
  const probe = probeWebGL2();
  if (probe.ok) {
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qualityPreset(qualityId).pixelRatioMax));
      renderer.setClearColor(0x000000, 0);
      // 阴影：平行光投下的地形自阴影。贴图只在需要时重画（见 render），不让它每帧多跑一遍几何体
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      controls = new OrbitControls(orthoCam, canvas);
      // 左键拖动 = 平移，右键拖动 = 旋转，滚轮 = 缩放
      controls.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.ROTATE };
      controls.enableDamping = true;
      controls.dampingFactor = 0.1;
      controls.minDistance = 0.25;
      controls.maxDistance = 8;
      controls.maxPolarAngle = Math.PI * 0.495;
      controls.autoRotateSpeed = AUTO_ROTATE_SPEED;
      // 正交相机缩放走 zoom；默认就是正交相机，缩放范围一开始就要给上
      controls.minZoom = ORTHO_MIN_ZOOM;
      controls.maxZoom = ORTHO_MAX_ZOOM;
      controls.target.set(0, VIEW_TARGET_Y, 0);
      controls.update();
      // 用户一拖动 / 滚轮，视角就归他自己管：之后不再自动套用默认视角，也不再按幅面重标 zoom
      controls.addEventListener('start', () => {
        defaultViewOn = false;
        setMoving(true); // 视角交互期间收起图上文字
      });
      controls.addEventListener('end', () => setMoving(false));
      ok = true;
    } catch (e) {
      renderer = null;
      controls = null;
      ok = false;
    }
  }
  // 后处理链建不起来时退回直接渲染，画面仍然可用
  if (ok) {
    try {
      postfx = createPostFX(renderer, scene, camera, qualityPreset(qualityId).samples);
    } catch (e) {
      postfx = null;
    }
  }

  const hemi = new HemisphereLight(0xffffff, 0x8a94a6, HEMI_BASE);
  const sun = new DirectionalLight(0xffffff, SUN_BASE);
  // 平行光的阴影相机：正交视锥盖住整块块体，near / far 夹住光源到块体的距离
  sun.castShadow = true;
  sun.shadow.mapSize.set(qualityPreset(qualityId).shadow, qualityPreset(qualityId).shadow);
  const shadowCam = sun.shadow.camera;
  shadowCam.left = -SHADOW_HALF;
  shadowCam.right = SHADOW_HALF;
  shadowCam.top = SHADOW_HALF;
  shadowCam.bottom = -SHADOW_HALF;
  shadowCam.near = SHADOW_NEAR;
  shadowCam.far = SHADOW_FAR;
  shadowCam.updateProjectionMatrix();
  sun.shadow.bias = SHADOW_BIAS;
  sun.shadow.normalBias = SHADOW_NORMAL_BIAS;
  scene.add(hemi, sun);

  // 背景与雾：atlas 保持画布透明、露出外壳的视口渐变；其余两种纸面用自带纸底。
  // 雾只作用在几何体上（按共享 uniform 混入），场景背景绝不写成不透明的雾色。
  const cssBg = new Color(VIEWPORT_BG_FALLBACK); // 外壳视口渐变的上端色（CSS 变量 --viewport）
  const fogColor = new Color(VIEWPORT_BG_FALLBACK); // 雾色：atlas 取渐变上端色，自带纸底的纸面取纸底色
  const paperBg = new Color(VIEWPORT_BG_FALLBACK); // 场景背景：只给自带纸底的纸面用
  let lastTheme = null;

  // 着色器共享的 uniform
  const shared = {
    k: { value: 1.6 / WORLD.METERS_PER_UNIT },
    time: { value: 0 },
    fogColor: { value: new Color(VIEWPORT_BG_FALLBACK) },
    fogDensity: { value: 0 },
    fogNear: { value: 0 }, // 正交下场景深度范围的起点
    fogRange: { value: 0 }, // 正交下场景深度跨度；0 表示按距离算（透视）
    sunDir: { value: new Vector3(-0.5, 0.77, -0.5) },
    sunInt: { value: 1 },
  };

  const waterLayer = createWaterLayer(shared);
  scene.add(waterLayer.surface, waterLayer.walls);
  const dustLayer = createDustLayer(shared, qualityPreset('fine').dustCount);
  dustLayer.setOrtho(orthoOn);
  scene.add(dustLayer.points);
  const cloudLayer = createCloudLayer(shared);
  scene.add(cloudLayer.mesh);
  const skyLayer = createSkyLayer(shared);
  scene.add(skyLayer.mesh);

  // ------------------------------------------------------------ 地形网格
  const material = applyFogToMaterial(
    new MeshLambertMaterial({
      vertexColors: true,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    shared,
  );
  // 线框透视用的半透明顶面材质
  const xrayMaterial = applyFogToMaterial(
    new MeshLambertMaterial({
      vertexColors: true,
      side: DoubleSide,
      transparent: true,
      opacity: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    shared,
  );
  // 针笔图版的四壁与底面：不吃光照，直接按顶点色输出纸色，否则侧壁会被环境光染灰
  const wallMaterial = applyFogToMaterial(
    new MeshBasicMaterial({
      vertexColors: true,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    shared,
  );
  let mesh = null;
  let meshN = 0;
  let posArr = null;
  let colArr = null;
  let baseColors = null; // 当前字段的线性顶点色（0–1）
  let hlMask = null;
  let hlLin = null;
  let hlMask2 = null; // 第二路高亮掩膜（源区 / 堆积区这类双通道标注用）
  let hlLin2 = null;
  let grid = null;
  let ve = 1.6;
  let settleMask = null; // 滑体下沉掩膜（长度 N*N，0/1）
  let settleDrop = 0; // 掩膜内顶点的竖直下沉量（米）
  let visualH = null; // 当前视觉高程（米，含滑体下沉），四壁、棱线、网格线都用它
  let terrainEpoch = 0; // 栅格对象换过就 +1，水面属性要跟着重传
  // 场景的竖向范围（世界单位，已乘垂直夸张）：基底到最高地表，正交下算雾的深度范围用
  let sceneMinY = 0;
  let sceneMaxY = 0;

  // 外壳给的原始栅格与缓冲。渲染用的 grid / baseColors / hlMask / settleMask 按渲染边长由它们派生：
  // 精致档把不足 257 的栅格上采样到 257（高度用双三次，颜色 / 掩膜 / 云场用双线性），外壳的调用点不动。
  let srcGrid = null;
  let srcColors = null;
  let srcHighlight = null;
  let srcHighlight2 = null;
  let srcSettle = null;
  let srcCloud = null;
  let interactionOn = false; // 滑块拖动期间：不上采样，按外壳给的栅格原样渲染

  function renderN(srcN) {
    if (interactionOn || qualityId !== 'fine' || srcN >= FINE_N) return srcN;
    return FINE_N;
  }

  // Catmull-Rom 权重（w0 + w1 + w2 + w3 = 1，t = 0 时退化为取样点本身）；两个方向各用一块复用的缓冲区
  const CWX = new Float64Array(4);
  const CWY = new Float64Array(4);
  function cubicWeights(out, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    out[0] = -0.5 * t3 + t2 - 0.5 * t;
    out[1] = 1.5 * t3 - 2.5 * t2 + 1;
    out[2] = -1.5 * t3 + 2 * t2 + 0.5 * t;
    out[3] = 0.5 * t3 - 0.5 * t2;
  }

  // 双三次（Catmull-Rom）取高程：渲染网格的节点落在源栅格格点之间时用 4×4 邻域插值，
  // 山脊线与陡坎不出现折线感；越界取边界值。只用于渲染，不改源栅格与各模块读数
  function bicubicAt(src, x, y) {
    const srcN = src.N;
    const data = src.data;
    let fx = (x + WORLD.HALF) * 0.5 * (srcN - 1);
    let fy = (y + WORLD.HALF) * 0.5 * (srcN - 1);
    if (fx < 0) fx = 0;
    else if (fx > srcN - 1) fx = srcN - 1;
    if (fy < 0) fy = 0;
    else if (fy > srcN - 1) fy = srcN - 1;
    const i1 = Math.min(srcN - 2, Math.floor(fx));
    const j1 = Math.min(srcN - 2, Math.floor(fy));
    cubicWeights(CWX, fx - i1);
    cubicWeights(CWY, fy - j1);
    const i0 = i1 > 0 ? i1 - 1 : 0;
    const i2 = i1 + 1;
    const i3 = i1 + 2 < srcN ? i1 + 2 : srcN - 1;
    let sum = 0;
    for (let dj = -1; dj <= 2; dj++) {
      let j = j1 + dj;
      if (j < 0) j = 0;
      else if (j > srcN - 1) j = srcN - 1;
      const row = j * srcN;
      const v = data[row + i0] * CWX[0] + data[row + i1] * CWX[1] + data[row + i2] * CWX[2] + data[row + i3] * CWX[3];
      sum += v * CWY[dj + 1];
    }
    return sum;
  }

  // 双线性上采样：布局与栅格一致（第 j 行第 i 列 = arr[(j * N + i) * ch]），ch 为通道数
  function upsample(src, srcN, dstN, ch) {
    const out = new Float32Array(dstN * dstN * ch);
    const scale = (srcN - 1) / (dstN - 1);
    for (let j = 0; j < dstN; j++) {
      const v = j * scale;
      const j0 = Math.min(srcN - 2, Math.floor(v));
      const fv = v - j0;
      for (let i = 0; i < dstN; i++) {
        const u = i * scale;
        const i0 = Math.min(srcN - 2, Math.floor(u));
        const fu = u - i0;
        const r0 = (j0 * srcN + i0) * ch;
        const r1 = r0 + srcN * ch;
        const o = (j * dstN + i) * ch;
        for (let c = 0; c < ch; c++) {
          const a = src[r0 + c] + (src[r0 + ch + c] - src[r0 + c]) * fu;
          const b = src[r1 + c] + (src[r1 + ch + c] - src[r1 + c]) * fu;
          out[o + c] = a + (b - a) * fv;
        }
      }
    }
    return out;
  }

  // 最近邻上采样：水面高度里的 -Infinity（无水）要原样带过去，双线性会把它算坏
  function upsampleNearest(src, srcN, dstN) {
    const out = new Float32Array(dstN * dstN);
    const scale = (srcN - 1) / (dstN - 1);
    for (let j = 0; j < dstN; j++) {
      const sj = Math.round(j * scale);
      for (let i = 0; i < dstN; i++) out[j * dstN + i] = src[sj * srcN + Math.round(i * scale)];
    }
    return out;
  }

  // 0/1 掩膜按渲染边长取样：双线性后按 0.5 归并，边界不出现半格
  function maskAt(mask, n) {
    const srcN = Math.round(Math.sqrt(mask.length));
    if (srcN === n) return mask;
    const up = upsample(mask, srcN, n, 1);
    for (let k = 0; k < up.length; k++) up[k] = up[k] > 0.5 ? 1 : 0;
    return up;
  }

  function deriveBuffers() {
    if (!grid) return;
    const n = grid.N;
    if (srcColors) {
      const srcN = Math.round(Math.sqrt(srcColors.length / 3));
      const rgb = srcN === n ? srcColors : upsample(srcColors, srcN, n, 3);
      if (!baseColors || baseColors.length !== rgb.length) baseColors = new Float32Array(rgb.length);
      // 整数的着色缓冲直接查表；上采样出来的缓冲带小数，仍按公式逐格换算
      if (rgb instanceof Uint8ClampedArray || rgb instanceof Uint8Array) {
        for (let i = 0; i < rgb.length; i++) baseColors[i] = SRGB_LUT[rgb[i]];
      } else {
        for (let i = 0; i < rgb.length; i++) baseColors[i] = srgbToLinear(rgb[i] / 255);
      }
    }
    hlMask = srcHighlight ? maskAt(srcHighlight, n) : null;
    hlMask2 = srcHighlight2 ? maskAt(srcHighlight2, n) : null;
    settleMask = srcSettle ? maskAt(srcSettle, n) : null;
  }

  // 由原始栅格与缓冲按当前档位 / 交互状态重新派生渲染栅格、缓冲与几何体
  function rebuildFromSource() {
    const n = renderN(srcGrid.N);
    grid = n === srcGrid.N ? srcGrid : makeGrid({ heightAt: (x, y) => bicubicAt(srcGrid, x, y), N: n });
    terrainEpoch++;
    ensureMesh(grid.N);
    ensureBlock(grid.N);
    deriveBuffers();
    updatePositions();
    applyColors();
    refreshGroundLayers();
    dustLayer.setHeight(grid.data, grid.N);
    applyClouds();
    // 栅格到位后按真实块体把默认视角标定一次（首屏的 45° 斜上方与块体占比都从这里来）；
    // 之后每次换栅格，只要视角还停在默认上就重标一次，块体不偏上、占比不变
    if (!viewApplied) applyDefaultView();
    else if (orthoOn && defaultViewOn) recalibrateDefaultView();
    calibrateSkyCenter(); // 日月轨迹的屏幕标定跟着块体的默认取景走，与用户是否动过相机无关
  }

  // 四壁 + 底面
  let blockMesh = null;
  let blockN = 0;
  let blockPos = null;
  let blockCol = null;

  function ensureMesh(N) {
    if (mesh && meshN === N) return;
    if (mesh) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh = null;
    }
    const geom = new BufferGeometry();
    posArr = new Float32Array(N * N * 3);
    colArr = new Float32Array(N * N * 3);
    geom.setIndex(new BufferAttribute(buildGridIndices(N), 1));
    geom.setAttribute('position', new BufferAttribute(posArr, 3));
    geom.setAttribute('color', new BufferAttribute(colArr, 3));
    geom.setAttribute('normal', new BufferAttribute(new Float32Array(N * N * 3), 3));
    mesh = new Mesh(geom, material);
    mesh.frustumCulled = false;
    mesh.castShadow = true; // 地形自己投阴影，也接阴影
    mesh.receiveShadow = true;
    meshN = N;
    scene.add(mesh);
  }

  function ensureBlock(N) {
    if (blockMesh && blockN === N) return;
    if (blockMesh) {
      scene.remove(blockMesh);
      blockMesh.geometry.dispose();
      blockMesh = null;
    }
    const { verts } = blockCounts(N);
    const geom = new BufferGeometry();
    blockPos = new Float32Array(verts * 3);
    blockCol = new Float32Array(verts * 3);
    geom.setIndex(new BufferAttribute(buildBlockIndices(N), 1));
    geom.setAttribute('position', new BufferAttribute(blockPos, 3));
    geom.setAttribute('normal', new BufferAttribute(new Float32Array(verts * 3), 3));
    geom.setAttribute('color', new BufferAttribute(blockCol, 3));
    blockMesh = new Mesh(geom, paperStyle(paperId).wallColor != null ? wallMaterial : material);
    blockMesh.frustumCulled = false;
    blockMesh.castShadow = true;
    blockMesh.receiveShadow = true;
    blockN = N;
    scene.add(blockMesh);
  }

  function updatePositions() {
    if (!grid || !mesh) return;
    const N = grid.N;
    const data = grid.data;
    const step = 2 / (N - 1);
    const k = ve / WORLD.METERS_PER_UNIT;
    shared.k.value = k;
    if (!visualH || visualH.length !== N * N) visualH = new Float32Array(N * N);
    // 下沉量只是叠加在视觉高度上的偏移（米），不改栅格数据
    const settling = settleMask !== null && settleMask.length === N * N && settleDrop !== 0;
    let topM = -Infinity;
    for (let j = 0; j < N; j++) {
      const z = WORLD.HALF - j * step;
      for (let i = 0; i < N; i++) {
        const idx = j * N + i;
        const p = idx * 3;
        const h = data[idx] - (settling && settleMask[idx] > 0 ? settleDrop : 0);
        visualH[idx] = h;
        if (h > topM) topM = h;
        posArr[p] = -WORLD.HALF + i * step;
        posArr[p + 1] = h * k;
        posArr[p + 2] = z;
      }
    }
    sceneMinY = baseElevation(grid) * k;
    sceneMaxY = topM * k;
    const geom = mesh.geometry;
    geom.attributes.position.needsUpdate = true;
    computeGridNormals();
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    updateBlock();
    refreshBlockLines();
    shadowDirty = true; // 地形变了：阴影贴图要重画
  }

  // 顶点法线：与 three 的 BufferGeometry.computeVertexNormals 同一套算法与累加顺序
  // （逐三角形面法线累加到三个顶点，再逐顶点归一化），结果逐位一致；
  // 只是直接读写类型化数组、不走逐顶点的 Vector3 临时对象。落笔期间每帧都要重算，这一项是主要开销。
  function computeGridNormals() {
    const geom = mesh.geometry;
    const index = geom.index.array;
    const pos = geom.attributes.position.array;
    const nrm = geom.attributes.normal.array;
    nrm.fill(0);
    for (let i = 0, il = index.length; i < il; i += 3) {
      const a = index[i] * 3;
      const b = index[i + 1] * 3;
      const c = index[i + 2] * 3;
      const cbx = pos[c] - pos[b];
      const cby = pos[c + 1] - pos[b + 1];
      const cbz = pos[c + 2] - pos[b + 2];
      const abx = pos[a] - pos[b];
      const aby = pos[a + 1] - pos[b + 1];
      const abz = pos[a + 2] - pos[b + 2];
      const nx = cby * abz - cbz * aby;
      const ny = cbz * abx - cbx * abz;
      const nz = cbx * aby - cby * abx;
      nrm[a] += nx;
      nrm[a + 1] += ny;
      nrm[a + 2] += nz;
      nrm[b] += nx;
      nrm[b + 1] += ny;
      nrm[b + 2] += nz;
      nrm[c] += nx;
      nrm[c + 1] += ny;
      nrm[c + 2] += nz;
    }
    for (let i = 0, il = nrm.length; i < il; i += 3) {
      const x = nrm[i];
      const y = nrm[i + 1];
      const z = nrm[i + 2];
      const len = Math.sqrt(x * x + y * y + z * z);
      if (len > 0) {
        const s = 1 / len;
        nrm[i] = x * s;
        nrm[i + 1] = y * s;
        nrm[i + 2] = z * s;
      }
    }
    geom.attributes.normal.needsUpdate = true;
  }

  function updateBlock() {
    if (!grid || !blockMesh) return;
    const k = ve / WORLD.METERS_PER_UNIT;
    const b = buildBlock(grid.N, visualH, k, baseElevation(grid));
    blockPos.set(b.positions);
    const geom = blockMesh.geometry;
    geom.attributes.position.needsUpdate = true;
    geom.attributes.normal.array.set(b.normals);
    geom.attributes.normal.needsUpdate = true;
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  }

  // 四壁与底面的颜色：上沿取对应地表边缘顶点的颜色，下沿与底面按纸面系数压暗。
  // 单色着色时四壁与顶面同色，不压暗。
  // 纸面自带壁色（针笔图版）时四壁与底面统一用这一种纸色，不吃光照。
  function applyBlockColors() {
    if (!blockMesh || !grid) return;
    const N = grid.N;
    const style = paperStyle(paperId);
    if (style.wallColor != null) {
      const w = hexToLinear(style.wallColor);
      for (let v = 0; v < blockCol.length; v += 3) {
        blockCol[v] = w[0];
        blockCol[v + 1] = w[1];
        blockCol[v + 2] = w[2];
      }
      blockMesh.geometry.attributes.color.needsUpdate = true;
      return;
    }
    const mono = coloring === 'mono' && style.surface === null;
    const tint = mono ? 1 : style.wallTint;
    const floor = mono ? 1 : 0.8;
    let v = 0;
    for (let s = 0; s < 4; s++) {
      for (let t = 0; t < N; t++) {
        const cell = sideCell(s, t, N) * 3;
        for (let c = 0; c < 3; c++) {
          const top = colArr[cell + c];
          blockCol[v * 3 + c] = top;
          blockCol[(v + 1) * 3 + c] = top * tint;
        }
        v += 2;
      }
    }
    const cornerCells = [0, N - 1, (N - 1) * N + (N - 1), (N - 1) * N];
    for (let c = 0; c < 4; c++) {
      for (let ch = 0; ch < 3; ch++) {
        blockCol[(v + c) * 3 + ch] = colArr[cornerCells[c] * 3 + ch] * tint * floor;
      }
    }
    blockMesh.geometry.attributes.color.needsUpdate = true;
  }

  function applyColors() {
    if (!mesh) return;
    const style = paperStyle(paperId);
    const hasBase = baseColors && baseColors.length === colArr.length;
    if (hasBase) colArr.set(baseColors);
    // 单色与自带底色的纸面在着色阶段覆盖顶点色，不改 setColors 的入参
    const override = surfaceColor(style, coloring, hasBase ? baseColors : null);
    if (override && override !== baseColors) {
      for (let i = 0; i < colArr.length; i += 3) {
        colArr[i] = override[0];
        colArr[i + 1] = override[1];
        colArr[i + 2] = override[2];
      }
    }
    if (hlMask && hlLin && hlMask.length === meshN * meshN) {
      for (let i = 0; i < hlMask.length; i++) {
        if (hlMask[i] > 0) {
          const p = i * 3;
          colArr[p] += (hlLin[0] - colArr[p]) * HL_MIX;
          colArr[p + 1] += (hlLin[1] - colArr[p + 1]) * HL_MIX;
          colArr[p + 2] += (hlLin[2] - colArr[p + 2]) * HL_MIX;
        }
      }
    }
    if (hlMask2 && hlLin2 && hlMask2.length === meshN * meshN) {
      for (let i = 0; i < hlMask2.length; i++) {
        if (hlMask2[i] > 0) {
          const p = i * 3;
          colArr[p] += (hlLin2[0] - colArr[p]) * HL_MIX;
          colArr[p + 1] += (hlLin2[1] - colArr[p + 1]) * HL_MIX;
          colArr[p + 2] += (hlLin2[2] - colArr[p + 2]) * HL_MIX;
        }
      }
    }
    mesh.geometry.attributes.color.needsUpdate = true;
    applyBlockColors();
    refreshGridLineColors();
  }

  // ------------------------------------------------------------ 贴地线段层
  function makeLineLayer(color, linewidth, opacity, parent = group, vertexColors = false) {
    const mat = new LineMaterial({
      color,
      linewidth,
      vertexColors,
      transparent: opacity < 1,
      opacity,
      depthWrite: false,
    });
    const obj = new LineSegments2(new LineSegmentsGeometry(), mat);
    obj.visible = false;
    obj.frustumCulled = false;
    parent.add(obj);
    return { obj, geom: obj.geometry, mat, seg: null, h: null };
  }

  // 长度不变时原地更新 GPU 缓冲；长度变化时重建几何体
  function setLinePositions(layer, arr, visible = true, colors = null) {
    const attr = layer.geom.attributes.instanceStart;
    if (attr && attr.data.array.length === arr.length) {
      attr.data.array.set(arr);
      attr.data.needsUpdate = true;
    } else {
      layer.geom.dispose();
      layer.geom = new LineSegmentsGeometry();
      layer.geom.setPositions(arr);
      layer.obj.geometry = layer.geom;
    }
    if (colors) setLineColors(layer, colors);
    layer.obj.visible = visible && arr.length > 0;
  }

  // 线段端点颜色：长度不变时原地更新，长度变化时重建颜色属性
  function setLineColors(layer, colors) {
    const attr = layer.geom.attributes.instanceColorStart;
    if (attr && attr.data.array.length === colors.length) {
      attr.data.array.set(colors);
      attr.data.needsUpdate = true;
    } else {
      layer.geom.setColors(colors);
    }
  }

  function fillLineLayer(layer) {
    const seg = layer.seg;
    if (!seg || !seg.length || !grid) {
      layer.obj.visible = false;
      return;
    }
    const n = seg.length / 4;
    const arr = new Float32Array(n * 6);
    const k = ve / WORLD.METERS_PER_UNIT;
    for (let s = 0; s < n; s++) {
      const p = s * 6;
      const q = s * 4;
      arr[p] = seg[q];
      arr[p + 1] = layer.h[s * 2] * k + LIFT;
      arr[p + 2] = -seg[q + 1];
      arr[p + 3] = seg[q + 2];
      arr[p + 4] = layer.h[s * 2 + 1] * k + LIFT;
      arr[p + 5] = -seg[q + 3];
    }
    setLinePositions(layer, arr);
  }

  function setLayerSegments(layer, seg) {
    layer.seg = seg && seg.length ? seg : null;
    if (!layer.seg || !grid) {
      layer.h = null;
      layer.obj.visible = false;
      return;
    }
    const n = layer.seg.length / 4;
    const h = new Float32Array(n * 2);
    for (let s = 0; s < n; s++) {
      const q = s * 4;
      h[s * 2] = grid.sample(layer.seg[q], layer.seg[q + 1]);
      h[s * 2 + 1] = grid.sample(layer.seg[q + 2], layer.seg[q + 3]);
    }
    layer.h = h;
    fillLineLayer(layer);
  }

  const midLayer = makeLineLayer(0x1a1a1a, 1, 0.38); // 首曲线
  const indexLayer = makeLineLayer(0x111111, 2.4, 0.82); // 计曲线（加粗）
  const outlineLayer = makeLineLayer(0xffffff, 2, 0.95); // 高亮掩膜描边
  const outlineLayer2 = makeLineLayer(0xffffff, 2, 0.95); // 第二路高亮掩膜描边
  const abLayer = makeLineLayer(0xe8452c, 2.6, 1); // A→B 剖面线
  const edgeLayer = makeLineLayer(0xffffff, 1.6, 0.9, scene); // 块体棱线
  // 顶面网格线：线色逐顶点取顶面配色（分层设色），材质底色留白，线色全由顶点色决定
  const gridLayer = makeLineLayer(0xffffff, 1, 0.55, scene, true);
  // 排在半透明顶面之后画，网格线才不会被顶面盖住
  edgeLayer.obj.renderOrder = 1;
  gridLayer.obj.renderOrder = 1;
  let gridStrideBuilt = 0; // 当前网格线几何体用的步长，变了才重建
  const spriteA = makeLabel('A', '#e8452c');
  const spriteB = makeLabel('B', '#2f6fed');
  group.add(spriteA, spriteB);
  abSprites.push(spriteA, spriteB);
  applyABLabels();
  let abA = [-0.6, -0.5];
  let abB = [0.6, 0.5];
  const abArr = new Float32Array(AB_SEGMENTS * 6);

  function groundY(x, y) {
    return grid ? (grid.sample(x, y) * ve) / WORLD.METERS_PER_UNIT : 0;
  }

  function refreshAB() {
    if (!grid) return;
    for (let s = 0; s < AB_SEGMENTS; s++) {
      const t0 = s / AB_SEGMENTS;
      const t1 = (s + 1) / AB_SEGMENTS;
      const x0 = abA[0] + (abB[0] - abA[0]) * t0;
      const y0 = abA[1] + (abB[1] - abA[1]) * t0;
      const x1 = abA[0] + (abB[0] - abA[0]) * t1;
      const y1 = abA[1] + (abB[1] - abA[1]) * t1;
      const p = s * 6;
      abArr[p] = x0;
      abArr[p + 1] = groundY(x0, y0) + LIFT * 2;
      abArr[p + 2] = -y0;
      abArr[p + 3] = x1;
      abArr[p + 4] = groundY(x1, y1) + LIFT * 2;
      abArr[p + 5] = -y1;
    }
    setLinePositions(abLayer, abArr);
    spriteA.position.set(abA[0], groundY(abA[0], abA[1]) + 0.075, -abA[1]);
    spriteB.position.set(abB[0], groundY(abB[0], abB[1]) + 0.075, -abB[1]);
  }

  function refreshGroundLayers() {
    fillLineLayer(midLayer);
    fillLineLayer(indexLayer);
    fillLineLayer(outlineLayer);
    fillLineLayer(outlineLayer2);
    refreshAB();
  }

  // ------------------------------------------------------------ 线框与线框透视
  // 线框：顶面不画面、只画网格线；四壁与底面不画面、只勾实线棱。
  // 线框透视：顶面半透明并叠加网格线；四壁与底面仍只勾实线棱。
  // 针笔图版不在任何线框模式下也勾墨线棱。
  function viewPxPerUnit() {
    if (!ok) return 0;
    const h = canvas.clientHeight;
    if (!(h > 0)) return 0;
    if (orthoOn) return (h * orthoCam.zoom) / (orthoCam.top - orthoCam.bottom);
    const dist = perspCam.position.distanceTo(controls.target);
    return h / (2 * dist * Math.tan((perspCam.fov * Math.PI) / 360));
  }

  // 网格线步长：按屏幕间距选，相邻线不小于 GRID_MIN_PX 像素
  function gridStride(N) {
    const cellPx = (2 / (N - 1)) * viewPxPerUnit();
    return Math.max(gridLineStride(N), gridStrideForSpacing(N, cellPx, GRID_MIN_PX));
  }

  // 线框网格线的端点颜色：与顶面同一套配色（字段顶点色，随高程变化；单色着色时取单色）
  function gridLineColors(N, stride) {
    const style = paperStyle(paperId);
    const base = baseColors && baseColors.length === N * N * 3 ? baseColors : null;
    return buildGridLineColors(N, wireNodeColors(N, style, coloring, base, gridStyle(style, isDarkTheme()).color), stride);
  }

  // 只改颜色（字段换色、着色模式、纸面、主题）时原地更新线框网格线的颜色缓冲
  function refreshGridLineColors() {
    if (!grid || !visualH || !(wireOn || xrayOn)) return;
    setLineColors(gridLayer, gridLineColors(grid.N, gridStrideBuilt));
  }

  function refreshBlockLines() {
    const wire = wireOn || xrayOn;
    if (!grid || !visualH) {
      edgeLayer.obj.visible = false;
      gridLayer.obj.visible = false;
      return;
    }
    const N = grid.N;
    const k = ve / WORLD.METERS_PER_UNIT;
    const baseM = baseElevation(grid);
    if (wire || paperStyle(paperId).edgeAlways) {
      setLinePositions(edgeLayer, buildEdgeSegments(N, visualH, k, baseM, LIFT), true);
    } else {
      edgeLayer.obj.visible = false;
    }
    if (wire) {
      gridStrideBuilt = gridStride(N);
      setLinePositions(gridLayer, buildGridLines(N, visualH, k, gridStrideBuilt, LIFT), true, gridLineColors(N, gridStrideBuilt));
    } else {
      gridLayer.obj.visible = false;
    }
  }

  function applyMode() {
    const wire = wireOn || xrayOn;
    if (mesh) {
      mesh.visible = !wireOn;
      mesh.material = xrayOn ? xrayMaterial : material;
    }
    if (blockMesh) blockMesh.visible = !wire;
    refreshBlockLines();
  }

  // ------------------------------------------------------------ 纸面、光照、雾
  function applyBackground() {
    const style = paperStyle(paperId);
    const css = readCssVar('--viewport');
    if (css) cssBg.set(css);
    if (style.background === null) {
      // 画布保持透明，露出外壳的视口渐变；雾色取渐变上端色
      fogColor.copy(cssBg);
      scene.background = null;
      if (renderer) renderer.setClearColor(0x000000, 0);
    } else {
      paperBg.setHex(style.background);
      fogColor.copy(paperBg);
      scene.background = paperBg;
    }
  }

  function applyFog() {
    const d = fogDensity(fogV);
    shared.fogColor.value.copy(fogColor); // 只给几何体上雾，不动场景背景
    shared.fogDensity.value = d;
  }

  // 正交相机下片元到相机的距离几乎不随远近变化，按距离算的雾没有层次：
  // 每帧算出场景包围盒沿视线方向的深度范围，着色器里把深度按它归一化后再算雾。
  // 透视相机把跨度置 0，保持按距离算。
  const fogBox = { minX: -WORLD.HALF, maxX: WORLD.HALF, minY: 0, maxY: 0, minZ: -WORLD.HALF, maxZ: WORLD.HALF };
  const viewDir = new Vector3();
  function applyFogRange() {
    if (!orthoOn || !grid) {
      shared.fogRange.value = 0;
      return;
    }
    camera.getWorldDirection(viewDir);
    fogBox.minY = sceneMinY;
    fogBox.maxY = sceneMaxY;
    const r = fogDepthRange(fogBox, [camera.position.x, camera.position.y, camera.position.z], [viewDir.x, viewDir.y, viewDir.z]);
    shared.fogNear.value = r.near;
    shared.fogRange.value = r.range > 0 ? r.range : 0;
  }

  function applyLight() {
    // 手动光照：方位由「光照方位」给，仰角固定；颜色与半球光回到默认
    const [x, y, z] = lightDirection(lightAz);
    sun.position.set(x * LIGHT_DIST, y * LIGHT_DIST, z * LIGHT_DIST);
    sun.color.setHex(0xffffff);
    sun.intensity = SUN_BASE * lightInt;
    hemi.intensity = HEMI_BASE * paperStyle(paperId).hemi;
    hemi.color.setHex(0xffffff);
    hemi.groundColor.setHex(0x8a94a6);
    shared.sunDir.value.set(x, y, z);
    shared.sunInt.value = lightInt;
  }

  // 按当前时刻更新天空与光照：天空颜色、日月显隐；昼夜流转打开时光照方向跟着日月走，否则用手动光照。
  // 画布透明的纸面（atlas）背景由天空四边形铺满，雾色跟着地平线色走；自带纸底的纸面背景仍是纸色。
  function applySky() {
    skyNow = skyState(sky.hour);
    const style = paperStyle(paperId);
    const voidBg = style.background === null;
    skyLayer.setSky(skyNow, voidBg, paperBg);
    fogColor.copy(voidBg ? skyLayer.horizon : paperBg);
    if (sky.on) {
      const [x, y, z] = skyNow.light.dir;
      const c = skyNow.lightColor;
      const hs = skyNow.hemi.sky;
      const hg = skyNow.hemi.ground;
      sun.position.set(x * LIGHT_DIST, y * LIGHT_DIST, z * LIGHT_DIST);
      sun.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace);
      sun.intensity = SUN_BASE * lightInt * skyNow.light.level;
      hemi.intensity = HEMI_BASE * style.hemi * skyNow.hemi.k;
      hemi.color.setRGB(hs[0] / 255, hs[1] / 255, hs[2] / 255, SRGBColorSpace);
      hemi.groundColor.setRGB(hg[0] / 255, hg[1] / 255, hg[2] / 255, SRGBColorSpace);
      shared.sunDir.value.set(x, y, z);
      shared.sunInt.value = lightInt * skyNow.light.level;
    } else {
      applyLight();
    }
    applyFog();
  }

  // 日月轨迹与星空天球按「默认视角下」块体上沿与屏幕上沿的位置标定，与用户是否动过相机无关。
  // 块体占视口高度七成半且上下居中，日月轨迹的最高点落在上沿留白的正中，块体怎么换都不会挡住日月。
  // 标定结果只是屏幕上的两个常量（轨迹半径与中心位置）：之后相机平移、缩放都不再改它。
  function calibrateSkyCenter() {
    if (!grid) return;
    const ty = defaultViewTargetY();
    const visH = (orthoCam.top - orthoCam.bottom) / 2 / defaultOrthoZoom(ty);
    const k = ve / WORLD.METERS_PER_UNIT;
    const span = blockScreenSpan(grid.data, grid.N, baseElevation(grid), k, ORTHO_ELEV_DEG, ty, VIEW_AZ_DEG);
    skyCenterY = skyDomeCenterY({ top: span.above, visH, targetY: ty });
    skyDome = skyScreenDome({ top: span.above, visH });
  }

  function setLayerStyle(layer, s) {
    if (s.css) layer.mat.color.set(s.css);
    else layer.mat.color.setHex(s.color);
    layer.mat.linewidth = s.width;
    layer.mat.opacity = s.opacity;
    layer.mat.transparent = s.opacity < 1;
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  // 顶面网格线：线宽与不透明度跟纸面；线色由顶点色决定（见 gridLineColors），材质底色不动
  function applyGridStyle() {
    const s = gridStyle(paperStyle(paperId), isDarkTheme());
    gridLayer.mat.linewidth = s.width;
    gridLayer.mat.opacity = s.opacity;
    gridLayer.mat.transparent = s.opacity < 1;
  }

  // 四壁与底面的棱线：画布透明的纸面按主题取中性色（--muted），深浅两种主题下都看得见
  function applyEdgeStyle() {
    const style = paperStyle(paperId);
    setLayerStyle(edgeLayer, wireEdgeStyle(style, readCssVar('--muted'), gridStyle(style, isDarkTheme())));
  }

  function applyPaper() {
    const style = paperStyle(paperId);
    applyBackground();
    applySky();
    setLayerStyle(midLayer, style.contourMid);
    setLayerStyle(indexLayer, style.contourIndex);
    applyEdgeStyle();
    applyGridStyle();
    if (blockMesh) blockMesh.material = style.wallColor != null ? wallMaterial : material;
    dustLayer.setColor(style.dust);
    applyColors();
    refreshBlockLines();
  }

  // ------------------------------------------------------------ 尘埃、云团、画质
  function applyDust() {
    const b = dustBudget(dust.amount, qualityPreset(qualityId).dustCount);
    dustLayer.set({ count: b.count, opacity: b.opacity, size: b.size, dirDeg: dust.dirDeg, speed: dust.speed });
  }

  function applyClouds() {
    const q = qualityPreset(qualityId);
    if (!q.clouds || !srcCloud || !grid) {
      cloudLayer.setQuads(null);
      return;
    }
    const srcN = Math.round(Math.sqrt(srcCloud.length));
    const field = srcN === grid.N ? srcCloud : upsample(srcCloud, srcN, grid.N, 1);
    cloudLayer.setQuads(buildCloudQuads(field, grid.N, grid.data));
  }

  function applyQuality() {
    if (!ok) return;
    const q = qualityPreset(qualityId);
    const pr = Math.min(window.devicePixelRatio || 1, q.pixelRatioMax);
    renderer.setPixelRatio(pr);
    if (postfx) {
      postfx.setSamples(q.samples);
      postfx.setPixelRatio(pr);
      postfx.setBloom(bloomOn);
    }
    // 阴影贴图尺寸按档位换：换尺寸要丢掉旧贴图，下一帧按新尺寸重画
    if (sun.shadow.mapSize.x !== q.shadow) {
      sun.shadow.mapSize.set(q.shadow, q.shadow);
      if (sun.shadow.map) {
        sun.shadow.map.dispose();
        sun.shadow.map = null;
      }
      shadowDirty = true;
    }
    dustLayer.setPixelRatio(pr);
    applyDust();
    applyClouds();
    resize();
  }

  // ------------------------------------------------------------ 相机
  function applyOrthoFrustum(aspect) {
    const f = orthoFrustum(sheetSpec(sheetId), aspect);
    orthoCam.left = f.left;
    orthoCam.right = f.right;
    orthoCam.top = f.top;
    orthoCam.bottom = f.bottom;
    orthoCam.updateProjectionMatrix();
  }

  // 默认视角的目标高度：让块体在屏幕上的上下沿中点落在视口中心（块体不偏上也不偏下）
  function defaultViewTargetY() {
    if (!grid) return VIEW_TARGET_Y;
    const k = ve / WORLD.METERS_PER_UNIT;
    const { lo, hi } = blockScreenSpan(grid.data, grid.N, baseElevation(grid), k, ORTHO_ELEV_DEG, VIEW_TARGET_Y, VIEW_AZ_DEG);
    return (lo + hi) / (2 * Math.cos((ORTHO_ELEV_DEG * Math.PI) / 180));
  }

  // 默认正交 zoom：按块体在屏幕上的占比标定（竖向跨度占视口高度 VIEW_FILL，且块体完整落在视区内）
  function defaultOrthoZoom(targetY = VIEW_TARGET_Y) {
    const halfW = (orthoCam.right - orthoCam.left) / 2;
    const halfH = (orthoCam.top - orthoCam.bottom) / 2;
    if (!grid || !(halfW > 0) || !(halfH > 0)) return 1;
    const k = ve / WORLD.METERS_PER_UNIT;
    const span = blockScreenSpan(grid.data, grid.N, baseElevation(grid), k, ORTHO_ELEV_DEG, targetY, VIEW_AZ_DEG);
    const zoom = orthoZoomForSpan(span, halfW, halfH, VIEW_FILL, VIEW_AZ_DEG);
    return Math.min(ORTHO_MAX_ZOOM, Math.max(ORTHO_MIN_ZOOM, zoom));
  }

  // 视角还停在默认上时，按当前栅格把目标高度、相机位置与正交 zoom 重标一遍：
  // 换栅格（切地形、拖滑块）、换幅面、画布尺寸变化都走这里，块体始终居中且占比不变。
  function recalibrateDefaultView() {
    if (!ok || !grid) return;
    const ty = defaultViewTargetY();
    controls.target.set(0, ty, 0);
    orthoCam.position.set(...defaultOrthoViewPosition(VIEW_DIST, ty));
    orthoCam.lookAt(controls.target);
    orthoCam.zoom = defaultOrthoZoom(ty);
    orthoCam.updateProjectionMatrix();
  }

  // 默认视角：正交相机 45° 俯角、对着地形块的对角线看，zoom 与透视视距都按块体在屏幕上的占比标定。
  // 首屏与「复位视角」都走这里。
  function applyDefaultView() {
    if (!ok) return;
    // 先把拖动留下的阻尼增量清掉，否则复位后相机还会自己再滑一小段
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = damping;
    const ty = defaultViewTargetY();
    controls.target.set(0, ty, 0);
    const k = ve / WORLD.METERS_PER_UNIT;
    let dist = VIEW_DIST;
    if (grid) {
      const span = blockScreenSpan(grid.data, grid.N, baseElevation(grid), k, ORTHO_ELEV_DEG, ty, VIEW_AZ_DEG);
      dist = Math.min(controls.maxDistance, Math.max(controls.minDistance, viewDistanceForSpan(span.span, perspCam.fov)));
    }
    perspCam.position.set(...defaultViewPosition(dist, ORTHO_ELEV_DEG, ty, VIEW_AZ_DEG));
    perspCam.lookAt(controls.target);
    orthoCam.position.set(...defaultOrthoViewPosition(VIEW_DIST, ty));
    orthoCam.lookAt(controls.target);
    orthoCam.zoom = defaultOrthoZoom(ty);
    orthoCam.updateProjectionMatrix();
    controls.update();
    defaultViewOn = true;
    viewApplied = true;
  }

  function switchToOrtho() {
    applyOrthoFrustum(canvas.clientWidth / Math.max(1, canvas.clientHeight));
    if (defaultViewOn) {
      recalibrateDefaultView();
    } else {
      orthoCam.position.copy(perspCam.position);
      orthoCam.quaternion.copy(perspCam.quaternion);
      orthoCam.zoom = 1;
    }
    camera = orthoCam;
    controls.object = orthoCam;
    // 正交相机缩放走 zoom，切换相机类型时重置缩放范围
    controls.minZoom = ORTHO_MIN_ZOOM;
    controls.maxZoom = ORTHO_MAX_ZOOM;
    orthoOn = true;
    if (postfx) postfx.setCamera(camera);
    dustLayer.setOrtho(true);
    calibrateSkyCenter();
  }

  function switchToPerspective() {
    perspCam.position.copy(orthoCam.position);
    perspCam.quaternion.copy(orthoCam.quaternion);
    camera = perspCam;
    controls.object = perspCam;
    orthoOn = false;
    if (postfx) postfx.setCamera(camera);
    dustLayer.setOrtho(false);
    controls.update();
  }

  // ------------------------------------------------------------ 水面
  let waterVersion = -1;
  let waterEpoch = -1;
  function syncWater() {
    if (!grid) {
      waterLayer.hide();
      return;
    }
    const N = grid.N;
    const wN = water.N;
    // 水域内核的边长与外壳给的原始栅格对不上时跳过，等内核按新栅格重算；
    // 渲染边长比它大（精致档上采样）时把水面高度按最近邻取样到渲染边长。
    if (!wN || !water.surface || water.surface.length !== wN * wN || (srcGrid && wN !== srcGrid.N)) {
      waterLayer.hide();
      return;
    }
    if (water.version === waterVersion && terrainEpoch === waterEpoch) return;
    waterVersion = water.version;
    waterEpoch = terrainEpoch;
    const surface = wN === N ? water.surface : upsampleNearest(water.surface, wN, N);
    const { terrainH, surfaceH } = buildWaterAttributes(N, grid.data, surface);
    const wall = buildWaterWallAttributes(N, grid.data, surface, WATER_WALL_EPS);
    waterLayer.setData(N, terrainH, surfaceH, wall, waterDepthRange(terrainH, surfaceH));
  }

  let lastW = 0;
  let lastH = 0;
  let lastPr = 0;

  function resize() {
    if (!ok) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    const pr = renderer.getPixelRatio();
    if (w === lastW && h === lastH && pr === lastPr) return; // 尺寸与像素比都没变就不重设：重设会清空画面
    lastW = w;
    lastH = h;
    lastPr = pr;
    renderer.setSize(w, h, false);
    if (postfx) postfx.setSize(w, h);
    perspCam.aspect = w / h;
    perspCam.updateProjectionMatrix();
    applyOrthoFrustum(w / h);
    if (orthoOn && defaultViewOn) recalibrateDefaultView();
    calibrateSkyCenter(); // 视锥或幅面变了：默认视角的留白跟着变，日月轨迹重标一次
  }

  function render() {
    if (!ok) return;
    syncWater();
    shared.time.value = performance.now() / 1000;
    // 主题切换会改视口背景色、棱线颜色与网格线颜色，这里跟着重读一次
    const theme = document.documentElement.getAttribute('data-theme');
    if (theme !== lastTheme) {
      lastTheme = theme;
      applyBackground();
      applySky();
      applyGridStyle();
      applyEdgeStyle();
      refreshGridLineColors();
    }
    controls.update();
    applyFogRange();
    applySky(); // 时刻每帧在走：天空颜色与光照方向每帧更新
    skyLayer.setView(camera, canvas.clientWidth / Math.max(1, canvas.clientHeight), skyDome, skyCenterY, skyNow);
    // 阴影贴图：地形或贴图尺寸变了必重画；只是光照方向慢慢转时，每转过 SHADOW_STEP_DEG 才重画一次
    if (shadowDirty || sun.position.angleTo(shadowDir) > (SHADOW_STEP_DEG * Math.PI) / 180) {
      renderer.shadowMap.needsUpdate = true;
      shadowDirty = false;
      shadowDir.copy(sun.position);
    }
    // 缩放或改画布尺寸后网格线间距会变，步长跟着重算
    if (grid && visualH && (wireOn || xrayOn) && gridStride(grid.N) !== gridStrideBuilt) refreshBlockLines();
    if (postfx) postfx.render();
    else renderer.render(scene, camera);
  }

  function setWireMode(on) {
    wireOn = !!on;
    applyMode();
  }

  const api = {
    ok, // WebGL 是否可用；不可用时外壳自动切到 2D
    software: probe.software, // 是否识别为软件渲染（没有 GPU 加速）
    rendererName: probe.renderer, // 渲染器名（WEBGL_debug_renderer_info，读不到时为空串）
    group, // 叠加层对象挂载点
    LIFT,

    // 当前地形网格（外壳内部与自测用）
    get mesh() {
      return mesh;
    },

    // 滑体下沉：mask=1 的网格顶点竖直下沉 dropMeters 米（视觉换算与地形高度同一套垂直夸张）；mask 为空即复位
    setSettle(mask, dropMeters) {
      srcSettle = mask && mask.length ? mask : null;
      settleDrop = srcSettle ? Number(dropMeters) || 0 : 0;
      deriveBuffers();
      if (grid) updatePositions();
    },

    // 当前视觉地表高度（已乘 VE），域坐标入参
    groundY,

    // 换栅格：N 不变时复用顶点数组；精致档下不足 257 的栅格在内部上采样到 257
    setTerrain(nextGrid, nextVe) {
      srcGrid = nextGrid;
      ve = nextVe;
      if (!srcGrid) {
        grid = null;
        return;
      }
      rebuildFromSource();
    },

    // 只改垂直夸张：重算顶点高度与贴地线
    setVE(nextVe) {
      ve = nextVe;
      if (!grid) return;
      updatePositions();
      refreshGroundLayers();
      calibrateSkyCenter();
    },

    // 基础顶点色：rgb 为 sRGB 0–255 的 Uint8ClampedArray(N*N*3)，与外壳给的栅格同布局
    setColors(rgb) {
      if (!rgb) return;
      srcColors = rgb;
      deriveBuffers();
      applyColors();
    },

    // 高亮掩膜（长度 N*N，0/1）与颜色（[r,g,b]，0–255）；mask2 / rgb2 是可选的第二路（源区 / 堆积区这类双通道标注）
    setHighlight(mask, rgb, mask2, rgb2) {
      srcHighlight = mask && mask.length ? mask : null;
      hlLin = rgb ? [srgbToLinear(rgb[0] / 255), srgbToLinear(rgb[1] / 255), srgbToLinear(rgb[2] / 255)] : null;
      srcHighlight2 = mask2 && mask2.length ? mask2 : null;
      hlLin2 = rgb2 ? [srgbToLinear(rgb2[0] / 255), srgbToLinear(rgb2[1] / 255), srgbToLinear(rgb2[2] / 255)] : null;
      deriveBuffers();
      applyColors();
    },

    // 高亮掩膜描边线段（core.contourSegments 的输出）；seg2 是可选的第二路描边
    setOutline(seg, seg2) {
      setLayerSegments(outlineLayer, seg);
      setLayerSegments(outlineLayer2, seg2);
    },

    // 等高线线段（域坐标），2D 与 3D 共用同一批
    setContours(indexSeg, midSeg) {
      setLayerSegments(indexLayer, indexSeg);
      setLayerSegments(midLayer, midSeg);
    },

    setAB(a, b) {
      abA = [a[0], a[1]];
      abB = [b[0], b[1]];
      refreshAB();
    },

    // 线框开关（等价于 setWireMode）
    setWire(on) {
      setWireMode(on);
    },

    // 线框开关：顶面画网格线；四壁与底面只勾实线棱，不画网格
    setWireMode,

    // 线框透视：顶面半透明并叠加网格线；四壁与底面仍只勾实线棱
    setXray(on) {
      xrayOn = !!on;
      applyMode();
    },

    // 着色模式：'elevation' | 'slope' | 'mono'。单色在着色阶段覆盖顶面与四壁，保留光照
    setColoring(mode) {
      coloring = mode === 'slope' || mode === 'mono' ? mode : 'elevation';
      applyColors();
    },

    // 纸面风格：'atlas' 分层设色制图台 | 'pen' 针笔图版 | 'plaster' 石膏白模
    setPaper(id) {
      paperId = paperStyle(id).id;
      applyPaper();
    },

    // 幅面：'A4' | 'A3' | 'A2'（正交投影，默认 A3）；传 null 回到透视相机
    setSheet(id) {
      if (id == null || id === '' || id === 'perspective') {
        if (ok && orthoOn) switchToPerspective();
        return;
      }
      const next = sheetSpec(id).id;
      const changed = next !== sheetId;
      sheetId = next;
      if (!ok) return;
      applyOrthoFrustum(canvas.clientWidth / Math.max(1, canvas.clientHeight));
      if (!orthoOn) switchToOrtho();
      else if (changed && defaultViewOn) {
        // 视角还停在默认上：换了幅面就按新视锥重标 zoom，块体占比保持不变
        recalibrateDefaultView();
      }
      calibrateSkyCenter();
      controls.update();
    },

    // 复位视角：把相机拉回默认（正交 45° 俯角、对着地形块的对角线，zoom 与透视视距按当前块体占比标定）
    resetView() {
      applyDefaultView();
    },

    // 当前相机下 1 个世界单位在屏幕上的像素数（CSS 像素）：叠加层按它把标注定成屏幕定尺寸
    pxPerUnit() {
      return viewPxPerUnit();
    },

    // 渲染器当前的像素比与最大各向异性：叠加层按像素比生成标注纹理
    pixelRatio() {
      return renderer ? renderer.getPixelRatio() : 1;
    },

    maxAnisotropy() {
      return renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 1;
    },

    // 光照：方位 0–360°（0 = 正北，顺时针）、强度 0.2–2；省略的字段保持原值。
    // 强度在两种模式下都生效；方位只在昼夜流转关掉时生效（开着时光照方向跟着日月走）
    setLight({ azDeg, intensity } = {}) {
      if (azDeg != null && Number.isFinite(Number(azDeg))) lightAz = ((Number(azDeg) % 360) + 360) % 360;
      if (intensity != null) lightInt = clampLightIntensity(intensity);
      shadowDirty = true;
      applySky();
    },

    // 天空：hour 是时刻（0–24 时）；on 为真时光照跟着日月走，否则用手动方位。天空与日月始终按时刻画。
    setSky({ hour, on } = {}) {
      if (hour != null && Number.isFinite(Number(hour))) sky.hour = wrapHour(hour);
      if (on != null && !!on !== sky.on) {
        sky.on = !!on;
        shadowDirty = true;
      }
      applySky();
    },

    // 当前天空状态（自测与验收用）：时刻、日月方位与仰角、光照方向与强度、天空颜色
    skyState() {
      return skyNow;
    },

    // 当前实际生效的光照（自测与验收用）：光照是跟着日月走还是手动、方位 / 仰角 / 方向向量、
    // 平行光与环境光的实际强度（已乘手动「光照强度」）、着色器侧的太阳强度、地表光照系数与太阳周围的散射
    lightState() {
      const s = skyNow;
      const dir = sky.on ? s.light.dir.slice() : lightDirection(lightAz);
      return {
        follow: sky.on,
        hour: sky.hour,
        azDeg: sky.on ? s.light.azDeg : lightAz,
        elevDeg: sky.on ? s.light.elevDeg : LIGHT_ELEV_DEG,
        dir,
        level: sky.on ? s.light.level : 1,
        sunIntensity: sun.intensity,
        hemiIntensity: hemi.intensity,
        sunInt: shared.sunInt.value,
        surface: s.hemi.k,
        scatter: { radius: s.scatter.radius, strength: s.scatter.strength },
      };
    },

    // 日月轨迹的屏幕标定（半径 k、中心竖向位置 oy，以视口半高为 1）、星空天球的球心高度与日月在屏幕上的位置
    // （NDC，x / y ∈ [-1, 1]；半径以屏幕半高为 1），验收用
    skyView() {
      const u = skyLayer.mesh.material.uniforms;
      return {
        hour: sky.hour,
        on: sky.on,
        dome: { k: skyDome.k, oy: skyDome.oy },
        centerY: skyCenterY,
        sunNdc: u.uSunNdc.value.toArray(),
        moonNdc: u.uMoonNdc.value.toArray(),
        sunR: u.uSunR.value,
        moonR: u.uMoonR.value,
        aspect: u.uAspect.value,
      };
    },

    // 相机的右、上、前三个单位向量（three 坐标）：方位指向按它把东南西北投到屏幕上
    viewBasis() {
      camera.updateMatrixWorld();
      basisRight.setFromMatrixColumn(camera.matrixWorld, 0);
      basisUp.setFromMatrixColumn(camera.matrixWorld, 1);
      camera.getWorldDirection(basisFwd);
      return { right: basisRight.toArray(), up: basisUp.toArray(), fwd: basisFwd.toArray() };
    },

    // 相机当前状态（验收用）：方位角、与竖轴的夹角、正交 zoom、到目标点的距离、目标点、是否停在默认视角、画布能不能聚焦
    cameraState() {
      if (!ok || !controls) return { ok: false, focusable: canvas.tabIndex >= 0 };
      const off = keyOffset.copy(camera.position).sub(controls.target);
      const r = off.length() || 1;
      return {
        ok: true,
        azimuthDeg: (Math.atan2(off.x, off.z) * 180) / Math.PI,
        polarDeg: (Math.acos(Math.min(1, Math.max(-1, off.y / r))) * 180) / Math.PI,
        zoom: orthoOn ? orthoCam.zoom : 1,
        distance: r,
        target: controls.target.toArray(),
        defaultView: defaultViewOn,
        focusable: canvas.tabIndex >= 0,
      };
    },

    // 自动环绕：无人操作时相机缓慢旋转
    setAutoRotate(on) {
      if (controls) controls.autoRotate = !!on;
    },

    // 泛光：只切泛光通道的 enabled，渲染路径不变
    setBloom(on) {
      bloomOn = !!on;
      if (postfx) postfx.setBloom(bloomOn);
    },

    // 大气雾浓度 0–1，雾色与视口背景色一致
    setFog(v) {
      const n = Number(v);
      fogV = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
      applyFog();
    },

    // 尘埃粒子：amount 0–1；dirDeg 风吹去的方向；speed 米每秒；省略的字段保持原值
    setDust({ amount, dirDeg, speed } = {}) {
      if (amount != null && Number.isFinite(Number(amount))) dust.amount = Math.min(1, Math.max(0, Number(amount)));
      if (dirDeg != null && Number.isFinite(Number(dirDeg))) dust.dirDeg = Number(dirDeg);
      if (speed != null && Number.isFinite(Number(speed))) dust.speed = Math.max(0, Number(speed));
      applyDust();
    },

    // 降水强度场（Float32Array(N*N)，0–1）或 null：驱动降水云团；数据变化后要重新调用
    setCloudField(field) {
      srcCloud = field && field.length ? field : null;
      applyClouds();
    },

    // 画质：'default' | 'fine'。切档时泛光通道按该档默认值开关
    setQuality(id) {
      const q = qualityPreset(id);
      qualityId = q.id;
      bloomOn = q.bloom;
      applyQuality();
      if (srcGrid) rebuildFromSource(); // 档位变了：渲染边长可能跟着变，按原始栅格重新派生一遍
    },

    // 交互状态：滑块拖动期间不上采样，按外壳给的栅格原样渲染；结束后恢复
    setInteraction(on) {
      const next = !!on;
      if (next === interactionOn) return;
      interactionOn = next;
      if (srcGrid && srcGrid.N < FINE_N && qualityId === 'fine') rebuildFromSource();
    },

    // 图上文字总开关：关掉后 A/B 字母不画（叠加层文字由 overlays 同步关）
    setLabelsVisible(on) {
      abLabelsOn = on !== false;
      applyABLabels();
    },

    // 渲染栅格边长与原始栅格边长（外壳内部与自测用）
    renderSize() {
      return { render: grid ? grid.N : 0, source: srcGrid ? srcGrid.N : 0 };
    },

    // 导出当前 3D 画面的 dataURL：先渲染再在同一帧里读画布，背景按视口底色补齐
    exportPNG() {
      if (!ok) return '';
      render();
      const w = canvas.width;
      const h = canvas.height;
      if (w <= 0 || h <= 0) return '';
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const g = out.getContext('2d');
      const style = paperStyle(paperId);
      if (style.background === null) {
        const top = readCssVar('--viewport');
        const bottom = readCssVar('--viewport-2');
        if (top && bottom) {
          const grad = g.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, top);
          grad.addColorStop(1, bottom);
          g.fillStyle = grad;
        } else {
          g.fillStyle = hexToCss(VIEWPORT_BG_FALLBACK);
        }
      } else {
        g.fillStyle = hexToCss(style.background);
      }
      g.fillRect(0, 0, w, h);
      g.drawImage(canvas, 0, 0);
      return out.toDataURL('image/png');
    },

    resize,

    render,
  };

  applyBackground();
  applySky();
  applyGridStyle();
  applyEdgeStyle();
  applyMode();
  return api;
}

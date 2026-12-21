// src/scene/PointMarkers.js —— 点位标记：贴地投影（外圈色环 + 内圈同色色斑，逐点贴地）、
// 从地面竖到圆点的细引线、悬在地表之上的圆点。点位不再做成扎在地形上的图钉。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, MeshBasicMaterial, CylinderGeometry,
  Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';

export const RING_R = 0.05; // 贴地色环外半径（世界单位）
export const DOT_SIZE = 0.04; // 圆点直径（世界单位）
export const AB_LINE_LIFT = 0.06; // A–B 悬浮线高出沿线最高地表的量
export const PART_DOT_LIFT = 0.09; // 部位标注圆点离地高度
export const MEASURE_DOT_LIFT = 0.08; // 测距端点圆点离地高度
export const BORE_DOT_LIFT = 0.1; // 钻孔圆点离地高度

const RING_INNER = 0.62; // 内圈色斑半径占外半径的比例
const RING_SEG = 28;
const RING_LIFT = 0.005; // 贴地投影抬离地表的量
const STEM_R = 0.0032;

const dotTextures = new Map();
function dotTexture(color) {
  let tex = dotTextures.get(color);
  if (tex) return tex;
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(32, 32, 30, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.arc(32, 32, 22, 0, Math.PI * 2);
  g.fill();
  tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  dotTextures.set(color, tex);
  return tex;
}

// ringGeometry：按极坐标取点、逐点贴地（groundY(x, y) + 抬升），分内圈色斑与外圈色环两组三角形。
function ringGeometry(groundY, x, y, r) {
  const radii = [0, 0.5 * RING_INNER * r, RING_INNER * r, 0.5 * (RING_INNER + 1) * r, r];
  const pos = [];
  const put = (px, py) => {
    const qx = Math.max(-1, Math.min(1, px));
    const qy = Math.max(-1, Math.min(1, py));
    pos.push(qx, groundY(qx, qy) + RING_LIFT, -qy);
  };
  put(x, y);
  for (let k = 1; k < radii.length; k++) {
    for (let s = 0; s < RING_SEG; s++) {
      const th = (s / RING_SEG) * Math.PI * 2;
      put(x + radii[k] * Math.cos(th), y + radii[k] * Math.sin(th));
    }
  }
  const row = (k) => 1 + (k - 1) * RING_SEG;
  const band = (k0, k1) => {
    const out = [];
    for (let s = 0; s < RING_SEG; s++) {
      const s1 = (s + 1) % RING_SEG;
      const a = row(k0) + s;
      const b = row(k0) + s1;
      const c = row(k1) + s;
      const d = row(k1) + s1;
      out.push(a, b, c, b, d, c);
    }
    return out;
  };
  const spot = [];
  for (let s = 0; s < RING_SEG; s++) spot.push(0, row(1) + s, row(1) + ((s + 1) % RING_SEG));
  spot.push(...band(1, 2));
  return { position: Float32Array.from(pos), spot, ring: [...band(2, 3), ...band(3, 4)] };
}

// abLineY：A–B 悬浮线的高度——沿线地表最高点再抬一截，整条线是一条等高的直线，不贴地形走。
export function abLineY(a, b, groundY) {
  let top = -Infinity;
  for (let k = 0; k <= 48; k++) {
    const t = k / 48;
    const v = groundY(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
    if (v > top) top = v;
  }
  return top + AB_LINE_LIFT;
}

// createPointMarker(parent, color, { ring, dot }) → { place, hide, dispose }
// place(x, y, groundY, dotY, ver)：(x, y) 是域坐标，groundY 取渲染地表高度，dotY 是圆点中心高度，
// ver 是地形版本号（地形变了就重算贴地投影）。
export function createPointMarker(parent, color, { ring = RING_R, dot = DOT_SIZE } = {}) {
  const group = new Group();
  group.visible = false;
  const groundMat = (opacity) => new MeshBasicMaterial({
    color, transparent: true, opacity, side: DoubleSide, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const ringMat = groundMat(0.95);
  const spotMat = groundMat(0.3);
  const stemMat = new MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false });
  const stemGeo = new CylinderGeometry(STEM_R, STEM_R, 1, 6);
  stemGeo.translate(0, 0.5, 0);
  const ringMesh = new Mesh(new BufferGeometry(), ringMat);
  const spotMesh = new Mesh(new BufferGeometry(), spotMat);
  const stem = new Mesh(stemGeo, stemMat);
  const dotMat = new SpriteMaterial({ map: dotTexture(color), transparent: true, depthWrite: false });
  const dotSprite = new Sprite(dotMat);
  dotSprite.scale.set(dot, dot, 1);
  ringMesh.renderOrder = 6;
  spotMesh.renderOrder = 6;
  stem.renderOrder = 7;
  dotSprite.renderOrder = 8;
  for (const m of [ringMesh, spotMesh, stem, dotSprite]) m.frustumCulled = false;
  group.add(spotMesh, ringMesh, stem, dotSprite);
  parent.add(group);
  let sig = '';

  function place(x, y, groundY, dotY, ver = 0) {
    const gy = groundY(x, y);
    const key = `${x.toFixed(4)}|${y.toFixed(4)}|${gy.toFixed(4)}|${dotY.toFixed(4)}|${ring}|${ver}`;
    if (key !== sig) {
      sig = key;
      const g = ringGeometry(groundY, x, y, ring);
      const attr = new BufferAttribute(g.position, 3);
      ringMesh.geometry.dispose();
      spotMesh.geometry.dispose();
      ringMesh.geometry = new BufferGeometry();
      ringMesh.geometry.setAttribute('position', attr);
      ringMesh.geometry.setIndex(g.ring);
      spotMesh.geometry = new BufferGeometry();
      spotMesh.geometry.setAttribute('position', attr);
      spotMesh.geometry.setIndex(g.spot);
      stem.position.set(x, gy + RING_LIFT, -y);
      stem.scale.set(1, Math.max(1e-4, dotY - gy - RING_LIFT), 1);
      dotSprite.position.set(x, dotY, -y);
    }
    group.visible = true;
  }

  function hide() {
    group.visible = false;
  }

  function dispose() {
    parent.remove(group);
    ringMesh.geometry.dispose();
    spotMesh.geometry.dispose();
    stemGeo.dispose();
    ringMat.dispose();
    spotMat.dispose();
    stemMat.dispose();
    dotMat.dispose();
  }

  return { place, hide, dispose, group };
}

// src/scene/BrushPreview.js —— 3D 地表笔刷光圈指示器：贴合地形法线并带呼吸脉冲。
import {
  Mesh,
  RingGeometry,
  MeshBasicMaterial,
  Color,
  DoubleSide,
  Vector3,
  Quaternion,
} from 'three';
import { heightToY } from './TerrainMesh.js';
import { EVAC_RADIUS } from '../core/simulation.js';
import { treeCanopyRadius } from '../core/intervention.js';
import { sculptRadius, isSculptBrush } from '../core/sculpt.js';

const COLORS = {
  forest: new Color(0x63d471),
  ditch: new Color(0x5bb8ff),
  wall: new Color(0xd9dde2),
  evacuate: new Color(0xffb347),
  raise: new Color(0xffc857),
  lower: new Color(0x7a8ea8),
  smooth: new Color(0xb9c4cf),
  trench: new Color(0x9b6b43),
};

const UP_Z = new Vector3(0, 0, 1);
const normalVec = new Vector3();
const quat = new Quaternion();

export function createBrushPreview() {
  const geo = new RingGeometry(0.86, 1.0, 40);
  const mat = new MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.78,
    side: DoubleSide,
    depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = 5;

  function radiusCells(sim, brush, tier) {
    const N = sim.grid.N;
    if (brush === 'evacuate') return EVAC_RADIUS;
    if (brush === 'forest') return Math.max(1, treeCanopyRadius(N));
    if (brush === 'ditch') return 1.6;
    if (isSculptBrush(brush)) return sculptRadius(N, tier == null ? 1 : tier);
    return 1.1;
  }

  function setCell(sim, k, brush, timeSec, normalArr, tier, terrain) {
    if (!sim || k == null || k < 0 || !COLORS[brush]) {
      mesh.visible = false;
      return;
    }
    const N = sim.grid.N;
    const i = k % N;
    const j = (k / N) | 0;
    const [wx, wy] = sim.grid.toWorld(i, j);
    const data = sim.workGrid ? sim.workGrid.data : sim.grid.data;
    const datum = sim.datum != null ? sim.datum : sim.grid.min;
    const y = terrain ? terrain.heightAtCell(k) : heightToY(data[k], datum, sim.ve || 1);
    const cellSize = 2 / (N - 1);
    const r = cellSize * radiusCells(sim, brush, tier);
    if (normalArr) normalVec.set(normalArr[0], normalArr[1], normalArr[2]).normalize();
    else normalVec.set(0, 1, 0);
    quat.setFromUnitVectors(UP_Z, normalVec);
    mesh.quaternion.copy(quat);
    mesh.position.set(
      wx + normalVec.x * 0.015,
      y + normalVec.y * 0.015,
      -wy + normalVec.z * 0.015,
    );
    const pulse = 1.0 + Math.sin((timeSec || 0) * 5.0) * 0.06;
    const s = r * pulse;
    mesh.scale.set(s, s, s);
    mat.color.copy(COLORS[brush]);
    mesh.visible = true;
  }

  function hide() {
    mesh.visible = false;
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
  }

  return { mesh, setCell, hide, dispose };
}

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

const COLORS = {
  forest: new Color(0x63d471),
  ditch: new Color(0x5bb8ff),
  wall: new Color(0xd9dde2),
  evacuate: new Color(0xffb347),
};

const UP_Z = new Vector3(0, 0, 1);
const normalVec = new Vector3();
const quat = new Quaternion();

export function createBrushPreview() {
  const geo = new RingGeometry(0.76, 1.0, 40);
  const mat = new MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.75,
    side: DoubleSide,
    depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = 5;

  function setCell(sim, k, brush, timeSec, normalArr) {
    if (!sim || k == null || k < 0 || !COLORS[brush]) {
      mesh.visible = false;
      return;
    }
    const N = sim.grid.N;
    const i = k % N;
    const j = (k / N) | 0;
    const [wx, wy] = sim.grid.toWorld(i, j);
    const data = sim.workGrid ? sim.workGrid.data : sim.grid.data;
    const y = heightToY(data[k], sim.grid.min);
    const cellSize = 2 / (N - 1);
    const r = cellSize * (brush === 'evacuate' ? EVAC_RADIUS : 1.1);
    if (normalArr) normalVec.set(normalArr[0], normalArr[1], normalArr[2]).normalize();
    else normalVec.set(0, 1, 0);
    quat.setFromUnitVectors(UP_Z, normalVec);
    mesh.quaternion.copy(quat);
    mesh.position.set(
      wx + normalVec.x * 0.015,
      y + normalVec.y * 0.015,
      -wy + normalVec.z * 0.015,
    );
    const pulse = 1.0 + Math.sin((timeSec || 0) * 5.0) * 0.08;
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

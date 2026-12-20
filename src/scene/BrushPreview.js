// src/scene/BrushPreview.js —— 3D 地表笔刷光圈指示器。
import { Mesh, RingGeometry, MeshBasicMaterial, Color, DoubleSide } from 'three';
import { heightToY } from './TerrainMesh.js';
import { EVAC_RADIUS } from '../core/simulation.js';

const COLORS = {
  forest: new Color(0x63d471),
  ditch: new Color(0x5bb8ff),
  wall: new Color(0xd9dde2),
  evacuate: new Color(0xffb347),
};

export function createBrushPreview() {
  const geo = new RingGeometry(0.8, 1, 40);
  const mat = new MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.75,
    side: DoubleSide,
    depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  mesh.renderOrder = 5;

  function setCell(sim, k, brush) {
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
    mesh.position.set(wx, y + 0.012, -wy);
    mesh.scale.set(r, r, r);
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

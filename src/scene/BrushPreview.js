// src/scene/BrushPreview.js —— 3D 地表笔刷光圈与搬迁选址三色预评估环。
import { Mesh, RingGeometry, MeshBasicMaterial, Color, DoubleSide } from 'three';
import { treeCanopyRadius, BRUSHES } from '../core/intervention.js';
import { sculptRadius, isSculptBrush } from '../core/sculpt.js';
import { evaluateRelocationSite } from '../core/relocation.js';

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
const SITE_COLORS = {
  safe: new Color(0x2e9d57),
  warn: new Color(0xe0a52a),
  danger: new Color(0xd93829),
};
const CELL_WORLD = 2; // 地形域宽 2 个世界单位

export function createBrushPreview() {
  const geo = new RingGeometry(0.84, 1.0, 44);
  const mat = new MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.8, side: DoubleSide, depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  mesh.renderOrder = 5;

  function radiusCells(sim, brush, tier) {
    const N = sim.grid.N;
    if (brush === 'evacuate') return 2.2;
    if (brush === 'forest') return Math.max(1, treeCanopyRadius(N));
    if (brush === 'ditch') return 1.6;
    if (isSculptBrush(brush)) return sculptRadius(N, tier == null ? 1 : tier);
    return 1.1;
  }

  function place(sim, i, j, radius, color, terrain, timeSec) {
    const N = sim.grid.N;
    const k = j * N + i;
    const [wx, wy] = sim.grid.toWorld(i, j);
    const y = terrain ? terrain.heightAtCell(k) : 0.02;
    const pulse = 1 + Math.sin((timeSec || 0) * 5) * 0.06;
    const rWorld = (radius * CELL_WORLD) / Math.max(1, N - 1) * pulse;
    mesh.position.set(wx, y + 0.012, -wy);
    mesh.scale.set(Math.max(0.01, rWorld), Math.max(0.01, rWorld), 1);
    mat.color.copy(color);
    mat.opacity = 0.78;
    mesh.visible = true;
  }

  // setCell：常规工程/捏山笔刷悬停光圈；建民居复用搬迁选址的三色安全预评估环。
  function setCell(sim, k, brush, timeSec, normalArr, tier, terrain) {
    if (sim && k != null && k >= 0 && brush === 'buildHouse') {
      const N = sim.grid.N;
      setSite(sim, evaluateRelocationSite(sim, k % N, (k / N) | 0), timeSec, terrain);
      return;
    }
    if (!sim || k == null || k < 0 || !COLORS[brush]) {
      mesh.visible = false;
      return;
    }
    const N = sim.grid.N;
    const i = k % N;
    const j = (k / N) | 0;
    const col = COLORS[brush];
    if (brush === 'forest' && sim.budget < BRUSHES.forest.cost) col.set(0x8b949c);
    place(sim, i, j, radiusCells(sim, brush, tier), col, terrain, timeSec);
  }

  // setSite：搬迁选址预评估环（绿=安全 琥珀=警戒 红=高危）。
  function setSite(sim, ev, timeSec, terrain) {
    if (!sim || !ev) {
      mesh.visible = false;
      return;
    }
    place(sim, ev.i, ev.j, 2.2, SITE_COLORS[ev.level] || SITE_COLORS.warn, terrain, timeSec);
  }

  function hide() {
    mesh.visible = false;
  }

  return { mesh, setCell, setSite, hide };
}

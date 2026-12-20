// src/scene/waterSystem.js —— 水系统总装：海洋/湖泊、常态小河与泥石流流体带。
import { createWaterSurface } from './WaterSurface.js';
import { createRiverOverlay } from './RiverOverlay.js';
import { createDebrisFlowMesh } from './DebrisFlowMesh.js';
import { createCutPlane } from './CutPlane.js';

export function createWaterSystem(scene) {
  const water = createWaterSurface(scene);
  const river = createRiverOverlay(scene);
  const debris = createDebrisFlowMesh(scene);
  const cut = createCutPlane(scene);

  function update(sim, state, dt, timeSec, terrain, q) {
    water.update(dt, sim, state, terrain, q);
    river.update(sim, state, dt, timeSec, terrain, q);
    debris.update(sim, state, dt, timeSec, terrain, q);
    cut.update(sim, state, terrain);
  }

  function dispose() {
    water.dispose();
    river.dispose();
    debris.dispose();
    cut.dispose();
  }

  return { update, dispose, river };
}

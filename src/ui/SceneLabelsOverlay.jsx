// src/ui/SceneLabelsOverlay.jsx —— 3D 场景投影标注层：A/B 高程徽章、村落标签、测距读数、部位标注、民居悬停。
import { useEffect, useRef } from 'preact/hooks';
import { viewBridge } from '../scene/SceneManager.js';
import { heightToY } from '../scene/TerrainMesh.js';
import { partLabels, measureTwoPoints } from '../core/geoAnalysis.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';

export default function SceneLabelsOverlay() {
  const layerRef = useRef(null);
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return undefined;
    const els = new Map();
    let raf = 0;
    const getEl = (id, cls) => {
      let el = els.get(id);
      if (!el) {
        el = document.createElement('div');
        el.className = cls;
        layer.appendChild(el);
        els.set(id, el);
      }
      return el;
    };
    const active = new Set();
    const out = { x: 0, y: 0, visible: false };
    const put = (id, cls, text, x, y, z, liftPx = 0) => {
      const el = getEl(id, cls);
      viewBridge.project(x, y, z, out);
      if (!out.visible) {
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      if (el.textContent !== text) el.textContent = text;
      el.style.transform = `translate(${Math.round(out.x)}px, ${Math.round(out.y - liftPx)}px)`;
      active.add(id);
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const sim = store.getSim();
      const state = store.getState();
      if (!sim || !viewBridge.project) return;
      active.clear();
      const grid = sim.grid;
      const s = state;
      const aH = grid.sample(s.profile.a[0], s.profile.a[1]);
      const bH = grid.sample(s.profile.b[0], s.profile.b[1]);
      put('ab-a', 'scene-tag tag-a', `A · ${Math.round(aH)} m`, s.profile.a[0], heightToY(aH, sim.datum, sim.ve) + 0.21, -s.profile.a[1], 6);
      put('ab-b', 'scene-tag tag-b', `B · ${Math.round(bH)} m`, s.profile.b[0], heightToY(bH, sim.datum, sim.ve) + 0.21, -s.profile.b[1], 6);
      // 村落标签
      let ox = 0;
      let oy = 0;
      let on = 0;
      let nx = 0;
      let ny = 0;
      let nn = 0;
      let maxY = 0;
      for (const h of sim.houses) {
        if (h.relocated) { nx += h.x; ny += h.y; nn++; } else { ox += h.x; oy += h.y; on++; }
      }
      if (on > 0) {
        const cx = ox / on;
        const cy = oy / on;
        const hy = heightToY(grid.sample(cx, cy), sim.datum, sim.ve) + 0.24;
        put('village', 'scene-tag tag-village', t('label.village', { n: on }), cx, hy, -cy, 4);
      }
      if (nn > 0) {
        const cx = nx / nn;
        const cy = ny / nn;
        const hy = heightToY(grid.sample(cx, cy), sim.datum, sim.ve) + 0.24;
        put('village-new', 'scene-tag tag-new', t('label.villageNew', { n: nn }), cx, hy, -cy, 4);
      }
      if (s.showParts) {
        const list = partLabels(sim) || [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          const hy = heightToY(grid.sample(p.x, p.y), sim.datum, sim.ve) + 0.11;
          put(`part-${i}`, 'scene-tag tag-part', p.text || p.kind, p.x, hy, -p.y, 4);
        }
      }
      if (s.measureMode && s.measureA && s.measureB) {
        const m = measureTwoPoints(grid, s.measureA, s.measureB);
        const mx = (s.measureA[0] + s.measureB[0]) / 2;
        const my = (s.measureA[1] + s.measureB[1]) / 2;
        const hy = heightToY(grid.sample(mx, my), sim.datum, sim.ve) + 0.08;
        put('measure', 'scene-tag tag-measure', t('label.dist', {
          dh: Math.round(m.horizontal), ds: Math.round(m.surface), dz: Math.round(m.dz),
        }), mx, hy, -my, 4);
      } else if (s.measureMode && s.measureA) {
        put('measure', 'scene-tag tag-measure', t('measure.hint'), s.measureA[0], heightToY(grid.sample(s.measureA[0], s.measureA[1]), sim.datum, sim.ve) + 0.16, -s.measureA[1], 4);
      }
      if (s.hoverHouse) {
        const hh = s.hoverHouse;
        const hy = heightToY(grid.sample(hh.x, hh.y), sim.datum, sim.ve) + 0.12;
        const txt = t('hover.house', {
          n: hh.n, d: (hh.deposit || 0).toFixed(2),
          op: hh.damaged ? '≥' : '<', t: '0.30',
        });
        put('hover', 'scene-tag tag-hover', txt, hh.x, hy, -hh.y, 4);
      }
      for (const [id, el] of els) {
        if (!active.has(id)) el.style.display = 'none';
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      for (const el of els.values()) el.remove();
      els.clear();
    };
  }, []);
  return <div class="label-layer" ref={layerRef} aria-hidden="true" />;
}

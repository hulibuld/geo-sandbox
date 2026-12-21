// src/ui/SceneLabelsOverlay.jsx —— 3D 场景投影标注层：A/B 高程徽章、村落标签、测距读数、部位标注、民居悬停。
import { useEffect, useRef } from 'preact/hooks';
import { viewBridge } from '../scene/SceneManager.js';
import { heightToY } from '../scene/TerrainMesh.js';
import { abLineY, PART_DOT_LIFT, MEASURE_DOT_LIFT } from '../scene/PointMarkers.js';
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
        if (id === 'ab-a' || id === 'ab-b') {
          el.classList.add('is-drag');
          el.addEventListener('pointerdown', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (viewBridge.startABDrag) viewBridge.startABDrag(id === 'ab-a' ? 'a' : 'b', ev);
          });
        }
        layer.appendChild(el);
        els.set(id, el);
      }
      return el;
    };
    const active = new Set();
    const out = { x: 0, y: 0, visible: false };
    // 遮挡剔除：从相机到标签点 6 步采样，若中途地表高于视线则该标签隐藏。
    const occluded = (x, y, z) => {
      const cam = viewBridge.camera;
      if (!cam || !viewBridge.heightAt) return false;
      const p = cam.position;
      for (let t = 0.12; t < 0.96; t += 0.14) {
        const sx = p.x + (x - p.x) * t;
        const sy = p.y + (y - p.y) * t;
        const sz = p.z + (z - p.z) * t;
        if (viewBridge.heightAt(sx, -sz) > sy) return true;
      }
      return false;
    };
    const put = (id, cls, text, x, y, z, liftPx = 0, hideOccluded = false) => {
      const el = getEl(id, cls);
      viewBridge.project(x, y, z, out);
      if (!out.visible || (hideOccluded && occluded(x, y, z))) {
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
      layer.classList.toggle('is-moving', !!state.cameraMoving);
      const grid = sim.grid;
      const s = state;
      const gy = (x, y) => (viewBridge.heightAt ? viewBridge.heightAt(x, y) : heightToY(grid.sample(x, y), sim.datum, sim.ve));
      const aH = grid.sample(s.profile.a[0], s.profile.a[1]);
      const bH = grid.sample(s.profile.b[0], s.profile.b[1]);
      const lineY = abLineY(s.profile.a, s.profile.b, gy);
      put('ab-a', 'scene-tag tag-a', `A · ${Math.round(aH)} m`, s.profile.a[0], lineY + 0.03, -s.profile.a[1], 6);
      put('ab-b', 'scene-tag tag-b', `B · ${Math.round(bH)} m`, s.profile.b[0], lineY + 0.03, -s.profile.b[1], 6);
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
        put('village', 'scene-tag tag-village', t('label.village', { n: on }), cx, gy(cx, cy) + 0.24, -cy, 4, true);
      }
      if (nn > 0) {
        const cx = nx / nn;
        const cy = ny / nn;
        put('village-new', 'scene-tag tag-new', t('label.villageNew', { n: nn }), cx, gy(cx, cy) + 0.24, -cy, 4, true);
      }
      if (s.showParts) {
        const list = partLabels(sim) || [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          put(`part-${i}`, 'scene-tag tag-part', p.text || p.kind, p.x, gy(p.x, p.y) + PART_DOT_LIFT + 0.035, -p.y, 4, true);
        }
      }
      if (s.measureMode && s.measureA && s.measureB) {
        const m = measureTwoPoints(grid, s.measureA, s.measureB);
        const mx = (s.measureA[0] + s.measureB[0]) / 2;
        const my = (s.measureA[1] + s.measureB[1]) / 2;
        const my2 = (gy(s.measureA[0], s.measureA[1]) + gy(s.measureB[0], s.measureB[1])) / 2 + MEASURE_DOT_LIFT + 0.03;
        put('measure', 'scene-tag tag-measure', t('label.dist', {
          dh: Math.round(m.horizontal), ds: Math.round(m.surface), dz: Math.round(m.dz),
        }), mx, my2, -my, 4);
      } else if (s.measureMode && s.measureA) {
        put('measure', 'scene-tag tag-measure', t('measure.hint'), s.measureA[0], gy(s.measureA[0], s.measureA[1]) + MEASURE_DOT_LIFT + 0.05, -s.measureA[1], 4);
      }
      if (s.hoverHouse) {
        const hh = s.hoverHouse;
        const hy = gy(hh.x, hh.y) + 0.12;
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

// src/scene/GeoOverlays.js —— 等高线/示坡线、公里格网、A–B 与测距的屏幕空间等宽线。
// 点位标记（贴地投影 + 引线 + 圆点）交给 PointMarkers.js，风场箭头交给 WindArrows.js。
import {
  Group, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial,
} from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { contourSegments } from '../core/physics/core.js';
import { contourStepM, partLabels } from '../core/geoAnalysis.js';
import { heightToY } from './TerrainMesh.js';
import {
  createPointMarker, abLineY, PART_DOT_LIFT, MEASURE_DOT_LIFT, BORE_DOT_LIFT,
} from './PointMarkers.js';
import { createWindArrows } from './WindArrows.js';

// verOf：地形版本令牌——地形数据或垂直夸大变了，贴地投影就要重算。
const verOf = (sim) => `${sim.version}|${sim.ve}`;

function lineSegs(positions, color, opacity = 1) {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return new LineSegments(geo, new LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
}

// fatLine：屏幕空间等宽线（宽度按像素算，不随远近变粗细）——画出来是「图上的线」，不是地形的又一块模型。
function fatLine(color, width, { opacity = 1, depthTest = true, dashed = false, order = 4 } = {}) {
  const mat = new LineMaterial({
    color, linewidth: width, transparent: true, opacity, depthTest, depthWrite: false, dashed,
    dashSize: 0.022, gapSize: 0.014,
  });
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -2;
  mat.polygonOffsetUnits = -2;
  const line = new Line2(new LineGeometry(), mat);
  line.frustumCulled = false;
  line.renderOrder = order;
  line.visible = false;
  return line;
}

export function createGeoOverlays(scene) {
  const group = new Group();
  scene.add(group);
  const contourGroup = new Group();
  const hachGroup = new Group();
  const kmGroup = new Group();
  group.add(contourGroup, hachGroup, kmGroup);

  // A–B 线两层：深色描边 + 红色线芯；整条线悬在地表之上，是一条等高直线，不贴地形走。
  const abCase = fatLine('#141a20', 7.5, { order: 4 });
  const abCore = fatLine('#e03a2a', 4, { order: 5 });
  const measCase = fatLine('#141a20', 6, { order: 4 });
  const measCore = fatLine('#e6a100', 3.2, { dashed: true, order: 5 });
  group.add(abCase, abCore, measCase, measCore);
  const abLines = [abCase, abCore];
  const measLines = [measCase, measCore];

  const markA = createPointMarker(group, '#d6382b');
  const markB = createPointMarker(group, '#2468e8');
  const measA = createPointMarker(group, '#e6a100', { ring: 0.036 });
  const measB = createPointMarker(group, '#e6a100', { ring: 0.036 });
  const bore = createPointMarker(group, '#7a2fa0');
  const wind = createWindArrows(scene);
  let partMarkers = [];

  let cGrid = null;
  let cVe = -1;
  let cDatum = -1;
  let cVersion = -1;
  let abSig = '';
  let measSig = '';

  function clearGroup(g) {
    while (g.children.length) {
      const c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material.dispose) c.material.dispose();
    }
  }

  function groundY(sim, x, y, terrain) {
    return terrain ? terrain.heightAtWorld(x, y) : heightToY(sim.grid.sample(x, y), sim.datum, sim.ve);
  }

  function buildContours(sim, terrain) {
    const grid = sim.grid;
    const step = contourStepM(grid);
    const minor = [];
    const major = [];
    const majorLevels = [];
    for (let li = Math.ceil((grid.min + 1e-6) / step); li <= Math.floor((grid.max - 1e-6) / step); li++) {
      const level = li * step;
      const segs = contourSegments(grid, level);
      if (!segs.length) continue;
      const arr = li % 5 === 0 ? major : minor;
      for (let q = 0; q < segs.length; q += 4) {
        const ax = segs[q];
        const ay = segs[q + 1];
        const bx = segs[q + 2];
        const by = segs[q + 3];
        arr.push(ax, groundY(sim, ax, ay, terrain) + 0.004, -ay,
          bx, groundY(sim, bx, by, terrain) + 0.004, -by);
      }
      if (li % 5 === 0) majorLevels.push({ level, segs });
    }
    clearGroup(contourGroup);
    if (minor.length) contourGroup.add(lineSegs(minor, '#6b4a2e', 0.55));
    if (major.length) contourGroup.add(lineSegs(major, '#3f2a18', 0.88));
    clearGroup(hachGroup);
    const ticks = [];
    const eps = 0.02;
    const len = 0.022;
    for (const ml of majorLevels) {
      for (let q = 0; q < ml.segs.length; q += 16) {
        const mx = (ml.segs[q] + ml.segs[q + 2]) / 2;
        const my = (ml.segs[q + 1] + ml.segs[q + 3]) / 2;
        const gx = (grid.sample(mx + eps, my) - grid.sample(mx - eps, my)) / (2 * eps);
        const gy = (grid.sample(mx, my + eps) - grid.sample(mx, my - eps)) / (2 * eps);
        const gl = Math.hypot(gx, gy);
        if (gl < 1e-6) continue;
        const dx = -gx / gl;
        const dy = -gy / gl;
        const tx = mx + dx * len;
        const ty = my + dy * len;
        ticks.push(mx, groundY(sim, mx, my, terrain) + 0.006, -my,
          tx, groundY(sim, tx, ty, terrain) + 0.006, -ty);
        if (ticks.length > 3600) break;
      }
    }
    if (ticks.length) hachGroup.add(lineSegs(ticks, '#5c3b22', 0.8));
  }

  function buildKmGrid(sim, terrain) {
    clearGroup(kmGroup);
    const grid = sim.grid;
    const N = grid.N;
    const cellM = grid.cellM || 2000 / (N - 1);
    const kmM = sim.built.kmStepM || 1000;
    const stride = Math.max(1, Math.round(kmM / cellM));
    const pos = [];
    const lift = 0.004;
    // 只画图幅内部的公里线，不沿图幅四边描边；高度取渲染地表，避免浮空形成黑框。
    for (let i = stride; i < N - 1; i += stride) {
      for (let j = 0; j < N - 1; j++) {
        const [ax, ay] = grid.toWorld(i, j);
        const [bx, by] = grid.toWorld(i, j + 1);
        pos.push(ax, groundY(sim, ax, ay, terrain) + lift, -ay,
          bx, groundY(sim, bx, by, terrain) + lift, -by);
      }
    }
    for (let j = stride; j < N - 1; j += stride) {
      for (let i = 0; i < N - 1; i++) {
        const [ax, ay] = grid.toWorld(i, j);
        const [bx, by] = grid.toWorld(i + 1, j);
        pos.push(ax, groundY(sim, ax, ay, terrain) + lift, -ay,
          bx, groundY(sim, bx, by, terrain) + lift, -by);
      }
    }
    if (pos.length) kmGroup.add(lineSegs(pos, '#3a4a56', 0.24));
  }

  function buildParts(sim) {
    for (const pm of partMarkers) pm.m.dispose();
    partMarkers = [];
    const list = partLabels(sim) || [];
    for (const p of list) {
      const pt = p.x != null ? [p.x, p.y] : (p.point || p.xy || [0, 0]);
      const m = createPointMarker(group, '#d97a1e', { ring: 0.04 });
      partMarkers.push({ m, pt });
    }
  }

  // setLinePts：两层线共用同一份几何（位置完全一样，只是材质与线宽不同）。
  function setLinePts(lines, pts) {
    const geo = new LineGeometry().setPositions(pts);
    lines[0].geometry.dispose();
    for (const ln of lines) {
      ln.geometry = geo;
      ln.computeLineDistances();
      ln.visible = true;
    }
  }

  function updateAB(sim, a, b, terrain) {
    const gy = (x, y) => groundY(sim, x, y, terrain);
    const y = abLineY(a, b, gy);
    const sig = `${a[0].toFixed(4)},${a[1].toFixed(4)}|${b[0].toFixed(4)},${b[1].toFixed(4)}|${y.toFixed(4)}|${sim.version}|${sim.ve}`;
    if (sig === abSig) return;
    abSig = sig;
    setLinePts(abLines, [a[0], y, -a[1], b[0], y, -b[1]]);
    markA.place(a[0], a[1], gy, y, verOf(sim));
    markB.place(b[0], b[1], gy, y, verOf(sim));
  }

  function updateMeasure(sim, state, terrain) {
    const on = !!state.measureMode;
    const ok = on && state.measureA && state.measureB;
    measCase.visible = measCore.visible = !!ok;
    if (!on || !state.measureA) {
      measA.hide();
      measB.hide();
      measSig = '';
      return;
    }
    const gy = (x, y) => groundY(sim, x, y, terrain);
    const A = state.measureA;
    const B = state.measureB;
    const ya = gy(A[0], A[1]) + MEASURE_DOT_LIFT;
    const yb = ok ? gy(B[0], B[1]) + MEASURE_DOT_LIFT : 0;
    const sig = `${A[0].toFixed(4)},${A[1].toFixed(4)},${ya.toFixed(4)}|${ok ? `${B[0].toFixed(4)},${B[1].toFixed(4)},${yb.toFixed(4)}` : '-'}|${sim.version}|${sim.ve}`;
    if (sig === measSig) return;
    measSig = sig;
    measA.place(A[0], A[1], gy, ya, verOf(sim));
    if (!ok) {
      measB.hide();
      return;
    }
    measB.place(B[0], B[1], gy, yb, verOf(sim));
    setLinePts(measLines, [A[0], ya, -A[1], B[0], yb, -B[1]]);
  }

  function update(sim, state, dt, nowSec, terrain) {
    const geomChanged = cGrid !== sim.grid || cVe !== sim.ve || cDatum !== sim.datum;
    if (geomChanged) {
      cGrid = sim.grid;
      cVe = sim.ve;
      cDatum = sim.datum;
      cVersion = sim.version;
      buildContours(sim, terrain);
      buildKmGrid(sim, terrain);
      buildParts(sim);
    } else if (sim.version !== cVersion) {
      cVersion = sim.version;
      buildKmGrid(sim, terrain);
    }
    contourGroup.visible = !!state.showContours;
    hachGroup.visible = !!(state.showContours && state.showHachure && state.contourOpt.hachure);
    kmGroup.visible = state.showKmGrid !== false;
    wind.update(sim, state, terrain);

    const gy = (x, y) => groundY(sim, x, y, terrain);
    const showParts = !!state.showParts;
    const ver = verOf(sim);
    for (const pm of partMarkers) {
      if (!showParts) { pm.m.hide(); continue; }
      pm.m.place(pm.pt[0], pm.pt[1], gy, gy(pm.pt[0], pm.pt[1]) + PART_DOT_LIFT, ver);
    }

    updateAB(sim, state.profile.a, state.profile.b, terrain);
    updateMeasure(sim, state, terrain);
    if (state.borehole) {
      const [wx, wy] = sim.grid.toWorld(state.borehole.i, state.borehole.j);
      bore.place(wx, wy, gy, gy(wx, wy) + BORE_DOT_LIFT, verOf(sim));
    } else {
      bore.hide();
    }
  }

  function dispose() {
    scene.remove(group);
    clearGroup(contourGroup);
    clearGroup(hachGroup);
    clearGroup(kmGroup);
    for (const m of [markA, markB, measA, measB, bore, ...partMarkers.map((p) => p.m)]) m.dispose();
    wind.dispose();
    for (const ln of [...abLines, ...measLines]) {
      ln.geometry.dispose();
      ln.material.dispose();
    }
  }

  return { update, dispose };
}

// src/scene/GeoOverlays.js —— 等高线/示坡线、A–B 贴地采样带与立杆、测距尺、钻孔标钉、公里格网、风矢、部位标钉。
import {
  Group, BufferGeometry, BufferAttribute, Float32BufferAttribute, LineSegments, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, CylinderGeometry, SphereGeometry, ConeGeometry, Vector3, Color, DoubleSide,
} from 'three';
import { contourSegments, sampleLine } from '../core/physics/core.js';
import { contourStepM, partLabels } from '../core/geoAnalysis.js';
import { heightToY } from './TerrainMesh.js';

function lineSegs(positions, color, opacity = 1) {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return new LineSegments(geo, new LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
}

export function createGeoOverlays(scene) {
  const group = new Group();
  scene.add(group);
  const contourGroup = new Group();
  const hachGroup = new Group();
  const kmGroup = new Group();
  const windGroup = new Group();
  const partGroup = new Group();
  group.add(contourGroup, hachGroup, kmGroup, windGroup, partGroup);

  const poleMatA = new MeshBasicMaterial({ color: '#e23b2a' });
  const poleMatB = new MeshBasicMaterial({ color: '#2468e8' });
  const poleGeo = new CylinderGeometry(0.009, 0.009, 0.26, 10);
  const capGeo = new SphereGeometry(0.022, 12, 10);
  const ringGeo = new CylinderGeometry(0.042, 0.042, 0.006, 18);
  function makePole(mat) {
    const g = new Group();
    const pole = new Mesh(poleGeo, mat);
    pole.position.y = 0.13;
    const cap = new Mesh(capGeo, mat);
    cap.position.y = 0.26;
    const ring = new Mesh(ringGeo, mat);
    ring.position.y = 0.003;
    g.add(pole, cap, ring);
    return g;
  }
  const poleA = makePole(poleMatA);
  const poleB = makePole(poleMatB);
  group.add(poleA, poleB);
  const ribbon = new Group();
  const ribbonOuter = new Mesh(new BufferGeometry(), new MeshBasicMaterial({
    color: '#161b20', side: DoubleSide, transparent: true, opacity: 0.92,
  }));
  const ribbonInner = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }));
  ribbonOuter.frustumCulled = false;
  ribbonInner.frustumCulled = false;
  ribbonOuter.renderOrder = 3;
  ribbonInner.renderOrder = 4;
  ribbon.add(ribbonOuter, ribbonInner);
  group.add(ribbon);
  const measLine = new Line(new BufferGeometry(), new LineBasicMaterial({ color: '#e6a100' }));
  const measA = makePole(new MeshBasicMaterial({ color: '#e6a100' }));
  const measB = makePole(new MeshBasicMaterial({ color: '#e6a100' }));
  measA.scale.setScalar(0.7);
  measB.scale.setScalar(0.7);
  group.add(measLine, measA, measB);
  const borePin = makePole(new MeshBasicMaterial({ color: '#7a2fa0' }));
  group.add(borePin);

  let cGrid = null;
  let cVe = -1;
  let cDatum = -1;
  let cVersion = -1;
  let lastKey = '';

  function clearGroup(g) {
    while (g.children.length) {
      const c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material.dispose) c.material.dispose();
    }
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

  function buildWind(sim, state, terrain) {
    clearGroup(windGroup);
    const rad = ((sim.weather.windDirDeg || 0) * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const len = 0.13;
    const coneGeo = new ConeGeometry(0.016, 0.045, 6);
    const mat = new MeshBasicMaterial({ color: '#2e6f9e' });
    for (let a = 0; a < 4; a++) {
      for (let b = 0; b < 4; b++) {
        const wx = -0.72 + a * 0.48;
        const wy = -0.72 + b * 0.48;
        const y = groundY(sim, wx, wy, terrain) + 0.07;
        const geo = new BufferGeometry();
        geo.setAttribute('position', new Float32BufferAttribute([
          wx - dx * len, y, -(wy - dy * len), wx + dx * len * 0.7, y, -(wy + dy * len * 0.7),
        ], 3));
        windGroup.add(new Line(geo, new LineBasicMaterial({ color: '#2e6f9e', transparent: true, opacity: 0.85 })));
        const cone = new Mesh(coneGeo, mat);
        cone.position.set(wx + dx * len * 0.8, y, -(wy + dy * len * 0.8));
        cone.rotation.set(Math.PI / 2, 0, 0);
        cone.lookAt(wx + dx * (len + 0.3), y, -(wy + dy * (len + 0.3)));
        windGroup.add(cone);
      }
    }
  }

  function buildParts(sim, terrain) {
    clearGroup(partGroup);
    const list = partLabels(sim) || [];
    const pinGeo = new CylinderGeometry(0.004, 0.004, 0.09, 6);
    const headGeo = new SphereGeometry(0.012, 8, 6);
    const mat = new MeshBasicMaterial({ color: '#d97a1e' });
    for (const p of list) {
      const pt = p.x != null ? [p.x, p.y] : (p.point || p.xy || [0, 0]);
      const y = groundY(sim, pt[0], pt[1], terrain);
      const pin = new Mesh(pinGeo, mat);
      pin.position.set(pt[0], y + 0.045, -pt[1]);
      const head = new Mesh(headGeo, mat);
      head.position.set(pt[0], y + 0.095, -pt[1]);
      partGroup.add(pin, head);
    }
  }

  function groundY(sim, x, y, terrain) {
    return terrain ? terrain.heightAtWorld(x, y) : heightToY(sim.grid.sample(x, y), sim.datum, sim.ve);
  }

  function placePole(pole, pt, sim, terrain) {
    pole.position.set(pt[0], groundY(sim, pt[0], pt[1], terrain), -pt[1]);
  }

  function buildStrip(sim, a, b, terrain, halfW, lift, withColor) {
    const grid = sim.grid;
    const sl = sampleLine(grid, a, b, 96);
    const pos = new Float32Array(sl.n * 6);
    const col = withColor ? new Float32Array(sl.n * 6) : null;
    const idx = new Uint16Array((sl.n - 1) * 6);
    const cA = new Color('#e23b2a');
    const cB = new Color('#2468e8');
    const tmp = new Color();
    for (let k = 0; k < sl.n; k++) {
      const [wx, wy] = grid.toWorld(sl.i[k], sl.j[k]);
      const [px, py] = grid.toWorld(sl.i[Math.max(0, k - 1)], sl.j[Math.max(0, k - 1)]);
      const [qx, qy] = grid.toWorld(sl.i[Math.min(sl.n - 1, k + 1)], sl.j[Math.min(sl.n - 1, k + 1)]);
      let tx = qx - px;
      let ty = qy - py;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const ox = -ty * halfW;
      const oy = tx * halfW;
      const y = groundY(sim, wx, wy, terrain) + lift;
      const p0 = k * 6;
      pos[p0] = wx + ox; pos[p0 + 1] = y; pos[p0 + 2] = -(wy + oy);
      pos[p0 + 3] = wx - ox; pos[p0 + 4] = y; pos[p0 + 5] = -(wy - oy);
      if (col) {
        tmp.copy(cA).lerp(cB, k / (sl.n - 1));
        col[p0] = tmp.r; col[p0 + 1] = tmp.g; col[p0 + 2] = tmp.b;
        col[p0 + 3] = tmp.r; col[p0 + 4] = tmp.g; col[p0 + 5] = tmp.b;
      }
      if (k < sl.n - 1) {
        const q = k * 6;
        const v = k * 2;
        idx[q] = v; idx[q + 1] = v + 1; idx[q + 2] = v + 2;
        idx[q + 3] = v + 1; idx[q + 4] = v + 3; idx[q + 5] = v + 2;
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    if (col) geo.setAttribute('color', new Float32BufferAttribute(col, 3));
    geo.setIndex(new BufferAttribute(idx, 1));
    return geo;
  }

  let ribbonSig = '';
  function updateRibbon(sim, a, b, terrain) {
    const sig = `${a[0].toFixed(4)},${a[1].toFixed(4)}|${b[0].toFixed(4)},${b[1].toFixed(4)}|${sim.version}|${sim.ve}|${sim.datum}`;
    if (sig === ribbonSig) return;
    ribbonSig = sig;
    ribbonOuter.geometry.dispose();
    ribbonInner.geometry.dispose();
    ribbonOuter.geometry = buildStrip(sim, a, b, terrain, 0.027, 0.012, false);
    ribbonInner.geometry = buildStrip(sim, a, b, terrain, 0.017, 0.015, true);
  }

  function updateMeasure(sim, state, terrain) {
    const ok = state.measureMode && state.measureA && state.measureB;
    measLine.visible = !!ok;
    measA.visible = !!(state.measureMode && state.measureA);
    measB.visible = !!ok;
    if (!state.measureMode || !state.measureA) return;
    placePole(measA, state.measureA, sim, terrain);
    if (!ok) return;
    placePole(measB, state.measureB, sim, terrain);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute([
      state.measureA[0], groundY(sim, state.measureA[0], state.measureA[1], terrain) + 0.03, -state.measureA[1],
      state.measureB[0], groundY(sim, state.measureB[0], state.measureB[1], terrain) + 0.03, -state.measureB[1],
    ], 3));
    measLine.geometry.dispose();
    measLine.geometry = geo;
  }

  function update(sim, state, dt, nowSec, terrain) {
    const key = `${sim.landformId}|${sim.seed}|${sim.ve}|${sim.datum}|${state.viewMode}|${state.showWind}|${state.showParts}|${sim.weather.windDirDeg}`;
    const geomChanged = cGrid !== sim.grid || cVe !== sim.ve || cDatum !== sim.datum;
    if (geomChanged) {
      cGrid = sim.grid;
      cVe = sim.ve;
      cDatum = sim.datum;
      cVersion = sim.version;
      buildContours(sim, terrain);
      buildKmGrid(sim, terrain);
      buildParts(sim, terrain);
      if (state.showWind) buildWind(sim, state, terrain);
      lastKey = key;
    } else {
      if (sim.version !== cVersion) {
        cVersion = sim.version;
        buildKmGrid(sim, terrain);
      }
      if (key !== lastKey) {
        if (state.showWind) buildWind(sim, state, terrain);
        lastKey = key;
      }
    }
    contourGroup.visible = !!state.showContours;
    hachGroup.visible = !!(state.showContours && state.showHachure && state.contourOpt.hachure);
    kmGroup.visible = state.showKmGrid !== false;
    windGroup.visible = !!state.showWind;
    partGroup.visible = !!state.showParts;

    placePole(poleA, state.profile.a, sim, terrain);
    placePole(poleB, state.profile.b, sim, terrain);
    updateRibbon(sim, state.profile.a, state.profile.b, terrain);
    updateMeasure(sim, state, terrain);
    if (state.borehole) {
      const grid = sim.grid;
      const [wx, wy] = grid.toWorld(state.borehole.i, state.borehole.j);
      borePin.visible = true;
      borePin.position.set(wx, groundY(sim, wx, wy, terrain), -wy);
    } else {
      borePin.visible = false;
    }
  }

  function dispose() {
    scene.remove(group);
    clearGroup(contourGroup);
    clearGroup(hachGroup);
    clearGroup(kmGroup);
    clearGroup(windGroup);
    clearGroup(partGroup);
    ribbonOuter.geometry.dispose();
    ribbonInner.geometry.dispose();
    measLine.geometry.dispose();
  }

  return { update, dispose };
}

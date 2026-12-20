// src/scene/GeoOverlays.js —— 等高线/示坡线、A–B 贴地采样带与立杆、测距尺、钻孔标钉、公里格网、风矢、部位标钉。
import {
  Group, BufferGeometry, Float32BufferAttribute, LineSegments, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, CylinderGeometry, SphereGeometry, ConeGeometry, Vector3, Color,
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

  const poleMatA = new MeshBasicMaterial({ color: '#d93829' });
  const poleMatB = new MeshBasicMaterial({ color: '#1d64d8' });
  const poleGeo = new CylinderGeometry(0.006, 0.006, 0.2, 8);
  const capGeo = new SphereGeometry(0.016, 10, 8);
  const ringGeo = new CylinderGeometry(0.026, 0.026, 0.005, 14);
  function makePole(mat) {
    const g = new Group();
    const pole = new Mesh(poleGeo, mat);
    pole.position.y = 0.1;
    const cap = new Mesh(capGeo, mat);
    cap.position.y = 0.2;
    const ring = new Mesh(ringGeo, mat);
    ring.position.y = 0.003;
    g.add(pole, cap, ring);
    return g;
  }
  const poleA = makePole(poleMatA);
  const poleB = makePole(poleMatB);
  group.add(poleA, poleB);
  const ribbon = new Line(new BufferGeometry(), new LineBasicMaterial({ vertexColors: true }));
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
  let lastKey = '';

  function clearGroup(g) {
    while (g.children.length) {
      const c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material && c.material.dispose) c.material.dispose();
    }
  }

  function buildContours(sim) {
    const grid = sim.grid;
    const step = contourStepM(grid);
    const minor = [];
    const major = [];
    const majorLevels = [];
    for (let li = Math.ceil((grid.min + 1e-6) / step); li <= Math.floor((grid.max - 1e-6) / step); li++) {
      const level = li * step;
      const segs = contourSegments(grid, level);
      if (!segs.length) continue;
      const y = heightToY(level, sim.datum, sim.ve) + 0.004;
      const arr = li % 5 === 0 ? major : minor;
      for (let q = 0; q < segs.length; q += 4) {
        arr.push(segs[q], y, -segs[q + 1], segs[q + 2], y, -segs[q + 3]);
      }
      if (li % 5 === 0) majorLevels.push({ level, y, segs });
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
        ticks.push(mx, ml.y, -my, mx + dx * len, ml.y, -(my + dy * len));
        if (ticks.length > 3600) break;
      }
    }
    if (ticks.length) hachGroup.add(lineSegs(ticks, '#5c3b22', 0.8));
  }

  function buildKmGrid(sim) {
    clearGroup(kmGroup);
    const grid = sim.grid;
    const N = grid.N;
    const cellM = grid.cellM || 2000 / (N - 1);
    const kmM = sim.built.kmStepM || 1000;
    const stride = Math.max(1, Math.round(kmM / cellM));
    const pos = [];
    const lift = 0.003;
    for (let i = 0; i < N; i += stride) {
      for (let j = 0; j < N - 1; j++) {
        const a = j * N + i;
        const b = (j + 1) * N + i;
        const [ax, ay] = grid.toWorld(i, j);
        const [bx, by] = grid.toWorld(i, j + 1);
        pos.push(ax, heightToY(grid.data[a], sim.datum, sim.ve) + lift, -ay,
          bx, heightToY(grid.data[b], sim.datum, sim.ve) + lift, -by);
      }
    }
    for (let j = 0; j < N; j += stride) {
      for (let i = 0; i < N - 1; i++) {
        const a = j * N + i;
        const b = j * N + i + 1;
        const [ax, ay] = grid.toWorld(i, j);
        const [bx, by] = grid.toWorld(i + 1, j);
        pos.push(ax, heightToY(grid.data[a], sim.datum, sim.ve) + lift, -ay,
          bx, heightToY(grid.data[b], sim.datum, sim.ve) + lift, -by);
      }
    }
    if (pos.length) kmGroup.add(lineSegs(pos, '#2a3a46', 0.32));
  }

  function buildWind(sim, state) {
    clearGroup(windGroup);
    const grid = sim.grid;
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
        const h = grid.sample(wx, wy);
        const y = heightToY(h, sim.datum, sim.ve) + 0.07;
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

  function buildParts(sim) {
    clearGroup(partGroup);
    const grid = sim.grid;
    const list = partLabels(sim) || [];
    const pinGeo = new CylinderGeometry(0.004, 0.004, 0.09, 6);
    const headGeo = new SphereGeometry(0.012, 8, 6);
    const mat = new MeshBasicMaterial({ color: '#d97a1e' });
    for (const p of list) {
      const pt = p.x != null ? [p.x, p.y] : (p.point || p.xy || [0, 0]);
      const y = heightToY(grid.sample(pt[0], pt[1]), sim.datum, sim.ve);
      const pin = new Mesh(pinGeo, mat);
      pin.position.set(pt[0], y + 0.045, -pt[1]);
      const head = new Mesh(headGeo, mat);
      head.position.set(pt[0], y + 0.095, -pt[1]);
      partGroup.add(pin, head);
    }
  }

  function placePole(pole, pt, sim) {
    const grid = sim.grid;
    const y = heightToY(grid.sample(pt[0], pt[1]), sim.datum, sim.ve);
    pole.position.set(pt[0], y, -pt[1]);
  }

  function updateRibbon(sim, a, b) {
    const grid = sim.grid;
    const sl = sampleLine(grid, a, b, 64);
    const pos = new Float32Array(sl.n * 3);
    const col = new Float32Array(sl.n * 3);
    const cA = new Color('#d93829');
    const cB = new Color('#1d64d8');
    const tmp = new Color();
    for (let k = 0; k < sl.n; k++) {
      const [wx, wy] = grid.toWorld(sl.i[k], sl.j[k]);
      pos[k * 3] = wx;
      pos[k * 3 + 1] = heightToY(sl.h[k], sim.datum, sim.ve) + 0.007;
      pos[k * 3 + 2] = -wy;
      tmp.copy(cA).lerp(cB, k / (sl.n - 1));
      col[k * 3] = tmp.r;
      col[k * 3 + 1] = tmp.g;
      col[k * 3 + 2] = tmp.b;
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new Float32BufferAttribute(col, 3));
    ribbon.geometry.dispose();
    ribbon.geometry = geo;
  }

  function updateMeasure(sim, state) {
    const ok = state.measureMode && state.measureA && state.measureB;
    measLine.visible = !!ok;
    measA.visible = !!(state.measureMode && state.measureA);
    measB.visible = !!ok;
    if (!state.measureMode || !state.measureA) return;
    placePole(measA, state.measureA, sim);
    if (!ok) return;
    placePole(measB, state.measureB, sim);
    const grid = sim.grid;
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute([
      state.measureA[0], heightToY(grid.sample(state.measureA[0], state.measureA[1]), sim.datum, sim.ve) + 0.03, -state.measureA[1],
      state.measureB[0], heightToY(grid.sample(state.measureB[0], state.measureB[1]), sim.datum, sim.ve) + 0.03, -state.measureB[1],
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
      buildContours(sim);
      buildKmGrid(sim);
      buildParts(sim);
      if (state.showWind) buildWind(sim, state);
      lastKey = key;
    } else if (key !== lastKey) {
      if (state.showWind) buildWind(sim, state);
      lastKey = key;
    }
    contourGroup.visible = !!state.showContours;
    hachGroup.visible = !!(state.showContours && state.showHachure && state.contourOpt.hachure);
    kmGroup.visible = state.showKmGrid !== false;
    windGroup.visible = !!state.showWind;
    partGroup.visible = !!state.showParts;

    placePole(poleA, state.profile.a, sim);
    placePole(poleB, state.profile.b, sim);
    updateRibbon(sim, state.profile.a, state.profile.b);
    updateMeasure(sim, state);
    if (state.borehole) {
      const grid = sim.grid;
      const [wx, wy] = grid.toWorld(state.borehole.i, state.borehole.j);
      borePin.visible = true;
      borePin.position.set(wx, heightToY(grid.data[state.borehole.j * grid.N + state.borehole.i], sim.datum, sim.ve), -wy);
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
    ribbon.geometry.dispose();
    measLine.geometry.dispose();
  }

  return { update, dispose };
}

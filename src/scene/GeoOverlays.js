// src/scene/GeoOverlays.js —— 真等高线、3D A–B 剖面切线/标杆与 36 个 3D 风场箭头。
import {
  Group,
  LineSegments,
  Line,
  BufferGeometry,
  BufferAttribute,
  LineBasicMaterial,
  Mesh,
  CylinderGeometry,
  SphereGeometry,
  ConeGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  DynamicDrawUsage,
} from 'three';
import { contourSegments, sampleLine } from '../core/physics/core.js';
import { heightToY } from './TerrainMesh.js';

const CONTOUR_STEPS = [10, 20, 50, 100, 200];
const ARROW_N = 36;

function makeSegments(arr, mat) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(arr), 3));
  const l = new LineSegments(g, mat);
  l.frustumCulled = false;
  return l;
}

export function createGeoOverlays(scene) {
  const group = new Group();
  scene.add(group);

  const contourMat = new LineBasicMaterial({ color: 0x262b31, transparent: true, opacity: 0.42 });
  const contourMajorMat = new LineBasicMaterial({ color: 0x5c3b22, transparent: true, opacity: 0.85 });
  let minorLines = null;
  let majorLines = null;
  let cGrid = null;
  let cVE = -1;
  let cDatum = -1;

  function dropContours() {
    for (const l of [minorLines, majorLines]) {
      if (!l) continue;
      group.remove(l);
      l.geometry.dispose();
    }
    minorLines = null;
    majorLines = null;
  }

  function rebuildContours(sim) {
    const grid = sim.workGrid || sim.grid;
    const datum = sim.datum != null ? sim.datum : grid.min;
    const ve = sim.ve || 1;
    if (cGrid === grid && cVE === ve && cDatum === datum) return;
    cGrid = grid;
    cVE = ve;
    cDatum = datum;
    dropContours();
    const range = grid.max - grid.min;
    let step = CONTOUR_STEPS[CONTOUR_STEPS.length - 1];
    for (const s of CONTOUR_STEPS) {
      if (range / s <= 18) { step = s; break; }
    }
    const minor = [];
    const major = [];
    const first = Math.ceil((grid.min + 1e-6) / step);
    const last = Math.floor((grid.max - 1e-6) / step);
    for (let li = first; li <= last; li++) {
      const level = li * step;
      const segs = contourSegments(grid, level);
      const y = heightToY(level, datum, ve) + 0.004;
      const arr = li % 5 === 0 ? major : minor;
      for (let q = 0; q < segs.length; q += 4) {
        arr.push(segs[q], y, -segs[q + 1], segs[q + 2], y, -segs[q + 3]);
      }
    }
    if (minor.length) {
      minorLines = makeSegments(minor, contourMat);
      group.add(minorLines);
    }
    if (major.length) {
      majorLines = makeSegments(major, contourMajorMat);
      group.add(majorLines);
    }
  }

  const profileMat = new LineBasicMaterial({ color: 0xd0342c });
  const poleMat = new MeshBasicMaterial({ color: 0xd0342c });
  const poleGeo = new CylinderGeometry(0.005, 0.005, 0.13, 6);
  const capGeo = new SphereGeometry(0.011, 8, 6);
  const poleA = new Mesh(poleGeo, poleMat);
  const capA = new Mesh(capGeo, poleMat);
  const poleB = new Mesh(poleGeo, poleMat);
  const capB = new Mesh(capGeo, poleMat);
  for (const m of [poleA, capA, poleB, capB]) {
    m.visible = false;
    group.add(m);
  }
  let profLine = null;
  let pGrid = null;
  let pA = null;
  let pB = null;
  let pVE = -1;
  let pDatum = -1;

  function rebuildProfile(sim, state) {
    const prof = state.profile;
    const grid = sim.workGrid || sim.grid;
    const datum = sim.datum != null ? sim.datum : grid.min;
    const ve = sim.ve || 1;
    if (profLine && pGrid === grid && pA === prof.a && pB === prof.b && pVE === ve && pDatum === datum) return;
    pGrid = grid;
    pA = prof.a;
    pB = prof.b;
    pVE = ve;
    pDatum = datum;
    if (profLine) {
      group.remove(profLine);
      profLine.geometry.dispose();
      profLine = null;
    }
    const sl = sampleLine(grid, prof.a, prof.b, 96);
    const pos = new Float32Array(sl.n * 3);
    for (let k = 0; k < sl.n; k++) {
      const s = k / (sl.n - 1);
      const x = prof.a[0] + (prof.b[0] - prof.a[0]) * s;
      const y = prof.a[1] + (prof.b[1] - prof.a[1]) * s;
      pos[k * 3] = x;
      pos[k * 3 + 1] = heightToY(sl.h[k], datum, ve) + 0.012;
      pos[k * 3 + 2] = -y;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    profLine = new Line(g, profileMat);
    profLine.frustumCulled = false;
    group.add(profLine);
    const place = (pole, cap, pt) => {
      const h = grid.sample(pt[0], pt[1]);
      const y = heightToY(h, datum, ve);
      pole.position.set(pt[0], y + 0.065, -pt[1]);
      cap.position.set(pt[0], y + 0.135, -pt[1]);
    };
    place(poleA, capA, prof.a);
    place(poleB, capB, prof.b);
  }

  const arrowGeo = new ConeGeometry(0.017, 0.06, 4);
  arrowGeo.rotateX(Math.PI / 2);
  const arrowMat = new MeshBasicMaterial({ color: 0xe6eef6, transparent: true, opacity: 0.9 });
  const arrows = new InstancedMesh(arrowGeo, arrowMat, ARROW_N);
  arrows.instanceMatrix.setUsage(DynamicDrawUsage);
  arrows.count = ARROW_N;
  arrows.frustumCulled = false;
  arrows.visible = false;
  group.add(arrows);
  const base = [];
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 6; i++) {
      base.push([-0.8 + (i / 5) * 1.6, -0.8 + (j / 5) * 1.6, ((i * 7 + j * 13) % 10) / 10]);
    }
  }
  const dummy = new Object3D();

  function updateWind(sim, state, tSec) {
    arrows.visible = !!state.showWind;
    if (!arrows.visible) return;
    const w = sim.weather;
    const th = (w.windDirDeg * Math.PI) / 180;
    const dx = Math.cos(th);
    const dy = Math.sin(th);
    const yaw = Math.atan2(dx, -dy);
    const datum = sim.datum != null ? sim.datum : sim.grid.min;
    const ve = sim.ve || 1;
    const grid = sim.workGrid || sim.grid;
    const speed = 0.08 + (w.windSpeed || 0) * 0.03;
    for (let idx = 0; idx < ARROW_N; idx++) {
      const [bx, by, ph] = base[idx];
      const off = (((tSec * speed + ph) % 1) - 0.5) * 0.14;
      const x = Math.max(-1, Math.min(1, bx + dx * off));
      const y = Math.max(-1, Math.min(1, by + dy * off));
      const h = grid.sample(x, y);
      dummy.position.set(x, heightToY(h, datum, ve) + 0.055, -y);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 0.32, 1);
      dummy.updateMatrix();
      arrows.setMatrixAt(idx, dummy.matrix);
    }
    arrows.instanceMatrix.needsUpdate = true;
  }

  function update(sim, state, tSec) {
    if (state.showContours) {
      rebuildContours(sim);
      if (minorLines) minorLines.visible = true;
      if (majorLines) majorLines.visible = true;
    } else {
      if (minorLines) minorLines.visible = false;
      if (majorLines) majorLines.visible = false;
    }
    if (state.profileOpen) {
      rebuildProfile(sim, state);
      if (profLine) profLine.visible = true;
      poleA.visible = capA.visible = poleB.visible = capB.visible = true;
    } else {
      if (profLine) profLine.visible = false;
      poleA.visible = capA.visible = poleB.visible = capB.visible = false;
    }
    updateWind(sim, state, tSec);
  }

  function dispose() {
    dropContours();
    if (profLine) {
      group.remove(profLine);
      profLine.geometry.dispose();
    }
    scene.remove(group);
    contourMat.dispose();
    contourMajorMat.dispose();
    profileMat.dispose();
    poleMat.dispose();
    poleGeo.dispose();
    capGeo.dispose();
    arrowGeo.dispose();
    arrowMat.dispose();
    arrows.dispose();
  }

  return { group, update, dispose };
}

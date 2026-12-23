// src/scene/soft3d.js —— 软件 3D 兜底渲染：浏览器拿不到 WebGL2 时，用 Canvas 2D 画可旋转、可缩放、可拖 A–B 的斜视地形。
// 这里管相机（旋转 / 缩放 / 机位预设）、投影与拾取、指针与键盘交互；绘制交给 softDraw.js。
import { heightToY } from './TerrainMesh.js';
import { createSoftPainter } from './softDraw.js';
import { abLineY } from './PointMarkers.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';
import { cartoState, viewBridge } from './SceneManager.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const PRESETS = {
  persp: { yaw: -Math.PI / 4, pitch: 0.95, zoom: 1 },
  top: { yaw: 0, pitch: 1.45, zoom: 1 },
  low: { yaw: -Math.PI / 4, pitch: 0.35, zoom: 1.05 },
  village: { yaw: -Math.PI / 4, pitch: 0.8, zoom: 1.9 },
  profile: { yaw: -Math.PI / 4, pitch: 0.55, zoom: 1.1 },
  focus: { yaw: -Math.PI / 4, pitch: 0.8, zoom: 1.9 },
};

export function createSoftScene(canvas) {
  const ctx = canvas.getContext('2d');
  const cam = { ...PRESETS.persp };
  const goal = { ...cam };
  // 指北针与标注层要读的相机：只提供水平朝向的右向量与上向量。
  const fakeCam = { matrixWorld: { elements: new Float32Array(16) }, position: { x: 0, y: 3, z: 0 } };
  let W = 1;
  let H = 1;
  let dpr = 1;
  let raf = 0;
  let disposed = false;
  let lastTs = 0;
  let lastSeq = -1;
  let lastVer = '';
  let dirty = true;
  let drag = null;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const k = Math.min(window.devicePixelRatio || 1, 2);
    if (w === W && h === H && k === dpr) return;
    W = w;
    H = h;
    dpr = k;
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    dirty = true;
  }

  const heightAt = (wx, wz) => {
    const sim = store.getSim();
    return sim ? heightToY(sim.grid.sample(wx, wz), sim.datum, sim.ve) : 0;
  };

  function basis() {
    const cosY = Math.cos(cam.yaw);
    const sinY = Math.sin(cam.yaw);
    return {
      cosY, sinY, cosP: Math.cos(cam.pitch), sinP: Math.sin(cam.pitch),
      scale: Math.min(W, H) * 0.46 * cam.zoom, cx: W / 2, cy: H * 0.58,
    };
  }
  function proj(wx, y, wz) {
    const b = basis();
    const rx = wx * b.cosY - wz * b.sinY;
    const rz = wx * b.sinY + wz * b.cosY;
    return [b.cx + rx * b.scale, b.cy - (y * b.cosP - rz * b.sinP) * b.scale, rz * b.cosP + y * b.sinP];
  }
  function unproj(px, py, y) {
    const b = basis();
    const rx = (px - b.cx) / b.scale;
    const rz = (y * b.cosP - (b.cy - py) / b.scale) / Math.max(0.2, b.sinP);
    return [rx * b.cosY + rz * b.sinY, -rx * b.sinY + rz * b.cosY];
  }

  const painter = createSoftPainter(ctx, proj, heightAt);

  // pick：屏幕点 → 地形格点。先按估计高度反解，再用地表高度迭代几次。
  function pick(e) {
    const sim = store.getSim();
    if (!sim) return null;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    let wx = 0;
    let wz = 0;
    for (let it = 0; it < 4; it++) {
      const y = it === 0 ? 0.12 : heightAt(wx, wz);
      [wx, wz] = unproj(px, py, y);
    }
    if (Math.abs(wx) > 1.02 || Math.abs(wz) > 1.02) return null;
    const N = sim.grid.N;
    const i = clamp(Math.round(((wx + 1) / 2) * (N - 1)), 0, N - 1);
    const j = clamp(Math.round(((wz + 1) / 2) * (N - 1)), 0, N - 1);
    return { i, j, k: j * N + i, point: { x: wx, y: heightAt(wx, wz), z: -wz } };
  }

  function poleHit(sx, sy, pt, topY) {
    const y0 = heightAt(pt[0], pt[1]);
    for (let k = 0; k <= 6; k++) {
      const [px, py] = proj(pt[0], y0 + ((topY - y0) * k) / 6, pt[1]);
      if (Math.hypot(px - sx, py - sy) <= 30) return true;
    }
    return false;
  }

  function onDown(e) {
    if (e.button !== 0 || e.target !== canvas) return;
    const sim = store.getSim();
    const state = store.getState();
    if (!sim) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    if (!state.profilePick && !state.measureMode && !state.boreholePick) {
      const lineY = abLineY(state.profile.a, state.profile.b, heightAt);
      if (poleHit(sx, sy, state.profile.a, lineY)) { drag = { kind: 'ab', which: 'a' }; return; }
      if (poleHit(sx, sy, state.profile.b, lineY)) { drag = { kind: 'ab', which: 'b' }; return; }
    }
    const cell = pick(e);
    if (state.profilePick && cell) { act.pickProfileCell(cell.i, cell.j); return; }
    if (state.measureMode && cell) { act.measurePick(cell.i, cell.j); return; }
    if (state.boreholePick && cell) { act.setBorehole(cell.i, cell.j); return; }
    if (state.brush && !sim.running && cell) {
      if (state.brush === 'evacuate' || state.brush === 'buildHouse') {
        if (state.relocStage === 'pick') store.placeRelocation(cell.k);
        else store.paintCell(cell.k);
        return;
      }
      store.beginStroke();
      store.paintCell(cell.k);
      drag = { kind: 'brush', last: cell.k };
      return;
    }
    drag = { kind: 'rotate', x: e.clientX, y: e.clientY };
  }

  function onMove(e) {
    if (!drag) return;
    if (drag.kind === 'rotate') {
      goal.yaw -= (e.clientX - drag.x) * 0.008;
      goal.pitch = clamp(goal.pitch + (e.clientY - drag.y) * 0.006, 0.22, 1.45);
      drag.x = e.clientX;
      drag.y = e.clientY;
      cam.yaw = goal.yaw;
      cam.pitch = goal.pitch;
      dirty = true;
      return;
    }
    const cell = pick(e);
    if (!cell) return;
    if (drag.kind === 'ab') {
      const st = store.getState();
      const pt = [clamp(cell.point.x, -1, 1), clamp(-cell.point.z, -1, 1)];
      if (drag.which === 'a') act.setProfile(pt, st.profile.b);
      else act.setProfile(st.profile.a, pt);
    } else if (drag.kind === 'brush' && cell.k !== drag.last) {
      store.paintCell(cell.k);
      drag.last = cell.k;
    }
  }

  function onUp() {
    if (drag && drag.kind === 'brush') store.endStroke();
    drag = null;
  }

  function onWheel(e) {
    e.preventDefault();
    goal.zoom = clamp(goal.zoom * Math.exp(-e.deltaY * 0.0012), 0.45, 3.2);
    cam.zoom = goal.zoom;
    dirty = true;
  }

  function handleKey(e) {
    if (e.key === '0') Object.assign(goal, PRESETS.persp);
    else if (e.key === '+' || e.key === '=') goal.zoom = clamp(goal.zoom * 1.12, 0.45, 3.2);
    else if (e.key === '-' || e.key === '_') goal.zoom = clamp(goal.zoom / 1.12, 0.45, 3.2);
    else if (e.key === 'ArrowLeft') goal.yaw += 0.12;
    else if (e.key === 'ArrowRight') goal.yaw -= 0.12;
    else if (e.key === 'ArrowUp') goal.pitch = clamp(goal.pitch + 0.08, 0.22, 1.45);
    else if (e.key === 'ArrowDown') goal.pitch = clamp(goal.pitch - 0.08, 0.22, 1.45);
    else return false;
    dirty = true;
    return true;
  }

  function frame(ts) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    const sim = store.getSim();
    const state = store.getState();
    if (!sim) return;
    resize();
    if (state.camSeq !== lastSeq) {
      lastSeq = state.camSeq;
      Object.assign(goal, PRESETS[state.camPreset] || PRESETS.persp);
    }
    if (state.autoOrbit) {
      goal.yaw += dt * 0.25;
      cam.yaw = goal.yaw;
      dirty = true;
    }
    const k = 1 - Math.exp(-dt * 6);
    const d = Math.abs(goal.yaw - cam.yaw) + Math.abs(goal.pitch - cam.pitch) + Math.abs(goal.zoom - cam.zoom);
    if (d > 1e-4) {
      cam.yaw += (goal.yaw - cam.yaw) * k;
      cam.pitch += (goal.pitch - cam.pitch) * k;
      cam.zoom += (goal.zoom - cam.zoom) * k;
      dirty = true;
    }
    const ver = `${sim.version}|${sim.ve}|${state.viewMode}|${state.theme}|${state.profile.a}|${state.profile.b}|${state.measureA}|${state.measureB}|${state.borehole}|${sim.houses.length}`;
    if (ver !== lastVer) {
      lastVer = ver;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      painter.draw(sim, state, { W, H, dpr, zoom: cam.zoom });
    }
    const b = basis();
    cartoState.metersPerPx = sim.grid.metersPerUnit / Math.max(1, b.scale);
    cartoState.zoom = cam.zoom;
    cartoState.distance = 4 / cam.zoom;
    cartoState.azimuth = ((((-cam.yaw * 180) / Math.PI) % 360) + 360) % 360;
    const e = fakeCam.matrixWorld.elements;
    e[0] = b.cosY; e[1] = 0; e[2] = b.sinY;
    e[4] = -b.sinY; e[5] = 0; e[6] = b.cosY;
  }

  viewBridge.project = (x, y, z, out) => {
    const [px, py] = proj(x, y, -z);
    out.x = px;
    out.y = py;
    out.visible = px > -60 && px < W + 60 && py > -60 && py < H + 60;
    return out;
  };
  viewBridge.heightAt = (x, y) => heightAt(x, y);
  viewBridge.getSize = () => ({ W, H });
  viewBridge.camera = fakeCam;
  viewBridge.startABDrag = (which) => { drag = { kind: 'ab', which }; };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  function start() {
    if (raf || disposed) return;
    lastTs = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function dispose() {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('wheel', onWheel);
  }

  return { start, dispose, resize, handleKey, soft: true, camera: fakeCam, controls: null, renderer: null, scene: null };
}

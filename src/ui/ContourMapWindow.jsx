// src/ui/ContourMapWindow.jsx —— 高清 2D 等高线平面图：首/计曲线、示坡线、河网、工程与民居、A/B 拖拽、选址与笔刷。
import { useRef, useEffect } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { contourSegments, d8Flow, D8 } from '../core/physics/core.js';
import { contourStepM } from '../core/geoAnalysis.js';
import { layoutCells } from '../scene/houseLayout.js';
import { t } from '../i18n/index.js';
import * as store from '../store/sandboxStore.js';
import * as act from '../store/geoActions.js';

const SIZE = 640;
const PAD = 26;
let cache = { grid: null, step: 0, minor: null, major: null, labels: [], streams: [], majorLevels: [] };

function buildCache(grid) {
  if (cache.grid === grid) return cache;
  const step = contourStepM(grid);
  const minor = new Path2D();
  const major = new Path2D();
  const labels = [];
  const majorLevels = [];
  for (let li = Math.ceil((grid.min + 1e-6) / step); li <= Math.floor((grid.max - 1e-6) / step); li++) {
    const level = li * step;
    const segs = contourSegments(grid, level);
    if (!segs.length) continue;
    const isMajor = li % 5 === 0;
    const path = isMajor ? major : minor;
    for (let q = 0; q < segs.length; q += 4) {
      path.moveTo(segs[q], segs[q + 1]);
      path.lineTo(segs[q + 2], segs[q + 3]);
    }
    if (isMajor) {
      const pick = Math.floor(segs.length / 8) * 4;
      labels.push({ x: (segs[pick] + segs[pick + 2]) / 2, y: (segs[pick + 1] + segs[pick + 3]) / 2, text: String(Math.round(level)) });
      majorLevels.push({ y: level, segs });
    }
  }
  const flow = d8Flow(grid);
  const N = grid.N;
  const streams = [];
  let accMax = 1;
  for (let k = 0; k < flow.acc.length; k++) if (flow.acc[k] > accMax) accMax = flow.acc[k];
  const thresh = Math.max(40, accMax * 0.012);
  for (let k = 0; k < N * N; k++) {
    if (flow.acc[k] < thresh || flow.dir[k] < 0) continue;
    const i = k % N;
    const j = (k / N) | 0;
    const ni = i + D8.dx[flow.dir[k]];
    const nj = j + D8.dy[flow.dir[k]];
    if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
    streams.push({ x1: grid.toWorld(i, j)[0], y1: grid.toWorld(i, j)[1], x2: grid.toWorld(ni, nj)[0], y2: grid.toWorld(ni, nj)[1], w: flow.acc[k] > accMax * 0.08 ? 2.4 : 1.3 });
  }
  cache = { grid, step, minor, major, labels, streams, majorLevels };
  return cache;
}

export default function ContourMapWindow() {
  const s = useStore();
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const hoverRef = useRef(null);
  const sim = store.getSim();

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !sim) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const css = cv.clientWidth || 300;
    if (cv.width !== Math.round(css * dpr)) {
      cv.width = Math.round(css * dpr);
      cv.height = Math.round(css * dpr);
    }
    const ctx = cv.getContext('2d');
    const grid = sim.grid;
    const c = buildCache(grid);
    const k = ((SIZE - PAD * 2) / 2) * (css * dpr / SIZE);
    const tx = (PAD + (SIZE - PAD * 2) / 2) * (css * dpr / SIZE);
    const sc = (css * dpr) / SIZE;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = s.theme === 'night' ? '#141c26' : '#fcfbf8';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, -k, tx, tx);
    const px = 1 / (k / sc);
    ctx.lineCap = 'round';
    ctx.strokeStyle = s.theme === 'night' ? '#8a6b4a' : '#8c5a32';
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = px * 0.8;
    ctx.stroke(c.minor);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = s.theme === 'night' ? '#c9a97e' : '#5c3b22';
    ctx.lineWidth = px * 1.7;
    ctx.stroke(c.major);
    if (s.contourOpt.hachure) {
      ctx.strokeStyle = s.theme === 'night' ? '#b8966c' : '#5c3b22';
      ctx.lineWidth = px * 0.9;
      const eps = 0.02;
      const len = 0.024;
      ctx.beginPath();
      let ticks = 0;
      for (const ml of c.majorLevels) {
        for (let q = 0; q < ml.segs.length; q += 16) {
          if (ticks++ > 260) break;
          const mx = (ml.segs[q] + ml.segs[q + 2]) / 2;
          const my = (ml.segs[q + 1] + ml.segs[q + 3]) / 2;
          const gx = (grid.sample(mx + eps, my) - grid.sample(mx - eps, my)) / (2 * eps);
          const gy = (grid.sample(mx, my + eps) - grid.sample(mx, my - eps)) / (2 * eps);
          const gl = Math.hypot(gx, gy);
          if (gl < 1e-6) continue;
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - (gx / gl) * len, my - (gy / gl) * len);
        }
      }
      ctx.stroke();
    }
    if (s.contourOpt.stream && c.streams.length) {
      ctx.strokeStyle = '#2e6fa8';
      for (const sg of c.streams) {
        ctx.lineWidth = px * sg.w;
        ctx.beginPath();
        ctx.moveTo(sg.x1, sg.y1);
        ctx.lineTo(sg.x2, sg.y2);
        ctx.stroke();
      }
    }
    // 滑坡 / 泥石流堆积
    const N = grid.N;
    const total = N * N;
    for (let idx = 0; idx < total; idx++) {
      const dd = sim.dyn ? sim.dyn.h[idx] - sim.dyn.h0[idx] : 0;
      const fd = sim.flow ? sim.flow.h[idx] - sim.flow.h0[idx] : 0;
      if (dd < 0.06 && fd < 0.04) continue;
      const i = idx % N;
      const j = (idx / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      const cs = 2 / (N - 1);
      ctx.fillStyle = fd >= 0.04 ? 'rgba(150,92,52,0.55)' : 'rgba(140,104,66,0.45)';
      ctx.fillRect(wx - cs / 2, wy - cs / 2, cs * 1.05, cs * 1.05);
    }
    // 工程
    const int = sim.int;
    ctx.fillStyle = '#2f8f43';
    for (let idx = 0; idx < total; idx++) {
      if (!int.treeCenter[idx]) continue;
      const [wx, wy] = grid.toWorld(idx % N, (idx / N) | 0);
      ctx.beginPath();
      ctx.arc(wx, wy, 0.016, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#2b7fc4';
    ctx.lineWidth = px * 1.6;
    for (let idx = 0; idx < total; idx++) {
      if (!int.ditch[idx]) continue;
      const i = idx % N;
      const j = (idx / N) | 0;
      const [wx, wy] = grid.toWorld(i, j);
      ctx.strokeRect(wx - 0.012, wy - 0.012, 0.024, 0.024);
    }
    ctx.strokeStyle = '#7a5a2e';
    ctx.lineWidth = px * 2.2;
    for (let idx = 0; idx < total; idx++) {
      if (!int.wall[idx]) continue;
      const [wx, wy] = grid.toWorld(idx % N, (idx / N) | 0);
      ctx.beginPath();
      ctx.moveTo(wx - 0.014, wy - 0.014);
      ctx.lineTo(wx + 0.014, wy + 0.014);
      ctx.stroke();
    }
    // 民居（与 3D 视觉排布一致）
    const lay = layoutCells(grid, sim.houses.map((h) => h.k));
    sim.houses.forEach((h, hi) => {
      const p = lay[hi];
      const r = 0.022;
      ctx.fillStyle = h.damaged ? '#c22e24' : h.relocated ? '#1d64d8' : '#ffffff';
      ctx.strokeStyle = '#1a2228';
      ctx.lineWidth = px * 1.1;
      ctx.beginPath(); ctx.rect(p.vx - r, p.vy - r, r * 2, r * 2); ctx.fill(); ctx.stroke();
    });
    // A–B 线
    const a = s.profile.a;
    const b = s.profile.b;
    ctx.setLineDash([0.045, 0.028]);
    ctx.strokeStyle = '#161b20';
    ctx.lineWidth = px * 4.6;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = '#e23b2a';
    ctx.lineWidth = px * 2.6;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);
    const drawHandle = (pt, color, label) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 0.058, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = px * 1.4; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${px * 12}px sans-serif`;
      ctx.save(); ctx.translate(pt[0], pt[1]); ctx.scale(1, -1);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    };
    drawHandle(a, '#d93829', 'A');
    drawHandle(b, '#1d64d8', 'B');
    if (s.relocStage === 'pick' && s.relocPreview) {
      const ev = s.relocPreview;
      const [wx, wy] = grid.toWorld(ev.i, ev.j);
      ctx.strokeStyle = ev.level === 'safe' ? '#2e9d57' : ev.level === 'warn' ? '#e0a52a' : '#d93829';
      ctx.lineWidth = px * 2.4;
      ctx.beginPath();
      ctx.arc(wx, wy, 0.055, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (s.measureMode && s.measureA && s.measureB) {
      ctx.strokeStyle = '#e6a100';
      ctx.lineWidth = px * 2;
      ctx.beginPath();
      ctx.moveTo(s.measureA[0], s.measureA[1]);
      ctx.lineTo(s.measureB[0], s.measureB[1]);
      ctx.stroke();
    }
    if (s.borehole) {
      const [wx, wy] = grid.toWorld(s.borehole.i, s.borehole.j);
      ctx.fillStyle = '#7a2fa0';
      ctx.beginPath();
      ctx.arc(wx, wy, 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    // 注记
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.fillStyle = s.theme === 'night' ? '#d7c4a6' : '#3b2010';
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const lb of c.labels) {
      const x = PAD + ((lb.x + 1) / 2) * (SIZE - PAD * 2);
      const y = PAD + (1 - (lb.y + 1) / 2) * (SIZE - PAD * 2);
      ctx.fillText(lb.text, x + 3, y - 3);
    }
    if (hoverRef.current) {
      const hx = PAD + ((hoverRef.current.x + 1) / 2) * (SIZE - PAD * 2);
      const hy = PAD + (1 - (hoverRef.current.y + 1) / 2) * (SIZE - PAD * 2);
      ctx.strokeStyle = s.theme === 'night' ? '#9fb3c8' : '#57606a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy);
      ctx.lineTo(hx + 8, hy);
      ctx.moveTo(hx, hy - 8);
      ctx.lineTo(hx, hy + 8);
      ctx.stroke();
      ctx.fillStyle = s.theme === 'night' ? '#e8eef4' : '#182026';
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillText(`${Math.round(hoverRef.current.h)} m`, hx + 10, hy - 8);
    }
    ctx.strokeStyle = s.theme === 'night' ? '#3a4757' : '#b9b1a0';
    ctx.lineWidth = 1;
    ctx.strokeRect(PAD, PAD, SIZE - PAD * 2, SIZE - PAD * 2);
  });

  function toWorld(e) {
    const cv = canvasRef.current;
    const rect = cv.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    const x = ((px - PAD) / (SIZE - PAD * 2)) * 2 - 1;
    const y = 1 - ((py - PAD) / (SIZE - PAD * 2)) * 2;
    return [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
  }
  function cellAt(e) {
    const [x, y] = toWorld(e);
    const grid = sim.grid;
    const i = Math.round(((x + 1) / 2) * (grid.N - 1));
    const j = Math.round(((y + 1) / 2) * (grid.N - 1));
    return { i, j, k: j * grid.N + i, x, y };
  }
  function onDown(e) {
    if (!sim) return;
    const [wx, wy] = toWorld(e);
    const cv = canvasRef.current;
    const rect = cv.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * SIZE;
    const sy = ((e.clientY - rect.top) / rect.height) * SIZE;
    const toPx = (pt) => [PAD + ((pt[0] + 1) / 2) * (SIZE - PAD * 2), PAD + (1 - (pt[1] + 1) / 2) * (SIZE - PAD * 2)];
    const pa = toPx(s.profile.a);
    const pb = toPx(s.profile.b);
    if (Math.hypot(pa[0] - sx, pa[1] - sy) <= 36) { dragRef.current = { kind: 'ab', which: 'a' }; return; }
    if (Math.hypot(pb[0] - sx, pb[1] - sy) <= 36) { dragRef.current = { kind: 'ab', which: 'b' }; return; }
    const cell = cellAt(e);
    if (s.relocStage === 'pick') { store.placeRelocation(cell.k); return; }
    if (s.profilePick) { act.pickProfileCell(cell.i, cell.j); return; }
    if (s.measureMode) { act.measurePick(cell.i, cell.j); return; }
    if (s.boreholePick) { act.setBorehole(cell.i, cell.j); return; }
    if (s.brush && !sim.running) {
      if (s.brush === 'evacuate') { store.paintCell(cell.k); return; }
      dragRef.current = { kind: 'brush', lastK: cell.k };
      store.beginStroke();
      store.paintCell(cell.k);
    }
    if (wx != null) hoverRef.current = null;
  }
  function onMove(e) {
    if (!sim) return;
    const cell = cellAt(e);
    hoverRef.current = { x: cell.x, y: cell.y, h: sim.grid.sample(cell.x, cell.y) };
    const d = dragRef.current;
    if (d && d.kind === 'ab') {
      const pt = [cell.x, cell.y];
      if (d.which === 'a') act.setProfile(pt, s.profile.b);
      else act.setProfile(s.profile.a, pt);
    } else if (d && d.kind === 'brush') {
      if (cell.k !== d.lastK) { store.paintCell(cell.k); d.lastK = cell.k; }
    } else if (s.relocStage === 'pick') {
      store.setRelocPreview(cell);
    }
  }
  function onUp() {
    if (dragRef.current && dragRef.current.kind === 'brush') store.endStroke();
    dragRef.current = null;
  }
  function onKey(e) {
    if (!sim) return;
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!mv) return;
    e.preventDefault();
    const grid = sim.grid;
    const which = e.altKey ? 'b' : 'a';
    const pt = s.profile[which];
    const cl = (v) => Math.max(0, Math.min(grid.N - 1, v));
    const i = cl(Math.round(((pt[0] + 1) / 2) * (grid.N - 1)) + mv[0]);
    const j = cl(Math.round(((pt[1] + 1) / 2) * (grid.N - 1)) - mv[1]);
    const np = grid.toWorld(i, j);
    if (which === 'a') act.setProfile(np, s.profile.b);
    else act.setProfile(s.profile.a, np);
  }
  if (!sim) return null;
  return (
    <div class="contour-wrap">
      <canvas ref={canvasRef} class="contour-canvas" width={SIZE} height={SIZE} tabIndex={0}
        aria-label={t('win.contour')} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        onPointerLeave={onUp} onKeyDown={onKey} />
      <div class="contour-foot">
        <label class="chk"><input type="checkbox" checked={s.contourOpt.hachure} onChange={(e) => act.setContourOpt('hachure', e.target.checked)} />{t('contour.hachure')}</label>
        <label class="chk"><input type="checkbox" checked={s.contourOpt.stream} onChange={(e) => act.setContourOpt('stream', e.target.checked)} />{t('contour.stream')}</label>
        <span class="muted">{t('geo.contourStep', { v: contourStepM(sim.grid) })}</span>
      </div>
      <p class="win-hint">{t('contour.hint')}</p>
    </div>
  );
}

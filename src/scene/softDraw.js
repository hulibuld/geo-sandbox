// src/scene/softDraw.js —— 软件 3D 的绘制：画家算法从远到近填地形四边形，再画民居标记、A–B 线与测距线。
import { heightToY } from './TerrainMesh.js';
import { legendColor, elevRamp } from '../core/layerColors.js';
import { fillLayerValues } from '../core/layerValues.js';
import { abLineY } from './PointMarkers.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// createSoftPainter(ctx, proj, heightAt)：proj(wx, y, wz) 返回 [屏幕 x, 屏幕 y, 深度]，heightAt(wx, wz) 返回渲染地表高度。
export function createSoftPainter(ctx, proj, heightAt) {
  let valKey = '';
  let values = null;

  // strokePts：屏幕空间等宽线——先深色描边再亮色线芯，落在任何底色上都看得清。
  function strokePts(pts, core, width, dash) {
    const trace = () => {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.setLineDash([]);
    trace();
    ctx.strokeStyle = '#141a20';
    ctx.lineWidth = width + 3;
    ctx.stroke();
    ctx.setLineDash(dash || []);
    trace();
    ctx.strokeStyle = core;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawTerrain(sim, state, vp) {
    const grid = sim.grid;
    const N = grid.N;
    const view = state.viewMode | 0;
    const key = `${view}|${sim.version}|${sim.weather.t0}|${sim.rain}|${sim.weather.windDirDeg}|${N}`;
    if (key !== valKey) {
      valKey = key;
      values = fillLayerValues(sim, view);
    }
    const step = Math.max(1, Math.ceil((N - 1) / 80));
    const cols = Math.floor((N - 1) / step) + 1;
    const px = new Float32Array(cols * cols);
    const py = new Float32Array(cols * cols);
    const pz = new Float32Array(cols * cols);
    const hy = new Float32Array(cols * cols);
    const hn = new Float32Array(cols * cols);
    const span = grid.max - grid.min || 1;
    for (let j = 0; j < cols; j++) {
      const jj = Math.min(N - 1, j * step);
      const wz = (jj / (N - 1)) * 2 - 1;
      for (let i = 0; i < cols; i++) {
        const ii = Math.min(N - 1, i * step);
        const wx = (ii / (N - 1)) * 2 - 1;
        const h = grid.data[jj * N + ii];
        const y = heightToY(h, sim.datum, sim.ve);
        const idx = j * cols + i;
        const p = proj(wx, y, wz);
        px[idx] = p[0];
        py[idx] = p[1];
        pz[idx] = p[2];
        hy[idx] = y;
        hn[idx] = (h - grid.min) / span;
      }
    }
    const qn = (cols - 1) * (cols - 1);
    const order = new Array(qn);
    const depth = new Float32Array(qn);
    for (let j = 0; j < cols - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const q = j * (cols - 1) + i;
        const a = j * cols + i;
        order[q] = q;
        depth[q] = pz[a] + pz[a + 1] + pz[a + cols] + pz[a + cols + 1];
      }
    }
    order.sort((p, q) => depth[p] - depth[q]);
    const dxw = (step * 2) / (N - 1);
    for (let n = 0; n < qn; n++) {
      const q = order[n];
      const j = (q / (cols - 1)) | 0;
      const i = q % (cols - 1);
      const a = j * cols + i;
      const c = a + cols;
      const d = c + 1;
      const gk = Math.min(N - 1, j * step) * N + Math.min(N - 1, i * step);
      const col = values ? legendColor(view, values[gk]) : elevRamp((hn[a] + hn[a + 1] + hn[c] + hn[d]) / 4);
      const gx = ((hy[a + 1] - hy[a]) + (hy[d] - hy[c])) / 2 / dxw;
      const gy = ((hy[c] - hy[a]) + (hy[d] - hy[a + 1])) / 2 / dxw;
      const shade = 1 + clamp((0.5 * gx + 0.45 * gy) * 0.5, -0.22, 0.22);
      const r = Math.round(clamp(col[0] * shade, 0, 1) * 255);
      const g = Math.round(clamp(col[1] * shade, 0, 1) * 255);
      const b = Math.round(clamp(col[2] * shade, 0, 1) * 255);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(px[a], py[a]);
      ctx.lineTo(px[a + 1], py[a + 1]);
      ctx.lineTo(px[d], py[d]);
      ctx.lineTo(px[c], py[c]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawMarks(sim, state, zoom) {
    // 民居标记：屋顶色小方块，受损转深灰
    for (const h of sim.houses) {
      const [x, y] = proj(h.x, heightAt(h.x, h.y) + 0.02, h.y);
      const s = 3 + 2 * zoom;
      ctx.fillStyle = h.damaged ? '#3b2a25' : '#b84228';
      ctx.fillRect(x - s, y - s * 0.8, s * 2, s * 1.6);
      ctx.strokeStyle = '#141a20';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - s, y - s * 0.8, s * 2, s * 1.6);
    }
    // A–B 线：悬在地表之上的等高直线 + 两端引线、贴地色环与圆点（与 WebGL 链路同一套画法）
    const ab = state.profile;
    const lineY = abLineY(ab.a, ab.b, heightAt);
    const ends = [[ab.a, '#d6382b'], [ab.b, '#2468e8']].map(([p, color]) => ({
      color,
      ground: proj(p[0], heightAt(p[0], p[1]) + 0.005, p[1]),
      top: proj(p[0], lineY, p[1]),
    }));
    ctx.strokeStyle = '#141a20';
    ctx.lineWidth = 1.2;
    for (const e of ends) {
      ctx.beginPath();
      ctx.moveTo(e.ground[0], e.ground[1]);
      ctx.lineTo(e.top[0], e.top[1]);
      ctx.stroke();
    }
    strokePts([ends[0].top, ends[1].top], '#e03a2a', 2.4);
    for (const e of ends) {
      ctx.beginPath();
      ctx.ellipse(e.ground[0], e.ground[1], 9, 5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(e.top[0], e.top[1], 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#141a20';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(e.top[0], e.top[1], 3.8, 0, Math.PI * 2);
      ctx.fillStyle = e.color;
      ctx.fill();
    }
    if (state.measureMode && state.measureA && state.measureB) {
      const m = [state.measureA, state.measureB];
      strokePts(m.map((p) => proj(p[0], heightAt(p[0], p[1]) + 0.08, p[1])), '#e6a100', 2.2, [6, 4]);
    }
  }

  // draw(sim, state, vp)：vp = { W, H, dpr, zoom }（CSS 像素尺寸与缩放）。
  function draw(sim, state, vp) {
    ctx.setTransform(vp.dpr, 0, 0, vp.dpr, 0, 0);
    ctx.fillStyle = state.theme === 'dark' ? '#18202a' : '#dfe8ee';
    ctx.fillRect(0, 0, vp.W, vp.H);
    if (!sim) return;
    drawTerrain(sim, state, vp);
    drawMarks(sim, state, vp.zoom);
  }

  return { draw };
}

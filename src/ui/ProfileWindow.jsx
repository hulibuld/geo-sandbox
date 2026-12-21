// src/ui/ProfileWindow.jsx —— A–B 地形剖面窗：128 采样、FoS 风险色带、绝对/相对高程、悬停探针与统计。
import { useRef, useEffect, useState } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { sampleLine } from '../core/physics/core.js';
import { measureTwoPoints } from '../core/geoAnalysis.js';
import { t } from '../i18n/index.js';
import { canvasPalette } from './canvasTheme.js';
import * as store from '../store/sandboxStore.js';
import { beginProfilePick, setProfile, setProfileMode } from '../store/geoActions.js';

const W = 640;
const BASE_H = 300;
const PAD_L = 46;
const PAD_R = 14;
const PAD_T = 16;
const PAD_B = 34;

export default function ProfileWindow() {
  const s = useStore();
  const canvasRef = useRef(null);
  const [hover, setHover] = useState(-1);
  const sim = store.getSim();

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !sim) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = cv.clientWidth || 320;
    const cssH = cv.clientHeight || Math.round((cssW * BASE_H) / W);
    // 虚拟画布高度随容器比例变化，保证双联侧栏里任意高度都不变形
    const H = Math.round((W * cssH) / cssW);
    if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
      cv.width = Math.round(cssW * dpr);
      cv.height = Math.round(cssH * dpr);
    }
    const ctx = cv.getContext('2d');
    const sx = cv.width / W;
    const sy = cv.height / H;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const pal = canvasPalette(s.theme);
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, W, H);
    const grid = sim.grid;
    const sl = sampleLine(grid, s.profile.a, s.profile.b, 128);
    let minH = Infinity;
    let maxH = -Infinity;
    for (let k = 0; k < sl.n; k++) {
      if (sl.h[k] < minH) minH = sl.h[k];
      if (sl.h[k] > maxH) maxH = sl.h[k];
    }
    const base = s.profileMode === 'abs' ? 0 : minH;
    const span = Math.max(1, maxH - minH);
    const lo = s.profileMode === 'abs' ? minH - span * 0.08 : 0;
    const hi = s.profileMode === 'abs' ? maxH + span * 0.08 : span * 1.08;
    const xOf = (k) => PAD_L + ((W - PAD_L - PAD_R) * k) / (sl.n - 1);
    const yOf = (h) => H - PAD_B - ((h - base - lo) / (hi - lo)) * (H - PAD_T - PAD_B);
    ctx.strokeStyle = pal.grid;
    ctx.fillStyle = pal.axis;
    ctx.font = '11px ui-monospace, monospace';
    ctx.lineWidth = 1;
    for (let q = 0; q <= 4; q++) {
      const v = lo + ((hi - lo) * q) / 4;
      const y = yOf(v + base);
      ctx.beginPath();
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(W - PAD_R, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(v + base)}`, PAD_L - 5, y);
    }
    // 剖面填充与曲线
    ctx.beginPath();
    ctx.moveTo(xOf(0), H - PAD_B);
    for (let k = 0; k < sl.n; k++) ctx.lineTo(xOf(k), yOf(sl.h[k]));
    ctx.lineTo(xOf(sl.n - 1), H - PAD_B);
    ctx.closePath();
    ctx.fillStyle = pal.fill;
    ctx.fill();
    ctx.beginPath();
    for (let k = 0; k < sl.n; k++) {
      const x = xOf(k);
      const y = yOf(sl.h[k]);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // FoS 风险色带
    const N = grid.N;
    const bandY = H - PAD_B + 8;
    for (let k = 0; k < sl.n - 1; k++) {
      const cell = sl.j[k] * N + sl.i[k];
      const f = sim.physics && sim.physics.fos ? sim.physics.fos[cell] : 99;
      ctx.fillStyle = f < 1.0 ? '#c22e24' : f < 1.3 ? '#d99a1e' : '#2e8b57';
      ctx.fillRect(xOf(k), bandY, xOf(k + 1) - xOf(k) + 0.6, 7);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 12px sans-serif';
    ctx.fillStyle = '#d93829';
    ctx.fillText('A', PAD_L - 4, H - PAD_B + 18);
    ctx.fillStyle = '#1d64d8';
    ctx.textAlign = 'right';
    ctx.fillText('B', W - PAD_R + 2, H - PAD_B + 18);
    if (hover >= 0 && hover < sl.n) {
      const x = xOf(hover);
      ctx.strokeStyle = pal.cross;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, PAD_T);
      ctx.lineTo(x, H - PAD_B);
      ctx.stroke();
      const label = `${Math.round(sl.h[hover])} m · ${Math.round(sl.dist[hover])} m`;
      ctx.font = '600 11px ui-monospace, monospace';
      const tw = ctx.measureText(label).width + 10;
      const tx = Math.max(PAD_L, Math.min(W - PAD_R - tw, x + 6));
      ctx.fillStyle = pal.tagBg;
      ctx.fillRect(tx, PAD_T, tw, 18);
      ctx.fillStyle = pal.tagInk;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx + 5, PAD_T + 9);
    }
  });

  if (!sim) return null;
  const sl = sampleLine(sim.grid, s.profile.a, s.profile.b, 128);
  const m = measureTwoPoints(sim.grid, s.profile.a, s.profile.b);
  let mn = Infinity;
  let mx = -Infinity;
  for (let k = 0; k < sl.n; k++) {
    if (sl.h[k] < mn) mn = sl.h[k];
    if (sl.h[k] > mx) mx = sl.h[k];
  }
  const maxRelief = mx - mn;
  const onMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const k = Math.round(((px - PAD_L) / (W - PAD_L - PAD_R)) * (sl.n - 1));
    setHover(k >= 0 && k < sl.n ? k : -1);
  };
  return (
    <div class="profile-wrap">
      <canvas
        ref={canvasRef}
        class="profile-canvas"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(-1)}
        aria-label={t('win.profile')}
      />
      <div class="stat-row">
        <span>{t('profile.dist', { v: Math.round(m.horizontal) })}</span>
        <span>{t('profile.delta', { v: Math.round(maxRelief) })}</span>
        <span>{t('profile.slope', { v: m.slopeDeg.toFixed(1) })}</span>
        <span>{t('profile.ve', { v: sim.ve.toFixed(2) })}</span>
      </div>
      <div class="profile-actions">
        <div class="seg-row">
          <button type="button" class={`seg${s.profileMode === 'abs' ? ' is-on' : ''}`} aria-pressed={s.profileMode === 'abs'} onClick={() => setProfileMode('abs')}>{t('profile.abs')}</button>
          <button type="button" class={`seg${s.profileMode === 'rel' ? ' is-on' : ''}`} aria-pressed={s.profileMode === 'rel'} onClick={() => setProfileMode('rel')}>{t('profile.rel')}</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-mini" onClick={beginProfilePick}>{t('profile.pickA')}</button>
          <button type="button" class="btn btn-mini" onClick={() => setProfile([-0.72, 0.42], [-0.08, -0.42])}>{t('profile.reset')}</button>
        </div>
      </div>
      {s.profilePick && <p class="win-hint">{s.profilePick === 'a' ? t('profile.pickA') : t('profile.pickB')}</p>}
    </div>
  );
}

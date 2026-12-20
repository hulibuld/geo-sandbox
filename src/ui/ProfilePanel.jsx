import { useEffect, useRef } from 'preact/hooks';
import { sampleLine } from '../core/physics/core.js';
import { t } from '../i18n/index.js';
import { getSim } from '../store/sandboxStore.js';
import { beginProfilePick, setOverlayOption } from '../store/geoActions.js';

const W = 280;
const H = 104;

export default function ProfilePanel({ state }) {
  const canvasRef = useRef(null);
  const prof = state.profile;
  const info = (() => {
    const sim = getSim();
    if (!sim) return null;
    const grid = sim.workGrid || sim.grid;
    const sl = sampleLine(grid, prof.a, prof.b, 96);
    let minH = Infinity;
    let maxH = -Infinity;
    let maxSlope = 0;
    for (let k = 0; k < sl.n; k++) {
      if (sl.h[k] < minH) minH = sl.h[k];
      if (sl.h[k] > maxH) maxH = sl.h[k];
      if (k > 0) {
        const dh = sl.h[k] - sl.h[k - 1];
        const dd = sl.dist[k] - sl.dist[k - 1];
        if (dd > 0) maxSlope = Math.max(maxSlope, (Math.atan2(Math.abs(dh), dd) * 180) / Math.PI);
      }
    }
    return {
      sl,
      distKm: (sl.dist[sl.n - 1] || 0) / 1000,
      minH: Math.round(minH),
      maxH: Math.round(maxH),
      maxSlope,
    };
  })();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !info) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const style = getComputedStyle(document.documentElement);
    const ink = style.getPropertyValue('--ink').trim() || '#1c1f23';
    const faint = style.getPropertyValue('--border-soft').trim() || 'rgba(0,0,0,0.18)';
    const accent = style.getPropertyValue('--accent').trim() || '#b3402f';
    const pad = 10;
    const sl = info.sl;
    const span = Math.max(1, info.maxH - info.minH);
    ctx.strokeStyle = faint;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const y = pad + ((H - pad * 2) * g) / 4;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(W - pad, y);
      ctx.stroke();
    }
    const xOf = (k) => pad + ((W - pad * 2) * k) / (sl.n - 1);
    const yOf = (h) => H - pad - ((h - info.minH) / span) * (H - pad * 2);
    ctx.beginPath();
    ctx.moveTo(xOf(0), H - pad);
    for (let k = 0; k < sl.n; k++) ctx.lineTo(xOf(k), yOf(sl.h[k]));
    ctx.lineTo(xOf(sl.n - 1), H - pad);
    ctx.closePath();
    ctx.fillStyle = 'rgba(179, 64, 47, 0.14)';
    ctx.fill();
    ctx.beginPath();
    for (let k = 0; k < sl.n; k++) {
      if (k === 0) ctx.moveTo(xOf(k), yOf(sl.h[k]));
      else ctx.lineTo(xOf(k), yOf(sl.h[k]));
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText('A', pad, 12);
    ctx.fillText('B', W - pad - 8, 12);
  }, [prof.a, prof.b, state.version, state.ve, state.landformId, state.seed, state.locale]);

  if (!info) return null;
  const pickHint = state.profilePick === 'a'
    ? t('profile.pickA')
    : state.profilePick === 'b' ? t('profile.pickB') : '';
  return (
    <div class="profile-panel panel-box">
      <div class="profile-head">
        <h2>{t('profile.title')}</h2>
        <button type="button" class="btn-mech" onClick={() => setOverlayOption('profileOpen', false)}>
          {t('drawer.close')}
        </button>
      </div>
      <canvas ref={canvasRef} class="profile-canvas" style={{ width: W + 'px', height: H + 'px' }} />
      <div class="profile-stats">
        <span>{t('profile.dist', { v: info.distKm.toFixed(2) })}</span>
        <span>{t('profile.elev', { lo: info.minH, hi: info.maxH })}</span>
        <span>{t('profile.maxSlope', { v: info.maxSlope.toFixed(1) })}</span>
      </div>
      <div class="profile-actions">
        <button type="button" class={'btn-mech' + (state.profilePick ? ' is-active' : '')}
          onClick={() => beginProfilePick()}>{t('profile.reset')}</button>
        {pickHint && <span class="profile-hint">{pickHint}</span>}
      </div>
    </div>
  );
}

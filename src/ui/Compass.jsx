// src/ui/Compass.jsx —— 舞台左下角的平面指北针：东南西北按相机水平朝向摆在一个正圆上，相机绕竖轴转它跟着转；
// 圈上的小太阳标出太阳此刻的方位角。透明底，文字带一圈表面色描边，直接压在画面上也看得清。
import { useEffect, useRef } from 'preact/hooks';
import { viewBridge } from '../scene/SceneManager.js';
import { getState } from '../store/sandboxStore.js';
import { t } from '../i18n/index.js';

const W = 96;
const H = 92;
const CX = W / 2;
const CY = H / 2 + 2;
const R = 25;
const LABEL_R = 37;
const SUN_R = 3.4;
const DEG = Math.PI / 180;
const PAL = {
  light: { text: '#1f2933', muted: '#5f6b7a', north: '#c53030', halo: '#faf7f1' },
  dark: { text: '#eef3f8', muted: '#a2b0c1', north: '#f07575', halo: '#212b36' },
};

// compassPoint：方位 azDeg 在方位圈上的指向（方位圈半径为 1，x 向右、y 向上）。
// 只看水平方向：把相机的右向量压到水平面上归一化得到屏幕上的「向右」，再绕竖轴转 90° 得到「向上」。
function compassPoint(azDeg, right, up) {
  const a = azDeg * DEG;
  const gx = Math.sin(a);
  const gz = -Math.cos(a);
  let rx = right.x;
  let rz = right.z;
  let n = Math.hypot(rx, rz);
  if (!(n > 1e-9)) { rx = up.x; rz = up.z; n = Math.hypot(rx, rz); }
  if (!(n > 1e-9)) return [0, 0];
  rx /= n;
  rz /= n;
  return [gx * rx + gz * rz, gx * rz - gz * rx];
}

const toPx = (p) => [CX + p[0] * R, CY - p[1] * R];

function draw(ctx, dpr, st, pal) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = pal.muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.stroke();

  // 指针：菱形，北半边红色、南半边灰色
  const n = toPx(st.north);
  const dx = n[0] - CX;
  const dy = n[1] - CY;
  const len = Math.hypot(dx, dy) || 1;
  const px = (-dy / len) * 4.5;
  const py = (dx / len) * 4.5;
  ctx.fillStyle = pal.muted;
  ctx.beginPath();
  ctx.moveTo(CX, CY);
  ctx.lineTo(CX + px, CY + py);
  ctx.lineTo(CX - dx * 0.78, CY - dy * 0.78);
  ctx.lineTo(CX - px, CY - py);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.north;
  ctx.beginPath();
  ctx.moveTo(CX, CY);
  ctx.lineTo(CX + px, CY + py);
  ctx.lineTo(n[0], n[1]);
  ctx.lineTo(CX - px, CY - py);
  ctx.closePath();
  ctx.fill();

  // 东南西北：文字始终正着写，放在各自指向的外侧
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  const labels = [
    [t('compass.n'), st.north, pal.north, 'bold'],
    [t('compass.e'), st.east, pal.text, ''],
    [t('compass.s'), st.south, pal.text, ''],
    [t('compass.w'), st.west, pal.text, ''],
  ];
  for (const [text, p, color, weight] of labels) {
    const q = toPx(p);
    const ex = q[0] - CX;
    const ey = q[1] - CY;
    const el = Math.hypot(ex, ey) || 1;
    const x = CX + (ex / el) * LABEL_R;
    const y = CY + (ey / el) * LABEL_R;
    ctx.font = `${weight} 12px sans-serif`;
    ctx.strokeStyle = pal.halo;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  // 太阳标记：太阳在地平线以上时，在方位圈上标出它的方位角
  if (st.sun) {
    const s = toPx(st.sun);
    ctx.strokeStyle = '#8a5a00';
    ctx.fillStyle = '#ffb300';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(s[0] + Math.cos(a) * (SUN_R + 1.2), s[1] + Math.sin(a) * (SUN_R + 1.2));
      ctx.lineTo(s[0] + Math.cos(a) * (SUN_R + 3.4), s[1] + Math.sin(a) * (SUN_R + 3.4));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(s[0], s[1], SUN_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export default function Compass() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let dpr = 0;
    let sig = '';
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const cam = viewBridge.camera;
      if (!cam || !cam.matrixWorld) return;
      const state = getState();
      const e = cam.matrixWorld.elements;
      const right = { x: e[0], y: e[1], z: e[2] };
      const up = { x: e[4], y: e[5], z: e[6] };
      const sky = state._skyState;
      const sunUp = !!(sky && sky.sun && sky.sun.elevDeg > -2);
      const sunAz = sunUp ? Math.atan2(sky.sun.x, -sky.sun.z) / DEG : null;
      const theme = state.theme === 'dark' ? 'dark' : 'light';
      const north = compassPoint(0, right, up);
      const key = `${north[0].toFixed(3)}|${north[1].toFixed(3)}|${sunAz == null ? '-' : sunAz.toFixed(1)}|${theme}|${state.locale}`;
      if (key === sig) return;
      sig = key;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      if (k !== dpr) {
        dpr = k;
        canvas.width = Math.round(W * k);
        canvas.height = Math.round(H * k);
      }
      draw(ctx, dpr, {
        north,
        east: compassPoint(90, right, up),
        south: compassPoint(180, right, up),
        west: compassPoint(270, right, up),
        sun: sunAz == null ? null : compassPoint(sunAz, right, up),
      }, PAL[theme]);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas class="compass" ref={ref} width={W} height={H} aria-hidden="true" />;
}

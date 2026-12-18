// shell/compass.js —— 浮在 3D 视图左上角的平面指北针。
// 只指示水平方向：东南西北按相机的水平朝向摆在一个正圆上，相机绕竖轴转它跟着转，俯仰变化时指针不动。
// 圈上的小太阳标出太阳此刻的方位角，方便对照着看天上的太阳在哪个方向。
// 透明底：不画底板，也不画外面的矩形框，画布上只有方位圈、指针、东南西北与太阳标记；
// 东南西北带一圈表面色描边，直接压在画面上时仍然看得清。
// 投影用 atmosphere.js 里的纯函数 compassPoint；这里只负责画。
import { compassPoint } from './render/atmosphere.js';
import { t } from './i18n.js';

const W = 96; // 画布宽（CSS 像素）
const H = 92; // 画布高
const CX = W / 2;
const CY = H / 2 + 2;
const R = 25; // 方位圈半径
const LABEL_R = 37; // 文字到圆心的距离
const SUN_R = 3.4; // 太阳标记的圆盘半径

// 方位圈上的一点（方位圈半径为 1，y 向上）→ 画布像素
function toPx(p) {
  return [CX + p[0] * R, CY - p[1] * R];
}

export function createCompass(canvas, { theme }) {
  const ctx = canvas.getContext('2d');
  let dpr = 0;
  let sig = '';
  let shown = null; // 上一次画出来的状态（验收用）

  function draw(state) {
    const k = Math.min(window.devicePixelRatio || 1, 2);
    if (k !== dpr) {
      dpr = k;
      canvas.width = Math.round(W * k);
      canvas.height = Math.round(H * k);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const fs = 12 * theme.fontScale();
    const cText = theme.get('text') || '#1f2933';
    const cMuted = theme.get('muted') || '#5f6b7a';
    const cNorth = theme.get('bad') || '#c53030';
    const cHalo = theme.get('surface') || '#ffffff';

    // 方位圈：平面指北针是一个正圆，不随俯仰压扁
    ctx.strokeStyle = cMuted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.stroke();

    // 指针：菱形，北半边红色、南半边灰色
    const n = toPx(state.north);
    const dx = n[0] - CX;
    const dy = n[1] - CY;
    const len = Math.hypot(dx, dy) || 1;
    const px = (-dy / len) * 4.5;
    const py = (dx / len) * 4.5;
    ctx.fillStyle = cMuted;
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.lineTo(CX + px, CY + py);
    ctx.lineTo(CX - dx * 0.78, CY - dy * 0.78);
    ctx.lineTo(CX - px, CY - py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cNorth;
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.lineTo(CX + px, CY + py);
    ctx.lineTo(n[0], n[1]);
    ctx.lineTo(CX - px, CY - py);
    ctx.closePath();
    ctx.fill();

    // 东南西北：文字始终正着写，放在各自指向的外侧；去掉底板后文字直接压在画面上，
    // 按叠加层标注的既有做法先描一圈表面色的边再填字（描边跟着字走，不是底板，也不是外框）
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    const labels = [
      [t('compass.n'), state.north, cNorth, 'bold'],
      [t('compass.e'), state.east, cText, ''],
      [t('compass.s'), state.south, cText, ''],
      [t('compass.w'), state.west, cText, ''],
    ];
    for (const [text, p, color, weight] of labels) {
      const q = toPx(p);
      const ex = q[0] - CX;
      const ey = q[1] - CY;
      const el = Math.hypot(ex, ey) || 1;
      const x = CX + (ex / el) * LABEL_R;
      const y = CY + (ey / el) * LABEL_R;
      ctx.font = `${weight} ${fs}px sans-serif`;
      ctx.strokeStyle = cHalo;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }

    // 太阳标记：太阳在地平线以上时，在方位圈上标出它的方位角
    if (state.sun) {
      const s = toPx(state.sun);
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

  return {
    // update(basis, sun)：basis 是相机的右、上两个单位向量（viewBasis()）；sun 是 skyState().sun。
    // 朝向、太阳方位、主题或字号没变就不重画。
    update(basis, sun) {
      const right = basis.right;
      const up = basis.up;
      const sunUp = !!sun && sun.elevDeg > -2;
      const state = {
        north: compassPoint(0, right, up),
        east: compassPoint(90, right, up),
        south: compassPoint(180, right, up),
        west: compassPoint(270, right, up),
        sun: sunUp ? compassPoint(sun.azDeg, right, up) : null,
        sunAzDeg: sunUp ? sun.azDeg : null,
      };
      const key = [
        state.north[0].toFixed(3),
        state.north[1].toFixed(3),
        state.sunAzDeg == null ? '-' : state.sunAzDeg.toFixed(1),
        theme.get('text'),
        theme.get('muted'),
        theme.get('bad'),
        theme.get('surface'),
        theme.fontScale(),
      ].join('|');
      if (key === sig) return;
      sig = key;
      shown = state;
      draw(state);
    },

    // 上一次画出来的状态：四个方位的屏幕指向（方位圈半径为 1，y 向上）与太阳方位
    state() {
      return shown;
    },
  };
}

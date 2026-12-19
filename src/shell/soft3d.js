// shell/soft3d.js —— 软件 3D 兜底渲染器：浏览器拿不到 WebGL2 时，用 Canvas 2D 画可旋转的斜视地形。
// 不依赖 three / WebGL，老旧浏览器、关闭硬件加速的环境、无 GPU 的自动化浏览器都能出 3D 画面。
// 只吃外壳给的栅格、着色缓冲（已含色觉纹理）与垂直夸张；按画家算法从远到近填四边形。
export function createSoft3D(canvas) {
  const ctx = canvas.getContext('2d');
  let grid = null;
  let colorBuf = null;
  let ab = null; // A–B 剖面线两端点（域坐标 [-1,1]×[-1,1]）
  let ve = 1;
  let mono = false;
  let yaw = -Math.PI / 4; // 旋转方位
  let pitch = 0.95; // 俯角（弧度）
  let zoom = 1;
  let dragging = null;
  let dirty = true;
  let lastW = 0;
  let lastH = 0;
  let dpr = 1;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function markDirty() {
    dirty = true;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 0, height: 0 };
    const w = Math.max(1, Math.round(rect.width || canvas.clientWidth || 1));
    const h = Math.max(1, Math.round(rect.height || canvas.clientHeight || 1));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (pw === lastW && ph === lastH) return;
    lastW = pw;
    lastH = ph;
    canvas.width = pw;
    canvas.height = ph;
    markDirty();
  }

  function setGrid(g) {
    grid = g;
    markDirty();
  }
  function setColors(buf) {
    colorBuf = buf;
    markDirty();
  }
  function setVE(v) {
    ve = v || 1;
    markDirty();
  }
  function setAB(a, b) {
    ab = a && b ? { a: [a[0], a[1]], b: [b[0], b[1]] } : null;
    markDirty();
  }
  function setMono(on) {
    mono = !!on;
    markDirty();
  }
  function resetView() {
    yaw = -Math.PI / 4;
    pitch = 0.95;
    zoom = 1;
    markDirty();
  }
  function rotate(dYaw, dPitch) {
    yaw += dYaw;
    pitch = clamp(pitch + dPitch, 0.22, 1.45);
    markDirty();
  }
  function setZoom(z) {
    zoom = clamp(z, 0.45, 3.2);
    markDirty();
  }

  function fallbackColor(hNorm) {
    // 没传着色缓冲时的兜底：低处蓝绿、高处浅沙白，明度随高度递增
    const t = clamp(hNorm, 0, 1);
    const r = 44 + t * 190;
    const g = 112 + t * 130;
    const b = 160 - t * 20;
    return [r, g, b];
  }

  function render() {
    if (!dirty) return;
    dirty = false;
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    if (!grid || !grid.data) return;
    const data = grid.data;
    const N = grid.N;
    // 采样步长：最多约 80×80 个面，老机器也能拖动旋转
    const step = Math.max(1, Math.ceil((N - 1) / 80));
    const cols = Math.floor((N - 1) / step) + 1;
    if (cols < 2) return;

    let hmin = Infinity;
    let hmax = -Infinity;
    for (let j = 0; j < cols; j++) {
      const jj = Math.min(N - 1, j * step);
      for (let i = 0; i < cols; i++) {
        const v = data[jj * N + Math.min(N - 1, i * step)];
        if (v < hmin) hmin = v;
        if (v > hmax) hmax = v;
      }
    }
    const range = Math.max(1e-6, hmax - hmin);
    const yScale = 0.52 * ve;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const cx = w / 2;
    const cy = h * 0.58;
    const scale = Math.min(w, h) * 0.46 * zoom * dpr;

    // 每个采样点的屏幕坐标与深度；高程在归一化后乘 yScale
    const px = new Float32Array(cols * cols);
    const py = new Float32Array(cols * cols);
    const pz = new Float32Array(cols * cols);
    const hn = new Float32Array(cols * cols);
    for (let j = 0; j < cols; j++) {
      const jj = Math.min(N - 1, j * step);
      const wz = (jj / (N - 1)) * 2 - 1;
      for (let i = 0; i < cols; i++) {
        const ii = Math.min(N - 1, i * step);
        const wx = (ii / (N - 1)) * 2 - 1;
        const v = data[jj * N + ii];
        const t = (v - hmin) / range;
        const y = t * yScale;
        const rx = wx * cosY - wz * sinY;
        const rz = wx * sinY + wz * cosY;
        const idx = j * cols + i;
        px[idx] = cx + rx * scale;
        py[idx] = cy - (y * cosP - rz * sinP) * scale;
        pz[idx] = rz * cosP + y * sinP;
        hn[idx] = t;
      }
    }

    // 画家算法：四边形按平均深度从远到近排
    const qn = (cols - 1) * (cols - 1);
    const order = new Int32Array(qn);
    const depth = new Float32Array(qn);
    for (let j = 0; j < cols - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const q = j * (cols - 1) + i;
        const a = j * cols + i;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;
        order[q] = q;
        depth[q] = pz[a] + pz[b] + pz[c] + pz[d];
      }
    }
    // 远（深度小？）判定：pz 越大越靠近观察者，按 pz 升序画（远的先画）
    const idxArr = Array.from(order);
    idxArr.sort((a, b) => depth[a] - depth[b]);

    for (let k = 0; k < qn; k++) {
      const q = idxArr[k];
      const j = Math.floor(q / (cols - 1));
      const i = q % (cols - 1);
      const a = j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      const jj = Math.min(N - 1, j * step);
      const ii = Math.min(N - 1, i * step);
      const gk = jj * N + ii;
      let r;
      let g;
      let bl;
      if (colorBuf && colorBuf.length >= (gk + 1) * 3) {
        r = colorBuf[gk * 3];
        g = colorBuf[gk * 3 + 1];
        bl = colorBuf[gk * 3 + 2];
      } else {
        [r, g, bl] = fallbackColor((hn[a] + hn[b] + hn[c] + hn[d]) / 4);
      }
      if (!mono) {
        // 简单坡向明暗，让起伏更立体：亮面提亮、暗面压暗，不改色相
        const slope = (hn[b] - hn[a] + hn[d] - hn[c]) * 3.2;
        const shade = 1 + clamp(slope, -0.22, 0.22);
        r = clamp(Math.round(r * shade), 0, 255);
        g = clamp(Math.round(g * shade), 0, 255);
        bl = clamp(Math.round(bl * shade), 0, 255);
      }
      ctx.fillStyle = `rgb(${r},${g},${bl})`;
      ctx.beginPath();
      ctx.moveTo(px[a], py[a]);
      ctx.lineTo(px[b], py[b]);
      ctx.lineTo(px[d], py[d]);
      ctx.lineTo(px[c], py[c]);
      ctx.closePath();
      ctx.fill();
      // 同色描边盖住相邻四边形之间的细缝
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = Math.max(1, dpr);
      ctx.stroke();
    }

    // A–B 剖面线：沿地表采样投影，先画深色描边再画亮色线芯，落在任何底色上都看得清
    if (ab && ab.a && ab.b && typeof grid.sample === 'function') {
      const segs = 64;
      const pts = [];
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const x = ab.a[0] + (ab.b[0] - ab.a[0]) * t;
        const z = ab.a[1] + (ab.b[1] - ab.a[1]) * t;
        const h = grid.sample(x, z);
        const y = ((h - hmin) / range) * yScale;
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        pts.push([cx + rx * scale, cy - (y * cosP - rz * sinP) * scale]);
      }
      const tracePath = () => {
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      };
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      tracePath();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.lineWidth = 4.5 * dpr;
      ctx.stroke();
      tracePath();
      ctx.strokeStyle = '#ffd400';
      ctx.lineWidth = 2.2 * dpr;
      ctx.stroke();
      // 两端点圆标 + A / B 字母
      const endPt = (p, letter) => {
        const r = 6 * dpr;
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
        ctx.fillStyle = '#111111';
        ctx.fill();
        ctx.lineWidth = 1.6 * dpr;
        ctx.strokeStyle = '#ffd400';
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(9 * dpr)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, p[0], p[1] + 0.5 * dpr);
      };
      endPt(pts[0], 'A');
      endPt(pts[pts.length - 1], 'B');
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }
  }

  function exportPNG() {
    try {
      render();
      return canvas.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }

  // 指针旋转 / 滚轮缩放 / 键盘操作
  canvas.addEventListener('pointerdown', (e) => {
    dragging = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* 忽略 */
      }
    }
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== dragging.id) return;
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    dragging.x = e.clientX;
    dragging.y = e.clientY;
    rotate(-dx * 0.008, dy * 0.006);
  });
  const endDrag = (e) => {
    if (!dragging || (e && e.pointerId !== undefined && e.pointerId !== dragging.id)) return;
    dragging = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      setZoom(zoom * Math.exp(-e.deltaY * 0.0012));
    },
    { passive: false },
  );
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') rotate(0.12, 0);
    else if (e.key === 'ArrowRight') rotate(-0.12, 0);
    else if (e.key === 'ArrowUp') rotate(0, 0.08);
    else if (e.key === 'ArrowDown') rotate(0, -0.08);
    else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.12);
    else if (e.key === '-' || e.key === '_') setZoom(zoom / 1.12);
    else if (e.key === '0' || e.key === 'Home') resetView();
    else return;
    e.preventDefault();
  });

  return {
    ok: true,
    resize,
    setGrid,
    setColors,
    setAB,
    setVE,
    setMono,
    resetView,
    render,
    exportPNG,
    get view() {
      return { yaw, pitch, zoom };
    },
  };
}

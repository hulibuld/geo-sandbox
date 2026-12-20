// src/core/reportExport.js —— 高清测绘截图 PNG、等高线矢量 SVG、可打印 HTML 图文实验报告。
import { contourSegments, sampleLine } from './physics/core.js';

const STEPS = [5, 10, 20, 50, 100, 200];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function pickStep(range) {
  for (const s of STEPS) if (range / s <= 18) return s;
  return STEPS[STEPS.length - 1];
}

function contourPaths(grid, mapX, mapY) {
  const step = pickStep(grid.max - grid.min);
  const minor = [];
  const major = [];
  const labels = [];
  const first = Math.ceil((grid.min + 1e-6) / step);
  const last = Math.floor((grid.max - 1e-6) / step);
  for (let li = first; li <= last; li++) {
    const level = li * step;
    const segs = contourSegments(grid, level);
    let d = '';
    let mid = null;
    for (let q = 0; q < segs.length; q += 4) {
      d += `M${mapX(segs[q]).toFixed(1)} ${mapY(segs[q + 1]).toFixed(1)}L${mapX(segs[q + 2]).toFixed(1)} ${mapY(segs[q + 3]).toFixed(1)}`;
      if (!mid && q === Math.floor(segs.length / 8) * 4) {
        mid = [mapX((segs[q] + segs[q + 2]) / 2), mapY((segs[q + 1] + segs[q + 3]) / 2)];
      }
    }
    if (!d) continue;
    const isMajor = li % 5 === 0;
    (isMajor ? major : minor).push(d);
    if (isMajor && mid) labels.push({ x: mid[0], y: mid[1], text: String(Math.round(level)) });
  }
  return { minor, major, labels, step };
}

// buildContourSvg：含首曲线、计曲线、高程注记、A–B 剖面线与图框的纯净矢量 SVG。
export function buildContourSvg(sim, state) {
  const grid = sim.workGrid || sim.grid;
  const S = 640;
  const pad = 34;
  const inner = S - pad * 2;
  const mapX = (x) => pad + ((x + 1) / 2) * inner;
  const mapY = (y) => pad + (1 - (y + 1) / 2) * inner;
  const { minor, major, labels, step } = contourPaths(grid, mapX, mapY);
  const prof = (state && state.profile) || { a: [-0.75, -0.35], b: [0.75, 0.35] };
  const ax = mapX(prof.a[0]);
  const ay = mapY(prof.a[1]);
  const bx = mapX(prof.b[0]);
  const by = mapY(prof.b[1]);
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">`);
  parts.push('<rect width="100%" height="100%" fill="#fcfbf8"/>');
  parts.push(`<rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" fill="none" stroke="#182026" stroke-width="1.4"/>`);
  parts.push(`<text x="${pad}" y="22" font-family="sans-serif" font-size="13" fill="#182026">等高线图 · 等高距 ${step} m · 范围 ${Math.round(grid.min)}–${Math.round(grid.max)} m</text>`);
  parts.push(`<path d="${minor.join('')}" fill="none" stroke="#8c5a32" stroke-width="0.7" opacity="0.75"/>`);
  parts.push(`<path d="${major.join('')}" fill="none" stroke="#5c3b22" stroke-width="1.7"/>`);
  for (const l of labels) {
    parts.push(`<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" font-family="monospace" font-size="10" fill="#3b2010">${l.text}</text>`);
  }
  parts.push(`<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#d93829" stroke-width="2" stroke-dasharray="7 4"/>`);
  parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="6" fill="#d93829"/><text x="${(ax + 8).toFixed(1)}" y="${(ay - 6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#d93829">A</text>`);
  parts.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6" fill="#1d64d8"/><text x="${(bx + 8).toFixed(1)}" y="${(by - 6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#1d64d8">B</text>`);
  parts.push('</svg>');
  return parts.join('');
}

// buildProfileSvg：A–B 地形剖面（含 FoS 风险色带）。
export function buildProfileSvg(sim, prof) {
  const grid = sim.workGrid || sim.grid;
  const sl = sampleLine(grid, prof.a, prof.b, 128);
  const W = 460;
  const H = 150;
  const pad = 18;
  let minH = Infinity;
  let maxH = -Infinity;
  for (let k = 0; k < sl.n; k++) {
    if (sl.h[k] < minH) minH = sl.h[k];
    if (sl.h[k] > maxH) maxH = sl.h[k];
  }
  const span = Math.max(1, maxH - minH);
  const xOf = (k) => pad + ((W - pad * 2) * k) / (sl.n - 1);
  const yOf = (h) => H - pad - ((h - minH) / span) * (H - pad * 2);
  let line = '';
  for (let k = 0; k < sl.n; k++) line += `${k === 0 ? 'M' : 'L'}${xOf(k).toFixed(1)} ${yOf(sl.h[k]).toFixed(1)}`;
  const bands = [];
  const N = grid.N;
  for (let k = 0; k < sl.n - 1; k++) {
    const cell = sl.j[k] * N + sl.i[k];
    const f = sim.physics && sim.physics.fos ? sim.physics.fos[cell] : 99;
    const col = f < 1.0 ? '#bf2a2a' : f < 1.3 ? '#b4690e' : '#1f6f43';
    const x = xOf(k);
    const w = xOf(k + 1) - x + 0.6;
    const y = yOf(sl.h[k]) + 4;
    bands.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="5" fill="${col}"/>`);
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    '<rect width="100%" height="100%" fill="#fcfbf8"/>',
    `<path d="${line}" fill="none" stroke="#0e5a78" stroke-width="2"/>`,
    bands.join(''),
    `<text x="${pad}" y="13" font-family="monospace" font-size="10" fill="#182026">A</text>`,
    `<text x="${W - pad - 8}" y="13" font-family="monospace" font-size="10" fill="#182026">B</text>`,
    '</svg>',
  ].join('');
}

// capturePng：3D 画布 + 图名参数栏 + 比例尺与指北针。
export function capturePng(canvas, meta = {}) {
  if (!canvas || typeof document === 'undefined') return null;
  const w = canvas.width;
  const h = canvas.height;
  const head = 58;
  const foot = 34;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h + head + foot;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fcfbf8';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.fillStyle = '#182026';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(meta.title || '地质灾害与地形测绘沙盘', 18, 26);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#3b4752';
  ctx.fillText(meta.sub || '', 18, 46);
  try { ctx.drawImage(canvas, 0, head); } catch (e) { /* 画布跨域时跳过底图 */ }
  const mpp = Math.max(1e-4, Number(meta.metersPerPx) || 1);
  let meters = 100;
  for (const v of [10, 20, 50, 100, 200, 500, 1000, 2000]) {
    if (v >= mpp * 120) { meters = v; break; }
  }
  const barPx = Math.max(20, Math.min(180, meters / mpp));
  const by = head + h + 22;
  ctx.strokeStyle = '#182026';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, by);
  ctx.lineTo(18 + barPx, by);
  ctx.stroke();
  ctx.fillStyle = '#182026';
  ctx.font = '11px monospace';
  ctx.fillText(meters >= 1000 ? `${meters / 1000} km` : `${meters} m`, 24 + barPx, by + 4);
  const az = Number(meta.azimuth) || 0;
  const cx = out.width - 34;
  const cy = by - 8;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-az);
  ctx.fillStyle = '#bf2a2a';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(6, 8);
  ctx.lineTo(0, 4);
  ctx.lineTo(-6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#182026';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('N', cx - 4, cy - 20);
  return out.toDataURL('image/png');
}

// buildReportHtml：单文件离线可打印实验报告。
export function buildReportHtml(o) {
  const r = o.result || {};
  const g = o.grade || { grade: '-', stars: 0 };
  const works = r.works || { forest: 0, ditch: 0, wall: 0 };
  const houses = r.houses || [];
  const rows = houses.map((h) => `<tr><td>${h.n}</td><td>${h.relocated ? '新址' : '原址'}</td><td>${h.damaged ? '受损' : '完好'}</td><td>${esc(o.causeName ? o.causeName(h.damageCause) : h.damageCause)}</td><td>${Number(h.deposit || 0).toFixed(2)} m</td></tr>`).join('');
  const badgeHtml = (o.badges || []).map((b) => `<span class="badge">${esc(o.badgeName ? o.badgeName(b) : b)}</span>`).join(' ') || '—';
  const q = o.questions || [];
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(o.title || '实验报告')}</title>
<style>body{font-family:"PingFang SC","Noto Sans SC",sans-serif;color:#182026;background:#fcfbf8;margin:0;padding:28px;line-height:1.6}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:1px solid #cfc8b8;padding-bottom:4px}
.meta{color:#5d6974;font-size:12px;font-family:monospace}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
img,svg{max-width:100%;border:1px solid #cfc8b8;background:#fff}table{width:100%;border-collapse:collapse;font-size:12px}
th,td{border:1px solid #cfc8b8;padding:4px 6px;text-align:left}th{background:#eae5d8}
.badge{display:inline-block;border:1px solid #0e5a78;color:#0e5a78;padding:1px 6px;margin-right:4px;font-size:12px}
.kpi{display:flex;gap:18px;flex-wrap:wrap;font-family:monospace;font-size:13px}.kpi b{font-size:18px}
ol{padding-left:20px}@media print{body{padding:10mm}}</style></head><body>
<h1>${esc(o.title || '地质灾害推演实验报告')}</h1>
<div class="meta">${esc(o.sub || '')} · ${esc(o.dateStr || '')}</div>
<h2>一、实验参数与结果</h2>
<div class="kpi"><span>评级 <b>${esc(g.grade)}</b>（${g.stars} 星）</span><span>受损 <b>${r.damaged}</b> / ${r.total} 户</span>
<span>搬迁 <b>${r.relocated || 0}</b> 户</span><span>剩余预算 <b>${r.budgetLeft}</b></span><span>滑坡方量 <b>${Math.round(r.slideVolumeM3 || 0)}</b> m³</span></div>
<p>工程量：植树 ${works.forest} 株 · 截水排洪沟 ${works.ditch} 格 · 挡土墙 ${works.wall} 格。零干预基线：${o.baseline ? `受损 ${o.baseline.damaged} 户` : '计算中'}。</p>
<h2>二、3D 灾后图与 2D 等高线图</h2>
<div class="grid">${o.pngDataUrl ? `<img src="${o.pngDataUrl}" alt="3D 截图"/>` : '<p>（无 3D 截图）</p>'}${o.contourSvg || ''}</div>
<h2>三、A–B 地形剖面</h2>${o.profileSvg || ''}
<h2>四、逐户受损与搬迁明细</h2>
<table><thead><tr><th>#</th><th>位置</th><th>状态</th><th>死因</th><th>淤积</th></tr></thead><tbody>${rows}</tbody></table>
<h2>五、已获勋章</h2><p>${badgeHtml}</p>
<h2>六、探究思考题</h2><ol>${q.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
<p class="meta">${esc(o.footer || '本报告由离线沙盘在浏览器本地生成，无真实数据。')}</p>
</body></html>`;
}

export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  if (typeof document === 'undefined') return;
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadDataUrl(filename, dataUrl) {
  if (typeof document === 'undefined' || !dataUrl) return;
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

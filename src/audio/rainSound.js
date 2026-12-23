// src/audio/rainSound.js —— WebAudio 程序化雨声 + 泥石流低沉轰鸣 + 远雷混合音效（可一键静音）。
let ctx = null;
let rainGain = null;
let rumbleGain = null;
let rumbleFilter = null;
let noiseBuf = null;
let brownBuf = null;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 2);
  noiseBuf = ctx.createBuffer(1, len, sr);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
  brownBuf = ctx.createBuffer(1, len, sr);
  const bd = brownBuf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    bd[i] = last * 3.5;
  }
  // 雨声层：带通滤波粉红噪声
  const rSrc = ctx.createBufferSource();
  rSrc.buffer = noiseBuf;
  rSrc.loop = true;
  const rFilter = ctx.createBiquadFilter();
  rFilter.type = 'bandpass';
  rFilter.frequency.value = 1300;
  rFilter.Q.value = 0.55;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0;
  rSrc.connect(rFilter);
  rFilter.connect(rainGain);
  rainGain.connect(ctx.destination);
  rSrc.start();
  // 泥石流轰鸣层：极低通布朗噪声
  const bSrc = ctx.createBufferSource();
  bSrc.buffer = brownBuf;
  bSrc.loop = true;
  rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = 'lowpass';
  rumbleFilter.frequency.value = 95;
  rumbleFilter.Q.value = 0.9;
  rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0;
  bSrc.connect(rumbleFilter);
  rumbleFilter.connect(rumbleGain);
  rumbleGain.connect(ctx.destination);
  bSrc.start();
  return ctx;
}

export function syncRainSound(level) {
  try {
    if (typeof window === 'undefined') return;
    if (!ctx && !(level > 0)) return;
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const v = level ? Math.min(0.32, 0.03 + (level / 100) * 0.28) : 0;
    rainGain.gain.setTargetAtTime(v, c.currentTime, 0.22);
  } catch (e) { /* 音频不可用时静默降级 */ }
}

// syncDebrisSound：按实时流量 Q 调整低频轰鸣音量。
export function syncDebrisSound(q) {
  try {
    if (!ctx || !rumbleGain) return;
    const v = q > 0 ? Math.min(0.3, 0.05 + q * 0.004) : 0;
    rumbleGain.gain.setTargetAtTime(v, ctx.currentTime, 0.3);
    if (rumbleFilter) {
      const f = q > 0 ? Math.min(160, 55 + q * 1.2) : 90;
      rumbleFilter.frequency.setTargetAtTime(f, ctx.currentTime, 0.3);
    }
  } catch (e) { /* 忽略 */ }
}

// triggerThunder：配合闪电的 900ms 指数衰减低频轰隆声。
export function triggerThunder() {
  try {
    if (typeof window === 'undefined') return;
    const c = ensureCtx();
    if (!c || !noiseBuf) return;
    const src = c.createBufferSource();
    src.buffer = brownBuf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(t);
    src.stop(t + 0.95);
  } catch (e) { /* 忽略 */ }
}

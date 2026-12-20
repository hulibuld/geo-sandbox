// src/audio/rainSound.js —— 暴雨环境音：本地片段解码后循环播放，音量随雨强变化。
import rainUrl from '../assets/rain-loop.mp3';
const MAX_S = 6, TRIM_S = 0.08, XFADE_S = 0.5, FADE_S = 0.35, VOL_MIN = 0.3, VOL_MAX = 0.85, RAIN_MAX = 100;
let ctx = null, gain = null, source = null, loopBuffer = null, decoding = false, want = 0, stopTimer = 0;
function ensureContext() {
  if (ctx) return true;
  const Ctor = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  if (!Ctor) return false;
  try { ctx = new Ctor(); } catch (e) { return false; }
  gain = ctx.createGain(); gain.gain.value = 0;
  gain.connect(ctx.destination);
  return true;
}
function ramp() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const v = want > 0 ? VOL_MIN + ((VOL_MAX - VOL_MIN) * want) / RAIN_MAX : 0;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(v, now, FADE_S / 3);
}
function makeLoop(buf) {
  const sr = buf.sampleRate, data = buf.getChannelData(0);
  const trim = Math.min(TRIM_S, buf.duration * 0.05);
  const usable = Math.min(MAX_S, buf.duration - 2 * trim);
  const i0 = Math.floor(trim * sr), xf = Math.min(XFADE_S, usable * 0.25);
  const len = Math.floor((usable - xf) * sr), nx = Math.max(1, Math.floor(xf * sr));
  if (!(len > nx) || i0 + len + nx > data.length) return null;
  const out = ctx.createBuffer(1, len, sr), o = out.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const v = data[i0 + i];
    o[i] = i < nx ? v * (i / nx) + data[i0 + len + i] * (1 - i / nx) : v;
  }
  return out;
}
async function loadBytes() {
  if (!rainUrl.startsWith('data:')) return (await fetch(rainUrl)).arrayBuffer();
  const bin = atob(rainUrl.slice(rainUrl.indexOf(',') + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
function decodeLoop() {
  decoding = true;
  loadBytes().then((b) => ctx.decodeAudioData(b)).then((buf) => {
    decoding = false;
    loopBuffer = makeLoop(buf);
    if (want > 0) start();
  }).catch(() => { decoding = false; });
}
function start() {
  if (!ctx || !loopBuffer) return;
  if (source) return ramp();
  source = ctx.createBufferSource();
  source.buffer = loopBuffer; source.loop = true;
  source.connect(gain);
  source.start();
  ramp();
}
function stop() {
  if (!ctx) return;
  ramp();
  if (!source || stopTimer) return;
  stopTimer = setTimeout(() => {
    stopTimer = 0;
    if (!source || want > 0) return;
    try { source.stop(); } catch (e) { /* 已停 */ }
    source.disconnect(); source = null;
  }, FADE_S * 4000);
}
export function syncRainSound(rain) {
  const n = Number(rain);
  want = Number.isFinite(n) && n > 0 ? Math.min(RAIN_MAX, n) : 0;
  if (want <= 0) return stop();
  if (!ensureContext()) return;
  if (stopTimer) { clearTimeout(stopTimer); stopTimer = 0; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (!loopBuffer) return decoding ? undefined : decodeLoop();
  start();
}

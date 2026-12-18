// shell/rainSound.js —— 降水状态的雨声：内联的循环片段解码后循环播放，雨停后静音。
// 浏览器不允许页面在用户没有操作时出声，所以音频上下文只在第一次点击 / 按键时创建；
// 在那之前只记下「现在在下雨」，等有了用户操作再起播。
// 片段以 base64 内联（构建时由 build.mjs 写进下面的占位符），播放时不发起任何网络请求。

const RAIN_LOOP_B64 = '__RAIN_LOOP_B64__';
const LOOP_MAX_S = 6; // 片段最长取多少秒
const LOOP_TRIM_S = 0.08; // 首尾各去掉这么多（编码器留的静音）
const LOOP_XFADE_S = 0.5; // 首尾交叉淡化的时长：循环接缝处听不出跳变
const FADE_S = 0.35; // 起停的音量过渡
const VOLUME_MIN = 0.3; // 雨强刚大于 0 时的音量
const VOLUME_MAX = 0.85; // 雨强 100 mm/d 时的音量
const RAIN_MAX = 100;

let ctx = null;
let gain = null;
let meter = null; // 监听节点：验收时读输出电平
let source = null;
let loopBuffer = null;
let decoding = false;
let want = 0; // 当前想要的雨强（mm/d）
let stopTimer = 0;

function createContext() {
  if (ctx) return true;
  const Ctor = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  if (!Ctor) return false;
  try {
    ctx = new Ctor();
  } catch (e) {
    return false;
  }
  gain = ctx.createGain();
  gain.gain.value = 0;
  meter = ctx.createAnalyser();
  meter.fftSize = 2048;
  gain.connect(meter);
  meter.connect(ctx.destination);
  return true;
}

function resumeQuiet() {
  if (!ctx || ctx.state !== 'suspended') return;
  const p = ctx.resume();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}

// 音量跟着雨强走：雨越大越响
function volume() {
  return want > 0 ? VOLUME_MIN + ((VOLUME_MAX - VOLUME_MIN) * want) / RAIN_MAX : 0;
}

function ramp() {
  if (!ctx) return;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(volume(), now, FADE_S / 3);
}

// 把解码出来的片段做成无缝循环：开头一段与「片段末尾之后」的那段交叉淡化，循环回到开头时正好接上
function makeLoop(buf) {
  const sr = buf.sampleRate;
  const data = buf.getChannelData(0);
  const trim = Math.min(LOOP_TRIM_S, buf.duration * 0.05);
  const usable = Math.min(LOOP_MAX_S, buf.duration - 2 * trim);
  const i0 = Math.floor(trim * sr);
  const len = Math.floor((usable - Math.min(LOOP_XFADE_S, usable * 0.25)) * sr);
  const nx = Math.max(1, Math.floor(Math.min(LOOP_XFADE_S, usable * 0.25) * sr));
  if (!(len > nx) || i0 + len + nx > data.length) return null;
  const out = ctx.createBuffer(1, len, sr);
  const o = out.getChannelData(0);
  for (let i = 0; i < len; i++) {
    let v = data[i0 + i];
    if (i < nx) {
      const w = i / nx;
      v = v * w + data[i0 + len + i] * (1 - w);
    }
    o[i] = v;
  }
  return out;
}

function decodeLoop() {
  decoding = true;
  let bytes;
  try {
    const bin = atob(RAIN_LOOP_B64);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } catch (e) {
    decoding = false;
    return;
  }
  ctx.decodeAudioData(
    bytes.buffer,
    (buf) => {
      decoding = false;
      loopBuffer = makeLoop(buf);
      if (want > 0) start();
    },
    () => {
      decoding = false;
    },
  );
}

function start() {
  if (!ctx || !loopBuffer) return;
  if (source) {
    ramp();
    return;
  }
  source = ctx.createBufferSource();
  source.buffer = loopBuffer;
  source.loop = true;
  source.connect(gain);
  source.start();
  ramp();
}

// 雨停：音量先淡到 0，再停掉音源
function stop() {
  if (!ctx) return;
  ramp();
  if (!source || stopTimer) return;
  stopTimer = setTimeout(() => {
    stopTimer = 0;
    if (!source || want > 0) return;
    try {
      source.stop();
    } catch (e) {
      // 音源已经停了
    }
    source.disconnect();
    source = null;
  }, FADE_S * 4 * 1000);
}

// syncRainSound(rain)：外壳在雨强变化时调用（雨强是共享状态，任何模块里拉高降雨都算降水状态）
export function syncRainSound(rain) {
  const n = Number(rain);
  want = Number.isFinite(n) && n > 0 ? Math.min(RAIN_MAX, n) : 0;
  if (want <= 0) {
    stop();
    return;
  }
  if (!ctx) return; // 还没有用户操作：等第一次点击 / 按键（见 unlock）再起播
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = 0;
  }
  resumeQuiet();
  if (!loopBuffer) {
    if (!decoding) decodeLoop();
    return; // 解码完成后自己起播
  }
  start();
}

// 第一次用户操作：建音频上下文；此刻如果正在下雨就起播。
// 浏览器把「用户操作」算作鼠标按下、触摸抬起、按键与点击：触屏上按下还不算，所以这几种都监听一遍，
// 页面任意一处点一下就行，不必去点降水按钮。
// 脚本合成的点击不算用户操作：页面还没有过真实操作时不建音频上下文（浏览器会警告，且建了也起不来）。
function unlock() {
  const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null;
  if (ua && !ua.hasBeenActive) return;
  if (!createContext()) return;
  resumeQuiet();
  if (want > 0) syncRainSound(want);
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(type, unlock, true);
}

// rainSoundState()：当前雨声状态（验收用）：想要的雨强、音频上下文状态、是否在播、循环时长、当前增益与输出电平（均方根）
export function rainSoundState() {
  const out = {
    want,
    context: ctx ? ctx.state : 'none',
    playing: !!source,
    loopSeconds: loopBuffer ? loopBuffer.duration : 0,
    gain: gain ? gain.gain.value : 0,
    rms: 0,
  };
  if (ctx && meter && ctx.state === 'running') {
    const buf = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(buf);
    let s = 0;
    for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    out.rms = Math.sqrt(s / buf.length);
  }
  return out;
}

// src/audio/rainSound.js —— WebAudio 白噪声雨声（无音频文件），雨强映射音量，停止时淡出。
let ctx = null;
let gain = null;
let started = false;

export function syncRainSound(level) {
  try {
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!level) {
      if (gain && ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
      return;
    }
    if (!ctx) {
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1300;
      filter.Q.value = 0.55;
      gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      started = true;
    }
    if (ctx.state === 'suspended') ctx.resume();
    const v = Math.min(0.32, 0.03 + (level / 100) * 0.28);
    gain.gain.setTargetAtTime(v, ctx.currentTime, 0.25);
    if (!started) started = true;
  } catch (e) { /* 音频不可用时静默降级 */ }
}

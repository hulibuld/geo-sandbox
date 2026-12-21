// src/scene/skyPhysics.js —— 24 小时单日日月东升西落、Sky 物理参数、软阴影方向与「暗而不黑」的夜景解算。
const DEG = Math.PI / 180;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function formatClock(hour) {
  const h = (((Number(hour) || 0) % 24) + 24) % 24;
  const totalMin = Math.floor(h * 60 + 1e-4);
  const hh = String(Math.floor(totalMin / 60) % 24).padStart(2, '0');
  const mm = String(totalMin % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function bodyDirection(hour, phaseOffset = 0) {
  const h = (((hour + phaseOffset) % 24) + 24) % 24;
  const H = ((h - 12) / 24) * Math.PI * 2;
  const tilt = 23 * DEG;
  const x = -Math.sin(H);
  const y = Math.cos(H) * Math.cos(tilt);
  const z = Math.cos(H) * Math.sin(tilt);
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len, elevDeg: Math.asin(clamp(y / len, -1, 1)) / DEG };
}

// computeSkyState：某一时刻的完整天空状态。夜景按「暗色调但看得清」解算——
// 夜间曝光、月光与环境光都保留在白天的一半量级，只把色温压冷，不把亮度压到最低。
export function computeSkyState(hour = 8.0, storm = 0) {
  const sun = bodyDirection(hour, 0);
  const moon = bodyDirection(hour, 12);
  const dayFactor = smooth(-5, 14, sun.elevDeg);
  const nightFactor = 1 - dayFactor;
  const goldenHour = smooth(-4, 6, sun.elevDeg) * (1 - smooth(10, 26, sun.elevDeg));

  const useSun = sun.elevDeg >= -1.5;
  const active = useSun ? sun : moon;
  const clampedEl = Math.max(14 * DEG, Math.asin(clamp(active.y, -1, 1)));
  const hz = Math.hypot(active.x, active.z) || 1;
  const lightDir = [
    (active.x / hz) * Math.cos(clampedEl),
    Math.sin(clampedEl),
    (active.z / hz) * Math.cos(clampedEl),
  ];

  const sunRgb = mixRgb([1.0, 0.58, 0.30], [1.0, 0.97, 0.92], smooth(2, 28, sun.elevDeg));
  const moonRgb = [0.74, 0.84, 1.0];
  let lightRgb = useSun ? sunRgb : moonRgb;
  let lightIntensity = useSun
    ? mix(0.42, 1.45, smooth(-1, 34, sun.elevDeg))
    : mix(0.66, 0.98, smooth(0, 45, moon.elevDeg));

  const turbidity = mix(2.2, 8.5, goldenHour) + storm * 6.0;
  const rayleigh = mix(0.9, 2.8, dayFactor) * mix(1.0, 0.25, storm);
  const mieCoefficient = mix(0.004, 0.018, goldenHour + storm * 0.5);
  const mieDirectionalG = 0.82;
  const exposure = mix(0.64, 0.88, dayFactor) * mix(1.0, 0.74, storm);

  if (storm > 0.01) {
    const s = clamp(storm, 0, 1);
    lightRgb = mixRgb(lightRgb, [0.72, 0.78, 0.86], s * 0.75);
    lightIntensity *= mix(1.0, 0.52, s);
  }

  const hemiSky = mixRgb([0.42, 0.52, 0.76], [0.80, 0.90, 1.0], dayFactor);
  const hemiGround = mixRgb([0.21, 0.24, 0.31], [0.45, 0.41, 0.35], dayFactor);
  const hemiIntensity = mix(0.88, 0.72, dayFactor) * mix(1.0, 0.8, storm);

  const valleyFogStrength = clamp(goldenHour * 0.65 + nightFactor * 0.2 + storm * 0.55, 0, 0.90);
  const valleyFogRgb = mixRgb([0.20, 0.27, 0.40], mixRgb([0.84, 0.89, 0.94], [0.96, 0.72, 0.50], goldenHour), dayFactor);

  return {
    sun, moon, dayFactor, nightFactor, goldenHour,
    lightDir, lightRgb, lightIntensity,
    hemiSky, hemiGround, hemiIntensity,
    skyUniforms: { turbidity, rayleigh, mieCoefficient, mieDirectionalG },
    exposure,
    sunVis: smooth(-2, 3, sun.elevDeg) * (1 - storm * 0.88),
    moonVis: smooth(-2, 3, moon.elevDeg) * (1 - storm * 0.90),
    starVis: smooth(0.32, 0.04, dayFactor) * (1 - storm * 0.94),
    valleyFogStrength, valleyFogRgb,
    villageLights: clamp(smooth(0.42, 0.06, dayFactor) + storm * 0.45, 0, 1),
  };
}

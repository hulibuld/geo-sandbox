// smoke-weather.mjs —— 05 气象沙盘纯计算部分（weather.core.js）的 Node 自测，含与水域内核的联调。
// 运行：node scripts/smoke-weather.mjs   通过时最后一行输出 ALL PASS
import { makeGrid } from '../src/core.js';
import { buildTerrain, LANDFORMS } from '../src/modules/terrain.core.js';
import { initWater, addRain, infiltrate, waterStats, water } from '../src/water.js';
import {
  LAPSE_C_PER_KM,
  WET_C_PER_KM,
  DRY_C_PER_KM,
  FOEHN_CAP_C,
  LIFT_K,
  LIFT_MAX_KM,
  LEE_FACTOR,
  RAIN_MAX,
  POND_RATE_M_PER_S,
  POND_TICK_MS,
  INFILTRATE_STEP,
  FOG_RAIN_GAIN,
  TEMP_STOPS,
  tempColor,
  gradientField,
  windExposure,
  liftKm,
  precipMultiplier,
  foehnDelta,
  temperatureField,
  precipitationField,
  cloudIntensity,
  computeFields,
  weatherStats,
  summitTemp,
  parcelTemp,
  foehnCapElevation,
  rainParticleCount,
  rainDepthPerTick,
  fogWithRain,
} from '../src/modules/weather.core.js';

let failed = 0;
let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}`);
    console.log(`     ${err && err.message ? err.message : err}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function near(a, b, tol, msg) {
  if (!(Math.abs(a - b) <= tol)) throw new Error(`${msg}：期望 ${b} ± ${tol}，实际 ${a}`);
}
const DEG = Math.PI / 180;

const alpineSpec = buildTerrain('alpine', { seed: LANDFORMS[0].seed, heightScale: 1, detail: 1 });
const alpine = makeGrid({ heightAt: alpineSpec.heightAt, N: alpineSpec.N, smooth: alpineSpec.smooth });
const duneSpec = buildTerrain('dune', {
  seed: LANDFORMS[6].seed,
  heightScale: 1,
  detail: 1,
  duneKind: 'barchan',
  windDeg: 0,
  duneA: 25,
});
const dune = makeGrid({ heightAt: duneSpec.heightAt, N: duneSpec.N, smooth: duneSpec.smooth });

function plane(fn, N = 129) {
  return makeGrid({ heightAt: fn, N, smooth: false });
}
// 沿 +x 抬升的斜面：坡度角 deg，全域高差 = 4000·tan(deg) 米
const slopeX = (deg) => plane((x) => (x + 1) * 2000 * Math.tan(deg * DEG));

const T0 = 20;
const RAIN = 60;

check('公式核对：直减率、降水倍率、抬升量', () => {
  // T = T0 − 6.5·h/1000
  const flat = plane(() => 0);
  const flatW = windExposure(flat, 0);
  const flatT = temperatureField(flat, T0, flatW);
  near(flatT[0], T0, 1e-6, '0 m 处气温 = T0');
  const p1000 = plane(() => 1000); // 全域 1000 m，没有坡向也没有焚风
  const t1000 = temperatureField(p1000, T0, windExposure(p1000, 0));
  near(t1000[0], T0 - 6.5, 1e-4, '1000 m 处气温 = T0 − 6.5');
  near(LAPSE_C_PER_KM, 6.5, 0, '直减率');
  // M = 0.3 + (1 + 0.5·U − 0.3)·w
  near(precipMultiplier(0, 1), 1, 1e-12, '迎风、抬升 0');
  near(precipMultiplier(0.45, 1), 1.225, 1e-12, '迎风、抬升 0.45 km');
  near(precipMultiplier(0.9, 1), 1.45, 1e-12, '迎风、抬升 0.9 km');
  near(precipMultiplier(0, 0), 0.3, 1e-12, '背风、抬升 0');
  near(precipMultiplier(0.9, 0), 0.3, 1e-12, '背风、抬升 0.9 km');
  near(precipMultiplier(0, 0.5), 0.65, 1e-12, '过渡');
  assert(LIFT_K === 0.5 && LIFT_MAX_KM === 0.9 && LEE_FACTOR === 0.3, '写死系数');
  // 抬升量：U = clamp((h − 最低点)/1000, 0, 0.9)
  const lift = liftKm(alpine);
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < lift.length; k++) {
    near(lift[k], Math.min(0.9, Math.max(0, (alpine.data[k] - alpine.min) / 1000)), 1e-6, `U[${k}]`);
    if (lift[k] < lo) lo = lift[k];
    if (lift[k] > hi) hi = lift[k];
  }
  near(lo, 0, 1e-9, '最低点抬升量');
  assert(hi <= 0.9 + 1e-9, '抬升量不超过 0.9 km');
});

check('迎风判定：斜面法向与来风方向夹角 <60° 迎风、>120° 背风、中间过渡', () => {
  const g45 = gradientField(slopeX(45));
  const mid = 64 * 129 + 64;
  near(g45.gx[mid], 1, 1e-4, '45° 斜面的 ∂h/∂x');
  near(g45.gy[mid], 0, 1e-9, '45° 斜面的 ∂h/∂y');
  // 风吹向 +x：坡面朝向来风，θ = 45° < 60°，迎风
  near(windExposure(slopeX(45), 0)[mid], 1, 1e-6, '风吹向 +x 时 45° 迎风坡权重');
  // 风吹向 −x：θ = 135° > 120°，背风
  near(windExposure(slopeX(45), 180)[mid], 0, 1e-6, '风吹向 −x 时 45° 坡为背风');
  // 风吹向 +y：坡面与风平行，θ = 90°，过渡中点
  near(windExposure(slopeX(45), 90)[mid], 0.5, 1e-6, '风平行坡面时为过渡');
  // 30° 斜面：θ = 60°，正好压在迎风边界上
  near(windExposure(slopeX(30), 0)[mid], 1, 1e-6, '30° 斜面在迎风边界');
  near(windExposure(slopeX(30), 180)[mid], 0, 1e-6, '30° 斜面在背风边界');
  // 20° 斜面：θ = 70°，过渡，权重 = cos70° + 0.5
  near(windExposure(slopeX(20), 0)[mid], Math.cos(70 * DEG) + 0.5, 1e-6, '20° 斜面的过渡权重');
  near(windExposure(slopeX(20), 180)[mid], 1 - (Math.cos(70 * DEG) + 0.5), 1e-6, '20° 斜面换风后的权重');
  // 10° 斜面：θ = 80°
  near(windExposure(slopeX(10), 0)[mid], Math.cos(80 * DEG) + 0.5, 1e-6, '10° 斜面的过渡权重');
  // 平地：没有坡向，θ = 90°
  near(windExposure(plane(() => 500), 37)[mid], 0.5, 1e-9, '平地为过渡');
  // 换风向 180°：权重互补
  for (const grid of [alpine, dune]) {
    const a = windExposure(grid, 0);
    const b = windExposure(grid, 180);
    for (let k = 0; k < a.length; k++) near(b[k], 1 - a[k], 1e-6, `换风后权重互补 ${k}`);
  }
});

check('焚风增温：ΔT = (1−w)·min(5, (9.8−5.5)·(山顶海拔−h)/1000)，不超过 +5℃', () => {
  const tall = slopeX(45); // 高差 4000 m
  near(tall.max - tall.min, 4000, 1e-3, '斜面高差');
  const lee = windExposure(tall, 180);
  const wind = windExposure(tall, 0);
  const dLee = foehnDelta(tall, lee);
  const dWind = foehnDelta(tall, wind);
  const N = tall.N;
  const i = 64;
  const k = 64 * N + i;
  const h = tall.data[k];
  // 逐格核对
  for (let c = 0; c < dLee.length; c++) {
    const raw = ((DRY_C_PER_KM - WET_C_PER_KM) * (tall.max - tall.data[c])) / 1000;
    near(dLee[c], Math.min(FOEHN_CAP_C, raw), 1e-4, `背风 ΔT[${c}]`);
    near(dWind[c], 0, 1e-9, `迎风 ΔT[${c}] 应为 0`);
    assert(dLee[c] <= FOEHN_CAP_C + 1e-6, 'ΔT 不超过 +5℃');
    assert(dLee[c] >= 0, 'ΔT 不为负');
  }
  // 山顶 ΔT = 0；封顶海拔以下固定 +5℃
  let top = 0;
  let low = 0;
  for (let c = 0; c < tall.data.length; c++) {
    if (tall.data[c] > tall.data[top]) top = c;
    if (tall.data[c] < tall.data[low]) low = c;
  }
  near(dLee[top], 0, 1e-6, '山顶 ΔT');
  near(dLee[low], FOEHN_CAP_C, 1e-6, '山脚（高差 4000 m）ΔT 封顶 +5℃');
  near(h, 2000, 1e-3, '中点海拔');
  near(dLee[k], FOEHN_CAP_C, 1e-4, '高差 2000 m 处已封顶：4.3 × 2 → +5℃');
  // 高差 500 m（x = 0.75 → i = 112）未到封顶：ΔT = 4.3 × 0.5
  const k2 = 64 * N + 112;
  near(tall.max - tall.data[k2], 500, 1e-2, '该格与山顶的高差');
  near(dLee[k2], 4.3 * 0.5, 1e-4, '高差 500 m 处未封顶：4.3 × 0.5');
  // 封顶海拔：H − 5/4.3 km
  const capH = foehnCapElevation(tall);
  near(capH, 4000 - (FOEHN_CAP_C * 1000) / (DRY_C_PER_KM - WET_C_PER_KM), 1e-6, '封顶海拔');
  near(capH, 4000 - 1162.79, 0.01, '封顶海拔手算值');
  // 真实地形：高差不足 1162.8 m 时整座山都到不了封顶
  assert(foehnCapElevation(alpine) === null, '高山峡谷地貌到不了封顶');
  assert(foehnCapElevation(dune) === null, '沙丘地貌到不了封顶');
  // 温度场 = T0 − 6.5·h/1000 + ΔT
  const temp = temperatureField(tall, T0, lee);
  near(temp[k], T0 - (LAPSE_C_PER_KM * h) / 1000 + dLee[k], 1e-4, '温度场合成');
});

check('降水：倍率 1–1.45（迎风）/ 固定 0.3（背风），不出现几百倍的异常值', () => {
  for (const grid of [alpine, dune]) {
    const f = computeFields(grid, { t0: T0, rain: 100, windDirDeg: 0 });
    for (let k = 0; k < f.precip.length; k++) {
      const m = f.mult[k];
      assert(m >= 0.3 - 1e-6 && m <= 1.45 + 1e-6, `倍率 ${m} 越界`);
      near(f.precip[k], 100 * m, 1e-3, `降水[${k}]`);
      if (f.w[k] >= 1) assert(m >= 1 - 1e-6 && m <= 1.45 + 1e-6, '迎风格倍率应在 1–1.45');
      if (f.w[k] <= 0) near(m, 0.3, 1e-6, '背风格倍率固定 0.3');
      assert(f.cloud[k] >= 0 && f.cloud[k] <= 1, '云团强度场在 0–1');
      if (f.w[k] <= 0.8) assert(f.cloud[k] === 0, '迎风坡以外的坡面不出云');
      else near(f.cloud[k], cloudIntensity(f.lift[k], f.w[k], 100), 1e-6, `云团强度 ${k}`);
    }
    assert(Math.max(...f.precip) <= 145 + 1e-3, '最大降水不超过 145 mm/d');
    assert(Math.min(...f.precip) >= 30 - 1e-3, '最小降水不低于 30 mm/d');
  }
  // 雨强为 0 时没有降水
  const dry = computeFields(alpine, { t0: T0, rain: 0, windDirDeg: 0 });
  for (let k = 0; k < dry.precip.length; k++) assert(dry.precip[k] === 0, '无雨时降水为 0');
  // 降水与雨强成正比
  const a = precipitationField(alpine, 40, windExposure(alpine, 0));
  const b = precipitationField(alpine, 80, windExposure(alpine, 0));
  for (let k = 0; k < a.length; k++) near(b[k], 2 * a[k], 1e-3, `降水与雨强成正比 ${k}`);
  // 超出量程按 100 截断
  const over = precipitationField(alpine, 250, windExposure(alpine, 0));
  const top = precipitationField(alpine, RAIN_MAX, windExposure(alpine, 0));
  for (let k = 0; k < over.length; k++) near(over[k], top[k], 1e-6, '超量程截断');
});

check('换风向 180°：原迎风坡变干热、原背风坡变湿', () => {
  const f0 = computeFields(alpine, { t0: T0, rain: RAIN, windDirDeg: 0 });
  const f180 = computeFields(alpine, { t0: T0, rain: RAIN, windDirDeg: 180 });
  const s0 = weatherStats(alpine, f0);
  const s180 = weatherStats(alpine, f180);
  assert(s0.windward > 0 && s0.leeward > 0, `两种坡向都应存在（迎风 ${s0.windward}、背风 ${s0.leeward}）`);
  assert(s180.windward === s0.leeward && s180.leeward === s0.windward, '换风后迎风与背风格数互换');
  assert(s0.meanPrecipWindward > s0.meanPrecipLeeward, '迎风坡平均降水应多于背风坡');
  assert(s180.meanPrecipWindward > s180.meanPrecipLeeward, '换风后迎风坡平均降水仍应多于背风坡');
  near(s180.meanPrecipLeeward, 0.3 * RAIN, 1e-6, '换风后原迎风坡落在背风一侧：降水固定 0.3 倍');
  for (let k = 0; k < f0.w.length; k++) {
    if (f0.w[k] >= 1) {
      assert(f180.w[k] <= 0, `原迎风格 ${k} 换风后应为背风`);
      assert(f180.precip[k] < f0.precip[k], `原迎风格 ${k} 换风后应变干`);
      assert(f180.temp[k] > f0.temp[k], `原迎风格 ${k} 换风后应变热`);
    } else if (f0.w[k] <= 0) {
      assert(f180.w[k] >= 1, `原背风格 ${k} 换风后应为迎风`);
      assert(f180.precip[k] > f0.precip[k], `原背风格 ${k} 换风后应变湿`);
      assert(f180.temp[k] < f0.temp[k], `原背风格 ${k} 换风后应变冷`);
    }
  }
});

check('海拔越高越冷', () => {
  const f = computeFields(alpine, { t0: T0, rain: RAIN, windDirDeg: 0 });
  const s = weatherStats(alpine, f);
  // 迎风格：T = T0 − 6.5·h/1000
  let nW = 0;
  for (let k = 0; k < f.w.length; k++) {
    if (f.w[k] < 1) continue;
    nW++;
    near(f.temp[k], T0 - (LAPSE_C_PER_KM * alpine.data[k]) / 1000, 1e-3, `迎风格气温 ${k}`);
  }
  assert(nW > 0, '应有迎风格');
  // 背风格（未到封顶）：温度场 = T0 − 6.5·h/1000 + 4.3·(H − h)/1000，
  // 比曲线上的干绝热线（山顶气温 + 9.8·(H − h)/1000）高 (H − h)/1000；随海拔单调不增
  const lee = [];
  for (let k = 0; k < f.w.length; k++) {
    if (f.w[k] > 0) continue;
    near(f.temp[k], parcelTemp(alpine, T0, alpine.data[k], 'lee') + (alpine.max - alpine.data[k]) / 1000, 1e-3, `背风格气温 ${k}`);
    lee.push([alpine.data[k], f.temp[k]]);
  }
  assert(lee.length > 0, '应有背风格');
  lee.sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < lee.length; i++) {
    assert(lee[i][1] <= lee[i - 1][1] + 1e-3, `背风坡海拔升高气温不应升高：${lee[i - 1]} → ${lee[i]}`);
  }
  assert(s.summitT < s.lowestT, `最高点应比最低点冷：${s.summitT} vs ${s.lowestT}`);
  // 最高 10% 的格子平均气温低于最低 10% 的格子
  const idx = Array.from({ length: alpine.data.length }, (_, k) => k).sort((p, q) => alpine.data[p] - alpine.data[q]);
  const m = Math.round(idx.length * 0.1);
  const mean = (list) => list.reduce((acc, k) => acc + f.temp[k], 0) / list.length;
  assert(mean(idx.slice(-m)) < mean(idx.slice(0, m)), '高处平均气温应低于低处');
});

check('温度-海拔曲线：两条线在山顶相接（5.5℃/km 与 9.8℃/km）', () => {
  for (const grid of [alpine, dune]) {
    const tS = summitTemp(grid, T0);
    near(tS, T0 - (LAPSE_C_PER_KM * grid.max) / 1000, 1e-9, '山顶气温');
    near(parcelTemp(grid, T0, grid.max, 'windward'), tS, 1e-9, '迎风线在山顶');
    near(parcelTemp(grid, T0, grid.max, 'lee'), tS, 1e-9, '背风线在山顶');
    const h1 = grid.min + (grid.max - grid.min) * 0.25;
    const h2 = grid.min + (grid.max - grid.min) * 0.75;
    near(((parcelTemp(grid, T0, h1, 'windward') - parcelTemp(grid, T0, h2, 'windward')) / (h2 - h1)) * 1000, WET_C_PER_KM, 1e-9, '迎风线斜率 5.5℃/km');
    near(((parcelTemp(grid, T0, h1, 'lee') - parcelTemp(grid, T0, h2, 'lee')) / (h2 - h1)) * 1000, DRY_C_PER_KM, 1e-9, '背风线斜率 9.8℃/km');
    // 山脚处两条线的温差 = (9.8 − 5.5) × 高差 / 1000
    near(parcelTemp(grid, T0, grid.min, 'lee') - parcelTemp(grid, T0, grid.min, 'windward'), ((DRY_C_PER_KM - WET_C_PER_KM) * (grid.max - grid.min)) / 1000, 1e-9, '山脚温差');
  }
});

check('雨粒子数、蓄水深度、雾浓度换算', () => {
  assert(rainParticleCount(0, 5000) === 0, '无雨时没有雨粒子');
  near(rainParticleCount(100, 5000), 5000, 0, '满雨时雨粒子数');
  near(rainParticleCount(50, 5000), 2500, 0, '半雨时雨粒子数');
  near(rainParticleCount(250, 5000), 5000, 0, '超量程截断');
  near(rainDepthPerTick(100), POND_RATE_M_PER_S * (POND_TICK_MS / 1000), 1e-12, '满雨时每个时间片的蓄水深度');
  near(rainDepthPerTick(100), 0.05, 1e-12, '满雨时每个时间片 0.05 m');
  assert(rainDepthPerTick(0) === 0, '无雨时不蓄水');
  assert(rainDepthPerTick(-5) === 0, '负雨强不蓄水');
  near(fogWithRain(0.3, 0), 0.3, 1e-12, '无雨时雾等于设置值');
  near(fogWithRain(0.3, 100), 0.3 * (1 + FOG_RAIN_GAIN), 1e-12, '满雨时雾变浓');
  near(fogWithRain(0.3, 100), 0.6, 1e-12, '满雨时雾 0.6');
  assert(fogWithRain(0, 100) === 0, '雾浓度滑块为 0 时不出雾');
  assert(fogWithRain(1, 100) === 1, '雾不超过 1');
  assert(fogWithRain(0.9, 50) > fogWithRain(0.9, 0), '雨越大雾越浓');
});

check('降水蓄水与下渗：与水域内核联调', () => {
  initWater(alpine, { mask: null, level: 0 });
  const capCells = water.cap.reduce((n, c) => n + (c > 0 ? 1 : 0), 0);
  assert(capCells > 0, '高山峡谷应有可蓄水的洼地');
  assert(waterStats(alpine).wetCells === 0, '初始无水');
  // 雨强 100 mm/d：每个时间片 0.05 m
  const step = rainDepthPerTick(100);
  let prev = 0;
  for (let s = 0; s < 20; s++) {
    addRain(alpine, step);
    const st = waterStats(alpine);
    assert(st.wetCells === capCells, `蓄水格数应等于可蓄水格数：${st.wetCells} vs ${capCells}`);
    assert(st.volume > prev, '蓄水量应持续增加');
    prev = st.volume;
  }
  // 每格蓄水深度 = min(cap, 20 × 0.05)
  for (let k = 0; k < water.rain.length; k++) {
    if (water.cap[k] > 0) near(water.rain[k], Math.min(water.cap[k], 1), 1e-6, `蓄水深度[${k}]`);
    else assert(water.rain[k] === 0, '不可蓄水的格子不蓄水');
  }
  // 雨停后不再上涨
  const before = waterStats(alpine).volume;
  const rain = water.rain.slice();
  assert(waterStats(alpine).volume === before && water.rain.every((v, k) => v === rain[k]), '不再调用蓄水后水量不变');
  // 下渗：每步去掉 8%，直到没有积水
  let ticks = 0;
  let more = true;
  while (more && ticks < 500) {
    more = infiltrate(INFILTRATE_STEP);
    ticks++;
  }
  assert(!more, '下渗应在有限步内结束');
  assert(waterStats(alpine).wetCells === 0, '下渗完应没有积水');
  assert(ticks > 20 && ticks < 200, `下渗步数应在几十步量级：${ticks}`);
});

check('温度色带：冷蓝到暖红，两端夹住', () => {
  assert(tempColor(0).join() === TEMP_STOPS[0][1].join(), '最低温取冷蓝');
  assert(tempColor(1).join() === TEMP_STOPS[TEMP_STOPS.length - 1][1].join(), '最高温取暖红');
  assert(tempColor(-3).join() === TEMP_STOPS[0][1].join(), '低于范围夹到冷蓝');
  assert(tempColor(7).join() === TEMP_STOPS[TEMP_STOPS.length - 1][1].join(), '高于范围夹到暖红');
  const mid = tempColor(0.5);
  assert(mid.every((v) => Number.isInteger(v) && v >= 0 && v <= 255), '色值是 0–255 的整数');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

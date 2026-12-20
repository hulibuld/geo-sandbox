// src/core/hillTerrain.js —— 零台阶圆润江南低山丘陵（冻结 makeGrid + makeNoise 采样）。
import { makeGrid, makeNoise } from './physics/core.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// 主溪谷 S 型中轴与两条柔和支沟；全部用平滑函数，不含任何人工台阶。
function valleyOffset(x) {
  return 0.24 * Math.sin(x * 2.1) + 0.08 * x;
}
function branchOffset(x) {
  return 0.42 - 0.55 * x + 0.16 * Math.sin(x * 3.4);
}

export function hillHeightAt(seed) {
  const noise = makeNoise(seed);
  return function heightAt(x, y) {
    const dome = noise.fbm(x * 1.15 + 3.1, y * 1.15 - 1.7, 4) * 165;
    const mid = noise.fbm(x * 2.7 - 2.3, y * 2.7 + 4.2, 3) * 65;
    const fine = noise.fbm(x * 6.2 + 8.4, y * 6.2 - 5.1, 2) * 14;
    const base = 300 + dome + mid + fine;
    const dMain = Math.abs(y - valleyOffset(x));
    const carveMain = Math.exp(-(dMain / 0.21) * (dMain / 0.21));
    const dBranch = Math.abs(y - branchOffset(x));
    const carveBranch = Math.exp(-(dBranch / 0.13) * (dBranch / 0.13));
    const v = base - carveMain * 172 - carveBranch * 58;
    return clamp(v, 95, 490);
  };
}

export function buildHill(seed) {
  const heightAt = hillHeightAt(seed);
  heightAt.metersPerUnit = 2000;
  const grid = makeGrid({ heightAt, N: 129, smooth: true, metersPerUnit: 2000 });
  return {
    grid,
    landformId: 'hill',
    seed,
    built: {
      N: 129, smooth: true, waterLevel: null, anchors: [], classify: null,
      metersPerUnit: 2000, datumM: 0, kmStepM: 1000, ripple: null,
    },
  };
}

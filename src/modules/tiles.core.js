// tiles.core.js —— 地表覆被手涂瓦片（B4）的纯函数内核。
// codes[k]：0=跟随自动分类（AUTO），1=建成区，2=水体，3=绿地（与 heat.core 的 COVER 码一致）。
// 约束：纯函数，不碰 DOM、不碰 three、不发起网络请求。
export const TILE = { AUTO: 0, BUILT: 1, WATER: 2, GREEN: 3 };
export const TILE_HISTORY_LIMIT = 50;

const validCode = (c) => c === TILE.AUTO || c === TILE.BUILT || c === TILE.WATER || c === TILE.GREEN;

// createTiles(N) → { version: 1, N, codes: Uint8Array(N*N) }（默认全 0 = 全部跟随自动分类）
export function createTiles(N) {
  const n = Math.max(1, Math.floor(Number(N) || 1));
  return { version: 1, N: n, codes: new Uint8Array(n * n) };
}

// cloneTiles(tiles) → 深拷贝（只拷 N、codes）
export function cloneTiles(tiles) {
  if (!tiles || !tiles.codes) return null;
  return { version: 1, N: tiles.N, codes: new Uint8Array(tiles.codes) };
}

// paintTiles(tiles, { i, j, radius, code }) → changed 格数（原地改写 tiles.codes）
// 笔刷形状：Chebyshev 方形，边长 (2×radius+1) 格（radius=1 → 3×3=9 格），越界自动裁。
export function paintTiles(tiles, { i, j, radius, code }) {
  if (!tiles || !tiles.codes || !validCode(code)) return 0;
  const N = tiles.N;
  const r = Math.max(0, Math.floor(Number(radius) || 0));
  const ci = Math.floor(Number(i));
  const cj = Math.floor(Number(j));
  if (!Number.isFinite(ci) || !Number.isFinite(cj)) return 0;
  const i0 = Math.max(0, ci - r);
  const i1 = Math.min(N - 1, ci + r);
  const j0 = Math.max(0, cj - r);
  const j1 = Math.min(N - 1, cj + r);
  if (i0 > i1 || j0 > j1) return 0;
  let changed = 0;
  for (let y = j0; y <= j1; y++) {
    const row = y * N;
    for (let x = i0; x <= i1; x++) {
      const k = row + x;
      if (tiles.codes[k] !== code) {
        tiles.codes[k] = code;
        changed++;
      }
    }
  }
  return changed;
}

// floodTiles(tiles, i, j, code) → changed 格数（原地改写）
// 4 邻同码区填充；起点越界或已经是目标码时返回 0。
export function floodTiles(tiles, i, j, code) {
  if (!tiles || !tiles.codes || !validCode(code)) return 0;
  const N = tiles.N;
  const ci = Math.floor(Number(i));
  const cj = Math.floor(Number(j));
  if (!Number.isFinite(ci) || !Number.isFinite(cj) || ci < 0 || ci >= N || cj < 0 || cj >= N) return 0;
  const codes = tiles.codes;
  const target = codes[cj * N + ci];
  if (target === code) return 0;
  const stack = [cj * N + ci];
  let changed = 0;
  while (stack.length) {
    const k = stack.pop();
    if (codes[k] !== target) continue;
    codes[k] = code;
    changed++;
    const x = k % N;
    const y = (k - x) / N;
    if (x > 0) stack.push(k - 1);
    if (x < N - 1) stack.push(k + 1);
    if (y > 0) stack.push(k - N);
    if (y < N - 1) stack.push(k + N);
  }
  return changed;
}

// resampleTiles(tiles, newN) → 新 tiles（最近邻：srcI = floor(dstI × oldN / newN)，clamp 到 oldN−1；永不越界）
export function resampleTiles(tiles, newN) {
  const n = Math.max(1, Math.floor(Number(newN) || 1));
  if (!tiles || !tiles.codes) return createTiles(n);
  const oldN = tiles.N;
  if (oldN === n) return cloneTiles(tiles);
  const out = createTiles(n);
  for (let j = 0; j < n; j++) {
    let sj = Math.floor((j * oldN) / n);
    if (sj >= oldN) sj = oldN - 1;
    if (sj < 0) sj = 0;
    for (let i = 0; i < n; i++) {
      let si = Math.floor((i * oldN) / n);
      if (si >= oldN) si = oldN - 1;
      if (si < 0) si = 0;
      out.codes[j * n + i] = tiles.codes[sj * oldN + si];
    }
  }
  return out;
}

// applyTileOverrides(baseMarks, tiles) → 叠加后的数组副本：tiles.codes[k] > 0 的格覆盖 base[k]，其余沿用 base。
// tiles 为 null 或尺寸与 base 不符时返回 base 的副本（上层禁用条件：N 不同）。
export function applyTileOverrides(baseMarks, tiles) {
  const out = baseMarks ? new Uint8Array(baseMarks) : new Uint8Array(0);
  if (!baseMarks || !tiles || !tiles.codes) return out;
  if (!(tiles.N > 0) || tiles.N * tiles.N !== baseMarks.length) return out;
  const n = Math.min(tiles.codes.length, baseMarks.length);
  for (let k = 0; k < n; k++) {
    const c = tiles.codes[k];
    if (c > 0) out[k] = c;
  }
  return out;
}

// countPainted(tiles) → 已手涂（code > 0）的格数
export function countPainted(tiles) {
  if (!tiles || !tiles.codes) return 0;
  let c = 0;
  for (let k = 0; k < tiles.codes.length; k++) if (tiles.codes[k] > 0) c++;
  return c;
}

// hashTiles(tiles) → FNV-1a 32 位十六进制（把 N 与全部码一起哈希，用于判断一笔有没有改动）
export function hashTiles(tiles) {
  if (!tiles || !tiles.codes) return '00000000';
  let h = 0x811c9dc5;
  h = Math.imul(h ^ (tiles.N & 0xff), 0x01000193);
  h = Math.imul(h ^ ((tiles.N >>> 8) & 0xff), 0x01000193);
  for (let k = 0; k < tiles.codes.length; k++) h = Math.imul(h ^ (tiles.codes[k] & 0xff), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

// 历史栈：{ undo: [step], redo: [step] }，step = { N, before: Uint8Array, after: Uint8Array, note: 'tiles' }，上限 50 步
export function createHistory(limit = TILE_HISTORY_LIMIT) {
  return { undo: [], redo: [], limit: Math.max(1, Math.floor(limit)) };
}

export function pushHistory(history, step) {
  if (!history || !step) return;
  history.undo.push(step);
  if (history.undo.length > history.limit) history.undo.splice(0, history.undo.length - history.limit);
  history.redo.length = 0;
}

// undoStep(history) → { N, codes: Uint8Array }（撤销后应写回的码）或 null
export function undoStep(history) {
  if (!history || !history.undo.length) return null;
  const step = history.undo.pop();
  history.redo.push(step);
  return { N: step.N, codes: new Uint8Array(step.before) };
}

// redoStep(history) → { N, codes: Uint8Array } 或 null
export function redoStep(history) {
  if (!history || !history.redo.length) return null;
  const step = history.redo.pop();
  history.undo.push(step);
  return { N: step.N, codes: new Uint8Array(step.after) };
}

// clearRedo(history)：保留可撤销的步骤，清空重做栈（切模块时用）
export function clearRedo(history) {
  if (history) history.redo.length = 0;
}

// clearHistory(history)：撤销与重做都清空（地形几何变化时用）
export function clearHistory(history) {
  if (!history) return;
  history.undo.length = 0;
  history.redo.length = 0;
}

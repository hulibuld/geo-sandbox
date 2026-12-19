// smoke-tiles.mjs —— B4 地表覆被手涂瓦片（tiles.core.js）的 Node 自测。
// 运行：node scripts/smoke-tiles.mjs   通过时最后一行输出 ALL PASS
import {
  TILE,
  TILE_HISTORY_LIMIT,
  createTiles,
  cloneTiles,
  paintTiles,
  floodTiles,
  resampleTiles,
  applyTileOverrides,
  countPainted,
  hashTiles,
  createHistory,
  pushHistory,
  undoStep,
  redoStep,
  clearRedo,
  clearHistory,
} from '../src/modules/tiles.core.js';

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
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg}：期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}`);
}

check('createTiles：版本、边长、长度与全 0 初始码', () => {
  const t = createTiles(9);
  eq(t.version, 1, 'version');
  eq(t.N, 9, 'N');
  eq(t.codes.length, 81, '长度 = N²');
  eq(t.codes.every((c) => c === 0), true, '初始全部跟随自动分类');
  eq(cloneTiles(t).codes.length, 81, 'cloneTiles 长度');
  assert(cloneTiles(t).codes !== t.codes, 'cloneTiles 是深拷贝');
});

check('paintTiles：半径 1 的方形笔刷改 9 格，越界自动裁，重涂同码 changed=0', () => {
  const t = createTiles(9);
  const changed = paintTiles(t, { i: 4, j: 4, radius: 1, code: TILE.BUILT });
  eq(changed, 9, '中心半径 1 改 9 格');
  eq(countPainted(t), 9, '已手涂格数 9');
  // 3×3 方形范围只在 i,j ∈ [3,5]
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 9; i++) {
      const want = i >= 3 && i <= 5 && j >= 3 && j <= 5 ? TILE.BUILT : TILE.AUTO;
      eq(t.codes[j * 9 + i], want, `(${i},${j}) 的码`);
    }
  }
  eq(paintTiles(t, { i: 4, j: 4, radius: 1, code: TILE.BUILT }), 0, '同码重涂不改');

  const corner = createTiles(9);
  eq(paintTiles(corner, { i: 0, j: 0, radius: 1, code: TILE.GREEN }), 4, '角上半径 1 只改 4 格');
  eq(corner.codes[0], TILE.GREEN, '角格被刷到');
  eq(corner.codes[1], TILE.GREEN, '右邻被刷到');
  eq(corner.codes[9], TILE.GREEN, '下邻被刷到');
  eq(corner.codes[10], TILE.GREEN, '斜邻被刷到');
  eq(corner.codes[2], TILE.AUTO, '范围外不动');

  eq(paintTiles(t, { i: 4, j: 4, radius: 1, code: TILE.AUTO }), 9, '橡皮（码 0）刷回 9 格');
  eq(countPainted(t), 0, '擦除后已手涂 0 格');
  eq(paintTiles(t, { i: 4, j: 4, radius: 1, code: 9 }), 0, '非法码不改');
});

check('floodTiles：4 邻同码区填充，墙外不越界；起点越界或同码返回 0', () => {
  const t = createTiles(5);
  // 用建成区在第 2 列砌一道竖墙
  for (let j = 0; j < 5; j++) t.codes[j * 5 + 2] = TILE.BUILT;
  const changed = floodTiles(t, 0, 0, TILE.WATER);
  eq(changed, 10, '左侧 2 列共 10 格被填成水体');
  for (let j = 0; j < 5; j++) {
    eq(t.codes[j * 5 + 0], TILE.WATER, `第 ${j} 行第 0 列`);
    eq(t.codes[j * 5 + 1], TILE.WATER, `第 ${j} 行第 1 列`);
    eq(t.codes[j * 5 + 2], TILE.BUILT, `第 ${j} 行第 2 列墙不动`);
    eq(t.codes[j * 5 + 3], TILE.AUTO, `第 ${j} 行第 3 列不动`);
  }
  eq(floodTiles(t, 0, 0, TILE.WATER), 0, '已经是目标码返回 0');
  eq(floodTiles(t, -1, 0, TILE.GREEN), 0, '起点越界返回 0');
  eq(floodTiles(t, 9, 9, TILE.GREEN), 0, '起点越界返回 0（大）');
  eq(floodTiles(t, 3, 0, TILE.GREEN), 10, '右侧 2 列 10 格填绿地');
});

check('applyTileOverrides：只覆盖 codes>0 的格；N 不符返回 base 副本', () => {
  const base = Uint8Array.from([1, 2, 3, 0, 1, 2, 0, 3, 1]);
  const tiles = { version: 1, N: 3, codes: Uint8Array.from([0, 0, 3, 2, 0, 0, 1, 0, 0]) };
  const out = applyTileOverrides(base, tiles);
  eq(Array.from(out).join(','), '1,2,3,2,1,2,1,3,1', '手涂格覆盖自动分类，未涂格沿用 base');
  assert(out !== base, '返回的是副本');
  eq(base[3], 0, '不改原 base');
  const wrong = applyTileOverrides(base, { version: 1, N: 5, codes: new Uint8Array(25) });
  eq(Array.from(wrong).join(','), '1,2,3,0,1,2,0,3,1', 'N 不同时禁用覆盖，原样返回 base 副本');
  assert(wrong !== base, '禁用时仍是副本');
  eq(Array.from(applyTileOverrides(base, null)).join(','), '1,2,3,0,1,2,0,3,1', 'tiles 为 null 原样返回 base 副本');
});

check('resampleTiles：9 → 5 / 9 → 17 尺寸正确、最近邻、不越界', () => {
  const src = createTiles(9);
  src.codes[0] = TILE.BUILT;
  src.codes[4 * 9 + 4] = TILE.GREEN;
  src.codes[8 * 9 + 8] = TILE.WATER;
  const to5 = resampleTiles(src, 5);
  eq(to5.N, 5, '9→5 的 N');
  eq(to5.codes.length, 25, '9→5 长度 25');
  eq(to5.codes[0], TILE.BUILT, 'dst(0,0) ← src(0,0)');
  // 精确按公式断言：srcI = floor(dstI × oldN / newN)
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 5; i++) {
      const si = Math.min(8, Math.floor((i * 9) / 5));
      const sj = Math.min(8, Math.floor((j * 9) / 5));
      eq(to5.codes[j * 5 + i], src.codes[sj * 9 + si], `9→5 (${i},${j}) 最近邻`);
    }
  }
  eq(to5.codes[4 * 5 + 4], src.codes[7 * 9 + 7], 'dst(4,4) ← src(7,7)');
  eq(to5.codes.every((c) => c >= 0 && c <= 3), true, '码值都在 0–3');

  const to17 = resampleTiles(src, 17);
  eq(to17.N, 17, '9→17 的 N');
  eq(to17.codes.length, 289, '9→17 长度 289');
  for (let j = 0; j < 17; j++) {
    for (let i = 0; i < 17; i++) {
      const si = Math.min(8, Math.floor((i * 9) / 17));
      const sj = Math.min(8, Math.floor((j * 9) / 17));
      eq(to17.codes[j * 17 + i], src.codes[sj * 9 + si], `9→17 (${i},${j}) 最近邻不越界`);
    }
  }
  eq(resampleTiles(src, 300).codes.length, 90000, '大尺寸维度正确且不越界');
  const same = resampleTiles(src, 9);
  eq(same.codes.length, 81, 'N 相同尺寸不变');
  assert(same.codes !== src.codes, 'N 相同也返回新对象');
});

check('hashTiles：稳定、对改动与 N 敏感；paint 两次 before/after 哈希不同', () => {
  const t = createTiles(9);
  const h0 = hashTiles(t);
  eq(hashTiles(t), h0, '不变时哈希稳定');
  eq(hashTiles(createTiles(9)), h0, '两个全新同尺寸 tile 哈希一致');
  const before = new Uint8Array(t.codes);
  paintTiles(t, { i: 2, j: 2, radius: 1, code: TILE.BUILT });
  assert(hashTiles(t) !== h0, '涂改后哈希变化');
  const mid = hashTiles(t);
  paintTiles(t, { i: 6, j: 6, radius: 1, code: TILE.WATER });
  assert(hashTiles(t) !== mid, '第二次涂改后哈希再变');
  assert(hashTiles({ N: 9, codes: before }) === h0, '涂改前的拷副本哈希等于初始哈希');
  assert(hashTiles(createTiles(3)) !== hashTiles(createTiles(4)), '不同 N 哈希不同');
});

check('历史栈：上限 50、undo/redo 往返、clearRedo / clearHistory', () => {
  eq(TILE_HISTORY_LIMIT, 50, '上限常量 50');
  const h = createHistory(50);
  const t = createTiles(9);
  const before = new Uint8Array(t.codes);
  paintTiles(t, { i: 4, j: 4, radius: 1, code: TILE.BUILT });
  const after = new Uint8Array(t.codes);
  pushHistory(h, { N: 9, before, after, note: 'tiles' });
  eq(h.undo.length, 1, '入栈一步');
  const u = undoStep(h);
  eq(u.N, 9, '撤销返回 N');
  eq(Array.from(u.codes).join(','), Array.from(before).join(','), '撤销写回 before');
  eq(h.redo.length, 1, 'redo 栈 1 步');
  const r = redoStep(h);
  eq(Array.from(r.codes).join(','), Array.from(after).join(','), '重做写回 after');
  eq(h.undo.length, 1, '重做后回到 undo 栈');
  pushHistory(h, { N: 9, before: after, after: new Uint8Array(81), note: 'tiles' });
  eq(h.redo.length, 0, '推新步骤清空 redo');

  // 上限 50：推 55 步只保留最近 50 步
  const big = createHistory(50);
  for (let k = 0; k < 55; k++) pushHistory(big, { N: 9, before: new Uint8Array(81).fill(k % 4), after: new Uint8Array(81), note: 'tiles' });
  eq(big.undo.length, 50, '历史步数封顶 50');
  eq(big.undo[0].before[0], 5 % 4, '最老的第 6 步成为栈底');

  clearRedo(big);
  eq(big.redo.length, 0, 'clearRedo 清空 redo');
  assert(big.undo.length === 50, 'clearRedo 保留 undo');
  clearHistory(big);
  eq(big.undo.length + big.redo.length, 0, 'clearHistory 清空全部');
  eq(undoStep(createHistory()), null, '空栈撤销返回 null');
  eq(redoStep(createHistory()), null, '空栈重做返回 null');
});

console.log(`\n${passed} 项通过，${failed} 项失败`);
if (failed) process.exit(1);
console.log('ALL PASS');

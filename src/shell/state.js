// shell/state.js —— 注册表（地形类型 / 分组 / 模块）+ 地形栅格管理。
// 只依赖 core.js，不碰 DOM、不碰 three.js。
import { WORLD, state, setState, makeGrid, touchGrid, setField, hypsometricColor, slopeColor } from '../core.js';

const terrainTypes = []; // { id, name, order, defaults, build }
const groups = []; // { id, name, order }
const modules = []; // { id, group, name, onEnter, onLeave, onState }

// 高程修正层（地形塑造）的撤销栈：每步是落笔前的修正层快照 { N, data }，最多保留 EDIT_UNDO_MAX 步
const EDIT_UNDO_MAX = 20;
const editUndo = [];

// ---------------------------------------------------------------- 注册
// registerTerrainType(def)：def = { id, name, order, defaults, build, inBar }。
// inBar 为 false 时不在顶栏地形按钮里渲染（类型仍保留在 terrain.types() 里，面板下拉要列全部）；省略即 true。
export function registerTerrainType(def) {
  if (!def || !def.id || typeof def.build !== 'function') throw new Error('registerTerrainType：需要 id 与 build');
  const i = terrainTypes.findIndex((t) => t.id === def.id);
  const entry = {
    id: def.id,
    name: def.name || def.id,
    order: def.order == null ? 100 : def.order,
    inBar: def.inBar !== false,
    defaults: def.defaults || {},
    build: def.build,
  };
  if (i >= 0) terrainTypes[i] = entry;
  else terrainTypes.push(entry);
  return entry;
}

export function registerGroup(def) {
  if (!def || !def.id) throw new Error('registerGroup：需要 id');
  const i = groups.findIndex((g) => g.id === def.id);
  const entry = { id: def.id, name: def.name || def.id, order: def.order == null ? 100 : def.order };
  if (i >= 0) groups[i] = entry;
  else groups.push(entry);
  return entry;
}

export function registerModule(def) {
  if (!def || !def.id || !def.group) throw new Error('registerModule：需要 id 与 group');
  if (!groups.some((g) => g.id === def.group)) throw new Error(`registerModule：分组 ${def.group} 尚未注册`);
  const i = modules.findIndex((m) => m.id === def.id);
  const entry = {
    id: def.id,
    group: def.group,
    name: def.name || def.id,
    onEnter: def.onEnter || (() => {}),
    onLeave: def.onLeave || (() => {}),
    onState: def.onState || (() => {}),
    onTheme: def.onTheme || null, // 可选：外观或字体大小切换后由外壳调用
    onWater: def.onWater || null, // 可选：外壳每加一次雨水后调用（降水蓄水由外壳按共享雨强驱动）
  };
  if (i >= 0) modules[i] = entry;
  else modules.push(entry);
  return entry;
}

// 延迟登记的模块（分区加载）：首屏只登记外壳与首屏模块，其余模块先登记一个占位项。
// 占位项 = { id, group, name, load }：load() 返回 Promise，解析时模块自己调 registerModule 完成登记；
// 外壳在用户首次进入对应标签页时、或首屏出图后的空闲回调里调用它。登记完成前模块不初始化。
const lazyModules = [];

export function registerLazyModule(def) {
  if (!def || !def.id || !def.group || typeof def.load !== 'function') {
    throw new Error('registerLazyModule：需要 id、group 与 load');
  }
  if (!groups.some((g) => g.id === def.group)) throw new Error(`registerLazyModule：分组 ${def.group} 尚未注册`);
  const i = lazyModules.findIndex((m) => m.id === def.id);
  const entry = { id: def.id, group: def.group, name: def.name || def.id, load: def.load };
  if (i >= 0) lazyModules[i] = entry;
  else lazyModules.push(entry);
  return entry;
}

export const registry = {
  terrainTypes,
  groups,
  modules,
  lazyModules,
  groupsSorted: () => groups.slice().sort((a, b) => a.order - b.order),
  modulesOf: (groupId) => modules.filter((m) => m.group === groupId),
  lazyOf: (groupId) => lazyModules.filter((m) => m.group === groupId),
  lazyById: (id) => lazyModules.find((m) => m.id === id) || null,
};

// ---------------------------------------------------------------- 颜色规范化
// 模块传入的颜色一律接受两种写法：'#rgb' / '#rrggbb' / 'rgb(r,g,b)' 字符串，或 [r,g,b] 数组（0–255）。
// 解析失败返回中性灰 [128,128,128]。
export function toRgb(color) {
  if (Array.isArray(color) && color.length >= 3) {
    const c = color.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0))));
    return c;
  }
  if (typeof color === 'string') {
    const s = color.trim();
    let m = /^#([0-9a-f]{3})$/i.exec(s);
    if (m) return m[1].split('').map((ch) => parseInt(ch + ch, 16));
    m = /^#([0-9a-f]{6})$/i.exec(s);
    if (m) return [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16));
    m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(s);
    if (m) return [1, 2, 3].map((k) => Math.max(0, Math.min(255, Math.round(Number(m[k]) || 0))));
  }
  return [128, 128, 128];
}

export function toCss(color) {
  return `rgb(${toRgb(color).join(',')})`;
}

// ---------------------------------------------------------------- 内置字段
// 高程图例：在 [min, max] 内取固定高程刻度，两端补极值
const ELEV_MARKS = [-300, -80, 0, 30, 150, 350, 700, 1200, 1800];
function elevationLegend(min, max) {
  const span = max - min || 1;
  const hs = [min, ...ELEV_MARKS.filter((h) => h > min && h < max), max];
  return {
    title: '高程',
    titleKey: 'legend.elevation', // 外壳按当前语言取词
    unit: 'm',
    stops: hs.map((h) => ({ t: (h - min) / span, label: `${Math.round(h)}`, color: hypsometricColor(h) })),
  };
}

const SLOPE_MARKS = [0, 10, 20, 30, 40, 50];
function slopeLegend(max) {
  const top = Math.max(max, 1);
  const ds = [...SLOPE_MARKS.filter((d) => d < top), top];
  return {
    title: '坡度',
    titleKey: 'legend.slope', // 外壳按当前语言取词
    unit: '°',
    stops: ds.map((d) => ({ t: d / top, label: `${Math.round(d)}`, color: slopeColor(d) })),
  };
}

// 每次重建栅格后重装两个内置字段：'elevation'（高程分层设色）与 'slope'（坡度着色）。
// 两者都按绝对量设色（米 / 度），不随当前地形极值拉伸，色标与图例一致。
function installBuiltinFields(grid) {
  setField('elevation', {
    data: grid.data,
    min: grid.min,
    max: grid.max,
    color: (v, t, out) => hypsometricColor(v, out),
    legend: elevationLegend(grid.min, grid.max),
  });
  const slope = grid.slopeField();
  let smax = 0;
  for (let k = 0; k < slope.length; k++) if (slope[k] > smax) smax = slope[k];
  setField('slope', {
    data: slope,
    min: 0,
    max: Math.max(smax, 1),
    color: (v, t, out) => slopeColor(v, out),
    legend: slopeLegend(smax),
  });
}

// ---------------------------------------------------------------- 地形几何签名与高程修正层
// 几何签名：地形类型与全部几何参数。参数一变，旧的高程修正层与撤销栈就不再适用。
// 这是全工程唯一的一份几何签名：侵蚀层（累计下切量）与高程修正层（地形塑造）都以它为准；
// 外壳与地形实验室模块都经 terrain.geometryKey 调用，state.js 内部直接调用。
export function geometryKey() {
  const tn = state.terrain;
  return [tn.type, tn.seed, tn.heightScale, tn.detail, tn.duneKind, tn.windDeg, tn.duneA, tn.duneShow].join('|');
}

// 高程修正层按节点位置双线性取修正量：交互期间栅格边长被降过，与修正层尺寸对不上时用。
function sampleEdit(edit, x, y) {
  const N = edit.N;
  const data = edit.data;
  const step = 2 / (N - 1);
  let fx = (x + WORLD.HALF) / step;
  let fy = (y + WORLD.HALF) / step;
  if (fx < 0) fx = 0;
  else if (fx > N - 1) fx = N - 1;
  if (fy < 0) fy = 0;
  else if (fy > N - 1) fy = N - 1;
  let i0 = Math.floor(fx);
  let j0 = Math.floor(fy);
  if (i0 > N - 2) i0 = N - 2;
  if (j0 > N - 2) j0 = N - 2;
  const tx = fx - i0;
  const ty = fy - j0;
  const r0 = j0 * N + i0;
  const r1 = r0 + N;
  const a = data[r0] + (data[r0 + 1] - data[r0]) * tx;
  const b = data[r1] + (data[r1 + 1] - data[r1]) * tx;
  return a + (b - a) * ty;
}

// 高程修正层（地形塑造）：栅格生成后直接加到 grid.data，再按改写后的数据重算 min/max。
// 修正层的几何签名与当前地形对不上（切换地貌、随机再造、拖几何滑块）时不叠加。
function applyEditLayer(grid) {
  const edit = state.terrain.edit;
  if (!edit || !edit.data || !(edit.N > 1) || edit.key !== geometryKey()) return grid;
  const N = grid.N;
  const data = grid.data;
  if (edit.N === N) {
    for (let k = 0; k < data.length; k++) data[k] += edit.data[k];
  } else {
    const step = 2 / (N - 1);
    for (let j = 0; j < N; j++) {
      const y = -WORLD.HALF + j * step;
      for (let i = 0; i < N; i++) data[j * N + i] += sampleEdit(edit, -WORLD.HALF + i * step, y);
    }
  }
  return touchGrid(grid);
}

// ---------------------------------------------------------------- 地形
let currentGrid = null;
let currentSpec = null;
let gridVersion = 0;
let morphing = false; // 地形过渡动画进行中（外壳逐帧把旧栅格高程插值到新栅格）
let morphBlocksSwitch = true; // 这段过渡期间是否不响应新的地貌切换：换地貌的过渡才拦，随机再造的短过渡不拦
let interactionN = 0; // 交互期间（滑块拖动）重建用的栅格边长；0 = 按规格的全分辨率

// 约定：state.terrain 里除 ve / wire / coloring 之外的任何键变化都算几何参数变化，外壳据此重建栅格。
export const terrain = {
  // 已注册地形类型，按 order 升序
  types() {
    return terrainTypes.slice().sort((a, b) => a.order - b.order);
  },
  // 当前地形类型（state.terrain.type 对应的注册项）
  current() {
    return terrainTypes.find((t) => t.id === state.terrain.type) || null;
  },
  // 当前高度栅格；尚未重建时为 null
  grid() {
    return currentGrid;
  },
  // 最近一次 build 返回的规格（heightAt / N / smooth / waterLevel 等），供外壳读初始水域
  spec() {
    return currentSpec;
  },
  // 栅格版本号，每次重建 +1（供缓存失效判断）
  version() {
    return gridVersion;
  },
  // 按当前 state.terrain 重建栅格并重装内置字段。返回新栅格；类型未注册时返回 null。
  // 栅格生成后叠上高程修正层（地形塑造）：最终高程 = 生成高程 + 修正层。
  rebuild() {
    const def = terrain.current();
    if (!def) return null;
    const spec = def.build(state.terrain);
    currentSpec = spec;
    const full = spec.N || WORLD.N_DEFAULT;
    currentGrid = applyEditLayer(
      makeGrid({
        heightAt: spec.heightAt,
        N: interactionN ? Math.min(full, interactionN) : full,
        smooth: !!spec.smooth,
      }),
    );
    gridVersion++;
    installBuiltinFields(currentGrid);
    return currentGrid;
  },
  // 交互期间按给定的边长重建栅格（滑块拖动时降栅格边长，停手后传 0 回到规格边长）
  setInteractionN(n) {
    interactionN = Number.isFinite(n) && n > 1 ? Math.floor(n) : 0;
  },
  // 栅格数据被就地改写后调用（如垮塌动态逐步改高程）：不重新生成栅格，
  // 只换一个新栅格对象——共享同一块数据、min/max 重算、坡度缓存清空、版本号 +1、内置场重装。
  // 版本号与对象身份都变了，按版本或按对象缓存的模块（地形河网、泥石流沟道场、叠加层等高线）随之失效。
  touch() {
    if (!currentGrid) return null;
    currentGrid = touchGrid(currentGrid);
    gridVersion++;
    installBuiltinFields(currentGrid);
    return currentGrid;
  },
  // 切换地形类型：写入 state.terrain.type 并套用该类型默认值；栅格由外壳的状态监听统一重建。
  // 换地貌的过渡动画进行中不响应新的切换（返回 false），等过渡结束再切；随机再造这类短过渡期间照常响应。
  // 类型真的变了才清空高程修正层与撤销栈（点同一个地貌按钮不算切换）。
  setType(id) {
    const def = terrainTypes.find((t) => t.id === id);
    if (!def) return false;
    if (morphing && morphBlocksSwitch) return false;
    if (state.terrain.type !== id) terrain.clearEdit();
    setState({ terrain: { ...def.defaults, type: id } });
    return true;
  },
  // 外壳在地形过渡动画开始 / 结束时调用；blocksSwitch 为 false 时这段过渡不拦地貌切换
  setMorphing(on, blocksSwitch = true) {
    morphing = !!on;
    morphBlocksSwitch = !!blocksSwitch;
  },
  isMorphing() {
    return morphing;
  },
  // 随机换种子
  randomSeed() {
    setState({ terrain: { seed: 1 + Math.floor(Math.random() * 999999) } });
    return state.terrain.seed;
  },

  // ------------------------------------------------------------ 高程修正层（地形塑造）
  // 地形几何签名：几何参数一变，旧修正层不再适用
  geometryKey,
  // 当前高程修正层 { version, key, N, data: Float32Array(N*N) }；没有时为 null
  edit() {
    return state.terrain.edit || null;
  },
  // 清空高程修正层与撤销栈（切换地貌、几何参数变化、重置编辑时用）
  clearEdit() {
    state.terrain.edit = null;
    editUndo.length = 0;
  },
  // 有没有会被几何变化（随机再造、切换地貌、拖几何滑块）毁掉的塑造改动：
  // 撤销栈里还有步骤，或修正层里还有非零改动。外壳据此决定「随机再造」要不要二次确认。
  hasShapingWork() {
    if (editUndo.length) return true;
    const data = state.terrain.edit && state.terrain.edit.data;
    if (!data) return false;
    for (let k = 0; k < data.length; k++) if (data[k] !== 0) return true;
    return false;
  },
  // 撤销栈：每步是落笔前的修正层快照 { N, data }
  undoCount() {
    return editUndo.length;
  },
  pushUndo(snapshot) {
    editUndo.push(snapshot);
    if (editUndo.length > EDIT_UNDO_MAX) editUndo.shift();
  },
  popUndo() {
    return editUndo.pop() || null;
  },
};

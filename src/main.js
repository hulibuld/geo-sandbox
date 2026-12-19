// main.js —— 启动入口：登记地形类型、分组、模块，装配外壳。
// 分区加载：首屏只登记外壳与地形实验室；其余五个模块各打成一段内联文本块（<script type="text/plain" data-chunk="id">），
// 首屏出图后的空闲回调或用户首次进入对应标签页时再取出文本执行，登记完成前不初始化。
// 模块作者不改本文件：每个模块在 src/modules/<id>.js 里导出自己的登记函数，由这里统一调用。
import { registerGroup, registerLazyModule, registry } from './shell/state.js';
import * as core from './core.js';
import * as fosCore from './modules/fos.core.js';
import * as weatherCore from './modules/weather.core.js';
import * as heatCore from './modules/heat.core.js';
import * as terrainCore from './modules/terrain.core.js';

// ---------------------------------------------------------------- 分块之间的共用实例
// core、外壳与四个纯计算内核只在第一块里打包一次；后续分块（各自一个内联文本块）通过这个全局对象引用同一份实例，
// 它们对 '../core.js'、'../shell/index.js' 与 './xxx.core.js' 的 import 在构建时被换成读这里。
globalThis.__geoShared = {
  core,
  'fos.core': fosCore,
  'weather.core': weatherCore,
  'heat.core': heatCore,
  'terrain.core': terrainCore,
};
// 后续分块的状态：fn[id] 是分块执行时写进来的登记函数，executed 是已执行的分块 id（按执行顺序）。
globalThis.__geoChunks = { fn: {}, executed: [] };

// ---------------------------------------------------------------- 分组（主 tab）
registerGroup({ id: 'terrain', name: '地形实验室', order: 0 });
registerGroup({ id: 'hazard', name: '地灾模拟', order: 1 });
registerGroup({ id: 'weather', name: '气象沙盘', order: 2 });
registerGroup({ id: 'heat', name: '城市热岛', order: 3 });

// ---------------------------------------------------------------- 启动日志（调试句柄）
// 每一步记下 performance.now()、当时已登记的模块 id 与已执行的分块 id，
// 验收时用它证明「首屏出图时其余模块尚未初始化、其余分块尚未执行」。
// 浏览器自己的 paint 计时也一并记进来（不支持就跳过）。
const bootLog = [];
function note(step, extra) {
  const entry = {
    t: Math.round(performance.now()),
    step,
    modules: registry.modules.map((m) => m.id),
    chunks: globalThis.__geoChunks.executed.slice(),
  };
  if (extra) Object.assign(entry, extra);
  bootLog.push(entry);
}
note('bundle');
try {
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) note(`paint:${e.name}`, { paintT: Math.round(e.startTime) });
  }).observe({ type: 'paint', buffered: true });
} catch (e) {
  // 不支持 paint 计时就不记
}

// ---------------------------------------------------------------- 执行一个后续分块
// 取出页面里内联的文本块，用新建的 script 元素执行：内联脚本在插入文档时同步执行，不发起任何网络请求。
// 执行完把文本块元素标成已执行（data-executed），验收时用它与 executed 一起证明首屏出图时其余分块尚未执行。
function runChunk(id) {
  const box = globalThis.__geoChunks;
  if (!box.fn[id]) {
    const holder = document.querySelector(`script[data-chunk="${id}"]`);
    if (!holder) throw new Error(`页面里没有分块 ${id}`);
    const el = document.createElement('script');
    el.textContent = holder.textContent;
    document.head.appendChild(el);
    el.remove();
    if (typeof box.fn[id] !== 'function') throw new Error(`分块 ${id} 执行后没有登记函数`);
    holder.setAttribute('data-executed', '1');
    box.executed.push(id);
    note(`chunk:${id}`);
  }
  return box.fn[id];
}

// ---------------------------------------------------------------- 延迟登记的模块
// 名称与模块自己登记的名字一致，登记前后子 tab 的文字不变。
registerLazyModule({
  id: 'fos',
  group: 'hazard',
  name: '边坡稳定（滑坡与垮塌）',
  load: () => {
    runChunk('fos')();
    note('register:fos');
  },
});
registerLazyModule({
  id: 'rainlab',
  group: 'hazard',
  name: '降雨阈值实验室',
  load: () => {
    runChunk('rainlab')();
    note('register:rainlab');
  },
});
registerLazyModule({
  id: 'debris',
  group: 'hazard',
  name: '泥石流起动',
  load: () => {
    runChunk('debris')();
    note('register:debris');
  },
});
registerLazyModule({
  id: 'flow',
  group: 'hazard',
  name: '坡面水流（演示）',
  load: () => {
    runChunk('flow')();
    note('register:flow');
  },
});
registerLazyModule({
  id: 'weather',
  group: 'weather',
  name: '气象沙盘',
  load: () => {
    runChunk('weather')();
    note('register:weather');
  },
});
registerLazyModule({
  id: 'heat',
  group: 'heat',
  name: '城市热岛',
  load: () => {
    runChunk('heat')();
    note('register:heat');
  },
});

// ---------------------------------------------------------------- 装配并启动
// 14 个地形类型（7 种地貌 + 7 个部位预设）由 src/modules/terrain.js 登记。
// 先让外壳骨架（顶栏、面板框架）出图，再装配外壳与首屏模块：
// rAF 回调之后的下一个任务里才真正装配，浏览器在此之前先把静态骨架画出来。
let started = false;
function start() {
  if (started) return;
  started = true;
  note('after-first-paint');
  Promise.all([import('./shell/index.js'), import('./modules/terrain.js')]).then(([shell, terrainMod]) => {
    globalThis.__geoShared.shell = shell; // 后续分块通过它调外壳的登记入口
    terrainMod.registerTerrainModule();
    note('register:terrain-lab');
    shell.mountShell(document.getElementById('app'));
    window.__sandbox.bootLog = bootLog;
    // 外壳自己的首帧渲染完再记一条：这一条就是「首屏出图」
    requestAnimationFrame(() =>
      note('first-frame', {
        // 首屏出图这一刻，页面里已经执行过的文本块 id（应为空）
        executedHolders: Array.from(document.querySelectorAll('script[data-chunk][data-executed]')).map((s) => s.dataset.chunk),
      }),
    );
  });
}

if (typeof requestAnimationFrame === 'function') {
  requestAnimationFrame(() => setTimeout(start, 0));
  setTimeout(start, 300); // 兜底：标签页在后台时 rAF 不触发
} else {
  setTimeout(start, 0);
}

# 交互式地质灾害沙盘

全屏 3D 地质灾害科普沙盘：在真实地形上放置防灾工程、调节暴雨强度，观察滑坡垮塌、泥石流演进与村落受损的变化。支持简体中文、繁体中文、英文三语切换，可构建为单文件离线网页。V3.5 在 V3 重构基础上完成交互硬伤修复、3D 画面质感与紧凑悬浮 UI 精修。

- 在线体验（TRAE 站点）：https://37pjv490731lba79btu.traesite.cn/
- 在线体验（GitHub Pages 镜像）：https://hulibuld.github.io/geo-sandbox/
- 开源仓库：https://github.com/hulibuld/geo-sandbox
- 社区帖：https://forum.trae.cn/t/topic/613432

## 快速开始

```bash
npm install
npm run dev            # 本地开发预览
npm test               # Vitest：guardrails / physics / intervention
npm run build          # 标准构建，产物在 dist/
npm run build:single   # 单文件离线构建，dist/index.html 内联全部资源
```

## 三个核心剧本

| 剧本 | 地貌与种子 | 默认雨强 | 预算 | 民居 | 目标受损率 |
| --- | --- | --- | --- | --- | --- |
| 浙江丘陵 · 滑坡 | terrace，seed 202601，N=257 | 85 mm/d | 100 | 12 栋（坡脚缓坡） | ≤ 15% |
| 西南峡谷 · 泥石流 | alpine，seed 202602，N=129 | 90 mm/d | 120 | 14 栋（沟口冲积扇） | ≤ 15% |
| 自由沙盘 | alpine 默认，可切 karst / volcano，N=129 | 50 mm/d | 无限 | 10 栋 | 不设目标 |

## 操作

- 底部笔刷：植树护坡（1 分/格）、截水排洪沟（2 分/格）、坡脚挡土墙（4 分/格）、村落搬迁（3 分/栋）。选好笔刷后左键在地形上点击或拖动涂抹；右键拖动旋转镜头、滚轮缩放随时可用，不误涂；一次按住拖动只记 1 步撤销。
- 雨强滑块：10–100 mm/d。开始暴雨考验后，逐帧推进 FoS 垮塌、泥石流演进、挡墙截留与村落受损；顶部显示剩余秒数与进度光条，预算耗尽等提示 2.6 秒后自动消隐。
- 撤销（最近 10 步）、重置场景、开始/暂停。
- 右上角两个常驻按钮：三语循环切换胶囊（简 / 繁 / EN）与「专业视图与公式」抽屉开关。抽屉展开后提供图层切换（真实质感 / 安全系数 FoS / 汇流积水，切换即时刷新）、自由沙盘地貌切换、6 项关键读数、模型公式与文献出处。
- 暴雨结束弹出灾情复盘：保全民居、受损民居、滑坡与泥石流方量、目标是否达标、成因结论。

## 目录结构

```text
src/
  core/
    physics/          冻结物理内核（SHA-256 锁定，只读）
    citations.js      文献登记表（13 条，URL 主机白名单）
    scenarios.js      剧本配置、自由沙盘地貌、确定性村落选址
    intervention.js   四种防灾工程与冻结内核的耦合适配
    simulation.js     统一仿真调度与读数
  store/
    sandboxStore.js   单一状态源（发布-订阅）
  scene/
    SceneManager.js   Three.js 渲染循环、相机、笔刷交互与镜头震动
    Atmosphere.js     渐变天空球、指数雾、暴雨平滑过渡与镜头飞越
    TerrainMesh.js    按 grid.N 动态构建地形网格、拾取与阴影接收层
    terrainShader.js  程序化 GLSL 地形着色器（三视图模式 + 暴雨光照 + 雾 + 岩层裙边）
    PropsLayer.js     InstancedMesh：松树、民居、挡土墙（弹性生长与受损动效）
    BrushPreview.js   贴合法线的呼吸笔刷光圈
    HazardOverlay.js  倾斜雨丝、泥石流流舌与飞溅泥点
  audio/
    rainSound.js      本地雨声循环与音量联动
  i18n/
    dict.js           三语扁平词典（≤65 个 key）
    index.js          当前语言、循环切换、插值取词
  ui/
    TopHud.jsx        剧本切换、预算条、民居完好数、目标
    BottomDock.jsx    笔刷、雨强滑块、撤销/开始暂停/重置
    ProDrawer.jsx     图层、地貌、读数、文献、三语切换
    ResultModal.jsx   灾情复盘弹窗
  styles/app.css
tests/
  guardrails.test.js  冻结指纹、文献白名单、无外链、三语对齐、行数上限
  physics.test.js     FoS / D8 / 颗粒流 / 泥石流黄金回归
  intervention.test.js 四类工程因果与硬断言
```

## 冻结物理内核

`src/core/physics/` 下 7 个文件与 `src/core/citations.js` 共 8 个文件由 `tests/guardrails.test.js` 做 SHA-256 指纹锁定，任何改动都会让门禁失败：

- `core.js`：世界尺度、栅格、D8 汇流、噪声
- `water.js`：入渗与产流
- `terrain.core.js`：地貌生成（alpine / karst / volcano / terrace 等）
- `fos.core.js`：无限边坡 FoS、孔隙水压比、根系黏聚力
- `fos.dynamics.js`：坡面颗粒流（gate 控制失稳源区）
- `debris.core.js`：沟道汇流、泥石流起动与一维演进
- `weather.core.js`：降雨与气象场

降雨口径统一为 mm/d、量程 10–100；`poreRatio(rain) = rain / 100`。

## 防灾工程耦合口径（均为演示设定）

- 植树：`veg[k]=1`，以 `cr = rootCohesion(1.0)` 与 `cr = 0` 两种工况分别调用 `computeFoS`，按格拼接有效 FoS 与失稳掩码，并把有效失稳掩码作为 `gate` 传入 `stepDynamics`。
- 截水沟：工作栅格该格下切 3.5 m；周边 2 格 `drained[k]=1`，按 `rain × 0.75` 的四种组合拼接 FoS，并将 `dyn.m[k]` 设为 `poreRatio(rain × 0.75)`。
- 挡土墙：工作栅格抬升 2.0 m；每格容量 4.0 m 等效厚度。每步 `stepDynamics` 后拦截挡墙格与紧邻下坡格的堆积增量并扣减容量，耗尽后漫顶；`stepFlow` 前缘抵达有容量的挡墙格时钳制前缘并按本步通量扣减容量。
- 搬迁：点击半径 4 格内的民居标记 `evacuated`，按 3 分/栋计费，不计入受损。

## V3.5 交互与画面精修（M7–M9）

- M7：图层切换（真实质感 / FoS / 汇流）即时刷新；笔刷与镜头解耦（左键涂抹、右键旋转、滚轮缩放，单指触摸涂抹、双指缩放旋转）；单笔 Stroke 撤销；暴雨循环仅在物理 tick 或状态变化时通知 UI；预算提示等 2.6 秒自动消隐；笔刷光圈贴合坡面法线并带呼吸脉冲。
- M8：渐变天空球 + 指数雾，暴雨 1.2 秒阻尼过渡（天空、地形光照、雾色与浓度同步变暗）；1024 软阴影；地形着色器新增岩层底座裙边、等高线暗纹、坡脚 AO、湿润高光与流动泥浆；倾斜雨丝随雨强调节疏密与速度；泥石流改为沿沟道贴地的多段流舌 + 飞溅泥点；松树、民居比例修正并按确定性哈希赋予多色与微偏转角；种树/修墙弹性生长，房屋受损倾倒抖动、闪色并触发轻微镜头震动。
- M9：桌面端底部 Dock 压缩为单行悬浮条（1280×720 下 960×55，移动端自动回退两行）；顶部显示暴雨剩余秒数与 3px 进度光条，民居完好数下降时徽章红色脉冲；抽屉、复盘弹窗、提示条与按钮按压加入克制动效；主界面仍为 12 个按钮 + 1 个滑块，三语 key 仍为 62 个，无新增依赖。

## 自动门禁

`npm test` 依次运行三组 Vitest 测试，全过且耗时约 2–3 秒：

1. `guardrails.test.js`：8 个冻结文件 SHA-256 指纹；文献三要素与 23 个学术主机白名单；`citations.js` 之外不得出现硬编码外部链接；三语词典 key 完全对齐、无空值、无 HTML、≤65 个 key；`dict.js` ≤200 行、`index.js` ≤50 行；`src/` 非冻结区 `.js/.jsx/.css` 单文件 ≤350 行。
2. `physics.test.js`：地貌分辨率、FoS 黄金值、颗粒流方量守恒、D8 不变量、泥石流起动与流动黄金值。
3. `intervention.test.js`：85 mm/d 零干预受损 2 栋；施加植树 + 截水沟 + 挡土墙后受损 0 栋且严格小于零干预；四类工程各自的因果断言；撤销快照与自由沙盘地貌切换。

## 如何新增地貌或剧本

- 新增地貌：在 `src/core/physics/terrain.core.js` 的 `LANDFORMS` 与 `buildTerrain` 中增加生成器（该文件已冻结，需同步更新 `tests/guardrails.test.js` 中的 SHA-256 指纹与 `tests/physics.test.js` 的黄金值）。
- 新增剧本：在 `src/core/scenarios.js` 的 `SCENARIOS` 中增加配置（地貌、种子、默认雨强、预算、村落规格、目标受损率、是否启用泥石流、结论文案 key），并在 `src/i18n/dict.js` 三语词典中补齐对应文案。

## 三语维护

界面文案只从 `src/i18n/dict.js` 读取，通过 `t(key, vars)` 插值。新增文案必须同时补齐 `zh-CN`、`zh-TW`、`en` 三个语言块，否则 `guardrails` 测试失败。右上角常驻三语切换胶囊点击按 简 → 繁 → EN 循环，并写入本地存储。

## 开发会话（Session ID）

早期版本（V1 / V2）：

```text
6b1a73612c54986bcb1b466a
6b240190f85535206979ceb8
6b25165b08241dc0f8fbdc68
```

V3 重构：

```text
2257778399777275:7a99ab0bc2034a18ad1bd29d404284d6_6b27839c450d8dfe868bf1c8.6b278a59450d8dfe868bf8c6.6b278a59450d8dfe868bf8c5:TraeWork CN.3.4.38.no_sid.no_ppe.T(2026/12/20 16:57:13)
2257778399777275:35ab1720a6f74a188d31b94dacfa5c4e_6b264153e4fc37d859093fae.6b265161e4fc37d85909453b.6b265161e4fc37d85909453a:TraeWork CN.3.4.38.no_sid.no_ppe.T(2026/12/19 18:41:54)
2257778399777275:17871fd010614cf08a462802ae1dfd67_6b263b99e4fc37d859093ca2.6b264120e4fc37d859093f9e.6b264120e4fc37d859093f9d:TraeWork CN.3.4.38.no_sid.no_ppe.T(2026/12/19 17:32:32)
```

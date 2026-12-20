# 交互式地质灾害沙盘

全屏 3D 地质灾害科普与教学沙盘：在真实地形上放置防灾工程、调节暴雨强度，观察滑坡垮塌、泥石流演进与村落受损的变化。支持简体中文、繁体中文、英文三语切换，可构建为单文件离线网页。V4 采用测绘仪器美学（黑白双主题、矩形立体按键）与「防灾推演 / 地理实验室」双模式，补齐 6 视图着色器、真等高线、A–B 剖面、指北针比例尺、昼夜光照、气象风场、物理判据看板与实验评估报告。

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

## 双模式与三个核心剧本

- **防灾推演（默认首屏）**：进入浙江丘陵（垂直夸大 2.2×）或西南峡谷（1.0×）挑战；右侧测绘工作台里的只读观测仪器（6 视图、线框/透视、真等高线、A–B 剖面、太阳时刻、判据看板、指北针与比例尺）全程开放。
- **地理实验室**：顶栏一键切换，解锁全部 7 种地貌预设 + 随机种子、4 种捏山笔刷 + 4 种防灾笔刷、土质/土厚/基底植被/VE 微调与气象风场/焚风模拟。

| 剧本 | 地貌与种子 | 默认雨强 | 预算 | 民居 | 目标受损率 |
| --- | --- | --- | --- | --- | --- |
| 浙江丘陵 · 滑坡 | terrace，seed 202601，N=257，VE 2.2× | 85 mm/d | 100 | 12 栋（坡脚缓坡） | ≤ 15% |
| 西南峡谷 · 泥石流 | alpine，seed 202602，N=129，VE 1.0× | 90 mm/d | 120 | 14 栋（沟口冲积扇） | ≤ 15% |
| 自由沙盘 | 7 地貌任选 + 随机种子，独立默认 VE | 50 mm/d | 无限 | 10 栋 | 不设目标 |

7 种地貌与默认垂直夸大：alpine 1.0、karst 1.35、volcano 1.0（默认种子 202606，无侧锥）、coast 2.0、plain 4.5、terrace 2.2、dune 3.5。高度换算固定为 `HEIGHT_SCALE = 2.5 / 2000`，只乘 `ve`。

## 操作

- **视角操作**：未选笔刷时左键 / 单指拖动平移，右键 / 双指拖动旋转（双指同时可捏合缩放），滚轮缩放；选中笔刷后左键 / 单指拖动涂抹，右键 / 双指拖动旋转。比例尺按相机到视点距离与视场角计算，纯旋转与平移时保持不变。
- **底部笔刷**：植树护坡（1 分/格，最小网格间距 `max(2, round(N/48))`，林冠半径 `R = max(1, round(N/85))`）、截水排洪沟（2 分/格，中心下切 8 m、4 邻格下切 4 m 的 3 格宽梯形明渠）、坡脚挡土墙（4 分/格）、村落搬迁（3 分/栋，原址隐藏房屋并立翠绿测绘标旗）。单笔撤销最多 20 步。
- **地理实验室**：抬升/降低/抹平/挖沟四种捏山笔刷（3 档半径、独立高程修正层）；土质（砂/壤/黏）、土厚、基底植被、垂直夸大、风向/风速/海平面气温滑块。
- **测绘工作台（右侧三页签）**：
  - 视图：真实质感 / 安全系数 FoS / 汇流积水 / 高程分层 / 坡度分级 / 气象风场 6 视图；线框、线框透视、真等高线、风场箭头、A–B 剖面开关；太阳时刻 05:00–20:00。
  - 地质与气象：实验室参数微调、迎风/背风平均降水与最大焚风增温读数。
  - 判据与数据：FoS 分级与民居受损阈值、泥石流四要素状态灯（非泥石流剧本显示「不适用」）、6 项关键读数、文献出处。
- **指北针与比例尺**：左下角 SVG 指北针随相机旋转，动态 km 比例尺随缩放更新。
- **民居悬停**：指针指向民居显示 `民居 #n · 淤积 d m > 0.30 m`。
- **灾情复盘**：S/A/B/C 评级、零干预基线对照、受损民居淤积明细、4 枚野外勘察勋章与一键导出 `.md` 实验报告。

## 目录结构

```text
src/
  core/
    physics/          冻结物理内核（SHA-256 锁定，只读）
    citations.js      文献登记表（13 条，URL 主机白名单）
    scenarios.js      剧本配置、7 地貌默认种子与 VE、确定性村落选址
    sculpt.js         自由捏山：4 笔刷 × 3 档半径的独立高程修正层
    intervention.js   四种防灾工程与冻结内核的耦合适配、泥石流逐格供源
    simulation.js     统一仿真调度、暂停续跑与读数
    assessment.js     判据诊断、零干预基线缓存、评级、勋章与 .md 报告
  store/
    sandboxStore.js   单一状态源、撤销栈与主循环挂接
    geoActions.js     主题三态、双模式、主循环与实验室/剖面/判据 action
  scene/
    SceneManager.js   Three.js 渲染循环、相机、太阳光照、笔刷交互与指北针读数
    SceneLayers.js    6 视图 overlay、地形属性刷写、Bresenham 连续画沟与民居悬停
    GeoOverlays.js    真等高线（首曲线/计曲线）、3D A–B 剖面、36 个风场箭头
    Atmosphere.js     渐变天空球、指数雾、暴雨过渡、黑白主题天光与太阳轨迹
    TerrainMesh.js    动态地形网格、固定高度公式、渲染层双三次细分与平滑、线框/线框透视
    terrainShader.js  6 视图程序化 GLSL 着色器（凹凸法线/明渠/FoS 等值线）
    PropsLayer.js     InstancedMesh：松树、民居、挡土墙、搬迁标旗与动效
    BrushPreview.js   贴合法线的呼吸笔刷光圈
    HazardOverlay.js  倾斜雨丝、泥石流流舌与飞溅泥点
  audio/
    rainSound.js      本地雨声循环与音量联动
  i18n/
    zh-CN.js / zh-TW.js / en.js  三语扁平词典（共 160 key）
    dict.js           重导出 { DICT, LOCALES }
    index.js          当前语言、循环切换、插值取词
  ui/
    TopHud.jsx        双模式、剧本/地貌与随机种子、完好/已撤/受损、勋章计数
    BottomDock.jsx    捏山与防灾笔刷、半径档位、雨强滑块、撤销/开始暂停/重置
    ProDrawer.jsx     三语切换胶囊与工作台开关
    DrawerTabs.jsx    视图 / 地质与气象 / 判据与数据三页签
    ProfilePanel.jsx  Canvas 2D 剖面图与点击重设 A/B
    CartoOverlay.jsx  SVG 指北针与动态比例尺
    ResultModal.jsx   评估报告：评级、基线、民居明细、勋章、导出
  styles/
    tokens.css        黑白双主题设计令牌
    panels.css        仪器面板、工作台、剖面、报告、指北针样式
    app.css           机械立体按键、顶栏、底部 Dock 与响应式断点
tests/
  guardrails.test.js  冻结指纹、文献白名单、三语对齐、CSS 红线、行数上限
  physics.test.js     FoS / D8 / 颗粒流 / 泥石流黄金回归与 V4 修复断言
  intervention.test.js 四类工程因果、间距/林冠/明渠与捏山断言
```

## 冻结物理内核

`src/core/physics/` 下 7 个文件与 `src/core/citations.js` 共 8 个文件由 `tests/guardrails.test.js` 做 SHA-256 指纹锁定，任何改动都会让门禁失败：

- `core.js`：世界尺度、栅格、D8 汇流、等高线、剖面采样、噪声
- `water.js`：入渗与产流
- `terrain.core.js`：地貌生成（alpine / karst / volcano / terrace 等）
- `fos.core.js`：无限边坡 FoS、孔隙水压比、根系黏聚力
- `fos.dynamics.js`：坡面颗粒流（gate 控制失稳源区）
- `debris.core.js`：沟道汇流、泥石流起动与一维演进
- `weather.core.js`：降雨与气象场、焚风与温度场

降雨口径统一为 mm/d、量程 10–100；`poreRatio(rain) = rain / 100`。

## 防灾工程与实验室口径（均为演示设定）

- 植树：单次落笔扣 1 分，在 `int.treeCenter[k]` 放 1 棵松树，并在林冠半径 `R = max(1, round(N/85))` 圆盘内置 `int.veg=1`；有效 FoS 按裸地/林地逐格拼接。
- 截水沟：中心格下切 8.0 m、4 邻格下切 4.0 m；周边 2 格 `drained[k]=1`，按 `rain × 0.75` 的四种组合拼接 FoS。
- 挡土墙：工作栅格抬升 2.0 m；每格容量 4.0 m 等效厚度，拦截坡面流与泥石流前缘，耗尽后漫顶。
- 搬迁：点击半径 4 格内民居计 3 分/栋，原址隐藏房屋并显示浅灰虚框地基 + 翠绿安全标旗。
- 泥石流供源：`sim.physics.slide` 逐格失稳掩膜面积 / 物源区面积，精准植树可真实削减供源。
- 捏山：独立 `sculptDelta` 叠加基准栅格；抬升 +18 m、降低 −18 m、抹平 3×3 均值、挖沟 −26 m，3 档半径按 `N/129` 缩放。
- 基线：按剧本/地貌/种子/雨强/土质/土厚/基底植被缓存，在后台 `setTimeout(0)` 离屏运行一次零干预推演。
- 渲染平滑：物理栅格保持原值；渲染层对 129 栅格做 2 倍双三次细分，并做 8 遍可分离二项平滑后生成网格与法线，明渠格保留物理下切高度，地物与泥石流贴图层随渲染高度贴合。

## 自动门禁

`npm test` 依次运行三组 Vitest 测试：

1. `guardrails.test.js`：8 个冻结文件 SHA-256 指纹；文献三要素与学术主机白名单；`citations.js` 之外不得出现硬编码外部链接；三语词典 key 完全对齐、无空值、无 HTML、≤180 个 key（当前 160）；三语文件 ≤260 行、`dict.js` ≤40 行、`index.js` ≤50 行；CSS 禁止 `backdrop-filter` 且圆角 ≤3px；`terrainShader.js` ≤250 行；非冻结区单文件 ≤350 行。
2. `physics.test.js`：地貌分辨率、FoS 黄金值、颗粒流方量守恒、D8 不变量、泥石流起动与流动黄金值，以及暂停续跑、土质切换、火山无侧锥与逐格植树减源。
3. `intervention.test.js`：85 mm/d 零干预受损 2 栋；施加植树 + 截水沟 + 挡土墙后受损 0 栋且严格小于零干预；四类工程因果断言、植树间距与林冠、3 格宽明渠、捏山修正层与自由沙盘地貌切换。

## 如何新增地貌或剧本

- 新增地貌：在 `src/core/physics/terrain.core.js` 的 `LANDFORMS` 与 `buildTerrain` 中增加生成器（该文件已冻结，需同步更新 `tests/guardrails.test.js` 中的 SHA-256 指纹与 `tests/physics.test.js` 的黄金值）。
- 新增剧本：在 `src/core/scenarios.js` 的 `SCENARIOS` 中增加配置（地貌、种子、默认雨强、预算、村落规格、目标受损率、是否启用泥石流、结论文案 key），并在 `src/i18n/zh-CN.js`、`src/i18n/zh-TW.js`、`src/i18n/en.js` 三语词典中补齐对应文案。

## 三语维护

界面文案只从 `src/i18n/index.js` 的 `t(key, vars)` 读取，三份语言文件必须保持 key 完全一致。新增文案必须同时补齐 `zh-CN`、`zh-TW`、`en`，否则 `guardrails` 测试失败。右上角常驻三语切换胶囊点击按 简 → 繁 → EN 循环，并写入本地存储。

## 开发会话（Session ID）

早期版本（V1 / V2）：

```text
6b1a73612c54986bcb1b466a
6b240190f85535206979ceb8
6b25165b08241dc0f8fbdc68
```

V3 重构 / V3.5 精修：

```text
6b27839c450d8dfe868bf1c8
6b264153e4fc37d859093fae
6b263b99e4fc37d859093ca2
```

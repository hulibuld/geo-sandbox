# 交互式地质灾害沙盘（V6）

全屏 3D 地质灾害科普与教学沙盘：在真实地形上放置防灾工程、调节暴雨强度，观察滑坡垮塌、泥石流演进与村落受损的变化。支持简体中文、繁体中文、英文三语切换，可构建为单文件离线网页。

V6 在 V5 基础上完成超清视觉与交互升级：正常 / 精美双档画质与实时 FPS 低帧率提示、Three.js 官方 Sky 24 小时昼夜与实时软阴影、夜窗与迎风坡云、PBR 地形着色器（9 图层含侵蚀热力、雪线 / 土厚 / 色觉纹理 / 谷雾）、默认西南峡谷 35°–45° 低斜角机位、圆润浙江丘陵与泊松盘民居去黏连、官方 Water 与常态小河 / 泥石流 3 列拱形流道带 / 巨砾、流水与风力侵蚀播放控制、24h 时间轴与泥石流监测条、顶栏 9 图层条 + 右侧 52px GIS 停靠栏 + 制图剖面双联侧栏、失败复盘首选诊断与保留工程重试、3D 示坡线 / 风沙流线 / 部位圆环 / 稀疏线框 / X-Ray / A–B 半透明剖切面、A/B 徽标直拖与 5 点防穿模。

- 在线体验（TRAE 站点）：https://37pjv490731lba79btu.traesite.cn/
- 在线体验（GitHub Pages 镜像）：https://hulibuld.github.io/geo-sandbox/
- 开源仓库：https://github.com/hulibuld/geo-sandbox
- 社区帖：https://forum.trae.cn/t/topic/613432

## 快速开始

```bash
npm install
npm run dev            # 本地开发预览
npm test               # Vitest：guardrails / physics / intervention / v5 / v6
npm run build          # 标准构建，产物在 dist/
npm run build:single   # 单文件离线构建，dist/index.html 内联全部资源
```

## 双模式与剧本

- **防灾推演（默认首屏）**：进入浙江丘陵（terrace，VE 3.2×）或西南峡谷（alpine，VE 1.45×）挑战；顶部栏与右侧滑出侧栏提供只读观测仪器（8 图层、线框/透视、真等高线、A–B 剖面、太阳时刻、灾害阈值、钻孔、测距、图层参数、方案对比）。
- **地理实验室（自由沙盘）**：一键切换，解锁 7 种地貌 + 7 个部位预设 + 3 沙丘子型 + 随机种子、4 种捏山笔刷 + 4 种防灾笔刷、侵蚀演进、土质/土厚/基底植被/VE 微调与气象风场/焚风模拟。

| 剧本 | 地貌与种子 | 默认雨强 | 预算 | 民居 | 目标受损率 |
| --- | --- | --- | --- | --- | --- |
| 浙江丘陵 · 滑坡 | terrace，seed 202601，N=257，VE 3.2× | 85 mm/d | 100 | 12 栋 | ≤ 15% |
| 西南峡谷 · 泥石流 | alpine，seed 202602，N=129，VE 1.45× | 90 mm/d | 120 | 14 栋 | ≤ 15% |
| 自由沙盘 | 7 地貌 + 7 部位 + 3 沙丘子型 + 随机种子 | 50 mm/d | 无限 | 10 栋 | 不设目标 |

7 种地貌与默认垂直夸大：alpine 1.45、karst 1.8、volcano 1.6（默认种子 202606，无侧锥）、coast 2.0、plain 2.8、terrace 3.2、dune 2.2。高度换算固定为 `HEIGHT_SCALE = 2.5 / 2000`，只乘 `ve`。

## 操作

- **视角操作**：未选笔刷时左键 / 单指拖动平移，右键 / 双指拖动旋转（双指同时可捏合缩放），滚轮缩放；选中笔刷后左键 / 单指拖动涂抹，右键 / 双指拖动旋转。比例尺按相机到视点距离与视场角计算，纯旋转与平移时保持不变。
- **键盘**：方向键平移、Shift + 方向键旋转、+/- 缩放、0 回斜视全景、Esc 逐级取消（选点 / 笔刷 / 导览 / 弹层）；2D 等高线窗聚焦后方向键移动 A 点、Alt + 方向键移动 B 点。
- **底部笔刷**：植树护坡（1 分/格，间距 `max(3, round(N/36))`）、截水排洪沟（2 分/格，3 格宽梯形明渠）、坡脚挡土墙（4 分/格）、异地搬迁（3 分/户，三色预评估：绿=安全 / 黄=需复核 / 红=危险，落址后原址留残框并画迁徙弧线，新址接受暴雨检验）。单笔撤销最多 20 步。
- **地理实验室**：抬升/降低/抹平/挖沟四种捏山笔刷（3 档半径、独立高程修正层）；河流功率侵蚀逐步下切并平滑演进；土质（砂/壤/黏）、土厚、基底植被、垂直夸大、风向/风速/海平面气温滑块。
- **右侧侧栏**：2D 等高线平面图（拖动 A/B 同步 3D 与剖面）、A–B 剖面、灾害判据与阈值（FoS / 泥石流四要素 / 逐户受损红线）、钻孔岩土柱状探针、图层·气象与地质参数、方案 A/B 对比。顶栏标签互斥切换，面板从右侧滑出，关闭按钮或再次点击标签收起，右上角「重置布局」一键复位。3D 中 A/B 立杆与实色粗线可直接拖拽，带深色描边与抓取偏移补偿。
- **5 机位**：斜视全景、正射俯视、低角侧视、村落近景、剖面正视，另有自动环绕。
- **教学**：7 步教学导览（自动切地貌/机位/图层/开窗）、10 条易错问答（每条可一键在沙盘中演示）、公式与文献出处弹层。
- **导出与方案**：PNG 测绘截图、SVG 等高线、HTML 图文实验报告、JSON 工程、`#s=` 分享链接（可回放）；方案 A/B 存档与对比；分屏对比灾前/灾后。
- **灾情复盘**：S/A/B/C 评级、零干预基线对照、逐户受损死因（淤埋 / 滑塌 / 积水）与位移明细、6 枚勋章（零损、生态优先、精准搬迁、节俭、逆转、大师）。

## 目录结构

```text
src/
  core/
    physics/          冻结物理内核（SHA-256 锁定，只读）
    citations.js      文献登记表（冻结，URL 主机白名单）
    scenarios.js      剧本、7 大地貌 + 7 部位预设 + 3 沙丘子型、确定性村落选址
    sculpt.js         捏山与侵蚀：4 笔刷 × 3 档半径、河流功率下切与平滑逼近
    intervention.js   四种防灾工程与冻结内核的耦合适配、泥石流逐格供源
    relocation.js     异地搬迁：三色选址预评估、整村排布、扣分与还原
    simulation.js     统一仿真调度、暂停续跑、快照/恢复与读数
    assessment.js     判据诊断、零干预基线缓存、评级、勋章与地貌足迹
    geoAnalysis.js    坡度/坡向、等高距、汇流、测距、钻孔、阈值仪、气象摘要、部位标签
    snapshot.js       工程快照编码/解码（#s=）与方案指标
    reportExport.js   等高线 SVG、剖面 SVG、PNG 截图与 HTML 报告
  store/
    sandboxStore.js   核心状态树、撤销栈、主循环、搬迁与侵蚀运行控制
    relocationActions.js 搬迁交互（选址预评估、落址、取消）
    geoActions.js     主题/语言、地貌/剖面/测距/钻孔/机位/导览/弹层
    exportActions.js  导出、分屏对比、方案 A/B、布局重置
    windowStore.js    右侧侧栏面板互斥显隐与本地记忆
    hooks.js          useStore / useWindows / useLocaleTick
  scene/
    SceneManager.js   Three.js 渲染循环、相机、指针交互、视图桥接
    SceneLayers.js    8 图层叠加纹理、地表属性、线框/透视、民居悬停
    TerrainMesh.js    动态地形网格、双三次细分 + 可配置遍数低通平滑（丘陵 80 遍抹平台阶）、地质块体底座
    terrainSmooth.js  渲染高度二项平滑与双三次采样（不改物理栅格）
    terrainShader.js  8 图层程序化 GLSL 着色器（分层设色真实层/专题图层/3D 等高线）
    PropsLayer.js     InstancedMesh：2.2× 红瓦白墙民居、残框、迁徙弧线、树冠、明渠、挡墙
    GeoOverlays.js    等高线、示坡线、A–B 立杆与采样带、测距、钻孔标钉、公里格网、风矢、部位标钉
    CameraRig.js      5 机位缓动飞行与自动环绕
    Atmosphere.js     三主题天光/雾/雨过渡/太阳轨迹
    BrushPreview.js   笔刷光圈与选址预评估圈
    HazardOverlay.js  雨丝、泥石流流舌与飞溅泥点
    houseLayout.js    民居视觉排布（簇内展开，物理仍按真实格位）
  audio/
    rainSound.js      本地雨声循环与音量联动
  i18n/
    zh-CN.js / zh-TW.js / en.js  三语扁平词典
    lecture-zh-CN.js / lecture-zh-TW.js / lecture-en.js  导览 7 步 + 易错问答 10 条
    dict.js / index.js  词典聚合、语言切换与插值取词
  ui/
    TopHud.jsx / BottomDock.jsx  顶部栏与底部工程台
    FloatingWindow.jsx           右侧滑出侧栏容器（互斥显隐/标题/关闭）
    ContourMapWindow.jsx         2D 等高线平面图 + A/B 拖拽
    ProfileWindow.jsx            A–B 剖面图
    ThresholdWindow.jsx          灾害判据与阈值
    BoreholeWindow.jsx           钻孔岩土柱状探针
    InspectorWindow.jsx          8 图层 + 气象与地质参数
    PlanCompareWindow.jsx        方案 A/B 对比
    CompareSliderOverlay.jsx     分屏对比
    LectureBar.jsx               教学导览条
    MisconceptionModal.jsx       易错问答
    CitationsModal.jsx           公式与出处
    SceneLabelsOverlay.jsx       场景标签（村落 / 部位 / 悬停民居）
    ResultModal.jsx              评估报告
  styles/
    tokens.css / layout.css / windows.css / overlays.css
tests/
  guardrails.test.js  冻结指纹、链接白名单、三语对齐、导览对齐、CSS 红线、行数上限
  physics.test.js     FoS / D8 / 颗粒流 / 泥石流黄金回归
  intervention.test.js 工程因果、间距/明渠、真实搬迁落址
  v5.test.js          地貌/沙丘/捏山/侵蚀/搬迁/气象/测距钻孔/快照/基线/导出/评分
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

- 植树：单次落笔扣 1 分，在 `int.treeCenter[k]` 放 1 棵松树并在林冠半径内置 `int.veg=1`。
- 截水沟：中心格下切 8.0 m、4 邻格下切 4.0 m；周边 2 格 `drained[k]=1`，按 `rain × 0.75` 拼接 FoS。
- 挡土墙：工作栅格抬升 2.0 m；每格容量 4.0 m 等效厚度，拦截坡面流与泥石流前缘，耗尽后漫顶。
- 异地搬迁：选址预评估按 FoS≥1.3、坡度≤25°、非沟道、高于水位三色分级；落址扣 3 分/户，整村自动排布，新址同样接受暴雨检验（死因：淤埋 ≥0.30 m / 滑塌 / 积水 ≥0.40 m）。
- 侵蚀：冻结 `streamPower` + `erodeStep` 生成目标层，`advanceErosion` 按 `1 - exp(-dt/τ)`（τ=250 ms）平滑逼近。
- 渲染平滑：物理栅格保持原值；渲染层双三次细分（N≤129 时 R=2N-1）并做 8 遍可分离二项平滑后生成网格与法线，明渠格保留物理下切高度。
- 基线：按剧本/地貌/种子/雨强/土质/土厚/基底植被缓存，后台空闲时离屏运行一次零干预推演。

## 自动门禁

`npm test` 依次运行四组 Vitest 测试：

1. `guardrails.test.js`：8 个冻结文件 SHA-256 指纹；文献白名单；`citations.js` 之外不得出现硬编码外部链接；三语词典 key 完全对齐、无空值、无 HTML、≤340 key；三语文件 ≤350 行；导览三语对齐（7 步 + 10 条）；CSS 禁止 `backdrop-filter` 且圆角仅 0 / ≤3px / `var(--radius)`；`terrainShader.js` ≤250 行；非冻结区单文件 ≤350 行。
2. `physics.test.js`：地貌分辨率、FoS 黄金值、颗粒流方量守恒、D8 不变量、泥石流起动与流动黄金值、暂停续跑、土质切换、火山无侧锥与逐格植树减源。
3. `intervention.test.js`：零干预受损 2 栋；施加植树 + 截水沟 + 挡土墙后受损 0 栋；四类工程因果、真实搬迁落址（安全新址零受损 / 沟道新址受损）、捏山与自由沙盘地貌切换。
4. `v5.test.js`：14 地貌可构建、火山单主锥、3 沙丘子型、捏山 4 笔刷与撤销、侵蚀下切、搬迁三色与扣分、气象焚风、测距与钻孔、快照 100% 往返、基线缓存、SVG/HTML 导出、评级与勋章。

## 如何新增地貌或剧本

- 新增地貌：在 `src/core/physics/terrain.core.js` 的 `LANDFORMS` 与 `buildTerrain` 中增加生成器（该文件已冻结，需同步更新 `tests/guardrails.test.js` 中的 SHA-256 指纹与 `tests/physics.test.js` 的黄金值）。
- 新增剧本：在 `src/core/scenarios.js` 的 `SCENARIOS` 中增加配置，并在三份语言词典补齐文案。

## 三语维护

界面文案只从 `src/i18n/index.js` 的 `t(key, vars)` 读取，三份语言文件必须保持 key 完全一致。新增文案必须同时补齐 `zh-CN`、`zh-TW`、`en`，否则 `guardrails` 测试失败。右上角三语切换按钮直选，并写入本地存储。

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

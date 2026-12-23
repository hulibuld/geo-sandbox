# 交互式地质灾害沙盘（V6.7）

全屏 3D 地质灾害科普与教学沙盘：在真实地形上放置防灾工程、调节暴雨强度，观察滑坡垮塌、泥石流演进与村落受损的变化。支持简体中文、繁体中文、英文三语切换，可构建为单文件离线网页。

V6 在 V5 基础上完成超清视觉与交互升级：正常 / 精美双档画质与实时 FPS 低帧率提示、Three.js 官方 Sky 24 小时昼夜与实时软阴影、夜窗与迎风坡云、PBR 地形着色器（9 图层含侵蚀热力、雪线 / 土厚 / 色觉纹理 / 谷雾）、默认西南峡谷 35°–45° 低斜角机位、圆润浙江丘陵与泊松盘民居去黏连、官方 Water 与常态小河 / 泥石流曲线流道带 / 巨砾、流水与风力侵蚀播放控制、24h 时间轴与泥石流监测条、顶栏 9 图层条 + 右侧停靠栏 + 制图剖面双联侧栏、失败复盘首选诊断与保留工程重试、3D 示坡线 / 风沙流线 / 部位圆环 / 稀疏线框 / X-Ray / A–B 半透明剖切面、A/B 徽标直拖与 5 点防穿模。

V6.1 至 V6.7 的后续改动：

- **V6.1**：PMREM 泄漏与重复阴影层修复、精美档 CSM 级联阴影、程序化树与民居瓦顶、河道动态加宽与温和侵蚀、贴地风沙层、泥石流受光与滚石。
- **V6.2**：三段弹性布局、统一内联 SVG 图标、三语补齐、制图与剖面双联侧栏、舞台机位竖条与测绘状态条、统一动效与 `prefers-reduced-motion` 兜底。
- **V6.3**：A–B 线与测距线改屏幕空间等宽线、日月炫光晕影与夜景提亮、柔边云瓣与树拆分、主题收敛为明暗两套、右上角设置面板、停靠栏可展开、加回平面指北针 / 专题图层图例 / 无 WebGL2 时的软件 3D 降级。
- **V6.4**：A–B 改悬浮等高线加两端引线与贴地色环、点位全部改成点加地面投影、风场箭头改成悬空箭头状、河流源头渐隐与汇流变宽并绕开民居、高画质只换树的建模精细度、云团加大、顶栏随主题变色、停靠栏改竖条按钮、色觉纹理在真实地貌层也生效、防灾实训隐藏不可调的气象沙盘与地质参数。
- **V6.5**：修复切换模式未停止侵蚀自动播放、暴雨结束后重跑清空已建工程、撤销未还原侵蚀目标层、精美档 CSM 未补挂新建材质、暴雨前导出 HTML 报告缺逐户明细与分享链接复制失败无兜底；泥石流流道改曲线重采样与圆润泥舌加噪声泥浆着色；移除树木风摆；品牌标识与 favicon 改双峰加曲河三色块；暗色选中态与场景标签改低眩光深青蓝；设置面板 Esc 隔离、停靠栏常驻 DOM 平滑展开、时间轴补齐太阳时标签与日月图标切换；新增 V6.5 回归测试并解除 UI 清单指纹锁定。
- **V6.5.1**：静音时不再提前创建音频上下文且雷声受静音约束；分享链接同步写入地址栏 `#s=` 作为兜底；暴雨前导出报告统计真实植树、截水沟、挡土墙工程量；跨剧本快照同步恢复 `scenarioId` 与模式；全站 Esc 收敛到 App 单一优先级链并移除三个弹窗的重复监听；教学导览统一打开制图与剖面窗口并在退出时恢复进入前的垂直夸大值；暴雨运行期间禁止开启侵蚀自动播放且风力单步立即推进；泥石流巨砾改横向滚轴并按版本/步数/前缘/段数脏标记缓存几何；场景销毁清理相机移动定时器；滑块标签图标垂直居中、停靠栏英文说明换行不截断；站点图标改用用户提供图片（等比缩小、不裁切、不扩大、不加边）。
- **V6.6**：修复海岸与平原水面从未显示（水位改读 `built.waterLevel`，海岸补全海平面 0 m，水面收敛为 2.0×2.0，海色预分配并加深蓝青与反光对比，海岸山体抬升与海湾切割同步放大以突出峡湾山高谷深）；沙丘不再渲染常年蓝河、不再生长自然树，海岸与平原水下及潮间带不长树；火山 / 海岸 / 沙丘默认 VE 调为 1.0 / 3.4 / 4.8，VE 滑块上限放宽到 6.0；西南峡谷减至 8 户；沙丘默认 0 户；自由沙盘新增「建民居」笔刷（28 户上限、拒绝水下与过近落点、三色安全预评估环、可撤销、兼容报告与快照往返）；右侧滑出侧栏改常驻 DOM 并以 `is-open` 做双向缓进缓出，停靠栏 / 设置面板 / 导出菜单统一 260ms ease-in-out；泥石流暂停或结束后巨砾停转、不再发射泥沫；教学导览经 `resetTransient` 关闭时清空 `lectureVe` 残留。
- **V6.7**：房屋损毁判定改为双向形变（淤积掩埋 + 地基滑塌掏空，极陡失稳坡小幅启滑也计入），损毁状态不可逆且仅由更严重指标更新；全部民居损毁后立即提前产出复盘评级卡但暴雨、滑坡、泥石流与雨声继续走满全程，用户关闭评级卡后不再重复弹出；损毁民居窗格实例缩放归零即时熄灯；异地搬迁选房改屏幕投影优先命中并放大网格兜底容差，落址后仍有未搬迁民居与预算时保持搬迁画笔连续操作；侵蚀热力图层统一读取 `layerValues` 单一数据源，接入暴雨冲淤并采用自适应量程，无冲淤时回退为汇流 × 坡度的潜在流水侵蚀强度，暴雨期间实时刷新。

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

- **防灾实训（默认首屏为西南峡谷）**：进入浙江丘陵（hill，seed 202610，VE 2.6×）或西南峡谷（alpine，seed 202602，VE 1.45×）挑战；顶栏与右侧停靠栏提供观测仪器（9 图层、线框/透视、真等高线、A–B 剖面、太阳时刻、灾害阈值、钻孔、测距、图层参数、方案对比）。气象沙盘与地质参数在防灾实训下隐藏，只在自由沙盘出现。
- **自由沙盘（地理实验室）**：一键切换，解锁 7 种地貌 + 7 个部位预设 + 3 沙丘子型 + 随机种子、4 种捏山笔刷 + 4 种防灾笔刷、侵蚀演进、土质/土厚/基底植被/VE 微调与气象风场/焚风模拟。

| 剧本 | 地貌与种子 | 默认雨强 | 预算 | 民居 | 目标受损率 |
| --- | --- | --- | --- | --- | --- |
| 浙江丘陵 · 滑坡 | hill，seed 202610，VE 2.6× | 85 mm/d | 100 | 12 栋 | ≤ 15% |
| 西南峡谷 · 泥石流 | alpine，seed 202602，VE 1.45× | 90 mm/d | 120 | 8 栋 | ≤ 15% |
| 自由沙盘 | 7 地貌 + 7 部位 + 3 沙丘子型 + 随机种子 | 50 mm/d | 无限 | 10 栋 | 不设目标 |

7 种地貌与默认垂直夸大：alpine 1.45、karst 1.8、volcano 1.0（默认种子 202606，无侧锥）、coast 3.4、plain 2.8、terrace 3.2、dune 4.8；防灾实训的浙江丘陵单独用 hill 高度函数，VE 2.6。高度换算固定为 `HEIGHT_SCALE = 2.5 / 2000`，只乘 `ve`。自由沙盘沙丘默认无民居（0 户），海岸与平原地貌的初始村落自动避让水位。

## 操作

- **视角操作**：未选笔刷时左键 / 单指拖动平移，右键 / 双指拖动旋转（双指同时可捏合缩放），滚轮缩放；选中笔刷后左键 / 单指拖动涂抹，右键 / 双指拖动旋转。比例尺按相机到视点距离与视场角计算，纯旋转与平移时保持不变。
- **键盘**：方向键平移、Shift + 方向键旋转、+/- 缩放、0 回斜视全景、Esc 逐级取消（选点 / 笔刷 / 导览 / 弹层）；2D 等高线窗聚焦后方向键移动 A 点、Alt + 方向键移动 B 点。
- **底部笔刷**：植树护坡（1 分/格，间距 `max(3, round(N/36))`）、截水排洪沟（2 分/格，3 格宽梯形明渠）、坡脚挡土墙（4 分/格）、异地搬迁（3 分/户，三色预评估：绿=安全 / 黄=需复核 / 红=危险，落址后原址留残框并画迁徙弧线，新址接受暴雨检验）。自由沙盘另提供「建民居」笔刷（免费，复用三色预评估环，上限 28 户，拒绝水下与过近落点，可撤销）。单笔撤销最多 20 步。
- **地理实验室**：抬升/降低/抹平/挖沟四种捏山笔刷（3 档半径、独立高程修正层）；河流功率侵蚀逐步下切并平滑演进；土质（砂/壤/黏）、土厚、基底植被、垂直夸大、风向/风速/海平面气温滑块。
- **右侧停靠栏**：竖条按钮居中带三角箭头，收起时尖端指向左侧、展开时指向右侧；展开后每个按键带名称与一句说明。五个工具分别是图层参数、制图与剖面、灾害阈值、钻孔探针、方案对比。面板互斥切换，从右侧滑出，关闭按钮或再次点击收起，展开与收起全程 260ms ease-in-out 双向缓进缓出，右上角「重置布局」一键复位。
- **A–B 线与点位**：A–B 连线是悬浮等高线（沿线取地表最高值再抬 0.06），两端带引线与贴地色环，与地形建模分开；A/B 端点、部位标注、测距端点、钻孔位置统一是「圆点 + 地面投影」，不再用图钉。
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
    houseEdit.js      自由沙盘建民居：28 户上限、水域与防黏连校验、写入与刷新
    simulation.js     统一仿真调度、暂停续跑、快照/恢复与读数
    assessment.js     判据诊断、零干预基线缓存、评级、勋章与地貌足迹
    geoAnalysis.js    坡度/坡向、等高距、汇流、测距、钻孔、阈值仪、气象摘要、部位标签
    snapshot.js       工程快照编码/解码（#s=）与方案指标
    reportExport.js   等高线 SVG、剖面 SVG、PNG 截图与 HTML 报告
  store/
    sandboxStore.js   核心状态树、撤销栈、主循环、搬迁与侵蚀运行控制
    relocationActions.js 搬迁交互（选址预评估、屏幕/网格选房、落址与连续搬迁、取消）
    geoActions.js     主题/语言、地貌/剖面/测距/钻孔/机位/导览/弹层
    exportActions.js  导出、分屏对比、方案 A/B、布局重置
    windowStore.js    右侧侧栏面板互斥显隐与本地记忆
    hooks.js          useStore / useWindows / useLocaleTick
  scene/
    SceneManager.js   Three.js 渲染循环、相机、指针交互、图层调度、CSM 切换
    SceneLayers.js    9 图层叠加纹理、地表属性、线框/透视、民居悬停
    TerrainMesh.js    动态地形网格、双三次细分 + 可配置遍数低通平滑（丘陵 80 遍抹平台阶）、地质块体底座
    terrainSmooth.js  渲染高度二项平滑与双三次采样（不改物理栅格）
    terrainShader.js  9 图层程序化 GLSL 着色器（分层设色真实层/专题图层/3D 等高线/色觉纹理与档位分界线）
    PropsLayer.js     InstancedMesh：红瓦白墙民居、残框、迁徙弧线、树、明渠、挡墙；applyTreeDetail 换树几何
    treeBuilder.js / treeFoliage.js  树几何分档（detail 1 精细 / 0 简化，轮廓一致只改分段）与树冠
    houseBuilder.js   民居四坡挑檐瓦顶
    ambientTrees.js   自然林分布（避开村落、沙丘与水域）
    RiverOverlay.js   河道动态加宽、沿程变宽、源头渐隐、绕开民居（沙丘隐藏）
    WaterSurface.js / waterSystem.js  官方 Water 海面/湖面（2.0×2.0 与底座齐平）与常态小河
    DebrisFlowMesh.js 泥石流曲线重采样流道、圆润泥舌、噪声泥浆着色、受光涌浪、泥沫、滚石
    WindSandLayer.js  贴地风沙粒子层
    WindArrows.js     风场箭头（4 个 InstancedMesh，悬空箭头状，随风速变长）
    PointMarkers.js   点位标记（色环 + 地面投影 + 圆点 + 引线）
    CloudLayer.js     迎风坡云团
    csmShadow.js      精美档 CSM 级联阴影封装
    Atmosphere.js / skyPhysics.js  明暗双主题天光、雾与雨过渡、日月炫光晕影、24 小时天空物理
    GeoOverlays.js    等高线、示坡线、A–B 悬浮等高线、测距、钻孔、公里格网
    soft3d.js / softDraw.js  无 WebGL2 时的 Canvas 2D 画家算法降级（?soft=1 可强制）
    CutPlane.js / terrainPick.js / CameraRig.js / BrushPreview.js / HazardOverlay.js / houseLayout.js
  audio/
    rainSound.js      本地雨声循环与音量联动
  i18n/
    zh-CN.js / zh-TW.js / en.js  三语扁平词典
    lecture-zh-CN.js / lecture-zh-TW.js / lecture-en.js  导览 7 步 + 易错问答 10 条
    dict.js / index.js  词典聚合、语言切换与插值取词
  ui/
    TopHud.jsx / BottomDock.jsx  顶栏与底部工程台
    RightToolRail.jsx           停靠栏（竖条按钮 + 5 个工具）
    SettingsPopover.jsx         设置面板（精细度 / 语言 / 主题 / 显示 / 公式与文献 / 易错问答）
    Compass.jsx / LayerLegend.jsx / StageStack.jsx / StatusStrip.jsx / ViewRail.jsx
    FloatingWindow.jsx           右侧滑出面板容器（常驻 DOM / is-open 双向缓进缓出 / 标题 / 关闭）
    ContourMapWindow.jsx / MapProfilePanel.jsx  2D 等高线平面图 + A/B 拖拽、制图与剖面双联
    ProfileWindow.jsx            A–B 剖面图
    ThresholdWindow.jsx          灾害判据与阈值
    BoreholeWindow.jsx           钻孔岩土柱状探针
    InspectorWindow.jsx          9 图层 + 气象与地质参数（防灾实训下隐藏后两项）
    PlanCompareWindow.jsx / CompareSliderOverlay.jsx  方案 A/B 对比与分屏对比
    LectureBar.jsx / MisconceptionModal.jsx / CitationsModal.jsx  导览条、易错问答、公式与出处
    DebrisMonitorBar.jsx / TimelineBar.jsx / PerfAlertModal.jsx
    SceneLabelsOverlay.jsx       场景标签（村落 / 部位 / 悬停民居）
    ResultModal.jsx              评估报告
    icons.jsx / canvasTheme.js / controls.jsx  内联 SVG 图标、2D 画布按主题取色、通用控件
  styles/
    tokens.css / base.css / layout.css / motion.css / stage.css / windows.css / overlays.css
tests/
  guardrails.test.js  冻结指纹、链接白名单、三语对齐、导览对齐、CSS 红线、行数上限（8 项）
  physics.test.js     FoS / D8 / 颗粒流 / 泥石流黄金回归（9 项）
  intervention.test.js 工程因果、间距/明渠、真实搬迁落址（11 项）
  v5.test.js          地貌/沙丘/捏山/侵蚀/搬迁/气象/测距钻孔/快照/基线/导出/评分（14 项）
  v6.test.js          V6.1–V6.7 回归：画质双档、丘陵、示坡线、V6.1 引擎、V6.3 视觉、V6.4 点线树河云、V6.5 封板修复、V6.5.1 深度修复、V6.6 地貌水体与自由建房、V6.7 损毁判定与侵蚀热力（48 项）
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

`npm test` 运行 5 个 Vitest 文件，共 90 项：

1. `guardrails.test.js`（8 项）：8 个冻结文件 SHA-256 指纹；文献白名单；`citations.js` 之外不得出现硬编码外部链接；三语词典 key 完全对齐、无空值、无 HTML、≤360 key；三语文件 ≤350 行；`dict.js` ≤40 行、`index.js` ≤50 行；导览三语对齐（7 步 + 10 条）且 `lecture-*.js` ≤340 行；CSS 禁止 `backdrop-filter` 且圆角仅 0 / ≤3px / `var(--radius)`；`terrainShader.js` ≤250 行；非冻结区单文件 ≤350 行。
2. `physics.test.js`（9 项）：地貌分辨率、FoS 黄金值、颗粒流方量守恒、D8 不变量、泥石流起动与流动黄金值、暂停续跑、土质切换、火山无侧锥与逐格植树减源。
3. `intervention.test.js`（11 项）：零干预受损 2 栋；施加植树 + 截水沟 + 挡土墙后受损 0 栋；四类工程因果、真实搬迁落址（安全新址零受损 / 沟道新址受损）、捏山与自由沙盘地貌切换。
4. `v5.test.js`（14 项）：地貌可构建、火山单主锥、3 沙丘子型、捏山 4 笔刷与撤销、侵蚀下切、搬迁三色与扣分、气象焚风、测距与钻孔、快照 100% 往返、基线缓存、SVG/HTML 导出、评级与勋章。
5. `v6.test.js`（48 项）：画质双档、浙江丘陵、示坡线、V6.1 引擎（CSM / 树 / 民居 / 河道 / 风沙 / 泥石流）、V6.3 视觉（等宽线 / 主题 / 设置面板 / 停靠栏 / 指北针 / 图例 / 软件降级）、V6.4 点线树河云、V6.5 封板修复（侵蚀停止、重跑保留工程、撤销侵蚀层、暴雨前报告逐户明细、移除树风摆）、V6.5.1 深度修复（报告工程量统计、跨剧本快照、暴雨期间侵蚀拦截、静音防护、泥石流缓存与滚轴、低帧率弹窗 aria-label）、V6.6 地貌水体与自由建房（海岸海平面与山高谷深、沙丘无河无树、自由沙盘建民居与撤销、泥石流暂停停转、侧栏双向缓进缓出、导览 VE 残留）、V6.7 损毁判定与侵蚀热力（地基滑塌不可逆、全毁提前评级不停雨、视觉排布选房与连续搬迁、侵蚀热力非全白与正负冲淤）。

## 如何新增地貌或剧本

- 新增地貌：在 `src/core/physics/terrain.core.js` 的 `LANDFORMS` 与 `buildTerrain` 中增加生成器（该文件已冻结，需同步更新 `tests/guardrails.test.js` 中的 SHA-256 指纹与 `tests/physics.test.js` 的黄金值）。
- 新增剧本：在 `src/core/scenarios.js` 的 `SCENARIOS` 中增加配置，并在三份语言词典补齐文案。

## 三语维护

界面文案只从 `src/i18n/index.js` 的 `t(key, vars)` 读取，三份语言文件必须保持 key 完全一致。新增文案必须同时补齐 `zh-CN`、`zh-TW`、`en`，否则 `guardrails` 测试失败。语言、主题与画质统一在右上角设置面板切换，并写入本地存储。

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

V6.2 至 V6.5.1（部署记录里的 `source_session_id`）：

```text
6b28b035f6822ebdc444fccb
6b2919d4dc91b3f6c3f3f5b4
6b2919d4dc91b3f6c3f3f5b3
6b295da203943578c49e4fa9
```

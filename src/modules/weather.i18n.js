// weather.i18n.js —— 05 气象沙盘的界面词典，简体中文 / 繁体中文 / English 三语齐全；缺词时外壳回退 zh-CN。
export const dict = {
  'zh-CN': {
    'weather.chart.summitLabel': '{name} {h} m · {t} ℃',
    'weather.read.cells': '{n} 格',
    'weather.read.areaVal': '{v} 公顷',
    'weather.read.cellsPct': '{n} 格（{p}）',
    'weather.sec.params': '气象参数',
    'weather.t0': '海平面气温 T0',
    'weather.rain': '降雨强度（共用）',
    'weather.wind.dir': '风向（风吹去的方向）',
    'weather.wind.speed': '风速',
    'weather.reset': '恢复初始',
    'weather.params.note':
      '风向量取风吹去的方向：0° 指向 +x，逆时针为正；与地形实验室里沙丘的风向是同一个值。<br>降雨强度与地灾模块共用同一个值（mm/d，0–100）：滑块在面板顶上，拉高降水，边坡稳定里的滑区会随之扩大。<br>雨粒子与风箭头只在 3D 视图里画；2D 视图或不支持 3D 时不显示，迎风格数、降水与风的读数照常计算。',

    'weather.sec.read': '读数',
    'weather.read.windward': '迎风格数',
    'weather.read.leeward': '背风格数',
    'weather.read.transition': '过渡格数',
    'weather.read.precip.windward': '迎风坡平均降水',
    'weather.read.precip.leeward': '背风坡平均降水',
    'weather.read.summit': '最高点气温',
    'weather.read.lowest': '最低点气温',
    'weather.read.delta': '最大焚风增温',

    'weather.sec.water': '降水蓄水与下渗',
    'weather.read.wet': '有水格数',
    'weather.read.area': '水面面积',
    'weather.read.depth': '平均 / 最大水深',
    'weather.read.volume': '蓄水量',
    'weather.level': '水位',
    'weather.infiltrate': '下渗',
    'weather.water.note':
      '降雨时水在洼地里累积，水域随累积扩大；雨停后不再上涨。点一次「下渗」，积水按每步 8% 慢慢消失，直到没有积水。<br>水位滑块只调节已有水域的水位高度：初始水域范围内低于水位的格子入水，无水地貌不会因为拖水位而凭空造水。<br>蓄水速率是演示设定：雨强 100 mm/d 时每秒累积 0.25 m 水深；下渗步长与间隔也是演示设定。',

    'weather.sec.chart': '温度-海拔曲线',
    'weather.chart.note':
      '气块过山示意：迎风侧按湿绝热 5.5℃/km、背风侧按干绝热 9.8℃/km，两条线在山顶相接；山顶气温取 T0 − 6.5×H/1000，H 为全域最高点海拔。<br>地形上的温度色带是另一套教学简化合成：T0 − 6.5·h/1000 再叠加背风坡焚风增温，所以背风坡色带的数值比曲线上的干绝热线高 (H − h)/1000。',

    'weather.sec.note': '公式与出处',
    'weather.note':
      '气温直减：T = T0 − 6.5·h/1000，h 单位米。<br>迎风 / 背风：a = (∇h·w)/√(1+|∇h|²) = cosθ，θ 为坡面外法向与来风方向（−w）的夹角；θ &lt; 60° 迎风、θ &gt; 120° 背风、中间线性过渡，权重 w = clamp(a + 0.5, 0, 1)。<br>抬升量：U = clamp((h − 全域最低点海拔)/1000, 0, 0.9)，单位 km（起点取全域最低点）。<br>降水：降水 = 基础降水 × M，M = 0.3 + (1 + 0.5·U − 0.3)·w；迎风坡 1–1.45 倍，背风坡固定 0.3 倍。<br>焚风：ΔT = (1 − w) × min(5, (9.8 − 5.5) × (全域最高点海拔 − h)/1000)；温度场 T = T0 − 6.5·h/1000 + ΔT（教学简化）。<br>雾：有效雾浓度 = min(1, 设置里的雾浓度 × (1 + 雨强/100))，雾浓度滑块为总开关（演示设定）。降水云团强度 = clamp((w − 0.8)/0.2, 0, 1) × (0.7 + 0.5·U)/1.15 × 雨强/100：只有迎风坡（w &gt; 0.8）出云，其余坡面不出云（演示设定）；只有精致档画云片。<br>系数口径：6.5℃/km（自由大气平均气温直减率）、9.8℃/km（干绝热直减率）、5.5℃/km（湿绝热直减率，通用范围 5–6℃/km）为大气物理通用值，按教学简化取值；降水倍率、抬升量与焚风封顶为演示设定。',

    'weather.legend': '气温',
    'weather.hint':
      '迎风坡：湿空气被迫抬升，冷却凝结成云致雨，所以多雨；背风坡：气流越过山顶后下沉，按干绝热增温（比迎风坡的湿绝热快），所以又干又热。（2D 视图或不支持 3D 时不显示雨粒子与风箭头，读数照常。）',
    'weather.chart.windward': '迎风湿绝热 5.5℃/km',
    'weather.chart.leeward': '背风干绝热 9.8℃/km',
    'weather.chart.axisX': '海拔 m',
    'weather.chart.axisY': '气温 ℃',
    'weather.chart.summit': '山顶',
    'weather.chart.cap': '+5℃ 封顶',
  },
  'zh-TW': {
    'weather.chart.summitLabel': '{name} {h} m · {t} ℃',
    'weather.read.cells': '{n} 格',
    'weather.read.areaVal': '{v} 公頃',
    'weather.read.cellsPct': '{n} 格（{p}）',
    'weather.sec.params': '氣象參數',
    'weather.t0': '海平面氣溫 T0',
    'weather.rain': '降雨強度（共用）',
    'weather.wind.dir': '風向（風吹去的方向）',
    'weather.wind.speed': '風速',
    'weather.reset': '恢復初始',
    'weather.params.note':
      '風向量取風吹去的方向：0° 指向 +x，逆時針為正；與地形實驗室裡沙丘的風向是同一個值。<br>降雨強度與地災模組共用同一個值（mm/d，0–100）：滑桿在面板頂上，拉高降水，邊坡穩定裡的滑區會隨之擴大。<br>雨粒子與風箭頭只在 3D 檢視裡畫；2D 檢視或不支援 3D 時不顯示，迎風格數、降水與風的讀數照常計算。',

    'weather.sec.read': '讀數',
    'weather.read.windward': '迎風格數',
    'weather.read.leeward': '背風格數',
    'weather.read.transition': '過渡格數',
    'weather.read.precip.windward': '迎風坡平均降水',
    'weather.read.precip.leeward': '背風坡平均降水',
    'weather.read.summit': '最高點氣溫',
    'weather.read.lowest': '最低點氣溫',
    'weather.read.delta': '最大焚風增溫',

    'weather.sec.water': '降水蓄水與下滲',
    'weather.read.wet': '有水格數',
    'weather.read.area': '水面面積',
    'weather.read.depth': '平均 / 最大水深',
    'weather.read.volume': '蓄水量',
    'weather.level': '水位',
    'weather.infiltrate': '下滲',
    'weather.water.note':
      '降雨時水在窪地裡累積，水域隨累積擴大；雨停後不再上漲。點一次「下滲」，積水按每步 8% 慢慢消失，直到沒有積水。<br>水位滑桿只調節已有水域的水位高度：初始水域範圍內低於水位的格子入水，無水地貌不會因為拖水位而憑空造水。<br>蓄水速率是演示設定：雨強 100 mm/d 時每秒累積 0.25 m 水深；下滲步長與間隔也是演示設定。',

    'weather.sec.chart': '溫度-海拔曲線',
    'weather.chart.note':
      '氣塊過山示意：迎風側按濕絕熱 5.5℃/km、背風側按乾絕熱 9.8℃/km，兩條線在山頂相接；山頂氣溫取 T0 − 6.5×H/1000，H 為全域最高點海拔。<br>地形上的溫度色帶是另一套教學簡化合成：T0 − 6.5·h/1000 再疊加背風坡焚風增溫，所以背風坡色帶的數值比曲線上的乾絕熱線高 (H − h)/1000。',

    'weather.sec.note': '公式與出處',
    'weather.note':
      '氣溫直減：T = T0 − 6.5·h/1000，h 單位公尺。<br>迎風 / 背風：a = (∇h·w)/√(1+|∇h|²) = cosθ，θ 為坡面外法向與來風方向（−w）的夾角；θ &lt; 60° 迎風、θ &gt; 120° 背風、中間線性過渡，權重 w = clamp(a + 0.5, 0, 1)。<br>抬升量：U = clamp((h − 全域最低點海拔)/1000, 0, 0.9)，單位 km（起點取全域最低點）。<br>降水：降水 = 基礎降水 × M，M = 0.3 + (1 + 0.5·U − 0.3)·w；迎風坡 1–1.45 倍，背風坡固定 0.3 倍。<br>焚風：ΔT = (1 − w) × min(5, (9.8 − 5.5) × (全域最高點海拔 − h)/1000)；溫度場 T = T0 − 6.5·h/1000 + ΔT（教學簡化）。<br>霧：有效霧濃度 = min(1, 設定裡的霧濃度 × (1 + 雨強/100))，霧濃度滑桿為總開關（演示設定）。降水雲團強度 = clamp((w − 0.8)/0.2, 0, 1) × (0.7 + 0.5·U)/1.15 × 雨強/100：只有迎風坡（w &gt; 0.8）出雲，其餘坡面不出雲（演示設定）；只有精緻檔畫雲片。<br>係數口徑：6.5℃/km（自由大氣平均氣溫直減率）、9.8℃/km（乾絕熱直減率）、5.5℃/km（濕絕熱直減率，通用範圍 5–6℃/km）為大氣物理通用值，按教學簡化取值；降水倍率、抬升量與焚風封頂為演示設定。',

    'weather.legend': '氣溫',
    'weather.hint':
      '迎風坡：濕空氣被迫抬升，冷卻凝結成雲致雨，所以多雨；背風坡：氣流越過山頂後下沉，按乾絕熱增溫（比迎風坡的濕絕熱快），所以又乾又熱。（2D 檢視或不支援 3D 時不顯示雨粒子與風箭頭，讀數照常。）',
    'weather.chart.windward': '迎風濕絕熱 5.5℃/km',
    'weather.chart.leeward': '背風乾絕熱 9.8℃/km',
    'weather.chart.axisX': '海拔 m',
    'weather.chart.axisY': '氣溫 ℃',
    'weather.chart.summit': '山頂',
    'weather.chart.cap': '+5℃ 封頂',
  },
  'en-US': {
    'weather.chart.summitLabel': '{name} {h} m · {t} °C',
    'weather.read.cells': '{n} cells',
    'weather.read.areaVal': '{v} ha',
    'weather.read.cellsPct': '{n} cells ({p})',
    'weather.sec.params': 'Weather parameters',
    'weather.t0': 'Sea-level temperature T0',
    'weather.rain': 'Rainfall intensity (shared)',
    'weather.wind.dir': 'Wind direction (where the wind blows to)',
    'weather.wind.speed': 'Wind speed',
    'weather.reset': 'Reset',
    'weather.params.note':
      'The wind vector points where the wind blows to: 0° points to +x and counter-clockwise is positive; it is the same value as the dune wind direction in the Terrain Lab.<br>Rainfall intensity is shared with the hazard modules (mm/d, 0–100): the slider sits at the top of the panel; raising rainfall expands the slide zone in Slope Stability.<br>Rain particles and wind arrows are drawn in the 3D view only; in 2D or without 3D they are hidden, while the windward cell counts, precipitation and wind readouts are still computed.',

    'weather.sec.read': 'Readouts',
    'weather.read.windward': 'Windward cells',
    'weather.read.leeward': 'Leeward cells',
    'weather.read.transition': 'Transition cells',
    'weather.read.precip.windward': 'Mean windward precipitation',
    'weather.read.precip.leeward': 'Mean leeward precipitation',
    'weather.read.summit': 'Summit temperature',
    'weather.read.lowest': 'Lowest-point temperature',
    'weather.read.delta': 'Max foehn warming',

    'weather.sec.water': 'Ponding and infiltration',
    'weather.read.wet': 'Cells with water',
    'weather.read.area': 'Water surface area',
    'weather.read.depth': 'Mean / max depth',
    'weather.read.volume': 'Stored water',
    'weather.level': 'Water level',
    'weather.infiltrate': 'Infiltrate',
    'weather.water.note':
      'When it rains, water accumulates in depressions and the water body grows; it stops rising when rain stops. Press "Infiltrate" once and ponded water fades by 8% per step until none is left.<br>The water-level slider only adjusts the level of the existing water body: cells below the level inside the initial water extent become water; a landform without water will not create water out of nothing by dragging the slider.<br>The ponding rate is a demonstration setting: at 100 mm/d, 0.25 m of depth accumulates per second; the infiltration step and interval are also demonstration settings.',

    'weather.sec.chart': 'Temperature–elevation curve',
    'weather.chart.note':
      'Air parcel over a mountain: the windward side follows the moist adiabatic lapse rate 5.5°C/km and the leeward side the dry adiabatic lapse rate 9.8°C/km; the two lines meet at the summit. Summit temperature = T0 − 6.5×H/1000, where H is the highest elevation in the domain.<br>The temperature band on the terrain is a separate simplified teaching synthesis: T0 − 6.5·h/1000 plus leeward foehn warming, so leeward band values are (H − h)/1000 higher than the dry adiabat line.',

    'weather.sec.note': 'Formulas and sources',
    'weather.note':
      'Temperature lapse: T = T0 − 6.5·h/1000, h in metres.<br>Windward / leeward: a = (∇h·w)/√(1+|∇h|²) = cosθ, where θ is the angle between the outward slope normal and the incoming wind direction (−w); θ &lt; 60° windward, θ &gt; 120° leeward, linear transition in between, weight w = clamp(a + 0.5, 0, 1).<br>Uplift: U = clamp((h − domain minimum elevation)/1000, 0, 0.9), in km (measured from the domain minimum).<br>Precipitation: precip = base precip × M, M = 0.3 + (1 + 0.5·U − 0.3)·w; 1–1.45× on the windward slope and a fixed 0.3× on the leeward slope.<br>Foehn: ΔT = (1 − w) × min(5, (9.8 − 5.5) × (domain maximum elevation − h)/1000); temperature field T = T0 − 6.5·h/1000 + ΔT (simplified for teaching).<br>Fog: effective fog = min(1, fog setting × (1 + rain/100)); the fog slider is the master switch (demonstration setting). Rain-cloud intensity = clamp((w − 0.8)/0.2, 0, 1) × (0.7 + 0.5·U)/1.15 × rain/100: clouds form only on the windward slope (w &gt; 0.8), nowhere else (demonstration setting); cloud sheets are drawn in Fine quality only.<br>Coefficients: 6.5°C/km (mean free-atmosphere lapse rate), 9.8°C/km (dry adiabatic lapse rate) and 5.5°C/km (moist adiabatic lapse rate, usual range 5–6°C/km) are standard atmospheric values, simplified for teaching; precipitation multipliers, uplift and the foehn cap are demonstration settings.',

    'weather.legend': 'Temperature',
    'weather.hint':
      'Windward slope: moist air is forced to rise, cools, condenses into clouds and rain, so it is wet; leeward slope: after crossing the summit the air sinks and warms at the dry adiabatic rate (faster than the moist adiabatic rate on the windward side), so it is dry and hot. (In 2D or without 3D, rain particles and wind arrows are hidden; readouts still work.)',
    'weather.chart.windward': 'Windward moist adiabatic 5.5°C/km',
    'weather.chart.leeward': 'Leeward dry adiabatic 9.8°C/km',
    'weather.chart.axisX': 'Elevation m',
    'weather.chart.axisY': 'Temperature °C',
    'weather.chart.summit': 'Summit',
    'weather.chart.cap': '+5°C cap',
  },
};

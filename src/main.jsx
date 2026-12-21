// src/main.jsx —— 入口：挂载 Preact 应用并引入样式表（令牌 → 控件 → 布局 → 舞台浮层 → 侧栏 → 弹层 → 动效）。
import { render } from 'preact';
import App from './App.jsx';
import { initStore, getState } from './store/sandboxStore.js';
import { initWindows } from './store/windowStore.js';
import { initRailExpanded } from './store/viewActions.js';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/stage.css';
import './styles/windows.css';
import './styles/overlays.css';
import './styles/motion.css';

initStore();
initWindows();
getState().railExpanded = initRailExpanded();
render(<App />, document.getElementById('app'));

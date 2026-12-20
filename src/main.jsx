// src/main.jsx —— 入口：挂载 Preact 应用并引入四份样式表。
import { render } from 'preact';
import App from './App.jsx';
import { initStore } from './store/sandboxStore.js';
import { initWindows } from './store/windowStore.js';
import './styles/tokens.css';
import './styles/layout.css';
import './styles/windows.css';
import './styles/overlays.css';

initStore();
initWindows();
render(<App />, document.getElementById('app'));

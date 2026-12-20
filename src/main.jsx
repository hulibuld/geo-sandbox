import { render } from 'preact';
import App from './App.jsx';
import { getLocale } from './i18n/index.js';
import './styles/app.css';

document.documentElement.lang = getLocale();
render(<App />, document.getElementById('app'));

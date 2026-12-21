// src/ui/canvasTheme.js —— 2D 画布（等高线平面图 / A–B 剖面图）配色：按明/暗两套主题取色。
const LIGHT = {
  paper: '#fcfbf8',
  frame: '#b9b1a0',
  minor: '#8c5a32',
  major: '#5c3b22',
  hachure: '#5c3b22',
  label: '#3b2010',
  stream: '#2e6fa8',
  grid: '#d8d2c4',
  axis: '#5d6974',
  ink: '#182026',
  fill: 'rgba(64,124,164,0.18)',
  line: '#0e5a78',
  cross: '#57606a',
  tagBg: '#182026',
  tagInk: '#fcfbf8',
};

const DARK = {
  paper: '#1c2631',
  frame: '#4a5b6f',
  minor: '#9a7a56',
  major: '#d6b78c',
  hachure: '#c4a276',
  label: '#e2d0b4',
  stream: '#5c9bd0',
  grid: '#33414f',
  axis: '#a3b2c3',
  ink: '#eef3f8',
  fill: 'rgba(84,134,172,0.34)',
  line: '#6fc0e2',
  cross: '#d3deea',
  tagBg: '#eef3f8',
  tagInk: '#1c2631',
};

export function canvasPalette(theme) {
  return theme === 'dark' ? DARK : LIGHT;
}

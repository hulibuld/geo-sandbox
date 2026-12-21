// src/ui/canvasTheme.js —— 2D 画布（等高线平面图 / A–B 剖面图）配色：按主题取色，三套主题各自校色。
const ATLAS = {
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

const NIGHT = {
  paper: '#141c26',
  frame: '#3a4757',
  minor: '#8a6b4a',
  major: '#c9a97e',
  hachure: '#b8966c',
  label: '#d7c4a6',
  stream: '#4d8fc4',
  grid: '#2c3948',
  axis: '#93a3b5',
  ink: '#e8eef4',
  fill: 'rgba(72,120,156,0.32)',
  line: '#5fb3d6',
  cross: '#c9d6e4',
  tagBg: '#e8eef4',
  tagInk: '#141c26',
};

const PROJECTOR = {
  paper: '#000000',
  frame: '#ffffff',
  minor: '#8c8c8c',
  major: '#ffffff',
  hachure: '#ffffff',
  label: '#ffd400',
  stream: '#6cb8ff',
  grid: '#3a3a3a',
  axis: '#ffffff',
  ink: '#ffffff',
  fill: 'rgba(255,212,0,0.2)',
  line: '#ffd400',
  cross: '#ffffff',
  tagBg: '#ffd400',
  tagInk: '#000000',
};

export function canvasPalette(theme) {
  if (theme === 'night') return NIGHT;
  if (theme === 'projector') return PROJECTOR;
  return ATLAS;
}

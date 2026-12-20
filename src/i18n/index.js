// src/i18n/index.js —— 极简三语读取器：当前语言、循环切换、插值取词。
import { DICT, LOCALES } from './dict.js';

const STORE_KEY = 'geo-sandbox.locale.v3';
const listeners = new Set();

function readLocale() {
  try {
    const v = localStorage.getItem(STORE_KEY);
    if (v && DICT[v]) return v;
  } catch (e) {
    // 无本地存储时退回默认语言
  }
  return LOCALES[0];
}

let current = readLocale();

export function getLocale() {
  return current;
}

export function cycleLocale() {
  current = LOCALES[(LOCALES.indexOf(current) + 1) % LOCALES.length];
  try {
    localStorage.setItem(STORE_KEY, current);
  } catch (e) {
    // 存不进去也不影响本次会话
  }
  if (typeof document !== 'undefined') document.documentElement.lang = current;
  for (const fn of listeners) fn(current);
  return current;
}

export function subscribeLocale(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, vars) {
  const table = DICT[current] || DICT[LOCALES[0]];
  let s = table[key];
  if (s == null) s = DICT[LOCALES[0]][key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])));
  return s;
}

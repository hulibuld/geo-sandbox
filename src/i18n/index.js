// src/i18n/index.js —— 三语直显读取器：当前语言、直设语言、插值取词与教学数据。
import { DICT, LOCALES, LECTURE } from './dict.js';

const STORE_KEY = 'geo_v5_locale';
const listeners = new Set();

function readLocale() {
  try {
    const v = localStorage.getItem(STORE_KEY);
    if (v && DICT[v]) return v;
  } catch (e) { /* 无本地存储时退回默认语言 */ }
  return LOCALES[0];
}

let current = readLocale();

export function getLocale() {
  return current;
}

export function setLocale(loc) {
  if (!DICT[loc] || loc === current) return current;
  current = loc;
  try { localStorage.setItem(STORE_KEY, loc); } catch (e) { /* 本次会话生效 */ }
  if (typeof document !== 'undefined') document.documentElement.lang = loc;
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('geo-locale'));
  for (const fn of listeners) fn(current);
  return current;
}

export function cycleLocale() {
  return setLocale(LOCALES[(LOCALES.indexOf(current) + 1) % LOCALES.length]);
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

export function lectureData() {
  return LECTURE[current] || LECTURE[LOCALES[0]];
}

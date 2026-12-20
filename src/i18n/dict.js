// src/i18n/dict.js —— 三语词典重导出（词条真源在 zh-CN.js / zh-TW.js / en.js）。
import zhCN from './zh-CN.js';
import zhTW from './zh-TW.js';
import en from './en.js';

export const LOCALES = ['zh-CN', 'zh-TW', 'en'];

export const DICT = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  en,
};

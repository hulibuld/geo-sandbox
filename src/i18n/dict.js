// src/i18n/dict.js —— 三语主词典与教学数据聚合（词条真源在各语言文件）。
import zhCN from './zh-CN.js';
import zhTW from './zh-TW.js';
import en from './en.js';
import lectureZhCN from './lecture-zh-CN.js';
import lectureZhTW from './lecture-zh-TW.js';
import lectureEn from './lecture-en.js';

export const LOCALES = ['zh-CN', 'zh-TW', 'en'];

export const DICT = { 'zh-CN': zhCN, 'zh-TW': zhTW, en };

export const LECTURE = {
  'zh-CN': lectureZhCN,
  'zh-TW': lectureZhTW,
  en: lectureEn,
};

// smoke-i18n.mjs —— 三语词典完整性检查：外壳 + 六个模块，键与占位符必须三种语言一一对应。
// 运行：node scripts/smoke-i18n.mjs   通过时最后一行输出 ALL PASS
import { SHELL, LOCALES, registerMessages, setLocale, t } from '../src/shell/i18n.js';
import { dict as terrain } from '../src/modules/terrain.i18n.js';
import { dict as fos } from '../src/modules/fos.i18n.js';
import { dict as debris } from '../src/modules/debris.i18n.js';
import { dict as rainlab } from '../src/modules/rainlab.i18n.js';
import { dict as weather } from '../src/modules/weather.i18n.js';
import { dict as heat } from '../src/modules/heat.i18n.js';
import { dict as compare } from '../src/modules/compare.i18n.js';
import { dict as flow } from '../src/modules/flow.i18n.js';

for (const [id, d] of [
  ['terrain-lab', terrain],
  ['fos', fos],
  ['debris', debris],
  ['rainlab', rainlab],
  ['weather', weather],
  ['heat', heat],
  ['compare', compare],
  ['flow', flow],
]) {
  registerMessages(id, d);
}

let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name}`);
    console.log(`     ${err.message}`);
  }
}
function eq(a, b, msg) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg}：期望 ${JSON.stringify(a)}，实际 ${JSON.stringify(b)}`);
}
function assert(v, msg) {
  if (!v) throw new Error(msg);
}
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

check('三语清单：外壳与六个模块都登记了 zh-CN / zh-TW / en-US', () => {
  eq(LOCALES, ['zh-CN', 'zh-TW', 'en-US'], '语言清单');
  for (const [name, dict] of [
    ['shell', SHELL],
    ['terrain', terrain],
    ['fos', fos],
    ['debris', debris],
    ['rainlab', rainlab],
    ['weather', weather],
    ['heat', heat],
    ['compare', compare],
    ['flow', flow],
  ]) {
    for (const loc of LOCALES) assert(dict[loc] && typeof dict[loc] === 'object', `${name} 缺 ${loc}`);
  }
});

check('键与占位符：每个 zh-CN 键在 zh-TW / en-US 都有非空译文，占位符一致，且没有多余键', () => {
  for (const [name, dict] of [
    ['shell', SHELL],
    ['terrain', terrain],
    ['fos', fos],
    ['debris', debris],
    ['rainlab', rainlab],
    ['weather', weather],
    ['heat', heat],
    ['compare', compare],
    ['flow', flow],
  ]) {
    const zh = dict['zh-CN'];
    for (const loc of ['zh-TW', 'en-US']) {
      const other = dict[loc];
      for (const key of Object.keys(zh)) {
        assert(typeof other[key] === 'string' && other[key].trim().length > 0, `${name} ${loc} 缺 ${key}`);
        eq(placeholders(other[key]), placeholders(zh[key]), `${name} ${loc} ${key} 占位符`);
      }
      for (const key of Object.keys(other)) assert(key in zh, `${name} ${loc} 多余键 ${key}`);
    }
  }
});

check('英文词典不残留中文：除出处里的论文原题外，en-US 值不得含中文字符', () => {
  // 这些键的英文译文按规范保留中文论文题名与语言自称
  const allowCjk = new Set([
    'fos.note',
    'debris.note',
    'rainlab.params.note',
    'rainlab.note',
    'heat.note',
    'settings.locale.zh-CN',
    'settings.locale.zh-TW',
  ]);
  for (const [name, dict] of [
    ['shell', SHELL],
    ['terrain', terrain],
    ['fos', fos],
    ['debris', debris],
    ['rainlab', rainlab],
    ['weather', weather],
    ['heat', heat],
    ['compare', compare],
    ['flow', flow],
  ]) {
    for (const [key, value] of Object.entries(dict['en-US'])) {
      if (allowCjk.has(key)) continue;
      assert(!/[\u4e00-\u9fff]/.test(value), `${name} en-US ${key} 仍含中文：${String(value).slice(0, 40)}`);
    }
  }
});

check('模块名与地貌名：六个模块、十四个地貌、三种沙丘子型都有三语词条', () => {
  const names = ['terrain-lab', 'fos', 'rainlab', 'debris', 'weather', 'heat'];
  for (const loc of LOCALES) {
    for (const id of names) assert(SHELL[loc][`module.${id}`], `shell ${loc} 缺 module.${id}`);
    for (const id of [
      'alpine', 'karst', 'volcano', 'coast', 'plain', 'terrace', 'dune',
      'part-mixed', 'part-peak', 'part-ridge', 'part-valley', 'part-saddle', 'part-cliff', 'part-basin',
    ]) {
      assert(terrain[loc][`terrain.name.${id}`], `terrain ${loc} 缺 terrain.name.${id}`);
    }
    for (const id of ['barchan', 'transverse', 'longitudinal']) {
      assert(terrain[loc][`terrain.duneKind.${id}`], `terrain ${loc} 缺 terrain.duneKind.${id}`);
    }
  }
});

check('取词：切到繁体 / 英文后取到对应语言，缺词回退 zh-CN', () => {
  setLocale('en-US');
  eq(t('module.fos'), SHELL['en-US']['module.fos'], '英文模块名');
  setLocale('zh-TW');
  eq(t('compass.n'), '北', '繁体方位');
  eq(t('weather.sec.params'), weather['zh-TW']['weather.sec.params'], '繁体气象分组');
  setLocale('zh-CN');
  eq(t('module.fos'), SHELL['zh-CN']['module.fos'], '回到简体');
});

if (failed) {
  console.log(`I18N SMOKE FAILED: ${failed} 项失败`);
  process.exit(1);
}
console.log('ALL PASS');

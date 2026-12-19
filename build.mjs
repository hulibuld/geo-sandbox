// build.mjs —— 打包并内联成单个可离线打开的 dist/index.html，末尾做静态扫描。
// 步骤：esbuild 把首屏（外壳 + 地形实验室，入口 src/main.js）打成一个 IIFE（bundle / minify / target es2020）；
//       其余五个模块各打成一个 IIFE——它们对 core.js 与外壳的 import 被换成读第一块里的同一份实例（不重复打包）；
//       第一块直接内联执行，其余五块以惰性文本块 <script type="text/plain" data-chunk="id"> 内联进 src/index.template.html，
//       页面出图后由 src/main.js 取出文本、创建 script 元素执行（不发起任何网络请求）；
//       → 写 dist/index.html → 静态扫描（扫产物全文，第一块与全部文本块都在内）。
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const MARK = '/*__BUNDLE__*/';
const CHUNK_MARK = '<!--__CHUNKS__-->';
const FORBIDDEN = ['<script src', '@import', 'fetch(', 'XMLHttpRequest', 'new Worker', 'importScripts'];
// favicon：只放行一条 data URI 图标声明（内容内联，不发起任何网络请求）；其余 <link 标签一律拒绝。
// 放行的写法必须完全匹配下面这一条：rel="icon"、href 以 data:image/svg+xml, 开头，
// data 部分只含百分号转义与安全字符（没有 < > " ' 空白 也没有地址），结尾是 "。
const ICON_LINK_RE = /<link rel="icon" href="data:image\/svg\+xml,[A-Za-z0-9._~%!$&'()*+,;=:@\/-]+">/g;
const ICON_LINK_MAX = 1;
// 允许出现的地址只有两类，其余 http(s):// 一律拒绝：
//   ① XML 命名空间字符串（如 http://www.w3.org/1999/xhtml）——不是资源加载；
//   ② 界面「公式与出处」里的出处链接——主机名取自《出处检索报告》里实际出现的地址，逐个列出；
//      主机名完全一致才算放行（前面带不带 www. 视为同一个主机）。
const NAMESPACE_HOSTS = ['w3.org'];
const CITATION_HOSTS = [
  'doi.org',
  'www.earth-science.net',
  'geo.oregonstate.edu',
  'skxjz.nhri.cn',
  'link.cnki.net',
  'cjournal.hep.com.cn',
  'search.napstic.cn',
  'www.public.asu.edu',
  'www.research.ed.ac.uk',
  'www.frontiersin.org',
  'www.tandfonline.com',
  'swatplus.gitbook.io',
  'www.scdot.org',
  'usbr.gov',
  'www.cv.ic.ac.uk',
  'dzhb.cdut.edu.cn',
  'xbzk.cqjtu.edu.cn',
  'www.las.ac.cn',
  'www.aeaweb.org',
  'saga-gis.sourceforge.io',
  'www.pku-atmos-acm.org',
  'cdn.standards.iteh.ai',
  'www.hjkx.ac.cn',
];
const URL_RE = /https?:\/\/[^\s"'`<>)\\]+/g;
const hostOfSafe = (url) => {
  try {
    return new URL(url).host;
  } catch (err) {
    return null; // 解析不出主机名的地址不放行
  }
};
const hostAllowed = (url, list) => {
  const host = hostOfSafe(url);
  if (!host) return false;
  const bare = host.replace(/^www\./, '');
  return list.some((h) => h === host || h.replace(/^www\./, '') === bare);
};
const urlKind = (url) => {
  if (hostAllowed(url, NAMESPACE_HOSTS)) return '命名空间';
  if (hostAllowed(url, CITATION_HOSTS)) return '出处链接';
  return '可疑';
};

// 首屏之外的模块：id、入口文件名、入口文件导出的登记函数名。
// 每一块打包成一个独立 IIFE，执行时把登记函数写到 globalThis.__geoChunks.fn[id]，由 src/main.js 调用。
const CHUNKS = [
  { id: 'fos', file: 'fos.js', register: 'registerFos' },
  { id: 'rainlab', file: 'rainlab.js', register: 'registerRainLab' },
  { id: 'debris', file: 'debris.js', register: 'registerDebris' },
  { id: 'weather', file: 'weather.js', register: 'registerWeather' },
  { id: 'heat', file: 'heat.js', register: 'registerHeat' },
  { id: 'flow', file: 'flow.js', register: 'registerFlow' },
];

// 第一块与后续分块共用的模块实例：后续分块里对它们的 import 被换成读全局对象 globalThis.__geoShared。
// core.js 持有全局状态与栅格缓存，外壳持有注册入口；四个纯计算内核（*.core.js）被多个模块同时用到，
// 各块各打包一份副本只是白占字节，也一律共用第一块里的那一份。
const SHARED = new Map([
  [realpathSync(resolve(root, 'src/core.js')), 'core'],
  [realpathSync(resolve(root, 'src/shell/index.js')), 'shell'],
  [realpathSync(resolve(root, 'src/modules/fos.core.js')), 'fos.core'],
  [realpathSync(resolve(root, 'src/modules/weather.core.js')), 'weather.core'],
  [realpathSync(resolve(root, 'src/modules/heat.core.js')), 'heat.core'],
  [realpathSync(resolve(root, 'src/modules/terrain.core.js')), 'terrain.core'],
]);

// 共用文件在 src/ 下的相对路径（分块核对用）
const SHARED_RELS = ['core.js', 'shell/index.js', 'modules/fos.core.js', 'modules/weather.core.js', 'modules/heat.core.js', 'modules/terrain.core.js'];

const sharedGlobals = {
  name: 'shared-globals',
  setup(b) {
    b.onResolve({ filter: /^\.\.?\// }, (args) => {
      if (args.kind === 'entry-point') return null;
      let key = null;
      try {
        key = SHARED.get(realpathSync(resolve(args.resolveDir, args.path)));
      } catch (err) {
        return null; // 解析不了就交给 esbuild 自己处理（它会给出更具体的报错）
      }
      return key ? { path: key, namespace: 'geo-shared' } : null;
    });
    b.onLoad({ filter: /.*/, namespace: 'geo-shared' }, (args) => ({
      contents: `module.exports = globalThis.__geoShared[${JSON.stringify(args.path)}];`,
      loader: 'js',
    }));
  },
};

const COMMON = {
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  write: false,
  legalComments: 'none',
  charset: 'utf8',
  logLevel: 'warning',
  metafile: true,
};

// 某次构建用到的源文件（相对工作区根的路径，升序）
const inputsOf = (metafile) => Object.keys(Object.values(metafile.outputs)[0].inputs).sort();

// 内联进 <script> 后，脚本里不能出现会提前结束标签或改变解析状态的序列（第一块与每个文本块都要转义）
const inline = (text) => text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const countOf = (text, re) => (text.match(re) || []).length;
const CLOSE_TAG = /<\/script/gi;
const COMMENT_OPEN = /<!--/g;

// 雨声片段：读 src/shell/audio/rain-loop.mp3，转成 base64 写进第一块里的占位符（内联进产物，不留任何地址）
const RAIN_AUDIO = resolve(root, 'src/shell/audio/rain-loop.mp3');
const RAIN_MARK = '__RAIN_LOOP_B64__';
const rainBytes = await readFile(RAIN_AUDIO);
const rainB64 = rainBytes.toString('base64');

const first = await build({ ...COMMON, entryPoints: [resolve(root, 'src/main.js')] });
const firstBundled = first.outputFiles[0].text;
if (firstBundled.split(RAIN_MARK).length !== 2) throw new Error(`第一块里应当恰好有一个雨声占位符 ${RAIN_MARK}`);
const firstText = firstBundled.replace(RAIN_MARK, () => rainB64);
const firstInputs = inputsOf(first.metafile);

const chunks = [];
for (const c of CHUNKS) {
  const r = await build({
    ...COMMON,
    plugins: [sharedGlobals],
    stdin: {
      contents:
        `import { ${c.register} } from './modules/${c.file}';\n` +
        `globalThis.__geoChunks.fn[${JSON.stringify(c.id)}] = ${c.register};\n`,
      resolveDir: resolve(root, 'src'),
      sourcefile: `chunk-${c.id}.js`,
      loader: 'js',
    },
  });
  chunks.push({ ...c, text: r.outputFiles[0].text, inputs: inputsOf(r.metafile) });
}

const tpl = await readFile(resolve(root, 'src/index.template.html'), 'utf8');
if (tpl.split(MARK).length !== 2) throw new Error(`模板里必须且只能有一个占位标记 ${MARK}`);
if (tpl.split(CHUNK_MARK).length !== 2) throw new Error(`模板里必须且只能有一个分块标记 ${CHUNK_MARK}`);
const chunkHtml = chunks.map((c) => `<script type="text/plain" data-chunk="${c.id}">${inline(c.text)}</script>`).join('\n');
const html = tpl.replace(MARK, () => inline(firstText)).replace(CHUNK_MARK, () => chunkHtml);

const distDir = resolve(root, 'dist');
await mkdir(distDir, { recursive: true });
const outFile = resolve(distDir, 'index.html');
await writeFile(outFile, html);

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const escNote = (text) => `（内联前转义 </script ${countOf(text, CLOSE_TAG)} 处、<!-- ${countOf(text, COMMENT_OPEN)} 处）`;
console.log(`第一块（首屏：外壳 + 地形实验室）：JS ${kb(Buffer.byteLength(firstText))}，${firstInputs.length} 个源文件${escNote(firstText)}`);
console.log(`雨声片段：${kb(rainBytes.length)}，内联 base64 ${kb(Buffer.byteLength(rainB64))}`);
for (const c of chunks) {
  console.log(`分块 ${c.id}：JS ${kb(Buffer.byteLength(c.text))}，${c.inputs.length} 个源文件${escNote(c.text)}`);
}
console.log(`产物：dist/index.html ${kb(Buffer.byteLength(html))}（${Buffer.byteLength(html)} 字节）`);
const files = await readdir(distDir);
console.log(`dist 目录文件：${files.join('、')}`);
let failed = files.length !== 1 || files[0] !== 'index.html';
if (failed) console.log('  失败：dist 里应当只有 index.html 一个文件');

// ---------------------------------------------------------------- 分块核对
// 第一块里不能出现五个后续模块的入口文件；每个分块里不能出现共用的 core.js、外壳与四个纯计算内核。
console.log('分块核对：');
const endsWithSrc = (list, rel) => list.find((f) => f.endsWith(`src/${rel}`)) || null;
for (const rel of SHARED_RELS) {
  if (!endsWithSrc(firstInputs, rel)) {
    console.log(`  第一块里没有共用的 src/${rel}  ← 失败`);
    failed = true;
  }
}
for (const c of chunks) {
  const hit = endsWithSrc(firstInputs, `modules/${c.file}`);
  if (hit) {
    console.log(`  第一块不应包含 ${hit}  ← 失败`);
    failed = true;
  }
  if (!endsWithSrc(c.inputs, `modules/${c.file}`)) {
    console.log(`  分块 ${c.id} 里没有 src/modules/${c.file}  ← 失败`);
    failed = true;
  }
  for (const rel of SHARED_RELS) {
    const shared = endsWithSrc(c.inputs, rel);
    if (shared) {
      console.log(`  分块 ${c.id} 不应重复打包 ${shared}  ← 失败`);
      failed = true;
    }
  }
}
const chunkTags = countOf(html, /<script type="text\/plain" data-chunk="/g);
console.log(`  第一块源文件 ${firstInputs.length} 个；文本块 ${chunkTags} 个（应为 ${CHUNKS.length} 个）`);
if (chunkTags !== CHUNKS.length) {
  console.log('  文本块数量不对  ← 失败');
  failed = true;
}
if (!failed) console.log('  五个后续模块只存在于各自的文本块里，共用实例没有重复打包。');

// ---------------------------------------------------------------- 静态扫描
// 计划书硬边界第 7 条：产物里不得出现 <link 标签，唯一的例外是一条 data URI 图标声明（ICON_LINK_RE）。
// 扫描直接扫产物全文：放行的那一条先单独数出来，其余 <link 一律算失败。
console.log('静态扫描（产物全文，含第一块与全部文本块）：');
for (const pat of FORBIDDEN) {
  const n = html.split(pat).length - 1;
  console.log(`  ${pat.padEnd(16)} ${n} 处${n ? '  ← 失败' : ''}`);
  if (n) failed = true;
}
const iconLinks = html.match(ICON_LINK_RE) || [];
const otherLinks = html.split('<link').length - 1 - iconLinks.length;
console.log(`  <link 标签        ${iconLinks.length + otherLinks} 处（data URI 图标声明 ${iconLinks.length} 处，至多 ${ICON_LINK_MAX} 处；其余 ${otherLinks} 处）`);
if (iconLinks.length > ICON_LINK_MAX) {
  console.log(`  data URI 图标声明超过 ${ICON_LINK_MAX} 条  ← 失败`);
  failed = true;
}
if (otherLinks > 0) {
  console.log('  出现了图标声明之外的 link 标签  ← 失败');
  failed = true;
}
if (iconLinks.some((l) => /https?:\/\//.test(l))) {
  console.log('  图标声明里出现了 http(s) 地址  ← 失败');
  failed = true;
}

const hits = [];
const re = /https?:\/\//g;
let m;
while ((m = re.exec(html))) {
  const url = (/https?:\/\/[^\s"'`<>)\\]+/.exec(html.slice(m.index)) || [html.slice(m.index, m.index + 60)])[0];
  const from = Math.max(0, m.index - 40);
  const to = Math.min(html.length, m.index + url.length + 40);
  const context = html.slice(from, to).replace(/\s+/g, ' ');
  const kind = urlKind(url);
  hits.push({ url, context, kind, ok: kind !== '可疑' });
}
console.log(`  http:// 与 https:// 出现处：${hits.length} 处`);
const usedHosts = new Set(hits.map((h) => hostOfSafe(h.url)).filter(Boolean));
console.log(`  放行清单：出处主机 ${CITATION_HOSTS.length} 个 + XML 命名空间；产物里实际用到 ${usedHosts.size} 个主机`);
for (const h of hits) {
  console.log(`    [${h.kind}] ${h.url}`);
  console.log(`      上下文：…${h.context}…`);
  if (!h.ok) failed = true;
}
if (!hits.some((h) => !h.ok)) console.log('  其余无外部地址；以上均为 XML 命名空间字符串或已登记的出处链接，不是资源加载。');

// ---------------------------------------------------------------- 出处三要素扫描
// 计划书硬边界第 2 条：界面「公式与出处」里的每条出处都要有作者、年份、期刊。
// 判据（可跑）：
//   ① 登记表 src/modules/citations.js 里每一项都要有作者、年份（四位整数）、期刊、论文名称、链接地址，地址要在放行清单里；
//   ② 模块词典里每个「出处」后面必须紧跟一条已登记的规范式「作者（年份）期刊」；
//   ③ 带出处标记（出处 / 参照参数 / 公式形式 / 参照线族）的行里不得出现规范式之外的年份（地址里的数字不算）；
//   ④ 词典里每个出处链接的地址与文字都要和登记表一致（链接文字就是论文名称），链接之外不出现网址；
//   ⑤ 产物里每条已登记的规范式与每个链接地址至少出现一次（表里没有死条目，界面确实显示它们）；
//   ⑥ rainlab.core.js 的 REFERENCE.citation / splitCitation 也是规范式。
const { CITATIONS, cite } = await import(pathToFileURL(resolve(root, 'src/modules/citations.js')));
const plainText = (text) => text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const withoutUrls = (text) => text.replace(URL_RE, '');
const YEAR_RE = /(18|19|20)\d{2}/g;
const CITE_MARKERS = ['出处', '参照参数', '公式形式', '参照线族'];
const ANCHOR_RE = /<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
const citeTexts = Object.keys(CITATIONS).map((id) => ({ id, text: cite(id) }));
const titleByUrl = new Map(Object.values(CITATIONS).map((c) => [c.url, c.title]));
const citeProblems = [];

for (const [id, c] of Object.entries(CITATIONS)) {
  const authors = typeof c.authors === 'string' ? c.authors.trim() : '';
  const journal = typeof c.journal === 'string' ? c.journal.trim() : '';
  const title = typeof c.title === 'string' ? c.title.trim() : '';
  const url = typeof c.url === 'string' ? c.url.trim() : '';
  const year = Number(c.year);
  if (authors.length < 2) citeProblems.push(`出处表 ${id}：缺作者`);
  if (!(Number.isInteger(year) && year >= 1800 && year <= 2100)) citeProblems.push(`出处表 ${id}：年份不是四位整数（${c.year}）`);
  if (journal.length < 2) citeProblems.push(`出处表 ${id}：缺期刊`);
  if (title.length < 2) citeProblems.push(`出处表 ${id}：缺论文名称`);
  if (!/^https?:\/\//.test(url)) citeProblems.push(`出处表 ${id}：缺链接地址`);
  else if (urlKind(url) === '可疑') citeProblems.push(`出处表 ${id}：链接地址不在放行清单里：${url}`);
}

const DICT_MODULES = ['debris', 'fos', 'rainlab', 'weather', 'heat', 'terrain', 'compare', 'flow'];
for (const name of DICT_MODULES) {
  const mod = await import(pathToFileURL(resolve(root, `src/modules/${name}.i18n.js`)));
  const zh = (mod.dict && mod.dict['zh-CN']) || {};
  for (const [key, raw] of Object.entries(zh)) {
    if (typeof raw !== 'string') continue;
    const full = plainText(raw);
    // 出处链接：地址与文字都要和登记表一致；链接之外不出现网址（界面上不显示网址）
    for (const a of full.matchAll(ANCHOR_RE)) {
      const [, href, label] = a;
      if (!titleByUrl.has(href)) citeProblems.push(`${name}.i18n.js 的 ${key}：链接地址没有登记在 citations.js 里：${href}`);
      else if (titleByUrl.get(href) !== label) {
        citeProblems.push(`${name}.i18n.js 的 ${key}：链接文字「${label}」不是登记的论文名称「${titleByUrl.get(href)}」`);
      }
    }
    if (/https?:\/\//.test(full.replace(ANCHOR_RE, ''))) citeProblems.push(`${name}.i18n.js 的 ${key}：链接之外出现了网址`);
    // 规范式与年份核对不看地址里的数字（地址里本来就有年份）
    const text = plainText(withoutUrls(raw));
    // 分组标题「公式与出处」不算一条出处
    const bare = text.split('公式与出处').join('');
    let i = 0;
    while ((i = bare.indexOf('出处', i)) >= 0) {
      const rest = bare.slice(i + 2);
      if (!citeTexts.some((c) => rest.startsWith(`：${c.text}`))) {
        citeProblems.push(`${name}.i18n.js 的 ${key}：第 ${i + 1} 处「出处」后面不是已登记的规范式`);
      }
      i += 2;
    }
    let stripped = text;
    for (const c of citeTexts) stripped = stripped.split(c.text).join('');
    for (const line of stripped.split('<br>')) {
      if (!CITE_MARKERS.some((m) => line.includes(m))) continue;
      const years = line.match(YEAR_RE);
      if (years) citeProblems.push(`${name}.i18n.js 的 ${key}：出处行里有未登记的年份 ${years.join('、')}`);
    }
  }
}

const { REFERENCE } = await import(pathToFileURL(resolve(root, 'src/modules/rainlab.core.js')));
for (const key of ['citation', 'splitCitation']) {
  const value = plainText(String(REFERENCE[key] || ''));
  if (!citeTexts.some((c) => value.startsWith(`出处：${c.text}`))) {
    citeProblems.push(`rainlab.core.js 的 REFERENCE.${key} 不是已登记的规范式`);
  }
}

const htmlPlain = plainText(html);
for (const c of citeTexts) {
  if (!htmlPlain.includes(c.text)) citeProblems.push(`产物里找不到出处 ${c.id} 的规范式「${c.text}」`);
}
// 登记表本身也打包进产物，所以这里查的是界面上的链接（<a href="地址"）而不是地址本身
for (const [id, c] of Object.entries(CITATIONS)) {
  if (!html.includes(`<a href="${c.url}"`) && !html.includes(`<a href=\\"${c.url}\\"`)) {
    citeProblems.push(`产物里找不到出处 ${id} 的链接 <a href="${c.url}">`);
  }
}

console.log('出处三要素扫描：');
if (citeProblems.length) {
  for (const p of citeProblems) console.log(`  ${p}  ← 失败`);
  failed = true;
} else {
  console.log(`  登记表 ${citeTexts.length} 条，词典与产物里的出处全部是规范式「作者（年份）期刊」，链接文字全部是登记的论文名称`);
}

if (failed) {
  console.log('BUILD FAILED');
  process.exit(1);
}
console.log('BUILD OK');

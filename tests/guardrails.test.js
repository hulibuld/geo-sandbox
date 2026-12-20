import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITATIONS } from '../src/core/citations.js';
import { DICT, LOCALES } from '../src/i18n/dict.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = join(ROOT, 'src');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const sha = (p) => createHash('sha256').update(readFileSync(join(ROOT, p))).digest('hex');
const lineCount = (p) => {
  const s = read(p);
  return s.endsWith('\n') ? s.split('\n').length - 1 : s.split('\n').length;
};
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

const FROZEN = {
  'src/core/physics/core.js': '7024dc872554b4aa48b2fada27f2cd909edf01eb127141d936a85136e1ae60b7',
  'src/core/physics/water.js': '5ddf96372bf4ee906070f6776ed069a5388fad80f12a937a2f3be48768b9835f',
  'src/core/physics/terrain.core.js': '0733850429a0b18d2dbd1f2714665c6572447dfa28a3f63b598f21557f3bf491',
  'src/core/physics/fos.core.js': '1399de181ba2dfa7e0e8921dc16265d87687d981289b910711f194ce32957bd4',
  'src/core/physics/fos.dynamics.js': 'dad6cdfa621b7837113b97814a9a6f3796559c67f09424480d2502a73258784c',
  'src/core/physics/debris.core.js': '54723255a86772078c04fd1d3211d42b4ba0dd1fdb1fda89677423530f894a27',
  'src/core/physics/weather.core.js': '235fde37b8221d14013be7ce1636080199b0780052dd66579e9449c61692feb2',
  'src/core/citations.js': 'ff442b64e1ebd7d1b7f6a638c60b6eeaca5e3e1a48bf79137708c62891788524',
};

const CITATION_HOSTS = [
  'doi.org', 'www.earth-science.net', 'geo.oregonstate.edu', 'skxjz.nhri.cn', 'link.cnki.net',
  'cjournal.hep.com.cn', 'search.napstic.cn', 'www.public.asu.edu', 'www.research.ed.ac.uk',
  'www.frontiersin.org', 'www.tandfonline.com', 'swatplus.gitbook.io', 'www.scdot.org', 'usbr.gov',
  'www.cv.ic.ac.uk', 'dzhb.cdut.edu.cn', 'xbzk.cqjtu.edu.cn', 'www.las.ac.cn', 'www.aeaweb.org',
  'saga-gis.sourceforge.io', 'www.pku-atmos-acm.org', 'cdn.standards.iteh.ai', 'www.hjkx.ac.cn',
];
const hostAllowed = (url) => {
  try {
    const host = new URL(url).host.replace(/^www\./, '');
    return CITATION_HOSTS.some((h) => h.replace(/^www\./, '') === host);
  } catch (e) {
    return false;
  }
};

describe('guardrails', () => {
  it('冻结内核与文献表 SHA-256 指纹锁定', () => {
    for (const [file, hash] of Object.entries(FROZEN)) expect(sha(file), file).toBe(hash);
  });

  it('文献三要素齐全且主机名在白名单内', () => {
    const list = Object.values(CITATIONS);
    expect(list.length).toBeGreaterThan(0);
    for (const c of list) {
      expect(c.authors && c.journal && c.title, c.title).toBeTruthy();
      expect(Number.isInteger(c.year) && c.year >= 1900 && c.year <= 2100, c.title).toBe(true);
      expect(/^https?:\/\//.test(c.url), c.url).toBe(true);
      expect(hostAllowed(c.url), c.url).toBe(true);
    }
  });

  it('citations.js 之外不得硬编码外部链接', () => {
    const bad = [];
    for (const p of walk(SRC)) {
      if (!/\.(js|jsx|css)$/.test(p)) continue;
      const rel = p.slice(SRC.length + 1).replace(/\\/g, '/');
      if (rel === 'core/citations.js' || rel === 'core/physics/core.js') continue;
      const text = readFileSync(p, 'utf8');
      for (const m of text.matchAll(/https?:\/\/[^\s"'`<>)\\]/g)) {
        const url = m[0];
        if (hostAllowed(url) || /(^|\.)w3\.org$/.test(new URL(url).host)) continue;
        bad.push(`${rel}: ${url}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('三语词典 key 完全对齐、无空值、无 HTML、≤180 个 key', () => {
    const base = Object.keys(DICT['zh-CN']).sort();
    expect(base.length).toBeLessThanOrEqual(180);
    for (const loc of LOCALES) {
      expect(Object.keys(DICT[loc]).sort(), loc).toEqual(base);
      for (const k of base) {
        const v = DICT[loc][k];
        expect(typeof v === 'string' && v.trim().length > 0, `${loc}:${k}`).toBe(true);
        expect(/<[^>]*>/.test(v), `${loc}:${k}`).toBe(false);
      }
    }
    for (const f of ['src/i18n/zh-CN.js', 'src/i18n/zh-TW.js', 'src/i18n/en.js']) {
      expect(lineCount(f), f).toBeLessThanOrEqual(260);
    }
    expect(lineCount('src/i18n/dict.js')).toBeLessThanOrEqual(40);
    expect(lineCount('src/i18n/index.js')).toBeLessThanOrEqual(50);
  });

  it('测绘仪器 CSS 红线：无 backdrop-filter、圆角不超过 3px', () => {
    const cssFiles = walk(join(SRC, 'styles')).filter((p) => p.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThan(0);
    for (const p of cssFiles) {
      const text = readFileSync(p, 'utf8');
      expect(/backdrop-filter/i.test(text), p).toBe(false);
      for (const m of text.matchAll(/border-radius\s*:\s*([^;]+)/g)) {
        const raw = m[1].trim();
        const px = raw.match(/^(\d+(?:\.\d+)?)px$/);
        const zero = raw === '0';
        expect(zero || (px && Number(px[1]) <= 3), `${p}: ${raw}`).toBe(true);
      }
    }
  });

  it('terrainShader.js 不超过 250 行', () => {
    expect(lineCount('src/scene/terrainShader.js')).toBeLessThanOrEqual(250);
  });

  it('非冻结区新建文件不超过 350 行', () => {
    const over = [];
    for (const p of walk(SRC)) {
      if (!/\.(js|jsx|css)$/.test(p)) continue;
      if (p.includes(`${join('core', 'physics')}`)) continue;
      const rel = p.slice(SRC.length + 1).replace(/\\/g, '/');
      const n = lineCount('src/' + rel);
      if (n > 350) over.push(`${rel}: ${n}`);
    }
    expect(over).toEqual([]);
  });
});

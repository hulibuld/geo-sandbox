// png.core.js —— 手写最小 PNG 16 位灰度编码器 / 解码器。
// 只产单通道 16 位灰度（bitDepth=16, colorType=0），每样本大端；zlib 流用未压缩存储块，Node 与浏览器都能同步跑。
// 约束：纯函数，不碰 DOM、不碰 three、不发起网络请求。

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

let crcTable = null;
function table() {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  return crcTable;
}

// crc32(bytes) → 无符号 32 位
export function crc32(bytes) {
  const t = table();
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// adler32(bytes) → 无符号 32 位（zlib 校验和）
export function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function concat(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function chunk(type, data) {
  const out = new Uint8Array(8 + data.length + 4);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc, false);
  return out;
}

// 扫描行原始流：每行 1 个过滤字节 0 + width 个 16 位大端样本
function packRows(width, height, values) {
  const raw = new Uint8Array(height * (1 + width * 2));
  let o = 0;
  for (let y = 0; y < height; y++) {
    raw[o++] = 0; // 过滤类型 0（None）
    for (let x = 0; x < width; x++) {
      const v = values[y * width + x] & 0xffff;
      raw[o++] = (v >>> 8) & 0xff;
      raw[o++] = v & 0xff;
    }
  }
  return raw;
}

// zlib 未压缩存储块：头 0x78 0x01 + 若干 BFINAL/BTYPE=00 块 + Adler32 大端
function zlibStored(raw) {
  const max = 65535;
  const blocks = Math.max(1, Math.ceil(raw.length / max));
  const out = new Uint8Array(2 + raw.length + blocks * 5 + 4);
  let o = 0;
  out[o++] = 0x78;
  out[o++] = 0x01;
  let p = 0;
  for (let b = 0; b < blocks; b++) {
    const len = Math.min(max, raw.length - p);
    out[o++] = b === blocks - 1 ? 1 : 0; // BFINAL | (BTYPE=00 << 1)，字节已对齐
    out[o++] = len & 0xff;
    out[o++] = (len >>> 8) & 0xff;
    const nlen = ~len & 0xffff;
    out[o++] = nlen & 0xff;
    out[o++] = (nlen >>> 8) & 0xff;
    out.set(raw.subarray(p, p + len), o);
    o += len;
    p += len;
  }
  const ad = adler32(raw);
  out[o++] = (ad >>> 24) & 0xff;
  out[o++] = (ad >>> 16) & 0xff;
  out[o++] = (ad >>> 8) & 0xff;
  out[o++] = ad & 0xff;
  return out.subarray(0, o);
}

function buildPng(width, height, zlibBytes) {
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width, false);
  dv.setUint32(4, height, false);
  ihdr[8] = 16; // bitDepth
  ihdr[9] = 0; // colorType 灰度
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  return concat([new Uint8Array(PNG_SIG), chunk('IHDR', ihdr), chunk('IDAT', zlibBytes), chunk('IEND', new Uint8Array(0))]);
}

// encodeGray16({ width, height, values }) → Uint8Array（PNG 文件字节），同步
export function encodeGray16({ width, height, values }) {
  if (!(width > 0) || !(height > 0)) throw new Error('encodeGray16：宽高必须为正');
  if (!values || values.length !== width * height) throw new Error('encodeGray16：像素数量与宽高不符');
  const raw = packRows(width, height, values);
  return buildPng(width, height, zlibStored(raw));
}

// encodeGray16Async({ width, height, values }) → Promise<Uint8Array>
// 环境提供 CompressionStream 时用 deflate 压缩（浏览器异步导出更省内存），否则退回同步存储块版本。
export async function encodeGray16Async({ width, height, values }) {
  if (typeof CompressionStream !== 'function' || typeof Blob !== 'function' || typeof Response !== 'function') {
    return encodeGray16({ width, height, values });
  }
  try {
    const raw = packRows(width, height, values);
    const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'));
    const zlibBytes = new Uint8Array(await new Response(stream).arrayBuffer());
    return buildPng(width, height, zlibBytes);
  } catch (e) {
    return encodeGray16({ width, height, values });
  }
}

// 解析只含未压缩存储块的 zlib 流（与 zlibStored 对应）
function inflateStored(z) {
  if (z.length < 6) throw new Error('decodeGray16：zlib 流过短');
  if ((z[0] & 0x0f) !== 8) throw new Error('decodeGray16：不是 deflate 压缩方法');
  if (((z[0] << 8) | z[1]) % 31 !== 0) throw new Error('decodeGray16：zlib 头校验失败');
  let o = 2;
  const out = [];
  for (;;) {
    if (o + 5 > z.length) throw new Error('decodeGray16：zlib 块被截断');
    const head = z[o++];
    const final = head & 1;
    const btype = (head >> 1) & 3;
    if (btype !== 0) throw new Error('decodeGray16：只支持未压缩存储块');
    const len = z[o] | (z[o + 1] << 8);
    const nlen = z[o + 2] | (z[o + 3] << 8);
    o += 4;
    if ((~len & 0xffff) !== nlen) throw new Error('decodeGray16：存储块长度校验失败');
    if (o + len + 4 > z.length) throw new Error('decodeGray16：存储块数据被截断');
    for (let i = 0; i < len; i++) out.push(z[o++]);
    if (final) break;
  }
  const raw = Uint8Array.from(out);
  const ad = ((z[o] << 24) | (z[o + 1] << 16) | (z[o + 2] << 8) | z[o + 3]) >>> 0;
  if (ad !== adler32(raw)) throw new Error('decodeGray16：Adler32 校验失败');
  return raw;
}

// decodeGray16(bytes) → { width, height, values: Uint16Array }，同步
// 校验签名、IHDR、每块 CRC32、zlib 存储块与 Adler32。
export function decodeGray16(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length < 8 + 12 + 12) throw new Error('decodeGray16：文件过短');
  for (let i = 0; i < 8; i++) if (b[i] !== PNG_SIG[i]) throw new Error('decodeGray16：PNG 签名不对');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let off = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (off + 8 <= b.length) {
    const len = dv.getUint32(off, false);
    const type = String.fromCharCode(b[off + 4], b[off + 5], b[off + 6], b[off + 7]);
    const dataStart = off + 8;
    const crcPos = dataStart + len;
    if (crcPos + 4 > b.length) throw new Error(`decodeGray16：${type} 块被截断`);
    const stored = dv.getUint32(crcPos, false);
    const calc = crc32(b.subarray(off + 4, crcPos));
    if (stored !== calc) throw new Error(`decodeGray16：${type} 块 CRC 校验失败`);
    const data = b.subarray(dataStart, crcPos);
    if (type === 'IHDR') {
      if (len !== 13) throw new Error('decodeGray16：IHDR 长度不对');
      width = dv.getUint32(dataStart, false);
      height = dv.getUint32(dataStart + 4, false);
      bitDepth = b[dataStart + 8];
      colorType = b[dataStart + 9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      off = crcPos + 4;
      break;
    }
    off = crcPos + 4;
  }
  if (!(width > 0) || !(height > 0)) throw new Error('decodeGray16：缺 IHDR');
  if (bitDepth !== 16 || colorType !== 0) throw new Error(`decodeGray16：只支持 16 位灰度（当前 ${bitDepth}/${colorType}）`);
  if (!idat.length) throw new Error('decodeGray16：缺 IDAT');
  const raw = inflateStored(concat(idat));
  const stride = 1 + width * 2;
  if (raw.length !== height * stride) throw new Error('decodeGray16：扫描行长度不对');
  const values = new Uint16Array(width * height);
  let o = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[o++];
    if (filter !== 0) throw new Error(`decodeGray16：不支持的过滤类型 ${filter}`);
    for (let x = 0; x < width; x++) {
      values[y * width + x] = (raw[o] << 8) | raw[o + 1];
      o += 2;
    }
  }
  return { width, height, values };
}

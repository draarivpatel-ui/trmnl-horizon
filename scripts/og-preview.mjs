// Renders the social preview card (docs/og-preview.png, 1200 x 630) with headless Chrome.
// Node stdlib only. Usage: node scripts/og-preview.mjs
// Env: CHROME_PATH points at a Chrome or Chromium binary when it is not in the default location.
// On macOS, keep the render off the foreground:
//   taskpolicy -c background nice -n 15 node scripts/og-preview.mjs
//
// The card markup below is served on 127.0.0.1, captured at 2x device scale and box filtered
// down to 1200 x 630, so the PNG depends only on this file, the installed fonts and the Chrome
// build. A throwaway Chrome profile in one temp folder is removed on exit, together with the
// local server, whether the run succeeds or fails.

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'docs', 'og-preview.png');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const CARD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>TRMNL-Horizon preview card</title>
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #e7e3d8; }
  svg { display: block; width: 1200px; height: 630px; }
</style>
</head>
<body>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TRMNL-Horizon social preview">
  <defs>
    <pattern id="dither" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#f4f1e6"/>
      <rect x="0" y="0" width="2" height="2" fill="#141517"/>
      <rect x="4" y="2" width="2" height="2" fill="#141517"/>
      <rect x="2" y="5" width="2" height="2" fill="#141517"/>
      <rect x="6" y="6" width="2" height="2" fill="#141517"/>
    </pattern>
    <pattern id="dense" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#f4f1e6"/>
      <rect x="0" y="0" width="2" height="2" fill="#141517"/>
      <rect x="3" y="3" width="2" height="2" fill="#141517"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#e7e3d8"/>
  <path d="M0 0H1200V26H0Z" fill="#222326"/>
  <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif">
    <text x="72" y="151" font-size="72" font-weight="850" letter-spacing="-3" fill="#141517">TRMNL-<tspan fill="#d95d24">Horizon</tspan></text>
    <g>
      <rect x="72" y="210" width="166" height="96" rx="14" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="2"/>
      <text x="94" y="247" font-size="16" fill="#55534d">framebuffer</text>
      <text x="94" y="286" font-size="31" font-weight="850" fill="#141517">800 x 480</text>
      <rect x="254" y="210" width="142" height="96" rx="14" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="2"/>
      <text x="276" y="247" font-size="16" fill="#55534d">ink</text>
      <text x="276" y="286" font-size="34" font-weight="850" fill="#141517">1-bit</text>
      <rect x="412" y="210" width="150" height="96" rx="14" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="2"/>
      <text x="434" y="247" font-size="16" fill="#55534d">battery</text>
      <text x="434" y="286" font-size="34" font-weight="850" fill="#2c8a56">46 days</text>
    </g>
    <g font-size="20" font-weight="750">
      <rect x="72" y="352" width="142" height="48" rx="8" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="1.7"/>
      <text x="143" y="383" text-anchor="middle" fill="#141517">BYOS server</text>
      <rect x="230" y="352" width="170" height="48" rx="8" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="1.7"/>
      <text x="315" y="383" text-anchor="middle" fill="#141517">Atkinson dither</text>
      <rect x="416" y="352" width="150" height="48" rx="8" fill="#f5f2e9" stroke="#1c1d1f" stroke-width="1.7"/>
      <text x="491" y="383" text-anchor="middle" fill="#141517">Liquid export</text>
    </g>
  </g>
  <g>
    <rect x="676" y="62" width="452" height="452" rx="30" fill="#222326" stroke="#101113" stroke-width="4"/>
    <rect x="699" y="89" width="406" height="336" rx="8" fill="#18191b" stroke="#3a3d42" stroke-width="3"/>
    <rect x="721" y="111" width="362" height="292" fill="#f4f1e6"/>
    <rect x="721" y="111" width="362" height="292" fill="url(#dither)" opacity="0.13"/>
    <rect x="745" y="137" width="118" height="18" fill="#141517"/>
    <rect x="745" y="169" width="206" height="10" fill="#141517" opacity="0.82"/>
    <rect x="745" y="191" width="156" height="10" fill="#141517" opacity="0.66"/>
    <rect x="745" y="224" width="314" height="74" fill="url(#dense)" stroke="#141517" stroke-width="3"/>
    <path d="M760 277L785 247L812 267L842 236L873 260L904 232L935 270L966 244L1000 255L1038 230" fill="none" stroke="#141517" stroke-width="5" stroke-linejoin="round"/>
    <rect x="745" y="322" width="92" height="54" fill="#141517"/>
    <rect x="851" y="322" width="92" height="54" fill="#f4f1e6" stroke="#141517" stroke-width="3"/>
    <rect x="957" y="322" width="92" height="54" fill="#f4f1e6" stroke="#141517" stroke-width="3"/>
    <rect x="745" y="322" width="18" height="54" fill="#d95d24"/>
    <g font-family="ui-monospace, 'SF Mono', Menlo, Consolas, monospace" font-size="15" fill="#141517">
      <text x="864" y="345">BMP</text>
      <text x="864" y="365">48 kB</text>
      <text x="970" y="345">POLL</text>
      <text x="970" y="365">900 s</text>
    </g>
    <path d="M721 403H1083" stroke="#141517" stroke-width="3"/>
    <circle cx="1092" cy="465" r="8" fill="#d95d24"/>
    <rect x="704" y="444" width="120" height="9" rx="4.5" fill="#3a3d42"/>
  </g>
  <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif">
    <rect x="72" y="528" width="48" height="48" rx="6" fill="#222326"/>
    <rect x="80" y="536" width="32" height="21" fill="#f4f1e6"/>
    <rect x="84" y="541" width="12" height="2" fill="#141517"/>
    <rect x="84" y="546" width="20" height="2" fill="#141517"/>
    <rect x="80" y="562" width="9" height="5" fill="#d95d24"/>
    <text x="136" y="561" font-size="30" font-weight="850" fill="#141517">TRMNL-Horizon</text>
    <text x="1128" y="560" text-anchor="end" font-family="ui-monospace, 'SF Mono', Menlo, Consolas, monospace" font-size="20" fill="#55534d">aariv.xyz/trmnl-horizon</text>
  </g>
</svg>
</body>
</html>`;

/* ---------- PNG codec (8 bit RGB and RGBA, no interlacing) ---------- */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  let channels = 0;
  const idat = [];
  for (let offset = 8; offset + 12 <= buf.length;) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (crc32(buf.subarray(offset + 4, offset + 8 + length)) !== buf.readUInt32BE(offset + 8 + length)) {
      throw new Error(`corrupt ${type} chunk`);
    }
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const depth = data[8];
      const colorType = data[9];
      if (depth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error(`unsupported PNG format: depth ${depth}, type ${colorType}`);
      if (data[10] !== 0 || data[11] !== 0 || data[12] !== 0) throw new Error('unsupported PNG compression, filter or interlace');
      channels = colorType === 2 ? 3 : 4;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    const row = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y ? pixels.subarray((y - 1) * stride, y * stride) : null;
    raw.copy(row, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const corner = prior && x >= channels ? prior[x - channels] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, corner)) & 0xff;
      else if (filter !== 0) throw new Error(`unsupported PNG filter ${filter}`);
    }
  }
  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Averages each SCALE x SCALE block. Colors are weighted by alpha so transparent edges stay clean. */
function downsample(image) {
  const { channels, pixels } = image;
  const width = image.width / SCALE;
  const height = image.height / SCALE;
  const opaque = channels === 3 || !pixels.some((v, i) => i % 4 === 3 && v !== 255);
  const outChannels = opaque ? 3 : 4;
  const out = Buffer.alloc(width * height * outChannels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const i = ((y * SCALE + dy) * image.width + x * SCALE + dx) * channels;
          const alpha = channels === 4 ? pixels[i + 3] : 255;
          r += pixels[i] * alpha;
          g += pixels[i + 1] * alpha;
          b += pixels[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * width + x) * outChannels;
      out[o] = Math.round(r / a);
      out[o + 1] = Math.round(g / a);
      out[o + 2] = Math.round(b / a);
      if (outChannels === 4) out[o + 3] = Math.round(a / (SCALE * SCALE));
    }
  }
  return { width, height, channels: outChannels, pixels: out };
}

/* ---------- Capture ---------- */

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function serveCard(html) {
  const body = Buffer.from(html, 'utf8');
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-length': body.length });
    res.end(body);
  });
  return new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolvePromise({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

function capture(url, workDir) {
  const shot = join(workDir, 'capture.png');
  const args = [
    '--headless=new',
    `--user-data-dir=${join(workDir, 'profile')}`,
    `--screenshot=${shot}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--force-device-scale-factor=${SCALE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--metrics-recording-only',
    '--mute-audio',
    '--lang=en-US',
    '--virtual-time-budget=2000',
    '--run-all-compositor-stages-before-draw',
    url,
  ];
  return new Promise((resolvePromise, reject) => {
    const chrome = spawn(findChrome(), args, { stdio: 'ignore' });
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error('Chrome capture timed out'));
    }, 60000);
    chrome.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    chrome.once('exit', (code) => {
      clearTimeout(timer);
      if (code === 0 && existsSync(shot)) resolvePromise(readFileSync(shot));
      else reject(new Error(`Chrome capture failed (exit ${code})`));
    });
  });
}

async function main() {
  const workDir = mkdtempSync(join(tmpdir(), 'og-preview-'));
  let handle = null;
  try {
    handle = await serveCard(CARD);
    const shot = await capture(handle.url, workDir);
    const image = decodePng(shot);
    if (image.width !== WIDTH * SCALE || image.height !== HEIGHT * SCALE) {
      throw new Error(`captured ${image.width}x${image.height}, expected ${WIDTH * SCALE}x${HEIGHT * SCALE}`);
    }
    const png = encodePng(downsample(image));
    mkdirSync(dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, png);
    console.log(`${OUTPUT} ${WIDTH}x${HEIGHT} ${png.length} bytes sha256 ${createHash('sha256').update(png).digest('hex')}`);
  } finally {
    if (handle) {
      handle.server.closeAllConnections();
      await new Promise((done) => handle.server.close(done));
    }
    rmSync(workDir, { recursive: true, force: true });
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => process.exit(130));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

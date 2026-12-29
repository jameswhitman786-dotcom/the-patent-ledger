#!/usr/bin/env node
/**
 * Zero-dependency deterministic Chrome CDP -> FFmpeg pipe renderer.
 * Uses already-installed Google Chrome + Node 22 built-in WebSocket + FFmpeg.
 * Pipes JPEG canvas frames directly into FFmpeg stdin so RAM & disk stay minimal (i5-6300U friendly).
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
function getArg(name, fallback) {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}

const durationSec = Number(getArg('--duration', '60'));
const fps = Number(getArg('--fps', '24'));
const totalFrames = Math.round(durationSec * fps);
const root = path.resolve(import.meta.dirname, '..', '..');
const dist = path.join(root, 'dist');
const outFile = path.resolve(root, getArg('--out', 'out/ep23_pilot_60s_fr.mp4'));
const audioFile = path.join(root, 'public/audio/ep23/master_mix_14lufs.wav');
const srtFile = path.join(root, 'public/subtitles/ep23_pilot_fr.srt');

fs.mkdirSync(path.dirname(outFile), { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.otf': 'font/otf',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safe = path.normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, '');
      const fp = path.join(dist, safe === '/' ? 'index.html' : safe);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, port: addr.port });
    });
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Chromium binary found. Set CHROME_PATH env var.');
}

async function waitForJson(url, timeoutMs = 15000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 1;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = this.seq++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

const { srv, port } = await startServer();
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'patent-ledger-cdp-'));
const cdpPort = 9222 + Math.floor(Math.random() * 500);
const chromeBin = findChrome();

const chrome = spawn(
  chromeBin,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1920,1080',
    `http://127.0.0.1:${port}/?render=1`,
  ],
  { stdio: 'ignore' },
);

let cdp;
let ffmpeg;
try {
  const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`);
  const page = targets.find((t) => t.type === 'page') || targets[0];
  if (!page?.webSocketDebuggerUrl) throw new Error('No CDP page target found');

  cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.send('Runtime.enable');

  // Wait for fonts & images ready
  let ready = false;
  for (let i = 0; i < 100; i++) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: 'Boolean(window.__PATENT_LEDGER_READY__)',
      returnByValue: true,
    });
    if (r?.result?.value === true) { ready = true; break; }
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!ready) throw new Error('Page did not report __PATENT_LEDGER_READY__');

  const ffArgs = [
    '-y',
    '-loglevel', 'error',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', 'pipe:0',
    '-i', audioFile,
    '-i', srtFile,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-map', '2:s:0',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-r', String(fps),
    '-c:a', 'aac',
    '-b:a', '192k',
    '-ar', '48000',
    '-c:s', 'mov_text',
    '-metadata:s:s:0', 'language=fra',
    '-movflags', '+faststart',
    '-t', String(durationSec),
    outFile,
  ];
  ffmpeg = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((res, rej) => {
    ffmpeg.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}`))));
    ffmpeg.on('error', rej);
  });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    const evalRes = await cdp.send('Runtime.evaluate', {
      expression: `(() => { window.renderFrame(${t.toFixed(5)}); return document.getElementById('stage').toDataURL('image/jpeg', 0.92).slice(23); })()`,
      returnByValue: true,
    });
    const b64 = evalRes?.result?.value;
    if (!b64) throw new Error(`Frame ${f} returned empty buffer`);
    const buf = Buffer.from(b64, 'base64');
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once('drain', r));
    }
    if ((f + 1) % (fps * 5) === 0 || f === totalFrames - 1) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[RENDER] ${f + 1}/${totalFrames} frames (${((f + 1) / totalFrames * 100).toFixed(0)}%) in ${elapsed}s`);
    }
  }
  ffmpeg.stdin.end();
  await ffDone;
  console.log(`[DONE] Rendered ${outFile} (${durationSec}s @ ${fps} fps, 1920x1080)`);
} finally {
  cdp?.close();
  chrome.kill('SIGTERM');
  srv.close();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {}
}

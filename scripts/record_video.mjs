import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FPS = 30;
const DURATION = 78.0;
const TOTAL_FRAMES = Math.round(DURATION * FPS);
const OUT_DIR = path.resolve('output');
const OUT_MP4 = path.join(OUT_DIR, 'godavari_smart_parking_demo.mp4');
const AUDIO_WAV = path.join(OUT_DIR, 'soundtrack.wav');

fs.mkdirSync(OUT_DIR, { recursive: true });

if (!fs.existsSync(AUDIO_WAV)) {
  console.error('Missing output/soundtrack.wav. Run scripts/generate_music.py first.');
  process.exit(1);
}

console.log(`Launching hardware-accelerated headless Chrome for ${TOTAL_FRAMES} frames (${DURATION}s @ ${FPS}fps, 1920x1080)...`);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=gl',
    '--window-size=1920,1080',
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

await page.goto('http://localhost:5175/?record=1', { waitUntil: 'networkidle0' });
await page.waitForSelector('canvas');
await new Promise((r) => setTimeout(r, 800));

const renderer = await page.evaluate(() => {
  const canvas = document.querySelector('canvas');
  const gl = canvas?.getContext('webgl2') || canvas?.getContext('webgl');
  const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
  return dbg && gl ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log('WebGL Renderer:', renderer);

const ffmpeg = spawn(
  'ffmpeg',
  [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(FPS),
    '-i', '-',
    '-i', AUDIO_WAV,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    '-movflags', '+faststart',
    OUT_MP4,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] }
);

const startTs = Date.now();

for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
  const t = frame / FPS;
  await page.evaluate(async (timeVal) => {
    window.__setDemoTime?.(timeVal);
    await new Promise((res) => requestAnimationFrame(res));
  }, t);

  const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
  const ok = ffmpeg.stdin.write(buf);
  if (!ok) {
    await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
  }

  if (frame % 150 === 0 || frame === TOTAL_FRAMES - 1) {
    const pct = Math.round(((frame + 1) / TOTAL_FRAMES) * 100);
    const elapsed = ((Date.now() - startTs) / 1000).toFixed(1);
    console.log(`Rendered frame ${frame + 1}/${TOTAL_FRAMES} (${pct}%) in ${elapsed}s`);
  }
}

ffmpeg.stdin.end();
await new Promise((resolve, reject) => {
  ffmpeg.on('close', (code) => {
    if (code === 0) resolve();
    else reject(new Error(`ffmpeg exited with code ${code}`));
  });
});

await browser.close();
console.log(`Saved demo video to ${OUT_MP4}`);

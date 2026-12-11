import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR =
  '/home/user/.gemini/antigravity/brain/e3796144-2268-41ee-ad56-2f24d02dd482/scratch/verify';
fs.mkdirSync(OUT_DIR, { recursive: true });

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
    '--window-size=1280,720',
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });

const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

await page.goto('http://localhost:5175/?record=1', { waitUntil: 'networkidle0' });
await page.waitForSelector('canvas');
await new Promise((r) => setTimeout(r, 800));

const checkpoints = [
  { name: '01_intro', t: 2.5 },
  { name: '02_arrival', t: 10.5 },
  { name: '03_portal', t: 18.2 },
  { name: '04_map_highlight', t: 23.0 },
  { name: '05_entry_qr', t: 29.8 },
  { name: '06_parked_occupied', t: 41.2 },
  { name: '07_helpdesk', t: 52.5 },
  { name: '08_exit_qr', t: 66.8 },
  { name: '09_summary', t: 74.0 },
];

for (const cp of checkpoints) {
  await page.evaluate((t) => {
    window.__setDemoTime?.(t);
  }, cp.t);
  await new Promise((r) => setTimeout(r, 250));
  await page.screenshot({ path: path.join(OUT_DIR, `${cp.name}.png`) });
  console.log(`Captured ${cp.name} at t=${cp.t}s`);
}

// Also test interactive mode + Free Explore toggle
await page.goto('http://localhost:5175/', { waitUntil: 'networkidle0' });
await page.waitForSelector('button');
const buttons = await page.$$('button');
for (const btn of buttons) {
  const txt = await page.evaluate((el) => el.textContent, btn);
  if (txt && txt.includes('Free Explore')) {
    await btn.click();
    break;
  }
}
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: path.join(OUT_DIR, '10_free_explore.png') });

await browser.close();
console.log('Errors count:', errors.length);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

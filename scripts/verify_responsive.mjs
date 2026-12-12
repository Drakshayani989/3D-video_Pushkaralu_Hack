import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR =
  '/home/user/.gemini/antigravity/brain/e3796144-2268-41ee-ad56-2f24d02dd482/scratch/responsive';
fs.mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568, isMobile: true },
  { name: '375x667', width: 375, height: 667, isMobile: true },
  { name: '390x844', width: 390, height: 844, isMobile: true },
  { name: '430x932', width: 430, height: 932, isMobile: true },
  { name: '768x1024', width: 768, height: 1024, isMobile: true },
  { name: '1024x768', width: 1024, height: 768, isMobile: false },
  { name: '1440x900', width: 1440, height: 900, isMobile: false },
];

const STAGES_TO_CHECK = [
  { label: 'intro', t: 2.5 },
  { label: 'portal', t: 18.2 },
  { label: 'helpdesk', t: 52.5 },
];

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
    '--window-size=1440,900',
  ],
});

const page = await browser.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

await page.goto('http://localhost:5175/', { waitUntil: 'networkidle0' });
await page.waitForSelector('canvas');
await new Promise((r) => setTimeout(r, 600));

let hasFailure = false;

for (const vp of VIEWPORTS) {
  await page.setViewport({
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: 1,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
  });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await new Promise((r) => setTimeout(r, 350));

  // Pause playback so screenshots hit exact stage times
  const pauseBtn = await page.$('button[aria-label="Pause"]');
  if (pauseBtn) await pauseBtn.click();

  for (const st of STAGES_TO_CHECK) {
    await page.evaluate((t) => window.__setDemoTime?.(t), st.t);
    await new Promise((r) => setTimeout(r, 300));

    const metrics = await page.evaluate(() => {
      const docOverflow =
        document.documentElement.scrollWidth > window.innerWidth ||
        document.body.scrollWidth > window.innerWidth;
      const canvas = document.querySelector('canvas');
      const canvasRect = canvas ? canvas.getBoundingClientRect() : null;

      // Check glass-panel bounding boxes for viewport clipping
      const panels = Array.from(document.querySelectorAll('.glass-panel'));
      const clippedPanels = panels
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: (el.textContent || '').slice(0, 40),
            left: Math.round(r.left),
            right: Math.round(r.right),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            w: Math.round(r.width),
            h: Math.round(r.height),
          };
        })
        .filter(
          (r) =>
            r.w > 0 &&
            (r.left < -1 ||
              r.right > window.innerWidth + 1 ||
              r.top < -1 ||
              r.bottom > window.innerHeight + 1)
        );

      return {
        innerW: window.innerWidth,
        innerH: window.innerHeight,
        scrollW: document.documentElement.scrollWidth,
        docOverflow,
        canvasW: canvasRect ? Math.round(canvasRect.width) : 0,
        canvasH: canvasRect ? Math.round(canvasRect.height) : 0,
        clippedPanels,
      };
    });

    if (metrics.docOverflow || metrics.clippedPanels.length > 0) {
      hasFailure = true;
      console.error(`ISSUE at ${vp.name} (${st.label}):`, JSON.stringify(metrics));
    } else {
      console.log(
        `OK ${vp.name} [${st.label}] canvas=${metrics.canvasW}x${metrics.canvasH} scrollW=${metrics.scrollW}`
      );
    }

    await page.screenshot({
      path: path.join(OUT_DIR, `${vp.name}_${st.label}.png`),
    });
  }

  // Verify Free Explore toggle & buttons fit cleanly
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const txt = await page.evaluate((el) => el.textContent, btn);
    if (txt && txt.includes('Free Explore')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 250));
  const exploreOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  if (exploreOverflow) {
    hasFailure = true;
    console.error(`ISSUE at ${vp.name} (Free Explore): horizontal overflow`);
  }
  await page.screenshot({
    path: path.join(OUT_DIR, `${vp.name}_explore.png`),
  });

  // Switch back to Guided Demo for next viewport
  const buttonsBack = await page.$$('button');
  for (const btn of buttonsBack) {
    const txt = await page.evaluate((el) => el.textContent, btn);
    if (txt && txt.includes('Guided Demo')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 150));
}

await browser.close();
console.log('Console/Page errors:', errors.length);
if (errors.length > 0) console.error(errors.join('\n'));
if (hasFailure || errors.length > 0) process.exit(1);

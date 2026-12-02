// Generates public/flowers/<id>.svg (for the website) and <id>.png (for email,
// since many email clients don't display SVG). PNG rendering needs Playwright;
// if it isn't installed, only the SVGs are written.
const fs = require('fs');
const path = require('path');
const { CATALOG, bouquetSVG } = require('../lib/bouquets');

const outDir = path.join(__dirname, '..', 'public', 'flowers');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  for (const item of CATALOG) {
    fs.writeFileSync(path.join(outDir, `${item.id}.svg`), bouquetSVG(item));
  }
  console.log(`Wrote ${CATALOG.length} SVGs`);

  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    console.log('Playwright not found — skipping PNG rendering.');
    return;
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 400, height: 480 }, deviceScaleFactor: 2 });
  for (const item of CATALOG) {
    await page.setContent(`<html><body style="margin:0;background:transparent">${bouquetSVG(item)}</body></html>`);
    await page.locator('svg').screenshot({ path: path.join(outDir, `${item.id}.png`), omitBackground: true });
  }
  console.log(`Wrote ${CATALOG.length} PNGs`);

  // App icons (home screen / install). Bouquet on a blush background.
  const iconDir = path.join(__dirname, '..', 'public', 'icons');
  fs.mkdirSync(iconDir, { recursive: true });
  const roses = bouquetSVG(CATALOG[0]);
  const icons = [
    // [file, size, corner radius %, bouquet height %]
    ['icon-192.png', 192, 22, 84],
    ['icon-512.png', 512, 22, 84],
    ['maskable-512.png', 512, 0, 66], // Android crops these, so keep art in the middle
    ['apple-touch-icon.png', 180, 0, 80], // iOS rounds the corners itself
  ];
  const iconPage = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [file, size, radius, h] of icons) {
    await iconPage.setViewportSize({ width: size, height: size });
    await iconPage.setContent(`<html><body style="margin:0;background:transparent">
      <div id="i" style="width:${size}px;height:${size}px;border-radius:${radius}%;display:grid;place-items:center;
        background:radial-gradient(circle at 50% 35%, #fff6f2, #f7dfe3 70%)">
        <div style="height:${h}%;aspect-ratio:400/480;transform:translateY(2%)">${roses.replace('width="400" height="480"', 'width="100%" height="100%"')}</div>
      </div></body></html>`);
    await iconPage.locator('#i').screenshot({ path: path.join(iconDir, file), omitBackground: true });
  }
  await browser.close();
  console.log(`Wrote ${icons.length} app icons`);
})();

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
  await browser.close();
  console.log(`Wrote ${CATALOG.length} PNGs`);
})();

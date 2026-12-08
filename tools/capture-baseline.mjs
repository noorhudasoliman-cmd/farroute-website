// Regenerates the hero map baseline pictures in docs/baseline/.
//
// Usage, with tools/serve.mjs already running:
//   node tools/capture-baseline.mjs
//
// The pinned pictures are the ones tests/map-visual.spec.mjs compares against.
// The live pictures are there for a person to look at and say yes, that is my
// map.
import { chromium } from '@playwright/test';
import { prepareHero } from './hero.mjs';

const SHOTS = [
  { out: 'docs/baseline/hero-live-1440x900.png',   width: 1440, height: 900, mode: 'live' },
  { out: 'docs/baseline/hero-live-390x844.png',    width: 390,  height: 844, mode: 'live' },
  { out: 'docs/baseline/hero-pinned-1440x900.png', width: 1440, height: 900, mode: 'pinned' },
  { out: 'docs/baseline/hero-pinned-390x844.png',  width: 390,  height: 844, mode: 'pinned' }
];

const browser = await chromium.launch();
for (const shot of SHOTS) {
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
    deviceScaleFactor: 1
  });
  const report = await prepareHero(page, { mode: shot.mode });
  await page.locator('.fr-hero').screenshot({ path: shot.out });
  await page.close();
  console.log(shot.out, JSON.stringify({
    mode: shot.mode, zoom: report.zoom, tilesLoaded: report.tilesLoaded + '/' + report.tiles,
    routePaths: report.routePaths, markers: report.markers,
    hero: report.heroBox, consoleErrors: report.consoleErrors.length
  }));
}
await browser.close();

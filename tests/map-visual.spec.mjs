// Guards the home page hero map.
//
// The map is the strongest thing on farroute.com and the rebuild in the later
// prompts rewrites every public page around the map. Two kinds of check run
// here, because each kind catches a failure the other kind misses.
//
//   Structure   The map mounted, every tile of the view drew, the backdrop is
//               there, the route arc and both pins are drawn, the hero is the
//               size the hero should be, and the page logged no errors. This
//               catches a map that broke outright.
//
//   Pixels      The pinned render compared against docs/baseline/. This
//               catches a map that still works but no longer looks right,
//               which no structural check can see.
import { test, expect } from '@playwright/test';
import { prepareHero, MAX_DIFF_RATIO } from '../tools/hero.mjs';

const WIDTHS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 }
];

for (const vp of WIDTHS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });

    test('the hero map renders completely', async ({ page }) => {
      const r = await prepareHero(page, { mode: 'pinned' });

      expect(r.leafletMounted, 'the map should be mounted on #fmap').toBe(true);
      expect(r.tiles, 'the view should have tiles').toBeGreaterThan(0);
      expect(r.tilesLoaded, 'every tile in the view should have finished drawing').toBe(r.tiles);
      expect(r.backdrop, 'the world backdrop image should be present').toBe(true);
      expect(r.routePaths, 'the route arc should be drawn').toBeGreaterThan(0);
      expect(r.markers, 'both route pins should be drawn').toBe(2);
      expect(r.attribution, 'the imagery credit must stay visible').toContain('NASA');

      // The hero is a 2 to 1 band on a wide screen and a square on a phone.
      // A hero that collapses to nothing is the failure this catches.
      expect(r.heroBox.w, 'the hero should fill the viewport width').toBe(vp.width);
      expect(r.heroBox.h, 'the hero should have real height').toBeGreaterThan(200);

      expect(r.consoleErrors, 'the page should log no errors').toEqual([]);
    });

    test('the hero map looks like the baseline', async ({ page }) => {
      await prepareHero(page, { mode: 'pinned' });
      await expect(page.locator('.fr-hero')).toHaveScreenshot(
        `hero-pinned-${vp.name}.png`,
        { maxDiffPixelRatio: MAX_DIFF_RATIO }
      );
    });
  });
}

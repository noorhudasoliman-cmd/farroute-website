// One shared way to put the home page hero map into a state worth looking at.
// Both the baseline capture tool and tests/map-visual.spec.mjs import this
// file, so the picture the test compares is produced by exactly the same steps
// that produced the baseline.
//
// Two modes, because the hero does two different things.
//
//   live    The hero exactly as a visitor sees the hero, running the animated
//           tour of the example routes. Right for a human to look at. Wrong
//           for a pixel comparison, because the camera and the route on screen
//           change from one second to the next.
//
//   pinned  The same rendering pipeline fed one fixed route, frozen once the
//           arc, both pins and the route card are on screen. Every run draws
//           the same picture, so a pixel comparison means something.

export const ORIGIN = process.env.ORIGIN || 'http://localhost:4321';

// One route out of routes.js, copied exactly. Japan to Italy crosses most of
// the world, so the frame holds both pins, a long arc, and land on both sides,
// which is the most a single picture can check.
export const PINNED_ROUTE = {
  b: 'Nintendo', p: 'Switch 2 Japanese-language console',
  f: 'Japan', t: 'Italy',
  fp: [37.46, 137.66], tp: [42.72, 12.2],
  usps: '6 to 10 days', dhl: '3 to 5 days', img: 'img/p/p050.jpg'
};

// Measured, not guessed. Two identical pinned runs differ by 0.18 percent of
// pixels at 1440 wide and 0.69 percent at 390 wide, caused by the map's own
// fade and the arc being drawn. A broken map differs by tens of percent, so
// this threshold leaves more than three times the measured noise as headroom
// and still fails loudly on real breakage.
export const MAX_DIFF_RATIO = 0.025;

export async function prepareHero(page, { mode = 'live', origin = ORIGIN } = {}) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));

  if (mode === 'pinned') {
    // Feed the page one route instead of all of them, so the tour has exactly
    // one leg and the same arc, pins and card are on screen on every run.
    await page.route('**/routes.js', r => r.fulfill({
      status: 200,
      contentType: 'text/javascript; charset=utf-8',
      body: 'window.FR_ROUTES = ' + JSON.stringify([PINNED_ROUTE]) + ';'
    }));
  }

  await page.goto(origin + '/', { waitUntil: 'load' });
  await page.waitForFunction('window.__FM && window.__FM.map', null, { timeout: 60000 });
  await page.evaluate(() => window.__FM.settled());

  // In both modes, wait until the tour actually has a route on screen. A
  // picture taken between two legs shows a bare world and says nothing about
  // whether routes still draw.
  await page.waitForFunction(() => {
    const paths = document.querySelectorAll('#fmap svg path').length;
    const card = document.querySelector('#frpair');
    return paths > 0 && card && card.classList.contains('on');
  }, null, { timeout: 60000 });

  if (mode === 'pinned') {
    // The framing the tour chooses is worked out from the route and the
    // container size, so with a single route the framing repeats and there is
    // no need to invent a camera position.
    //
    // Wait for the camera to come to rest, then take the flight methods away
    // so the tour cannot move the camera again.
    await page.waitForFunction(() => {
      const m = window.__FM.map;
      const c = m.getCenter();
      const now = c.lat.toFixed(4) + ',' + c.lng.toFixed(4) + ',' + m.getZoom().toFixed(4);
      if (window.__stillAt === now) window.__stillFor = (window.__stillFor || 0) + 1;
      else { window.__stillAt = now; window.__stillFor = 0; }
      return window.__stillFor >= 6;
    }, null, { timeout: 60000, polling: 100 });

    await page.evaluate(() => {
      const m = window.__FM.map;
      m.stop();
      const hold = () => m;
      m.flyTo = hold; m.flyToBounds = hold; m.panTo = hold;
      m.setZoom = hold; m.fitBounds = hold; m.setView = hold;
    });
  }

  // Every tile of the view must be drawn, or the picture is partly blank. This
  // map grades its imagery, so each tile is a canvas rather than an img, and
  // Leaflet marks a finished tile with the class leaflet-tile-loaded.
  await page.waitForFunction(() => {
    const tiles = document.querySelectorAll('#fmap canvas.leaflet-tile');
    if (!tiles.length) return false;
    return [...tiles].every(t => t.classList.contains('leaflet-tile-loaded'));
  }, null, { timeout: 60000 });
  await page.waitForTimeout(mode === 'pinned' ? 1500 : 600);

  const report = await page.evaluate(() => {
    const m = window.__FM.map;
    const c = m.getCenter();
    const hero = document.querySelector('.fr-hero');
    return {
      center: { lat: +c.lat.toFixed(5), lng: +c.lng.toFixed(5) },
      zoom: +m.getZoom().toFixed(4),
      leafletMounted: !!document.querySelector('#fmap.leaflet-container'),
      tiles: document.querySelectorAll('#fmap canvas.leaflet-tile').length,
      tilesLoaded: document.querySelectorAll('#fmap canvas.leaflet-tile.leaflet-tile-loaded').length,
      backdrop: !!document.querySelector('#fmap img.leaflet-image-layer'),
      routePaths: document.querySelectorAll('#fmap svg path').length,
      markers: document.querySelectorAll('#fmap .leaflet-marker-icon').length,
      attribution: (document.querySelector('#fmap .leaflet-control-attribution') || {}).textContent || '',
      heroBox: hero ? { w: Math.round(hero.clientWidth), h: Math.round(hero.clientHeight) } : null
    };
  });

  return { ...report, consoleErrors: errors };
}

// The TR Shop looks as approved (#228, run.hud.trMart): the first TR picked, the team below with each status. The map
// behind it is hidden and the run clock masked.
'use strict';
const { openShopForLook, shopLookOptions } = require('../lib/move-shop.js');
const { HUD_VIEWPORT } = require('../lib/hud.js');
const { waitUntil, waitFrames } = require('../lib/setup.js');
const { compareLook } = require('../lib/looks.js');

const SETTLE_FRAMES = 5;

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: HUD_VIEWPORT,
  async run(page) {
    await openShopForLook(page, 'mart');
    await page.evaluate(() => G.ShopUI.pickOffer(0));
    // the TR disc sheet loads on first use; its canvas repaints once it has
    await waitUntil(page, () => {
      const canvas = document.querySelector('#scr-shop .run-shop-card-picture canvas');
      if (!canvas) return false;
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels.some((value, index) => index % 4 === 3 && value > 0);
    });
    await page.mouse.move(0, 0);
    await waitFrames(page, SETTLE_FRAMES);
    await compareLook(page, __filename, shopLookOptions(page));
  },
};

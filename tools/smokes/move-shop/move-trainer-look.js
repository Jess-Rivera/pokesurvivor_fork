// The Move Trainer looks as approved (#228, run.hud.moveMart): the sample team, Pikachu chosen, its four offers at its
// price. The map behind it is hidden and the run clock masked.
'use strict';
const { openShopForLook, shopLookOptions } = require('../lib/move-shop.js');
const { HUD_VIEWPORT } = require('../lib/hud.js');
const { waitFrames } = require('../lib/setup.js');
const { compareLook } = require('../lib/looks.js');

const SETTLE_FRAMES = 5;

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: HUD_VIEWPORT,
  async run(page) {
    await openShopForLook(page, 'trainer');
    await page.evaluate(() => G.ShopUI.pickMember(0));
    await page.mouse.move(0, 0);
    await waitFrames(page, SETTLE_FRAMES);
    await compareLook(page, __filename, shopLookOptions(page));
  },
};

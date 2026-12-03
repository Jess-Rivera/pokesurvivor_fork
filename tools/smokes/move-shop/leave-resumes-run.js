// Move Trainer: Leave closes the shop and the run plays on.
'use strict';
const { openMoveShop } = require('../lib/move-shop.js');
const { waitUntil } = require('../lib/setup.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await page.click('#mshop-leave');
    await waitUntil(page, () => !G.UI.isOpen('scr-shop') && G.Game.state === 'playing');
  },
};

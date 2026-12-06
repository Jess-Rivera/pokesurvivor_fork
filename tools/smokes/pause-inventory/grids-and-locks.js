// The pockets (#90, PAUSE-MENU section 3; the kit's Pocket since #233): the berry pocket and the team items pocket
// show only their bought wells (2 here, Q2), each with the one item it holds; the Trash pocket shows 4 open, empty
// wells. No labels, and no tooltip until a hover.
'use strict';
const { openInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    const inventory = await page.evaluate(() => {
      const wells = (panel) =>
        [...document.querySelectorAll('.pause-menu [data-crt="' + panel + '"] .hud-pocket-well')].map((well) =>
          well.classList.contains('is-filled')
        );
      return {
        labels: ['berries', 'teamItems', 'trash'].reduce(
          (count, panel) => count + document.querySelectorAll('[data-crt="' + panel + '"] .hud-text').length,
          0
        ),
        tooltip: !!document.querySelector('.hud-tip-layer .hud-tip'),
        berries: wells('berries'),
        teamItems: wells('teamItems'),
        trash: wells('trash'),
      };
    });
    expectState(
      inventory,
      {
        labels: 0,
        tooltip: false,
        berries: [true, false],
        teamItems: [true, false],
        trash: [false, false, false, false],
      },
      'the open pockets'
    );
  },
};

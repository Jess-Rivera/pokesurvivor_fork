// The Run Inventory (#90, PAUSE-MENU section 3): three grids of 4 slots with no panel frame, no labels and no tooltip
// until a hover; berries and run items each show the one they hold, with slots 3 and 4 dimmed (2 bought); the pocket
// is 4 open, empty slots.
'use strict';
const { openInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    const inventory = await page.evaluate(() => {
      const panel = document.querySelector('.pm-panel-inventory');
      const grid = (name) => {
        const slots = [...document.querySelectorAll('.pm-inv-' + name + ' .hud-grid-slot')];
        return {
          filled: slots.map((slot) => slot.classList.contains('is-filled')),
          locked: slots.map((slot) => slot.classList.contains('is-locked')),
        };
      };
      return {
        background: getComputedStyle(panel).backgroundColor,
        border: getComputedStyle(panel).borderTopWidth,
        labels: panel.querySelectorAll('.hud-text').length,
        tooltip: !!document.querySelector('.hud-tip-layer .hud-tip'),
        berries: grid('berries'),
        runItems: grid('run-items'),
        pocket: grid('pocket'),
      };
    });
    const oneHeldTwoBought = { filled: [true, false, false, false], locked: [false, false, true, true] };
    expectState(
      inventory,
      {
        background: 'rgba(0, 0, 0, 0)',
        border: '0px',
        labels: 0,
        tooltip: false,
        berries: oneHeldTwoBought,
        runItems: oneHeldTwoBought,
        pocket: { filled: [false, false, false, false], locked: [false, false, false, false] },
      },
      'the open inventory'
    );
  },
};

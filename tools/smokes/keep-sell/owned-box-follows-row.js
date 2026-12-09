// Keep or sell, compare (#173): every held catch carries its own copy; the owned box shows every owned Eevee for the
// held Eevee row (the team one too), and follows the selection to the Growlithe row.
'use strict';
const { openCompareList, waitForPanels } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const setup = await openCompareList(page);
    await page.hover('#ks-window [data-cursor-id="row-0"]');
    const onEevee = await waitForPanels(page, (view) => view.faces === setup.eeveesOwned, 'the Eevee faces');
    await page.hover('#ks-window [data-cursor-id="row-1"]');
    const growlitheShown = (view) => (setup.growlithesOwned ? view.faces === setup.growlithesOwned : view.noneOwned);
    const onGrowlithe = await waitForPanels(page, growlitheShown, 'the Growlithe owned box');
    expectState(
      {
        everyHeldHasCopy: setup.heldUids.every(Boolean),
        open: onEevee.open,
        eeveeFaces: onEevee.faces,
        followsToGrowlithe: growlitheShown(onGrowlithe),
      },
      { everyHeldHasCopy: true, open: true, eeveeFaces: setup.eeveesOwned, followsToGrowlithe: true },
      'the owned box'
    );
  },
};

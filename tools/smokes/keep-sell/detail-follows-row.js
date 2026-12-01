// Keep or sell, compare (#173): Detail is remembered on this device and shows the selected row's own held copy on
// the left; it follows the row from Growlithe to Eevee and names the catch's nature and ability.
'use strict';
const { openCompareList, waitForPanels } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const setup = await openCompareList(page);
    await page.hover('#ks-window [data-cursor-id="row-1"]');
    await page.click('#ks-window [data-cursor-id="ks-detail"]');
    const onGrowlithe = await waitForPanels(page, (view) => !!view.left, 'the held panel');
    await page.hover('#ks-window [data-cursor-id="row-0"]');
    const onEevee = await waitForPanels(
      page,
      (view) => !!view.left && view.left.uid === setup.heldUids[0],
      'the held panel on Eevee'
    );
    const heldEevee = await page.evaluate(() => G.Copies.read(G.Catch.heldCatches(G.DB.save)[0].copy, G.DB.save));
    expectState(
      {
        detailSaved: onGrowlithe.detail,
        growlithePanel: onGrowlithe.left.uid,
        namesNature: onEevee.left.text.includes(heldEevee.natureName),
        namesAbility: onEevee.left.text.includes(heldEevee.abilityName),
      },
      { detailSaved: true, growlithePanel: setup.heldUids[1], namesNature: true, namesAbility: true },
      'Detail following the rows'
    );
  },
};

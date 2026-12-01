// Keep or sell, compare (#173): Sell on an unlocked owned copy asks first; Escape in the dialog closes only the
// dialog and sells nothing; confirming sells the copy, frees a place for the Keeps, and the owned box drops it.
'use strict';
const { openCompareList, waitForPanels, faceIndexOf, pressSellOnFace } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const setup = await openCompareList(page);
    const copy = setup.eevees[2];
    const ownedExists = () => page.evaluate((uid) => !!G.Copies.get(G.DB.save, uid), copy);
    const asked = await pressSellOnFace(page, await faceIndexOf(page, copy));
    await page.keyboard.press('Escape');
    const afterEscape = await waitForPanels(page, (view) => !view.asking, 'the dialog to close');
    const keptAfterEscape = await ownedExists();
    const freeBefore = await page.evaluate(() => G.Copies.freePlaces(G.DB.save));
    await page.click('#scr-keepsell .ks-side [data-cursor-id="ks-owned-sell"]');
    await waitForPanels(page, (view) => view.asking, 'Sell to ask again');
    await page.click('#ask-ok');
    const sold = await waitForPanels(page, (view) => !view.asking, 'the sale');
    await page.hover('#ks-window [data-cursor-id="row-0"]');
    const faces = await waitForPanels(page, (view) => view.faces === setup.eeveesOwned - 1, 'the owned box to drop it');
    expectState(
      {
        asked: asked.asking,
        listOpenAfterEscape: afterEscape.open,
        keptAfterEscape,
        soldAfterConfirm: !(await ownedExists()),
        freedPlace: new RegExp('of ' + (freeBefore + 1) + ' free place').test(sold.counter || ''),
        faces: faces.faces,
      },
      {
        asked: true,
        listOpenAfterEscape: true,
        keptAfterEscape: true,
        soldAfterConfirm: true,
        freedPlace: true,
        faces: setup.eeveesOwned - 1,
      },
      'selling an owned copy (counter: ' + sold.counter + ')'
    );
  },
};

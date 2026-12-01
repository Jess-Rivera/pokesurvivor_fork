// Catch screen (#173): Detail opens the wild copy's panel on the left (its own nature and ability, not one of the
// owned copies) and the choice is remembered on this device (catchDetail).
'use strict';
const { openEeveeCatch, waitForCatchView } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const owned = await openEeveeCatch(page);
    await page.click('#scr-catch [data-cursor-id="detail"]');
    const view = await waitForCatchView(page, (now) => !!now.left, 'the wild panel on the left');
    const wild = await page.evaluate(() => G.Copies.read(G.Catch.session.copy, G.DB.save));
    expectState(
      {
        detailSaved: view.detail,
        namesNature: view.left.text.includes(wild.natureName),
        namesAbility: view.left.text.includes(wild.abilityName),
        isOwnedCopy: owned.includes(view.left.uid),
      },
      { detailSaved: true, namesNature: true, namesAbility: true, isOwnedCopy: false },
      'the Detail panel'
    );
  },
};

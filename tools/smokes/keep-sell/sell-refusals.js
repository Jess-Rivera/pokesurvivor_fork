// Keep or sell, compare (#173): Sell on an owned panel refuses a locked copy ("Unlock it first") and a copy on the
// team ("Remove it from your team first"), without asking.
'use strict';
const { openCompareList, faceIndexOf, pressSellOnFace } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const setup = await openCompareList(page);
    const locked = await pressSellOnFace(page, await faceIndexOf(page, setup.eevees[0]));
    await page.click('#ks-window [data-cursor-id="own-' + (await faceIndexOf(page, setup.eevees[0])) + '"]'); // unpin
    const onTeam = await pressSellOnFace(page, await faceIndexOf(page, setup.eevees[1]));
    expectState(
      {
        locked: { asking: locked.asking, says: /Unlock it first/.test(locked.toast) },
        onTeam: { asking: onTeam.asking, says: /Remove it from your team first/.test(onTeam.toast) },
      },
      { locked: { asking: false, says: true }, onTeam: { asking: false, says: true } },
      'the refused sales (' + locked.toast + ' / ' + onTeam.toast + ')'
    );
  },
};

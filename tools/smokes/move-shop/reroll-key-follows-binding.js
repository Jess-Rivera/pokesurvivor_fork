// Run shops (#228 R8): after a rebind of the reroll action, the new key rerolls in the Move Trainer and in the TR Shop,
// and R no longer does.
'use strict';
const { openMoveShop, readOffers, leaveShop } = require('../lib/move-shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const NEW_KEY = { code: 'keyt', press: 'KeyT' }; // free in both layouts

/** Presses R, then the new key, and says whether each one changed the offers. */
async function pressBoth(page) {
  const start = (await readOffers(page)).offers;
  await tapKey(page, 'KeyR');
  const afterR = (await readOffers(page)).offers;
  await tapKey(page, NEW_KEY.press);
  const afterNewKey = (await readOffers(page)).offers;
  return { rRerolled: afterR !== start, newKeyRerolled: afterNewKey !== afterR };
}

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const rebound = await page.evaluate((code) => G.Input.rebind('reroll', code), NEW_KEY.code);
    expectState(rebound, true, 'the rebind of reroll');
    expectState(await pressBoth(page), { rRerolled: false, newKeyRerolled: true }, 'the Move Trainer');
    await leaveShop(page);
    await page.evaluate(() => G.Debug.mart());
    await waitUntil(page, () => G.UI.isOpen('scr-shop'));
    expectState(await pressBoth(page), { rRerolled: false, newKeyRerolled: true }, 'the TR Shop');
  },
};

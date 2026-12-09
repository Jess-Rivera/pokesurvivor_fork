// Main Menu Shop, Team Items (#151, #153): with no coins, Enter, Space or a click on a card's Buy toasts "Unable to
// Afford", asks nothing, spends nothing and unlocks nothing.
'use strict';
const { openTeamItems, readTeamItems, useKeys, cursorTo } = require('../lib/shop.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { NEWEST_TOAST_TEXT, closeShownToasts } = require('../lib/toast.js');
const { expectState } = require('../lib/expect.js');

async function pressForRefusal(page, press) {
  await closeShownToasts(page);
  await press();
  await waitFrames(page, 1); // the layer draws the toast on the next frame
  const result = await page.evaluate(
    (newestText) => ({
      toast: (document.querySelector(newestText) || { textContent: '' }).textContent.trim(),
      asked: G.UI.isOpen('scr-ask'),
    }),
    NEWEST_TOAST_TEXT
  );
  if (result.asked) await page.click('#ask-no');
  const items = await readTeamItems(page);
  return { ...result, coins: items.coins, owned: items.ownedInSave };
}

module.exports = {
  async run(page) {
    await openTeamItems(page, 0);
    await useKeys(page);
    const buyId = await page.evaluate(
      () => document.querySelector('#shop-items .shop-card:not(.shop-evo-card) [data-cursor-id]').dataset.cursorId
    );
    expectState(await cursorTo(page, buyId), true, 'the cursor on the first card Buy');
    const presses = {
      enter: await pressForRefusal(page, () => tapKey(page, 'Enter')),
      space: await pressForRefusal(page, () => tapKey(page, 'Space')),
      click: await pressForRefusal(page, () => page.click('[data-cursor-id="' + buyId + '"] button')),
    };
    const refused = { toast: 'Unable to Afford', asked: false, coins: 0, owned: 0 };
    expectState(presses, { enter: refused, space: refused, click: refused }, 'the refusals');
  },
};

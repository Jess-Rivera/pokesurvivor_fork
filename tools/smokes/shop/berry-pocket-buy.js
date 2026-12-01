// Shop, Character Upgrades tab, Berry Pocket (#96, #149b): with 10,000 PokeCoins it lights 1 of its 4 squares and
// offers slot 2 at its price; Buy asks to confirm at 9,000, and confirming spends exactly that, saves 2 slots, lights
// 2 squares, and offers slot 3, which 1,000 coins cannot afford (the button refuses).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { openShopTab, clickToConfirm } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const BUY_BERRY = '[data-action="buy-berry"]';

/** The Berry Pocket as shown, and the Buy text the game's own price rules say it should show. */
function readBerryPocket(page) {
  return page.evaluate(() => {
    const squares = [...document.querySelectorAll('.shop-pocket-grid[data-pocket="berry"] .hud-grid-slot')];
    const button = document.querySelector('[data-action="buy-berry"]');
    const nextPrice = G.Grounds.berrySlotPrice(G.Grounds.berrySlots(G.DB.save) + 1);
    return {
      lit: squares.filter((square) => !square.classList.contains('is-locked')).length,
      squares: squares.length,
      buyText: button.textContent.trim(),
      expectedBuyText: 'Buy ' + G.U.compact(nextPrice, G.MenuWindowKit.SHORT_PRICE_FROM),
      disabled: button.disabled,
      refuses: button.closest('.shop-button').classList.contains('refused'),
    };
  });
}

module.exports = {
  async run(page) {
    await page.evaluate(() => delete G.DB.save.berrySlots); // an old save: the field is absent
    await openShopTab(page, 'upgrades', 10000);
    const before = await readBerryPocket(page);
    expectState(
      before,
      { ...before, lit: 1, squares: 4, buyText: before.expectedBuyText, disabled: false, refuses: false },
      'the Berry Pocket before buying'
    );
    expectState((await clickToConfirm(page, BUY_BERRY)).includes('9,000'), true, 'the confirm names 9,000');
    await page.click('#ask-ok');
    await waitUntil(page, () => G.Grounds.berrySlots(G.DB.save) === 2);
    const saved = await page.evaluate(() => ({ coins: G.DB.save.coins, berrySlots: G.DB.save.berrySlots }));
    expectState(saved, { coins: 1000, berrySlots: 2 }, 'the save after buying slot 2');
    const after = await readBerryPocket(page);
    expectState(
      after,
      { ...after, lit: 2, squares: 4, buyText: after.expectedBuyText, refuses: true },
      'the Berry Pocket after buying'
    );
  },
};

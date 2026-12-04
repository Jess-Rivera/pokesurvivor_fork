// Main Menu Shop, TMs (#149f): a plain click on Buy asks first; a shift-click skips the question, spends exactly the
// card's price, and the copy learns the TM for good (its card then reads Learned); a second press on it refuses
// ("Already learned."), asks nothing and spends nothing.
'use strict';
const { openTms, readTms, chooseBuyer, tmButton } = require('../lib/shop-tms.js');
const { shortPrices, showsPrice } = require('../lib/shop.js');
const { waitUntil, waitFrames } = require('../lib/setup.js');
const { NEWEST_TOAST_TEXT, closeShownToasts } = require('../lib/toast.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTms(page);
    await chooseBuyer(page);
    const before = await readTms(page);
    const target = before.buyable[0],
      label = before.cards.find((card) => card.id === target).label;
    await page.click(tmButton(target));
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    await page.click('#ask-no');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
    await page.click(tmButton(target), { modifiers: ['Shift'] });
    await waitUntil(
      page,
      (moveId) =>
        G.TMs.learned(G.DB.save, document.querySelector('.shop-tms-face-cell.is-chosen').dataset.uid).includes(moveId),
      target
    );
    const bought = await readTms(page);
    const spent = before.coins - bought.coins;
    await closeShownToasts(page);
    await page.click(tmButton(target));
    await waitFrames(page, 2);
    const again = await page.evaluate(
      (newestText) => ({
        toast: (document.querySelector(newestText) || { textContent: '' }).textContent.trim(),
        asked: G.UI.isOpen('scr-ask'),
        coins: G.DB.save.coins,
      }),
      NEWEST_TOAST_TEXT
    );
    expectState(
      {
        labelShowedSpent: showsPrice(label, await shortPrices(page, [spent]), spent),
        cardReads: bought.cards.find((card) => card.id === target).label,
        again,
      },
      {
        labelShowedSpent: true,
        cardReads: 'Learned',
        again: { toast: 'Already learned.', asked: false, coins: bought.coins },
      },
      'buying ' + target + ' (label "' + label + '", spent ' + spent + ')'
    );
  },
};

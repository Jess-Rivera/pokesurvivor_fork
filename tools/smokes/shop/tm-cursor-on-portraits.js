// Main Menu Shop, TMs keys: by keys the selection cursor sits on a Pokebox portrait (its corners), and the arrows
// move it along the grid to the next portrait.
'use strict';
const { openTms } = require('../lib/shop-tms.js');
const { mouseOnto, readShop, shopKey } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTms(page);
    const first = await page.evaluate(
      () => document.querySelector('.shop-tms-box-grid .shop-tms-face-cell').dataset.cursorId
    );
    await mouseOnto(page, '.shop-tms-box-grid .shop-tms-face-cell');
    await tapKey(page, 'Shift');
    const onFirst = (await readShop(page)).cursorOn;
    const next = await shopKey(page, 'ArrowRight');
    expectState(
      { onFirst, nextIsPortrait: next.startsWith('mon-cell-') && next !== first },
      { onFirst: first, nextIsPortrait: true },
      'the cursor on the portraits (' + first + ' > ' + next + ')'
    );
  },
};

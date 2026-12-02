// Main Menu Shop, Character Upgrades (#151, Jess 2026-11-17): a full Berry Pocket's Buy reads Full in the refused
// look (rim kept, label greyed, not disabled) and still takes the cursor; Enter toasts "All belt slots are full.",
// asks nothing and buys nothing.
'use strict';
const { SHOP, openUpgrades, readPockets, setSave, cursorTo, enterForRefusal } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const MORE_THAN_THE_CAP = 99;

module.exports = {
  async run(page) {
    await openUpgrades(page, SHOP.rich);
    await setSave(page, { berrySlots: MORE_THAN_THE_CAP });
    const berry = (await readPockets(page)).berry;
    const reached = await cursorTo(page, 'buy-berry');
    const press = await enterForRefusal(page);
    expectState(
      {
        atCap: berry.owned === berry.max,
        label: berry.label,
        refused: berry.refused,
        labelGreyed: berry.labelGreyed,
        disabled: berry.disabled,
        reached,
        press,
        ownedAfter: (await readPockets(page)).berry.owned,
      },
      {
        atCap: true,
        label: 'Full',
        refused: true,
        labelGreyed: true,
        disabled: false,
        reached: true,
        press: { toast: 'All belt slots are full.', asked: false },
        ownedAfter: berry.owned,
      },
      'the full Berry Pocket'
    );
  },
};

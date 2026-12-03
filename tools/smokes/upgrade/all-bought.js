// Upgrade popup (#97 C3): with every card bought out (a level 100 copy), all eleven cards show bought, with no buy
// button and no shine.
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup } = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    await page.evaluate((id) => {
      const save = G.DB.save;
      G.Copies.addCandyXp(save, id, G.Candy.xpForLevel(1, 100));
      for (const upgrade of G.Upgrades.LIST) G.Copies.setUpgradeLevel(save, id, upgrade.id, upgrade.levels);
      G.DB.commit(true);
    }, uid);
    await waitUntil(page, () => document.querySelectorAll('.upg-card.is-maxed').length === 11);
    const shown = await page.evaluate(() => ({
      maxed: document.querySelectorAll('.upg-card.is-maxed').length,
      buttons: document.querySelectorAll('.upg-card button').length,
      shine: [...document.querySelectorAll('.upg-card.is-maxed')].some(
        (box) => getComputedStyle(box, '::before').content !== 'none'
      ),
    }));
    expectState(shown, { maxed: 11, buttons: 0, shine: false }, 'everything bought');
  },
};

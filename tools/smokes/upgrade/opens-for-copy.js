// Upgrade popup (#97 C3): a slot's Upgrade opens the popup for that copy, named, with eleven cards (six base stats,
// three power, two starting move).
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup } = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    const shown = await page.evaluate(() => ({
      name: document.querySelector('.upg-name').textContent.trim(),
      cards: document.querySelectorAll('.upg-card').length,
    }));
    expectState(shown, { name: 'Bulbasaur', cards: 11 }, 'the popup for slot 1');
  },
};

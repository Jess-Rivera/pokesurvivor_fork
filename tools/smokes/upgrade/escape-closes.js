// Upgrade popup keys (#97 C3): Escape closes the popup back to the Team menu.
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup } = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    await page.keyboard.press('Escape');
    await waitUntil(page, () => !document.querySelector('.upg-popup'));
    expectState(await page.evaluate(() => G.UI.isOpen('scr-roster')), true, 'the Team menu after Escape');
  },
};

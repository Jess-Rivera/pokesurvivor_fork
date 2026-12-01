// Upgrade popup (#97 C3): a team slot with no copy behind it does not open the popup.
'use strict';
const { setUpBulbasaurTeam, popupOpen } = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setUpBulbasaurTeam(page);
    const slotTwoHasCopy = await page.evaluate(() => !!(G.MenuTeam.roster()[1] || {}).uid);
    expectState(slotTwoHasCopy, false, 'slot 2 (Ditto with no copy) has no copy');
    await page.click('[data-action="upgrade-1"]');
    await page.waitForTimeout(200); // nothing should open; give it the time an open would take
    expectState(await popupOpen(page), false, 'the popup after Upgrade on slot 2');
  },
};

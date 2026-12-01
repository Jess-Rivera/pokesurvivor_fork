// Upgrade popup (#97 C3): buying Starting Move Choice leaves it bought with no button and no shine (dropped by Jess
// 2026-11-26), and then Second Starting Move offers its price (2,000).
'use strict';
const upgrade = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await upgrade.setUpBulbasaurTeam(page);
    await upgrade.openUpgradePopup(page, 0);
    const before = await upgrade.readLevels(page, uid);
    await page.click('[data-action="upgrade-buy-startingMoves:1"]');
    await upgrade.waitForLevelChange(page, uid, before);
    const first = await upgrade.readCard(page, 'startingMoves:1');
    const second = await upgrade.readCard(page, 'startingMoves:2');
    expectState(
      { first: { maxed: first.maxed, button: first.button }, secondButton: second.button },
      { first: { maxed: true, button: null }, secondButton: '2,000' },
      'the starting move cards'
    );
  },
};

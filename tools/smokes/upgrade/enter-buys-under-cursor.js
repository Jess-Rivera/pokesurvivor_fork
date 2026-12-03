// Upgrade popup keys (#97 C3): Down then Enter buys one level of exactly one card, the one under the keys' cursor.
'use strict';
const upgrade = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await upgrade.setUpBulbasaurTeam(page);
    await upgrade.openUpgradePopup(page, 0);
    await upgrade.moveMouseAway(page);
    const before = await upgrade.readLevels(page, uid);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const after = await upgrade.waitForLevelChange(page, uid, before);
    const changed = upgrade.changedUpgrades(before, after);
    expectState(
      {
        changedCount: changed.length,
        levelGained: changed.length === 1 ? after[changed[0]] - (before[changed[0]] || 0) : null,
      },
      { changedCount: 1, levelGained: 1 },
      'Enter on the card under the cursor (changed ' + changed.join(', ') + ')'
    );
  },
};

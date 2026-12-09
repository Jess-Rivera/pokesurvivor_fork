// Upgrade popup keys (#97 C3, review 2026-11-26: the cursor fell to the slot behind): Enter on a card one level from
// bought out buys its last level, and the cursor stays in the popup and moves on, so the next Enter buys another card.
'use strict';
const upgrade = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await upgrade.setUpBulbasaurTeam(page);
    await upgrade.openUpgradePopup(page, 0);
    await upgrade.moveMouseAway(page);
    // find the card under the cursor by buying one level of it, then put it one level from bought out
    let before = await upgrade.readLevels(page, uid);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const [cardId] = upgrade.changedUpgrades(before, await upgrade.waitForLevelChange(page, uid, before));
    const maxLevel = await page.evaluate((id) => G.Upgrades.BY[id].levels, cardId);
    await page.evaluate(() => {
      G.Copies.addCandyXp(G.DB.save, G.MenuTeam.roster()[0].uid, G.Candy.xpForLevel(1, 100)); // no band cap
      G.DB.commit(true);
    });
    await upgrade.setLevels(page, uid, { [cardId]: maxLevel - 1 });
    before = await upgrade.readLevels(page, uid);
    await page.keyboard.press('Enter');
    const boughtOut = await upgrade.waitForLevelChange(page, uid, before);
    await page.keyboard.press('Enter');
    const next = await upgrade.waitForLevelChange(page, uid, boughtOut);
    const nextChanged = upgrade.changedUpgrades(boughtOut, next);
    expectState(
      {
        lastLevelBought: boughtOut[cardId],
        popupOpen: await upgrade.popupOpen(page),
        nextBuyIsAnotherCard: nextChanged.length === 1 && nextChanged[0] !== cardId,
      },
      { lastLevelBought: maxLevel, popupOpen: true, nextBuyIsAnotherCard: true },
      'buying ' + cardId + ' out by keys (next Enter bought ' + nextChanged.join(', ') + ')'
    );
  },
};

// Upgrade popup (#97 C3): after switching to the second member (the 2 key), a buy goes to the member shown (its copy
// gains the level), not the one the popup opened on.
'use strict';
const upgrade = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const bulbasaur = await upgrade.setUpBulbasaurTeam(page);
    const ditto = await page.evaluate(() => {
      const save = G.DB.save;
      const uid = G.Copies.longId(G.Copies.add(save, { dex: 132, from: 'debug' }).u);
      save.team[1] = { dex: 132, shiny: false, uid };
      G.DB.commit(true);
      G.MenuTeam.open(); // redraw the slots with the new copy
      return uid;
    });
    await upgrade.openUpgradePopup(page, 0);
    await page.keyboard.press('2');
    await waitUntil(page, () => document.querySelector('.upg-name').textContent.trim() === 'Ditto');
    const before = await upgrade.readLevels(page, ditto);
    await page.click('[data-action="upgrade-buy-baseHp"]');
    const after = await upgrade.waitForLevelChange(page, ditto, before);
    expectState(
      { dittoHp: after.baseHp || 0, bulbasaurHp: (await upgrade.readLevels(page, bulbasaur)).baseHp || 0 },
      { dittoHp: (before.baseHp || 0) + 1, bulbasaurHp: 0 },
      'the buy after switching'
    );
  },
};

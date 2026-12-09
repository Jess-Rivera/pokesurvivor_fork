// Upgrade popup (#97 C3, #151): with 10 coins Atk++ keeps its price but shows the refused look, and clicking it
// changes nothing (no level, no coins).
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup, readCard, readLevels, readCoins } = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    await page.evaluate(() => {
      G.DB.save.coins = 10;
      G.DB.commit(true);
    });
    await waitUntil(page, () => !!document.querySelector('.upg-card[data-upgrade="baseAtk"] .shop-button.refused'));
    const card = await readCard(page, 'baseAtk');
    await page.click('[data-action="upgrade-buy-baseAtk"]');
    await page.waitForTimeout(300); // a buy would land within this; nothing should
    expectState(
      {
        button: card.button,
        disabled: card.disabled,
        refused: card.refused,
        atkLevel: (await readLevels(page, uid)).baseAtk || 0,
        coins: await readCoins(page),
      },
      { button: '50', disabled: false, refused: true, atkLevel: 0, coins: 10 },
      'Atk++ with 10 coins'
    );
  },
};

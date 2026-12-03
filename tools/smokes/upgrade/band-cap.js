// Upgrade popup (#97 C3): a level 1 copy cannot go past band 1, so with HP++ at its two band-1 levels and Critical
// Hit++ at its one, both buttons read a disabled "Lv 10" (the level that opens the next band).
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup, readCard, setLevels } = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const uid = await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    await setLevels(page, uid, { baseHp: 2, crit: 1 });
    await waitUntil(page, () => {
      const button = document.querySelector('.upg-card[data-upgrade="baseHp"] button[data-action]');
      return !!button && button.dataset.label === 'Lv 10';
    });
    const hp = await readCard(page, 'baseHp');
    const crit = await readCard(page, 'crit');
    expectState(
      { hp: { button: hp.button, disabled: hp.disabled }, crit: { button: crit.button, disabled: crit.disabled } },
      { hp: { button: 'Lv 10', disabled: true }, crit: { button: 'Lv 10', disabled: true } },
      'the band cap'
    );
  },
};

// A fatigue item on a rested Pokemon (#139 8c part 2, F7): Moomoo Milk given to Bulbasaur at 0% fatigue is refused
// with a "not tired" toast and kept.
'use strict';
const { recordToasts, readToasts, openItemsBag, giveItem } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [1]);
    await page.evaluate(() => (G.DB.save.fatigueItems = { moomoomilk: 1 }));
    await recordToasts(page);
    await openTeamMenu(page);
    await openItemsBag(page);
    await giveItem(page, 'moomoomilk', 0);
    const toasts = await pollUntil(
      page,
      () => readToasts(page),
      (list) => list.length > 0,
      'a toast'
    );
    expectState(
      {
        notTired: toasts.some((text) => /not tired/.test(text)),
        kept: await page.evaluate(() => G.DB.save.fatigueItems.moomoomilk),
      },
      { notTired: true, kept: 1 },
      'the Moomoo Milk on a rested Bulbasaur'
    );
  },
};

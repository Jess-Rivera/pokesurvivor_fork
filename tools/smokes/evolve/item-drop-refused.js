// An evolution item that does not fit (#139 8c part 2, Q5): a Love Sweet given to Onix is refused with a toast that
// names the item, no ask opens, and the Love Sweet is kept.
'use strict';
const { DEX, recordToasts, readToasts, openItemsBag, giveItem } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [{ dex: DEX.onix, level: 10 }]);
    await page.evaluate(() => (G.DB.save.evoItems = { lovesweet: 1 }));
    await recordToasts(page);
    await openTeamMenu(page);
    await openItemsBag(page);
    await giveItem(page, 'lovesweet', 0);
    const toasts = await pollUntil(
      page,
      () => readToasts(page),
      (list) => list.length > 0,
      'a toast'
    );
    expectState(
      {
        namesItem: toasts.some((text) => /does not evolve with a Love Sweet/.test(text)),
        asked: await page.evaluate(() => G.UI.isOpen('scr-ask')),
        kept: await page.evaluate(() => G.DB.save.evoItems.lovesweet),
      },
      { namesItem: true, asked: false, kept: 1 },
      'the Love Sweet on Onix'
    );
  },
};

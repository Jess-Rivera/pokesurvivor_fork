// The Run Stats box follows the shown Pokemon (#91-3, runinfo('full')): after Move_Right and after a team card click,
// its Kills are that Pokemon's own.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, reopenPauseMenu } = require('../lib/pause-menu.js');
const { readRunStats } = require('../lib/pause-detail.js');
const { expectState } = require('../lib/expect.js');

const pick = (stats) => ({ slot: stats.slot, kills: stats.rows.Kills, ownKills: String(stats.kills) });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await page.evaluate(() => G.Debug.runinfo('full'));
    await reopenPauseMenu(page);
    await tapKey(page, 'ArrowRight');
    const afterKey = pick(await readRunStats(page));
    await page.click('.pm-team-card >> nth=2');
    const afterClick = pick(await readRunStats(page));
    expectState(
      { afterKey, afterClick },
      {
        afterKey: { slot: 1, kills: afterKey.ownKills, ownKills: afterKey.ownKills },
        afterClick: { slot: 3, kills: afterClick.ownKills, ownKills: afterClick.ownKills },
      },
      'the box after Move_Right and a card click'
    );
  },
};

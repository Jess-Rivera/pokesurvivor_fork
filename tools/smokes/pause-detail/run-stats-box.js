// The run stats panel (#91-3, pause.pokemonRunStats in the middle column since #233; runinfo('full') with a 40,000
// Damage record): twelve rows in the 91d order, Kills the shown Pokemon's own, a five digit Damage read compact, no row
// overflowing its 250 px panel, and every row inside the panel's 392 px with no scroll.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu } = require('../lib/pause-menu.js');
const { readRunStats } = require('../lib/pause-detail.js');
const { expectState } = require('../lib/expect.js');

const FIVE_DIGIT_DAMAGE = 40000;
const BOX_HEIGHT_PX = 392;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await page.evaluate((damage) => {
      G.Debug.runinfo('full');
      const lead = G.Game.player;
      G.DpsHistory.record(lead.team.dpsHistory, lead, damage);
    }, FIVE_DIGIT_DAMAGE);
    await reopenPauseMenu(page);
    const stats = await readRunStats(page);
    expectState(
      {
        order: stats.order,
        kills: stats.rows.Kills,
        damageCompact: /^\d+(\.\d)?k$/.test(stats.rows.Damage),
        overflow: stats.overflow,
        scrolls: stats.scrolls,
        height: stats.height,
      },
      {
        order: [
          'Kills',
          'Field',
          'Damage',
          'Share',
          'Best hit',
          'Super eff.',
          'Taken',
          'Healed',
          'Faints',
          'Down',
          'Statuses',
          'DoT dmg',
        ],
        kills: String(stats.kills),
        damageCompact: true,
        overflow: false,
        scrolls: false,
        height: BOX_HEIGHT_PX,
      },
      'the run stats panel (Damage ' + stats.rows.Damage + ')'
    );
  },
};

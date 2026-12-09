// The Stone rule holds through the pocket (#90, one run item of a group at a time), on the Team directly: with a
// Fire Stone carried, a Water Stone from the pocket cannot go into an empty run slot, and dropped onto the carried
// Stone the two swap.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const RUN_SLOTS = 2;

module.exports = {
  async run(page) {
    await startTestRun(page);
    const stones = await page.evaluate((runSlots) => {
      const team = G.Game.player.team;
      for (const member of G.Game.roster) G.Items.BY.firestone.on(member);
      team.runItems.push('firestone');
      team.pocket[0] = { kind: 'run', id: 'waterstone' };
      const intoEmpty = team.pocketToStore('run', 0, 1, runSlots);
      const ontoStone = team.pocketToStore('run', 0, 0, runSlots);
      return {
        intoEmpty: !!intoEmpty,
        ontoStone: !!ontoStone,
        runItems: team.runItems.join(),
        pocket: team.pocket[0] && team.pocket[0].id,
      };
    }, RUN_SLOTS);
    expectState(
      stones,
      { intoEmpty: false, ontoStone: true, runItems: 'waterstone', pocket: 'firestone' },
      'a second Stone into an empty slot, then onto the carried one'
    );
  },
};

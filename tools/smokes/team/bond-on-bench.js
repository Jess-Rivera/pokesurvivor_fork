// The bond screen (entity model slice 2): with two bonds held it offers a benched member, holds the game for the
// choice, gives that member the bond group, spends exactly one bond (never two), and the game plays on.
'use strict';
const { startTeamRun } = require('../lib/team.js');
const {
  giveSlots,
  setBonds,
  winGym,
  waitForBondScreen,
  waitForRun,
  clickItem,
  answerBond,
  readBond,
} = require('../lib/bond.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => G.Game.swap(1));
    await giveSlots(page, 0, [1, 1]); // the benched member, after the swap
    await setBonds(page, 2);
    await winGym(page);
    await waitForBondScreen(page);
    expectState(await page.evaluate(() => [G.Game.state, G.Game.activeIndex]), ['choice', 1], 'while choosing');
    for (const id of ['row-0', 'slot-0', 'slot-1']) await clickItem(page, id);
    await answerBond(page, true);
    await waitForRun(page);
    const after = await readBond(page);
    expectState([after.sizes[0], after.bonds], [[2], 1], 'the benched member and the bonds left');
  },
};

// Swap keys (entity model slice 2): the slot 3 key swaps team slot 3 onto the field and starts the swap lock
// (G.Team.SWAP_LOCK).
'use strict';
const { startTeamRun, readTeamWhen, lockFreshFromRule } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const team = await readTeamWhen(
      page,
      () => G.Game.roster[G.Game.activeIndex].teamSlot === 2,
      () => page.keyboard.press('Digit3')
    );
    expectState(
      { slot: team.slot, playerIsActive: team.playerIsActive, freshLock: lockFreshFromRule(team) },
      { slot: 2, playerIsActive: true, freshLock: true },
      'after slot 3 key (lock ' + team.lock + ' of ' + team.swapLockRule + ', ' + team.gameSecondsSince + ' s on)'
    );
  },
};

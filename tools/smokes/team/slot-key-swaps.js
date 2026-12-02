// Swap keys (entity model slice 2): the slot 3 key swaps team slot 3 onto the field and starts the 5 s lock.
'use strict';
const { startTeamRun, readTeamWhen } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

const FRESH_LOCK_LEAST = 4.5; // 5 s, read in the swap's first frame

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const team = await readTeamWhen(
      page,
      () => G.Game.roster[G.Game.activeIndex].teamSlot === 2,
      () => page.keyboard.press('Digit3')
    );
    expectState(
      { slot: team.slot, playerIsActive: team.playerIsActive, freshLock: team.lock > FRESH_LOCK_LEAST },
      { slot: 2, playerIsActive: true, freshLock: true },
      'after the slot 3 key (lock ' + team.lock.toFixed(2) + ')'
    );
  },
};

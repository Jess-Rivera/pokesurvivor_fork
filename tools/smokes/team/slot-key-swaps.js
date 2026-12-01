// Swap keys (entity model slice 2): the slot 3 key swaps team slot 3 onto the field and starts the 5 s lock.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRESH_LOCK_LEAST = 4.5; // read a few frames after the swap

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.keyboard.press('Digit3');
    await waitUntil(page, () => G.Game.roster[G.Game.activeIndex].teamSlot === 2);
    const team = await readTeam(page);
    expectState(
      { slot: team.slot, playerIsActive: team.playerIsActive, freshLock: team.lock > FRESH_LOCK_LEAST },
      { slot: 2, playerIsActive: true, freshLock: true },
      'after the slot 3 key (lock ' + team.lock.toFixed(2) + ')'
    );
  },
};

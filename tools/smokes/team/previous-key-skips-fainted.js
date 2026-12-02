// Swap keys (entity model slice 2): with slot 1 on the field and slot 3 fainted, the previous key (Z) skips the fainted
// slot 3 and swaps to slot 2, starting the lock.
'use strict';
const { startTeamRun, readTeamWhen } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

const FRESH_LOCK_LEAST = 4.5; // 5 s, read in the swap's first frame

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => (G.Game.roster[2].dead = true));
    const team = await readTeamWhen(
      page,
      () => G.Game.activeIndex !== 0,
      () => page.keyboard.press('KeyZ')
    );
    expectState(
      { slot: team.slot, playerIsActive: team.playerIsActive, freshLock: team.lock > FRESH_LOCK_LEAST },
      { slot: 1, playerIsActive: true, freshLock: true },
      'after the previous key (lock ' + team.lock.toFixed(2) + ')'
    );
  },
};

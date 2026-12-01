// Swap keys (entity model slice 2): with slot 1 on the field and slot 3 fainted, the previous key (Z) skips the fainted
// slot 3 and swaps to slot 2, starting the lock.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRESH_LOCK_LEAST = 4.5;

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => (G.Game.roster[2].dead = true));
    await page.keyboard.press('KeyZ');
    await waitUntil(page, () => G.Game.activeIndex !== 0);
    const team = await readTeam(page);
    expectState(
      { slot: team.slot, playerIsActive: team.playerIsActive, freshLock: team.lock > FRESH_LOCK_LEAST },
      { slot: 1, playerIsActive: true, freshLock: true },
      'after the previous key'
    );
  },
};

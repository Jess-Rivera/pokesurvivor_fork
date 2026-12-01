// The swap lock (entity model slice 2) counts down in real time: about 4 s are left 1 s after a swap, and a swap
// during it is refused. Serial: a timing test.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

const WAIT_MS = 1000;
const LOCK_AFTER_WAIT = { least: 3.4, most: 4.6 }; // 5 s minus 1 s, with a frame's slack either side

module.exports = {
  serial: true, // real-time countdown: other lanes loading the CPU would skew it
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => G.Game.swap(1));
    await page.waitForTimeout(WAIT_MS);
    const refused = await page.evaluate(() => G.Game.swap(2) === false);
    const team = await readTeam(page);
    expectState(
      {
        lockInRange: team.lock >= LOCK_AFTER_WAIT.least && team.lock <= LOCK_AFTER_WAIT.most,
        refused,
        index: team.index,
      },
      { lockInRange: true, refused: true, index: 1 },
      'the lock 1 s after a swap (' + team.lock.toFixed(2) + ' s left)'
    );
  },
};

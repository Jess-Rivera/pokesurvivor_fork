// Catch (#136): when the run ends by a team fall, the held catch goes to the Pokebox.
'use strict';
const { openBulbasaurCatch, forceRandom, restoreRandom, rescuedInBox } = require('../lib/catch.js');
const { faintTeamToEndRun } = require('../lib/end-run.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page, { keepAlive: false });
    const boxedBefore = await rescuedInBox(page);
    await forceRandom(page, 0);
    await tapKey(page, 'Enter');
    await restoreRandom(page);
    await waitUntil(page, () => G.Catch.held.length === 1 && G.Game.state === 'playing');
    await faintTeamToEndRun(page);
    expectState(await rescuedInBox(page), boxedBefore + 1, 'rescue copies in the Pokebox after a team fall');
  },
};

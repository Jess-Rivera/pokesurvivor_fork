// Move Shop step 3: placing the shops by the normal rules puts down a Move Trainer and a TR Shop, and the frames after
// draw them and their arrows (any draw error fails the test).
'use strict';
const { startTestRun, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRAMES_DRAWN = 10;

module.exports = {
  async run(page) {
    await startTestRun(page);
    const kinds = await page.evaluate(() => (G.Shops.debugPlace() ? G.Shops.list.map((shop) => shop.kind).sort() : []));
    expectState(kinds, ['mart', 'trainer'], 'the buildings placed');
    await waitFrames(page, FRAMES_DRAWN);
  },
};

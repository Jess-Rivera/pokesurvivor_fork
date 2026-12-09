// Silver (#124): a run starts with 0 Silver (with no wild spawns nothing can add any).
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTestRun(page);
    expectState(await page.evaluate(() => G.Silver.whole), 0, 'Silver at the start of a run');
  },
};

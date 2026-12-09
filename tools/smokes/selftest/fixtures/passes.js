// Self-test fixture (#213): reads a game value that is always there, so it must pass.
'use strict';
module.exports = {
  async run(page) {
    const hasGame = await page.evaluate(() => typeof G.Game.startRun === 'function');
    if (!hasGame) throw new Error('G.Game.startRun is missing');
  },
};

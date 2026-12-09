// Catch screen (#136): the real way in. A won rescue's Stage 1 waits beside the player; touching it opens the catch
// screen and holds the run in the choice state. (The won fight is set up by hand: the UberElite fight is the
// harness's job.)
'use strict';
const { startTestRun, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTestRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      G.Rescue.debugFire();
      const rescue = G.Rescue.active;
      rescue.x = player.x - G.Rescue.K.monOffsetX; // the Stage 1 stands right on the player
      rescue.y = player.y;
      G.Rescue.onUberHit(rescue.uber);
      G.Rescue.onUberDown(rescue.uber);
    });
    await waitUntil(page, () => G.UI.isOpen('scr-catch'));
    expectState(await page.evaluate(() => G.Game.state), 'choice', 'the run with the catch screen open');
  },
};

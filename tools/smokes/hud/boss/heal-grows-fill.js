// A heal on the enemy name bar (#64, HUD-STYLE): the fill grows and no piece is cut. The leader takes no hits and casts nothing here.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { pollUntil, waitFrames } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 1, 2);
    await page.evaluate(() => {
      const active = G.GymArena.leaderTeam.active;
      // this page only: the player's hits and the leader's Life Orb (1% a cast) would cut the bar, which ends the growing
      active.hurt = () => 0;
      active.cast = () => {};
      active.hp = active.maxHp * 0.5; // set below full before the bar is read, so the heal below has room
    });
    await waitFrames(page, 2); // the HUD draws the half bar (its cut) before the settle is read, or a heal reads as a cut
    await pollUntil(
      page,
      () => readBossBar(page),
      (bar) => bar.bigPieces === 0 && !bar.growing,
      'the bar to settle'
    );
    await page.evaluate(() => {
      const active = G.GymArena.leaderTeam.active;
      active.hp += active.maxHp * 0.2;
    });
    const bar = await pollUntil(
      page,
      () => readBossBar(page),
      (state) => state.growing,
      'the fill to grow'
    );
    expectState(bar.bigPieces, 0, 'pieces cut by a heal');
  },
};

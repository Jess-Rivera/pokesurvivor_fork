// A heal on the enemy name bar (#64, HUD-STYLE): the fill grows and no piece is cut.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 1, 2);
    await page.evaluate(() => {
      const active = G.GymArena.leaderTeam.active;
      active.hp = active.maxHp * 0.5; // set below full before the bar is read, so the heal below has room
    });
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

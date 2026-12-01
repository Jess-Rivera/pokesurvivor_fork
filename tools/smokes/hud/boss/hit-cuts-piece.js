// A hit on the enemy name bar (#64, HUD-STYLE): it cuts one piece off the bar that holds about 1 s, falls for 0.4 s
// and is removed: still there 0.8 s after it appears, gone 1.8 s after. Timed, so it runs alone.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const HOLDING_AT_MS = 800,
  GONE_BY_MS = 1800;

module.exports = {
  viewport: HUD_VIEWPORT,
  serial: true,
  async run(page) {
    await enterGymFar(page, 1, 2);
    await page.evaluate(() => {
      const active = G.GymArena.leaderTeam.active;
      active.hp = Math.max(1, active.hp - active.maxHp * 0.3);
    });
    const readPieces = async () => (await readBossBar(page)).bigPieces;
    await pollUntil(page, readPieces, (count) => count > 0, 'the hit to cut a piece');
    const cutAt = Date.now();
    expectState(await readPieces(), 1, 'pieces cut by one hit');
    await page.waitForTimeout(HOLDING_AT_MS - (Date.now() - cutAt));
    expectState(await readPieces(), 1, 'pieces ' + HOLDING_AT_MS + ' ms after the cut');
    await page.waitForTimeout(GONE_BY_MS - (Date.now() - cutAt));
    expectState(await readPieces(), 0, 'pieces ' + GONE_BY_MS + ' ms after the cut');
  },
};

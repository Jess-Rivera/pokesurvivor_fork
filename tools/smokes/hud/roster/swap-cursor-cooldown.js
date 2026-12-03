// A swap in the roster (#63): after a swap to slot 2 the selection cursor is on its row, and the swap cooldown shades
// the benched rows, not the active one.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    await page.evaluate(() => G.Game.swap(1));
    const { rows } = await pollUntil(
      page,
      () => readRoster(page),
      (state) => state.rows[1].cursors > 0,
      'the cursor'
    );
    expectState(
      { cursors: rows.map((row) => row.cursors), cooldowns: rows.map((row) => row.cooldown) },
      { cursors: [0, 4, 0, 0], cooldowns: [true, false, true, true] },
      'after a swap to slot 2'
    );
  },
};

// A team of one (#63): no roster rows, and the berry bag (3 slots bought) stays.
'use strict';
const { HUD_VIEWPORT, readRoster } = require('../../lib/hud.js');
const { startTestRun, waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await page.evaluate(() => (G.DB.save.berrySlots = 3));
    await startTestRun(page);
    await waitUntil(page, () => document.querySelectorAll('.hud-berry-bag .hud-grid-slot').length > 0);
    const state = await readRoster(page);
    expectState({ rows: state.rows.length, berries: state.berries }, { rows: 0, berries: 3 }, 'a team of one');
  },
};

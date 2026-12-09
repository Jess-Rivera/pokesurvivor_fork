// The Lv number rattle (#62): no rattle before a level-up; a level-up rattles the number, and the rattle ends after
// about 0.6 s.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const RATTLE_ENDS_WITHIN_MS = 900; // the 0.6 s rattle plus frame slack

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    const before = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state,
      'the panel'
    );
    expectState(before.rattling, false, 'rattling before a level-up');
    await page.evaluate(() => G.Game.player.level++);
    await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => state.rattling,
      'the rattle to start'
    );
    await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !state.rattling,
      'the rattle to end',
      RATTLE_ENDS_WITHIN_MS
    );
  },
};

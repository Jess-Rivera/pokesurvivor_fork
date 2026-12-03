// Bad poison (#62, HUD-STYLE): one PSN chip with the darker bad-poison shade, and no Shake Off prompt (nothing to
// shake off).
'use strict';
const { HUD_VIEWPORT, PANEL, startPanelRun, readPlayerPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => (G.Game.player.poison = 2));
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.chips.length > 0,
      'a chip'
    );
    expectState(
      { chips: panel.chips.map((chip) => [chip.label, chip.shade]), prompt: panel.prompt },
      { chips: [['PSN', PANEL.badPoisonShade]], prompt: null },
      'bad poison'
    );
  },
};

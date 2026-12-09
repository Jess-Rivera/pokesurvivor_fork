// Bad poison (#62, #218): one PSN chip in the Unified bad-poison fill and shade (darker than poison), and no Shake Off
// prompt (nothing to shake off). The poison is a real one (G.Status.applyDot).
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const TOXIC = ['color.statusToxic.fill', 'color.statusToxic.shade'];

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => G.Status.applyDot(G.Game.player, 'toxic'));
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.chips.length > 0,
      'a chip'
    );
    const { colours } = await readPanelLayout(page, TOXIC);
    expectState(
      { chips: panel.chips.map((chip) => [chip.label, chip.fill, chip.shade]), prompt: panel.prompt },
      { chips: [['PSN', ...TOXIC.map((name) => colours[name].hex)]], prompt: null },
      'bad poison'
    );
  },
};

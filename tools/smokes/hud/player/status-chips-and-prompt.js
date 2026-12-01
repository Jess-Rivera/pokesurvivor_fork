// Status chips and the Shake Off prompt (#62, #76, HUD-STYLE): paralysis and burn show as "PAR BRN" (the status list's
// order); the PAR chip is 70 x 24 at its place, in the PAR fill, with cut corners and a timer bar; the Shake Off prompt
// ("... to Shake Off!") is 48 px tall at its place, centred over the life meter.
'use strict';
const { HUD_VIEWPORT, PANEL, startPanelRun, readPlayerPanel, chipLabels } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      player.stMajor = { k: 'paralysis', t: 6 };
      player.burn = 1;
    });
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.prompt,
      'the prompt'
    );
    const par = panel.chips[0];
    expectState(
      {
        labels: chipLabels(panel.chips),
        par: [par.left, par.top, par.width, par.height, par.fill, par.cornerCut, par.timer],
        prompt: [panel.prompt.top, panel.prompt.height],
        promptCentred: Math.abs(panel.prompt.left + panel.prompt.width / 2 - PANEL.prompt.centre) <= 2,
        promptReads: /to Shake Off!$/.test(panel.promptText),
      },
      {
        labels: 'PAR BRN',
        par: [PANEL.chip.left, PANEL.chip.top, PANEL.chip.width, PANEL.chip.height, PANEL.parFill, true, true],
        prompt: [PANEL.prompt.top, PANEL.prompt.height],
        promptCentred: true,
        promptReads: true,
      },
      'paralysis and burn'
    );
  },
};

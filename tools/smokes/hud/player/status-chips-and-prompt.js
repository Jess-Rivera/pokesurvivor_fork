// Status chips and the Shake Off prompt (#62, #76, #218): paralysis and confusion show as "PAR CNF" (the major first);
// each is chip.status at its own size on the bad band's lower line from the slots' left edge; PAR in the Unified
// paralysis fill with a timer, CNF hollow with its text in the confusion colour; the Shake Off prompt ("... to Shake
// Off!", Michroma) is 48 px tall at its place over the good band, centred on the slots.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, chipLabels, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const PAR_FILL = 'color.statusParalysis.fill',
  CNF_TEXT = 'color.statusMinor.confusion',
  PROMPT_HEIGHT = 48; // the B2 badge's 24 art rows at 2 px

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      player.stMajor = { k: 'paralysis', t: 6 };
      player.stCnf = { t: 6 };
    });
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.prompt && state.chips.length === 2,
      'the prompt and two chips'
    );
    const { layout, chip, centre, height, colours } = await readPanelLayout(page, [PAR_FILL, CNF_TEXT]);
    const [par, cnf] = panel.chips;
    expectState(
      {
        labels: chipLabels(panel.chips),
        par: [par.left, par.bottom, par.width, par.height, par.fill, par.timer],
        cnfText: cnf.text,
        prompt: [panel.prompt.top, panel.prompt.height],
        promptCentred: Math.abs(panel.prompt.left + panel.prompt.width / 2 - (centre + layout.prompt.centreX)) <= 2,
        promptReads: [/to Shake Off!$/.test(panel.promptText), panel.promptFont],
      },
      {
        labels: 'PAR CNF',
        par: [
          centre + layout.bands.x,
          height - layout.bands.badY,
          chip.width,
          chip.height,
          colours[PAR_FILL].hex,
          true,
        ],
        cnfText: colours[CNF_TEXT].rgb,
        prompt: [height - layout.prompt.y - PROMPT_HEIGHT, PROMPT_HEIGHT],
        promptCentred: true,
        promptReads: [true, 'HudModule'],
      },
      'paralysis and confusion'
    );
  },
};

// Hovering a stat hex corner shows the copy's make-up, "Base: x, IV: y, EV: z" (#89), in the page's one tooltip layer,
// on top and passing the shared tooltip checks (#102; HP's opens down over Atk and SpA); leaving hides it.
'use strict';
const { MENU, openMenuRun, showStatHex, readHex, moveMouseToRest } = require('../lib/pause-menu.js');
const { hoverTooltip, readTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await showStatHex(page);
    const { corners } = await readHex(page);
    const shown = [];
    for (const corner of corners) {
      const tip = await hoverTooltip(page, '.pm-hex-label[data-stat="' + corner.stat + '"]', { lapse: false });
      shown.push({ stat: corner.stat, line: tip ? tip.lines.join(' | ') : null, problems: tooltipProblems(tip) });
    }
    await moveMouseToRest(page);
    await waitFrames(page, MENU.settledFrames);
    expectState(
      { corners: shown, afterLeaving: await readTooltip(page) },
      {
        corners: corners.map((corner) => ({ stat: corner.stat, line: corner.expectedTip, problems: [] })),
        afterLeaving: null,
      },
      'the corner tooltips'
    );
  },
};

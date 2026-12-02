// Every move tooltip on the detail panel shows its damage class icon beside the name (#145,
// assets/icons/category/<class>.png), loaded: Water Gun Special, Tackle Physical, Growl Status, each its own icon.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, giveAllMoveClasses } = require('../lib/pause-menu.js');
const { hoverTooltip } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const ICON_FOLDER = 'assets/icons/category/';

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveAllMoveClasses(page);
    await reopenPauseMenu(page);
    const moveIds = await page.evaluate(() =>
      [...document.querySelectorAll('.pm-move')].map((row) => row.dataset.move)
    );
    const icons = {};
    for (const id of moveIds) {
      const tip = await hoverTooltip(page, '.pm-move[data-move="' + id + '"]', { lapse: false });
      icons[id] = tip && tip.nameIcon ? { src: tip.nameIcon.src, loaded: tip.nameIcon.loaded } : null;
    }
    expectState(
      icons,
      {
        'water-gun': { src: ICON_FOLDER + 'special.png', loaded: true },
        tackle: { src: ICON_FOLDER + 'physical.png', loaded: true },
        growl: { src: ICON_FOLDER + 'status.png', loaded: true },
      },
      'the class icons'
    );
  },
};

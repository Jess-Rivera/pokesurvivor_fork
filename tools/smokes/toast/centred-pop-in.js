// The shared toast stays centred while it pops in (#104c: it used to show right of centre, then snap): read mid
// pop-in (the pop-in lasts 0.2 s), a wide toast's centre is within 2 px of the window's.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const MID_POP_IN_MS = 50;
const CENTRE_TOLERANCE_PX = 2;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const offCentrePx = await page.evaluate(async (waitMs) => {
      G.UI.toast('Smoke check, a longer line so the toast is wide', 600);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      const box = document.querySelector('.toast').getBoundingClientRect();
      return Math.round(box.left + box.width / 2 - innerWidth / 2);
    }, MID_POP_IN_MS);
    expectState(
      { centred: Math.abs(offCentrePx) <= CENTRE_TOLERANCE_PX },
      { centred: true },
      'the toast mid pop-in (' + offCentrePx + ' px off)'
    );
  },
};

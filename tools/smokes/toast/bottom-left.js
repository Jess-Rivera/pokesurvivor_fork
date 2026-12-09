// The toast stack sits bottom left, its edge distance in from both sides (#209, decision
// 2026-12-04-209-toasts-bottom-left-everywhere; replaces centred-pop-in.js). The distance is the layer's own, read off
// the game. Read once the toast has finished sliding in.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToastRules, waitForToastSettled } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const { edge } = await readToastRules(page);
    await page.evaluate(() => G.UI.toast('Smoke check, a longer line so the toast is wide', 0));
    await waitForToastSettled(page);
    const gaps = await page.evaluate(() => {
      const box = document.querySelector('[data-toast-stack] .toast').getBoundingClientRect();
      return { left: Math.round(box.left), bottom: Math.round(innerHeight - box.bottom) };
    });
    expectState(gaps, { left: edge, bottom: edge }, 'the toast in from the left and the bottom');
  },
};

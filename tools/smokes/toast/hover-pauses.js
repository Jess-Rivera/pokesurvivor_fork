// Hovering the stack stops its timers; leaving resumes them (#209, Base UI's pause on hover). A toast hovered stays
// past its time, then runs out once the pointer leaves.
'use strict';
const { MENU, moveMouseToRest } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { TOAST_TEST, readToasts, letPageTimePass, waitForToastSettled, waitForNoToasts } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await page.evaluate((ms) => G.UI.toast('Smoke hover', ms), TOAST_TEST.madeUpMs);
    await waitForToastSettled(page);
    await page.hover('[data-toast-stack] .toast');
    await letPageTimePass(page, TOAST_TEST.madeUpMs); // with the slide in, past the toast's time
    expectState((await readToasts(page)).length, 1, 'toasts shown while hovered past its time');
    await moveMouseToRest(page);
    await waitForNoToasts(page, 'the toast to run out after the pointer left');
  },
};
